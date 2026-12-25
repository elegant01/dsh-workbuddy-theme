import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
const OFFICIAL_PROVIDER = "deepseek-official";
const ACCOUNT_PROVIDER = "deepseek-account";
const ENDPOINT = "https://api.deepseek.com/user/balance";
const PERIOD_MS = 30 * 6e4;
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
export {
  ACCOUNT_PROVIDER,
  OFFICIAL_PROVIDER,
  balanceCost,
  balanceLevel,
  createBalanceService,
  isBalanceProvider,
  parseAccountBalance,
  parseOfficialBalance
};
