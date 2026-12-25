// test/balance.test.ts
import assert from "node:assert/strict";
import test from "node:test";

// src/server/balance.ts
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
var OFFICIAL_PROVIDER = "deepseek-official";
var ACCOUNT_PROVIDER = "deepseek-account";
var ENDPOINT = "https://api.deepseek.com/user/balance";
var PERIOD_MS = 30 * 6e4;
function object(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value : {};
}
function requiredString(value, name) {
  if (typeof value !== "string" || value === "") throw new Error("\u4F59\u989D\u54CD\u5E94\u7F3A\u5C11 " + name);
  return value;
}
function amount(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}
function money(value) {
  if (!Number.isFinite(Number(value))) throw new Error("\u4F59\u989D\u91D1\u989D\u975E\u6CD5");
  return value;
}
function preciseDifference(value) {
  return (Math.round(value * 1e6) / 1e6).toFixed(6).replace(/0+$/, "").replace(/\.$/, "");
}
function parseOfficialBalance(body) {
  const infos = object(body).balance_infos;
  if (!Array.isArray(infos) || infos.length === 0) throw new Error("\u4F59\u989D\u54CD\u5E94\u7F3A\u5C11 balance_infos");
  return infos.map((entry) => {
    const item = object(entry);
    return {
      currency: requiredString(item.currency, "currency"),
      total: money(requiredString(item.total_balance, "total_balance")),
      granted: money(requiredString(item.granted_balance, "granted_balance")),
      toppedUp: money(requiredString(item.topped_up_balance, "topped_up_balance"))
    };
  });
}
function isBalanceProvider(provider) {
  return provider === OFFICIAL_PROVIDER || provider === ACCOUNT_PROVIDER;
}
function parseAccountBalance(snapshot) {
  if (!snapshot) throw new Error("DSH \u8D26\u53F7\u672A\u767B\u5F55");
  if (snapshot.status !== "ready") throw new Error("DSH \u8D26\u53F7\u4F59\u989D\u67E5\u8BE2\u5931\u8D25");
  if (!Array.isArray(snapshot.value) || snapshot.value.length === 0) throw new Error("DSH \u8D26\u53F7\u6CA1\u6709\u5145\u503C\u94B1\u5305\u4F59\u989D");
  const toppedUp = /* @__PURE__ */ new Map();
  for (const raw of snapshot.value) {
    const wallet = object(raw);
    const currency = typeof wallet.currency === "string" && wallet.currency !== "" ? wallet.currency : "CNY";
    const balance = Number(requiredString(wallet.balance, "balance"));
    if (!Number.isFinite(balance)) throw new Error("\u8D26\u53F7\u4F59\u989D\u91D1\u989D\u975E\u6CD5");
    toppedUp.set(currency, (toppedUp.get(currency) ?? 0) + balance);
  }
  const granted = /* @__PURE__ */ new Map();
  for (const raw of Array.isArray(snapshot.bonusWallets) ? snapshot.bonusWallets : []) {
    const wallet = object(raw);
    if (typeof wallet.currency !== "string" || wallet.currency === "") continue;
    const balance = Number(requiredString(wallet.balance, "bonus balance"));
    if (!Number.isFinite(balance)) throw new Error("\u8D26\u53F7\u8D60\u9001\u4F59\u989D\u975E\u6CD5");
    granted.set(wallet.currency, (granted.get(wallet.currency) ?? 0) + balance);
  }
  for (const currency of granted.keys()) if (!toppedUp.has(currency)) toppedUp.set(currency, 0);
  return [...toppedUp.entries()].map(([currency, top]) => ({
    currency,
    total: preciseDifference(top + (granted.get(currency) ?? 0)),
    granted: preciseDifference(granted.get(currency) ?? 0),
    toppedUp: preciseDifference(top)
  }));
}
function balanceCost(before, after) {
  for (const next of after) {
    const prev = before.find((item) => item.currency === next.currency);
    if (!prev) continue;
    const cost = (amount(prev.total) - amount(next.total)) * 1e6 / 1e6;
    if (cost > 0) return { currency: next.currency, amount: preciseDifference(cost) };
  }
  return null;
}
function balanceLevel(wallets) {
  let low = false;
  for (const wallet of wallets) {
    const total = amount(wallet.total);
    if (total <= 0) return "empty";
    if (wallet.currency === "CNY" && total < 5 || wallet.currency === "USD" && total < 1.25) low = true;
  }
  return low ? "low" : "normal";
}
function safeError(error) {
  const text = error instanceof Error ? error.message : String(error);
  return text.slice(0, 160);
}
function createBalanceService(ctx, options) {
  const fetcher = options.fetchImpl ?? fetch;
  const now = options.now ?? Date.now;
  let enabled = true;
  let wallets = [];
  let updatedAt = 0;
  let error = "";
  let inflight = null;
  let provider = "";
  let notice = null;
  let lastLevel = null;
  let timer = null;
  let stopped = false;
  function currentProvider() {
    return options.route()?.provider ?? "";
  }
  function syncProvider() {
    const next = currentProvider();
    if (next === provider) return;
    provider = next;
    wallets = [];
    updatedAt = 0;
    error = "";
    notice = null;
    lastLevel = null;
  }
  function snapshot() {
    syncProvider();
    return {
      provider,
      supported: isBalanceProvider(provider),
      enabled,
      status: !isBalanceProvider(provider) ? "idle" : inflight !== null ? "loading" : error !== "" ? "error" : updatedAt > 0 ? "ready" : "idle",
      wallets: wallets.map((wallet) => ({ ...wallet })),
      updatedAt,
      error,
      notice: notice === null ? null : { ...notice }
    };
  }
  async function officialKey() {
    const credentials = ctx.get("credentials");
    if (typeof credentials?.resolve !== "function") throw new Error("\u5BBF\u4E3B\u51ED\u636E\u670D\u52A1\u672A\u5C31\u7EEA");
    const resolved = await credentials.resolve("DEEPSEEK_API_KEY");
    return typeof resolved?.value === "string" ? resolved.value.trim() : "";
  }
  async function accountWallets() {
    const account = ctx.get("deepseekAccount", false);
    if (typeof account?.getBalance !== "function") throw new Error("\u5BBF\u4E3B\u8D26\u53F7\u670D\u52A1\u672A\u5C31\u7EEA");
    const version = options.accountVersion ? await options.accountVersion() : "0.0.0";
    return parseAccountBalance(await account.getBalance({
      version: version || "0.0.0",
      locale: "zh-CN",
      timezoneOffsetSeconds: -(/* @__PURE__ */ new Date()).getTimezoneOffset() * 60
    }));
  }
  async function query() {
    syncProvider();
    if (!isBalanceProvider(provider)) return snapshot();
    if (inflight !== null) return inflight;
    const route = provider;
    const task = (async () => {
      try {
        let next;
        if (route === ACCOUNT_PROVIDER) {
          next = await accountWallets();
        } else {
          const key = await officialKey();
          if (key === "") throw new Error("\u672A\u914D\u7F6E DeepSeek \u5B98\u65B9 API Key");
          const response = await fetcher(ENDPOINT, {
            headers: { Authorization: "Bearer " + key, "User-Agent": "dsh-familiars-balance" },
            signal: AbortSignal.timeout(2e4),
            cache: "no-store"
          });
          if (!response.ok) throw new Error("\u5B98\u65B9\u4F59\u989D\u63A5\u53E3 HTTP " + response.status);
          next = parseOfficialBalance(await response.json());
        }
        if (stopped || currentProvider() !== route) return snapshot();
        wallets = next;
        updatedAt = now();
        error = "";
        const level = balanceLevel(next);
        if (enabled && level !== "normal" && level !== lastLevel) {
          const trigger = next.find((wallet) => {
            const total = amount(wallet.total);
            return total <= 0 || wallet.currency === "CNY" && total < 5 || wallet.currency === "USD" && total < 1.25;
          }) ?? next[0];
          notice = {
            at: updatedAt,
            text: level === "empty" ? route === ACCOUNT_PROVIDER ? "DSH \u8D26\u53F7\u4F59\u989D\u5DF2\u8017\u5C3D" : "\u5B98\u65B9 API \u4F59\u989D\u5DF2\u8017\u5C3D" : (route === ACCOUNT_PROVIDER ? "DSH \u8D26\u53F7\u4F59\u989D\u504F\u4F4E\uFF1A" : "\u5B98\u65B9 API \u4F59\u989D\u504F\u4F4E\uFF1A") + (trigger ? trigger.currency + " " + amount(trigger.total).toFixed(2) : "\u8BF7\u5145\u503C")
          };
        }
        lastLevel = level;
        return snapshot();
      } catch (cause) {
        if (!stopped && currentProvider() === route) error = safeError(cause);
        throw new Error(error || "\u5B98\u65B9\u4F59\u989D\u67E5\u8BE2\u5931\u8D25");
      } finally {
        inflight = null;
      }
    })();
    inflight = task;
    return task;
  }
  async function autoQuery() {
    const route = currentProvider();
    if (!enabled || stopped || !isBalanceProvider(route)) return;
    try {
      if (route === OFFICIAL_PROVIDER) {
        const key = await officialKey();
        if (key === "") return;
      }
      await query();
    } catch {
    }
  }
  async function setEnabled(next) {
    enabled = next;
    notice = null;
    if (!next && timer !== null) {
      clearInterval(timer);
      timer = null;
    }
    options.onSettings?.(next);
    if (options.stateFile) {
      try {
        let state = {};
        try {
          state = object(JSON.parse(await readFile(options.stateFile, "utf8")));
        } catch {
        }
        await mkdir(dirname(options.stateFile), { recursive: true });
        await writeFile(options.stateFile, JSON.stringify({ ...state, balanceAuto: next }), "utf8");
      } catch {
      }
    }
    if (next) {
      armTimer();
      void autoQuery();
    }
  }
  function armTimer() {
    if (timer !== null || stopped || !enabled) return;
    timer = setInterval(() => {
      void autoQuery();
    }, PERIOD_MS);
    timer.unref?.();
  }
  function start() {
    if (options.stateFile) {
      void readFile(options.stateFile, "utf8").then((raw) => {
        const value = object(JSON.parse(raw)).balanceAuto;
        if (typeof value === "boolean") enabled = value;
      }).catch(() => {
      }).finally(() => {
        if (stopped || !enabled) return;
        void autoQuery();
        armTimer();
      });
      return;
    }
    void autoQuery();
    armTimer();
  }
  function stop() {
    stopped = true;
    if (timer !== null) clearInterval(timer);
    timer = null;
  }
  return { snapshot, query, autoQuery, setEnabled, start, stop };
}

// src/client/balance.ts
function balanceDifference(before, after) {
  for (const next of after) {
    const previous = before.find((item) => item.currency === next.currency);
    if (!previous) continue;
    const amount2 = (Number(previous.total) - Number(next.total)) * 1e6 / 1e6;
    if (Number.isFinite(amount2) && amount2 > 0) return { currency: next.currency, amount: (Math.round(amount2 * 1e6) / 1e6).toFixed(6).replace(/0+$/, "").replace(/\.$/, "") };
  }
  return null;
}
function displayBalance(value) {
  const amount2 = Number(value);
  return Number.isFinite(amount2) ? amount2.toFixed(2) : value;
}

// test/balance.test.ts
var payload = (cny = "8.79", usd = "2.50") => ({
  is_available: true,
  balance_infos: [
    { currency: "CNY", total_balance: cny, granted_balance: "1.00", topped_up_balance: "7.79" },
    { currency: "USD", total_balance: usd, granted_balance: "0.50", topped_up_balance: "2.00" }
  ]
});
function host(key = "test-only-key") {
  let resolves = 0;
  return {
    ctx: { get(name) {
      return name === "credentials" ? { resolve: async () => {
        resolves++;
        return { value: key };
      } } : null;
    } },
    resolves: () => resolves
  };
}
test("\u5B98\u65B9\u4F59\u989D\u4FDD\u7559\u5168\u90E8\u5E01\u79CD\uFF0C\u975E\u6CD5\u91D1\u989D\u4E0D\u9759\u9ED8\u5F53 0", () => {
  const wallets = parseOfficialBalance(payload("9.9902690000000000"));
  assert.equal(wallets.length, 2);
  assert.equal(wallets[0].total, "9.9902690000000000");
  assert.equal(wallets[1].currency, "USD");
  assert.throws(() => parseOfficialBalance(payload("not-a-number")), /金额|total_balance/);
  assert.throws(() => parseOfficialBalance({ balance_infos: [] }), /balance_infos/);
});
test("\u6263\u8D39\u53EA\u8BA4\u540C\u5E01\u79CD\u4F59\u989D\u4E0B\u964D\uFF0C\u5145\u503C\u4E0E\u672A\u77E5\u5E01\u79CD\u4E0D\u7F16\u9020", () => {
  const before = parseOfficialBalance(payload("10.00", "3.00"));
  const after = parseOfficialBalance(payload("9.98", "3.00"));
  assert.deepEqual(balanceCost(before, after), { currency: "CNY", amount: "0.02" });
  assert.deepEqual(balanceDifference(before, after), { currency: "CNY", amount: "0.02" });
  assert.equal(displayBalance("9.9902690000000000"), "9.99");
  const smallBefore = parseOfficialBalance(payload("1.000000", "3.00"));
  const smallAfter = parseOfficialBalance(payload("0.999001", "3.00"));
  assert.deepEqual(balanceCost(smallBefore, smallAfter), { currency: "CNY", amount: "0.000999" });
  assert.deepEqual(balanceDifference(smallBefore, smallAfter), { currency: "CNY", amount: "0.000999" });
  assert.equal(balanceCost(after, before), null);
  assert.equal(balanceCost([], after), null);
  assert.equal(balanceLevel(parseOfficialBalance(payload("4.99"))), "low");
  assert.equal(balanceLevel(parseOfficialBalance(payload("0"))), "empty");
  assert.equal(balanceLevel(parseOfficialBalance(payload("20", "0.10"))), "low");
  assert.equal(balanceLevel([{ currency: "EUR", total: "0.10", granted: "0", toppedUp: "0.10" }]), "normal");
});
test("DSH \u8D26\u53F7\u94B1\u5305\u6309\u5E01\u79CD\u5408\u5E76\u5145\u503C\u4E0E\u8D60\u9001\uFF0C\u5F02\u5E38\u72B6\u6001\u4E0D\u4F2A\u9020 0", () => {
  const wallets = parseAccountBalance({
    status: "ready",
    value: [{ currency: "CNY", balance: "1.00" }, { currency: "CNY", balance: "2.50" }],
    bonusWallets: [{ currency: "CNY", balance: "0.50" }, { currency: "USD", balance: "1.25" }]
  });
  assert.deepEqual(wallets, [
    { currency: "CNY", total: "4", granted: "0.5", toppedUp: "3.5" },
    { currency: "USD", total: "1.25", granted: "1.25", toppedUp: "0" }
  ]);
  assert.throws(() => parseAccountBalance(null), /未登录/);
  assert.throws(() => parseAccountBalance({ status: "ready", value: [], bonusWallets: [] }), /没有充值钱包/);
});
test("DSH \u8D26\u53F7\u53EA\u8C03\u5BBF\u4E3B\u8D26\u53F7\u670D\u52A1\uFF0C\u4E0D\u89E3\u6790 Key\u3001\u4E0D\u53D1 HTTP", async () => {
  let accountCalls = 0;
  let credentialCalls = 0;
  let requests = 0;
  const service = createBalanceService({
    get(name) {
      if (name === "deepseekAccount") return {
        getBalance: async (metadata) => {
          accountCalls++;
          assert.equal(metadata.version, "1.2.1");
          assert.equal(metadata.locale, "zh-CN");
          return { status: "ready", value: [{ currency: "CNY", balance: "1.00" }], bonusWallets: [] };
        }
      };
      if (name === "credentials") return { resolve: async () => {
        credentialCalls++;
        return { value: "unused" };
      } };
      return null;
    }
  }, {
    route: () => ({ provider: "deepseek-account", model: "DeepSeek-V4.1-Flash" }),
    accountVersion: async () => "1.2.1",
    fetchImpl: async () => {
      requests++;
      return new Response("{}");
    }
  });
  const state = await service.query();
  assert.equal(state.supported, true);
  assert.equal(state.provider, "deepseek-account");
  assert.equal(state.wallets[0]?.total, "1");
  assert.equal(accountCalls, 1);
  assert.equal(credentialCalls, 0);
  assert.equal(requests, 0);
});
test("\u63D2\u4EF6\u6A21\u578B\u4E0D\u89E3\u6790 Key\u3001\u4E0D\u8BF7\u6C42\uFF0C\u4E5F\u6CA1\u6709\u4F2A\u4F59\u989D", async () => {
  const h = host();
  let requests = 0;
  const service = createBalanceService(h.ctx, {
    route: () => ({ provider: "plugin-extension", model: "custom" }),
    fetchImpl: async () => {
      requests++;
      return new Response(JSON.stringify(payload()));
    }
  });
  const state = await service.query();
  assert.equal(state.supported, false);
  assert.equal(state.wallets.length, 0);
  assert.equal(requests, 0);
  assert.equal(h.resolves(), 0);
});
test("\u5B98\u65B9\u67E5\u8BE2\u5171\u4EAB inflight\uFF0C\u54CD\u5E94\u4E0E\u5FEB\u7167\u4E0D\u542B Key", async () => {
  const h = host();
  let requests = 0;
  let authorization = "";
  const service = createBalanceService(h.ctx, {
    route: () => ({ provider: "deepseek-official", model: "deepseek-chat" }),
    now: () => 123456,
    fetchImpl: async (_url, init) => {
      requests++;
      authorization = String((init?.headers).Authorization);
      return new Response(JSON.stringify(payload()), { status: 200 });
    }
  });
  const [a, b] = await Promise.all([service.query(), service.query()]);
  assert.equal(requests, 1);
  assert.equal(authorization, "Bearer test-only-key");
  assert.equal(a.updatedAt, 123456);
  assert.deepEqual(a.wallets, b.wallets);
  assert.equal(JSON.stringify(a).includes("test-only-key"), false);
  assert.equal(JSON.stringify(a).includes("Authorization"), false);
});
test("\u7F3A\u5C11\u5B98\u65B9 Key \u65F6\u81EA\u52A8\u67E5\u8BE2\u9759\u9ED8\u8DF3\u8FC7\uFF0C\u624B\u52A8\u67E5\u8BE2\u660E\u786E\u5931\u8D25", async () => {
  const h = host("");
  let requests = 0;
  const service = createBalanceService(h.ctx, {
    route: () => ({ provider: "deepseek-official", model: "deepseek-chat" }),
    fetchImpl: async () => {
      requests++;
      return new Response(JSON.stringify(payload()));
    }
  });
  await service.autoQuery();
  assert.equal(requests, 0);
  await assert.rejects(service.query(), /未配置 DeepSeek 官方 API Key/);
});
test("\u4F4E\u4F59\u989D\u8DE8\u6863\u53EA\u901A\u77E5\u4E00\u6B21\uFF0C\u666E\u901A\u4F59\u989D\u53D8\u5316\u4E0D\u901A\u77E5", async () => {
  const h = host();
  const balances = ["8.00", "7.50", "4.99", "4.50"];
  let calls = 0;
  const service = createBalanceService(h.ctx, {
    route: () => ({ provider: "deepseek-official", model: "deepseek-chat" }),
    now: () => 1e3 + calls,
    fetchImpl: async () => new Response(JSON.stringify(payload(balances[Math.min(calls++, balances.length - 1)], "5.00")))
  });
  assert.equal((await service.query()).notice, null);
  assert.equal((await service.query()).notice, null);
  const low = await service.query();
  assert.match(low.notice?.text ?? "", /余额偏低/);
  const again = await service.query();
  assert.equal(again.notice?.at, low.notice?.at);
});
