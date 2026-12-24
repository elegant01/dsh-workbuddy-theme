// test/dsml-guard.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";

// src/server/dsml-guard.ts
var SEPARATORS = ["\uFF5C\uFF5C", "||", "\uFF5C", "|"];
var CONTROL_NAMES = [
  "begin\u2581of\u2581sentence",
  "end\u2581of\u2581sentence",
  "separator",
  "assistant",
  "user",
  "system",
  "im_start",
  "im_sep",
  "im_end",
  "meta_sep",
  "meta_start",
  "fim_prefix",
  "fim_middle",
  "fim_suffix",
  "ghissue",
  "ghreview",
  "ghcontrol",
  "ghci",
  "python",
  "jupyter"
];
var TOKEN_SEPARATORS = ["\uFF5C", "|"];
var CONTROL_HEADS = CONTROL_NAMES.flatMap(
  (name) => TOKEN_SEPARATORS.map((sep) => `<${sep}${name}`)
);
var TAG_HEADS = [
  ...SEPARATORS.flatMap((sep) => [`</${sep}DSML${sep}`, `<${sep}DSML${sep}`]),
  "</think:",
  "<think:",
  ...CONTROL_HEADS
];
var SEP_PATTERN = "(?:\uFF5C\uFF5C|\\|\\||\uFF5C|\\|)";
var TOKEN_SEP_PATTERN = "(?:\uFF5C|\\|)";
var CONTROL_PATTERN = `(?:${CONTROL_NAMES.join("|")})`;
var TAG_RE = new RegExp(
  `<\\/?(?:${SEP_PATTERN}DSML${SEP_PATTERN}|think:)|<${TOKEN_SEP_PATTERN}${CONTROL_PATTERN}(?=[\uFF5C|_>\u2581])`
);
var TAIL_HOLD = 16;
var RETRY_MESSAGE = "\u6A21\u578B\u8F93\u51FA\u4E86\u672A\u89E3\u6790\u7684\u5185\u90E8\u63A7\u5236\u6807\u8BB0\uFF0C\u672C\u8F6E\u65E0\u6548\u3002";
function judgeOpening(text) {
  const head = text.replace(/^\s+/, "");
  if (head === "") return "wait";
  for (const tag of TAG_HEADS) {
    if (head.startsWith(tag)) return "tag";
  }
  for (const tag of TAG_HEADS) {
    if (tag.startsWith(head)) return "wait";
  }
  return "prose";
}
function hasControlMarker(text) {
  return TAG_RE.test(text);
}
function endCarriesTag(chunk) {
  const block = chunk.block;
  return block !== null && typeof block === "object" && block.type === "text" && hasControlMarker(block.text ?? "");
}
function joinedDeltas(chunks) {
  let out = "";
  for (const chunk of chunks) {
    if (chunk.type === "text-delta") out += chunk.text;
  }
  return out;
}
async function* filterDsmlStream(source, onNote) {
  let stage = "free";
  let stash = null;
  let tail = "";
  let sent = "";
  let openIndex;
  let dropped = 0;
  let toolCall = false;
  const note = (message) => {
    if (typeof onNote === "function") onNote(message);
  };
  const send = function* (chunk) {
    sent += chunk.text;
    yield chunk;
  };
  const drainTail = function* (template) {
    if (tail === "") return;
    const text = tail;
    tail = "";
    yield* send({ ...template, text });
  };
  const resetBlock = function* () {
    stage = "free";
    stash = null;
    tail = "";
    sent = "";
    openIndex = void 0;
  };
  const feedText = function* (template, text) {
    tail += text;
    const hit = TAG_RE.exec(tail);
    if (hit !== null) {
      const keep = tail.slice(0, hit.index);
      tail = "";
      dropped += 1;
      stage = "void";
      if (keep !== "") yield* send({ ...template, text: keep });
      note("\u4E22\u5F03\u5E26 DSML \u6807\u7B7E\u7684\u6587\u672C\u5757");
      return;
    }
    const cut = Math.max(0, tail.length - TAIL_HOLD);
    if (cut === 0) return;
    const out = tail.slice(0, cut);
    tail = tail.slice(cut);
    yield* send({ ...template, text: out });
  };
  for await (const chunk of source) {
    if (chunk === null || typeof chunk !== "object") {
      yield chunk;
      continue;
    }
    if (chunk.type === "block-start" && chunk.blockType === "tool-call") toolCall = true;
    if (chunk.type === "block-start" && chunk.blockType === "text") {
      stage = "probe";
      stash = [chunk];
      tail = "";
      sent = "";
      openIndex = chunk.index;
      continue;
    }
    if (stage === "probe") {
      if (chunk.type === "text-delta") {
        if (chunk.index !== openIndex) {
          yield chunk;
          continue;
        }
        stash.push(chunk);
        const verdict = judgeOpening(joinedDeltas(stash));
        if (verdict === "wait") continue;
        const held = stash;
        stash = null;
        if (verdict === "tag") {
          stage = "void";
          dropped += 1;
          note("\u4E22\u5F03\u6574\u5757 DSML \u6807\u7B7E");
          continue;
        }
        stage = "pass";
        yield held[0];
        yield* feedText(chunk, joinedDeltas(held));
        continue;
      }
      if (chunk.type === "block-end") {
        if (chunk.index !== openIndex) {
          yield chunk;
          continue;
        }
        if (endCarriesTag(chunk)) {
          dropped += 1;
          note("\u4E22\u5F03\u5E26 DSML \u6807\u7B7E\u7684\u6587\u672C\u5757");
          yield* resetBlock();
          continue;
        }
        for (const held of stash) yield held;
        yield chunk;
        yield* resetBlock();
        continue;
      }
      if (chunk.index !== void 0 && chunk.index !== openIndex) {
        yield chunk;
        continue;
      }
      for (const held of stash) yield held;
      yield* resetBlock();
    }
    if (stage === "pass") {
      if (chunk.type === "text-delta") {
        if (chunk.index !== openIndex) {
          yield chunk;
          continue;
        }
        yield* feedText(chunk, chunk.text);
        continue;
      }
      if (chunk.type === "block-end") {
        if (chunk.index !== openIndex) {
          yield chunk;
          continue;
        }
        if (endCarriesTag(chunk)) {
          tail = "";
          dropped += 1;
          note("\u4E22\u5F03\u5E26 DSML \u6807\u7B7E\u7684\u6587\u672C\u5757");
          yield* resetBlock();
          continue;
        }
        yield* drainTail({ type: "text-delta", index: openIndex });
        yield { ...chunk, block: { type: "text", text: sent } };
        yield* resetBlock();
        continue;
      }
      if (chunk.index !== void 0 && chunk.index !== openIndex) {
        yield chunk;
        continue;
      }
      yield* drainTail({ type: "text-delta", index: openIndex });
      yield* resetBlock();
    }
    if (stage === "void") {
      if (chunk.type === "text-delta") {
        if (chunk.index !== openIndex) yield chunk;
        continue;
      }
      if (chunk.type === "block-end") {
        if (chunk.index !== openIndex) {
          yield chunk;
          continue;
        }
        yield* resetBlock();
        continue;
      }
      if (chunk.index !== void 0 && chunk.index !== openIndex) {
        yield chunk;
        continue;
      }
      yield* resetBlock();
    }
    if (chunk.type === "finish" && dropped > 0 && !toolCall && chunk.reason?.kind === "stop") {
      note("\u672C\u8F6E\u6709 DSML \u6807\u7B7E\u4E14\u65E0\u5DE5\u5177\u8C03\u7528\uFF0C\u6539\u5199\u4E3A\u53EF\u91CD\u8BD5\u9519\u8BEF\u4EA4\u7ED9\u5BBF\u4E3B\u91CD\u53D1");
      yield {
        type: "finish",
        reason: {
          kind: "error",
          failure: { message: RETRY_MESSAGE, code: "EMPTY_RESPONSE" }
        }
      };
      continue;
    }
    yield chunk;
  }
  if (stage === "probe" && stash !== null) {
    for (const held of stash) yield held;
  } else if (stage === "pass") {
    yield* drainTail({ type: "text-delta", index: openIndex });
  }
}

// test/dsml-guard.test.ts
var BAR = "\uFF5C";
var TAG_INVOKE = `</${BAR}${BAR}DSML${BAR}${BAR} invoke>`;
var TAG_CALLS = `</${BAR}${BAR}DSML${BAR}${BAR} calls>`;
var start = (index, blockType) => ({ type: "block-start", index, blockType });
var delta = (index, text) => ({ type: "text-delta", index, text });
var end = (index, block) => ({ type: "block-end", index, block });
var fin = (kind) => ({ type: "finish", reason: { kind } });
function streamOf(text, kind = "stop") {
  return [start(0, "text"), delta(0, text), end(0, { type: "text", text }), fin(kind)];
}
function streamOfSlices(slices, kind = "stop") {
  return [
    start(0, "text"),
    ...slices.map((text) => delta(0, text)),
    end(0, { type: "text", text: slices.join("") }),
    fin(kind)
  ];
}
async function run(chunks) {
  const out = [];
  async function* source() {
    for (const chunk of chunks) yield chunk;
  }
  for await (const chunk of filterDsmlStream(source(), () => {
  })) out.push(chunk);
  return out;
}
var emittedText = (chunks) => chunks.filter((c) => c.type === "text-delta").map((c) => c.text ?? "").join("");
var leakedTag = (chunks) => chunks.some(
  (c) => c.type === "text-delta" && hasControlMarker(c.text ?? "") || c.type === "block-end" && hasControlMarker(c.block?.text ?? "")
);
test("judgeOpening\uFF1A\u6B63\u6587\u7ACB\u5373\u653E\u884C", () => {
  assert.equal(judgeOpening("\u4F60\u597D"), "prose");
  assert.equal(judgeOpening(`  ${BAR}`), "prose");
});
test("judgeOpening\uFF1A\u6807\u7B7E\u524D\u7F00\u672A\u5B8C\u6574\u65F6\u7EE7\u7EED\u7B49", () => {
  assert.equal(judgeOpening(""), "wait");
  assert.equal(judgeOpening("  "), "wait");
  assert.equal(judgeOpening("<"), "wait");
  assert.equal(judgeOpening(`</${BAR}`), "wait");
  assert.equal(judgeOpening(`</${BAR}${BAR}DSML`), "wait");
  assert.equal(judgeOpening(`</${BAR}${BAR}DSML${BAR}${BAR}`), "tag");
});
test("judgeOpening\uFF1ADSML\u3001think \u4E0E\u5E8F\u5217\u5316\u63A7\u5236 token \u90FD\u8BA4", () => {
  assert.equal(judgeOpening(`</${BAR}DSML${BAR} invoke>`), "tag");
  assert.equal(judgeOpening("</||DSML|| invoke>"), "tag");
  assert.equal(judgeOpening("</think:6124c78e>"), "tag");
  assert.equal(judgeOpening("<think:6124c78e>"), "tag");
  assert.equal(judgeOpening("<\uFF5Cassistant\uFF5C>"), "tag");
  assert.equal(judgeOpening("<|im_start|>"), "tag");
});
test("hasControlMarker\uFF1A\u4EFB\u610F\u4F4D\u7F6E\u547D\u4E2D", () => {
  assert.equal(hasControlMarker(`\u8BF4\u5B8C\u4E86\u3002${TAG_INVOKE}`), true);
  assert.equal(hasControlMarker(`a
${TAG_CALLS}
b`), true);
  assert.equal(hasControlMarker("a < b\uFF0Cx | y || z"), false);
});
test("think \u6807\u8BB0\u4ECE\u6B63\u6587\u4E2D\u95F4\u5F00\u59CB\u65F6\uFF0C\u957F\u6807\u8BB0\u4E5F\u4E0D\u4F1A\u6F0F\u51FA\u524D\u7F00", async () => {
  const marker = `</think:${"a".repeat(80)}>`;
  const chunks = await run(streamOfSlices(["\u5148\u7ED9\u7ED3\u8BBA\u3002", marker.slice(0, 8), marker.slice(8)]));
  assert.equal(leakedTag(chunks), false);
  assert.equal(emittedText(chunks), "\u5148\u7ED9\u7ED3\u8BBA\u3002");
  assert.equal(chunks.at(-1).reason.failure.code, "EMPTY_RESPONSE");
});
test("think \u6807\u8BB0\u5206\u62C6\u5728\u591A\u4E2A\u589E\u91CF\u4E2D\u4ECD\u5B8C\u6574\u62E6\u622A", async () => {
  const chunks = await run(streamOfSlices(["\u56DE\u7B54 ", "</thi", "nk:", "6124", "c78e", "> \u5C3E\u90E8"]));
  assert.equal(leakedTag(chunks), false);
  assert.equal(emittedText(chunks), "\u56DE\u7B54 ");
  assert.equal(chunks.at(-1).reason.failure.code, "EMPTY_RESPONSE");
});
test("\u89D2\u8272\u4E0E\u6D88\u606F\u8FB9\u754C\u63A7\u5236 token \u90FD\u88AB\u62E6\u622A", async () => {
  for (const marker of ["<\uFF5Cassistant\uFF5C>", "<|im_start|>", "<\uFF5Cmeta_sep\uFF5C>analysis"]) {
    const chunks = await run(streamOf(`\u7ED3\u679C\uFF1A${marker}\u9690\u85CF\u5185\u5BB9`));
    assert.equal(leakedTag(chunks), false, marker);
    assert.equal(emittedText(chunks), "\u7ED3\u679C\uFF1A", marker);
    assert.equal(chunks.at(-1).reason.failure.code, "EMPTY_RESPONSE", marker);
  }
});
test("\u8F83\u957F\u63A7\u5236 token \u8DE8\u589E\u91CF\u65F6\u4E0D\u4F1A\u5148\u6CC4\u6F0F\u5F00\u5934", async () => {
  const marker = "<\uFF5Cbegin\u2581of\u2581sentence\uFF5C>";
  const chunks = await run(streamOfSlices(["\u56DE\u7B54\u5B8C\u6210\u3002", marker.slice(0, 8), marker.slice(8)]));
  assert.equal(leakedTag(chunks), false);
  assert.equal(emittedText(chunks), "\u56DE\u7B54\u5B8C\u6210\u3002");
  assert.equal(chunks.at(-1).reason.failure.code, "EMPTY_RESPONSE");
});
test("\u5E72\u51C0\u6B63\u6587\u539F\u6837\u901A\u8FC7\uFF0Cfinish \u4E0D\u52A8", async () => {
  const text = "\u7B54\u6848\u662F 42\uFF0Ca < b \u6210\u7ACB\u3002";
  const chunks = await run(streamOf(text));
  assert.equal(emittedText(chunks), text);
  assert.deepEqual(chunks.at(-1), fin("stop"));
  assert.equal(leakedTag(chunks), false);
});
test("\u6B63\u6587\u4E0D\u7B49\u6574\u5757\u6536\u5B8C\uFF1A\u5C3E\u90E8\u7A97\u53E3\u53EA\u538B\u6700\u540E\u51E0\u4E2A\u5B57\u7B26", async () => {
  const text = "\u957F".repeat(200);
  const chunks = await run(streamOfSlices([text.slice(0, 120), text.slice(120)]));
  const deltas = chunks.filter((c) => c.type === "text-delta");
  assert.ok(deltas.length >= 2, "\u5C3E\u90E8\u7A97\u53E3\u4E0D\u80FD\u6512\u4F4F\u6574\u5757");
  assert.equal(emittedText(chunks), text);
  assert.ok(deltas[0].text.length > 16, "\u7B2C\u4E00\u5E27\u5C31\u6D41\u51FA\u5927\u90E8\u5206\u5185\u5BB9");
});
test("\u6574\u5757\u7EAF\u6807\u7B7E\uFF1A\u5757\u6574\u4F53\u4E22\u5F03\uFF0Cfinish \u6539\u5199\u6210 EMPTY_RESPONSE", async () => {
  const chunks = await run(streamOf(`${TAG_INVOKE}
${TAG_CALLS}`));
  assert.equal(emittedText(chunks), "");
  assert.equal(chunks.some((c) => c.type === "block-start"), false);
  assert.equal(chunks.some((c) => c.type === "block-end"), false);
  assert.equal(chunks.at(-1).reason.kind, "error");
  assert.equal(chunks.at(-1).reason.failure.code, "EMPTY_RESPONSE");
});
test("\u6807\u7B7E\u62C6\u5728\u591A\u4E2A\u589E\u91CF\u91CC\u4E5F\u80FD\u8BA4\u51FA\u6765", async () => {
  const pieces = ["<", `/${BAR}`, `${BAR}DSML`, `${BAR}${BAR} invoke>`, "\n", TAG_CALLS];
  const chunks = await run(streamOfSlices(pieces));
  assert.equal(emittedText(chunks), "");
  assert.equal(chunks.at(-1).reason.failure.code, "EMPTY_RESPONSE");
});
test("\u6B63\u6587\u540E\u8DDF\u6807\u7B7E\uFF1A\u622A\u65AD\u6807\u7B7E\u3001\u4FDD\u7559\u6B63\u6587\u3001finish \u6539\u5199", async () => {
  const text = `\u6211\u5148\u770B\u4E0B\u65E5\u5FD7\u3002
${TAG_INVOKE}
${TAG_CALLS}`;
  const chunks = await run(streamOf(text));
  assert.equal(leakedTag(chunks), false);
  assert.equal(emittedText(chunks), "\u6211\u5148\u770B\u4E0B\u65E5\u5FD7\u3002\n");
  assert.equal(chunks.at(-1).reason.kind, "error");
  assert.equal(chunks.at(-1).reason.failure.code, "EMPTY_RESPONSE");
});
test("\u6B63\u6587\u540E\u6807\u7B7E\u62C6\u589E\u91CF\uFF1A\u7167\u6837\u622A\u65AD", async () => {
  const slices = ["\u5148\u770B ", "Chrome\u3002", "<", `/${BAR}${BAR}`, "DSML", `${BAR}${BAR} invoke>`];
  const chunks = await run(streamOfSlices(slices));
  assert.equal(leakedTag(chunks), false);
  assert.equal(emittedText(chunks), "\u5148\u770B Chrome\u3002");
  assert.equal(chunks.at(-1).reason.failure.code, "EMPTY_RESPONSE");
});
test("\u6807\u7B7E\u843D\u5728\u5C3E\u90E8\u7A97\u53E3\u5185\u4E5F\u8DD1\u4E0D\u6389", async () => {
  const text = `\u6B63\u6587\u6B63\u6587\u6B63\u6587\u6B63\u6587${TAG_INVOKE}`;
  const chunks = await run(streamOf(text));
  assert.equal(leakedTag(chunks), false);
  assert.ok(emittedText(chunks).startsWith("\u6B63\u6587\u6B63\u6587\u6B63\u6587\u6B63\u6587"));
  assert.equal(chunks.at(-1).reason.failure.code, "EMPTY_RESPONSE");
});
test("\u6807\u7B7E\u540E\u771F\u6709\u5DE5\u5177\u8C03\u7528\uFF1A\u53EA\u5265\u6807\u7B7E\uFF0Cfinish \u4FDD\u6301 tool-call", async () => {
  const chunks = await run([
    start(0, "text"),
    delta(0, "\u67E5\u4E00\u4E0B\u3002\n"),
    delta(0, `${TAG_INVOKE}
${TAG_CALLS}`),
    end(0, { type: "text", text: `\u67E5\u4E00\u4E0B\u3002
${TAG_INVOKE}
${TAG_CALLS}` }),
    start(1, "tool-call"),
    { type: "tool-call-delta", index: 1, id: "c1", name: "bash", argumentsDelta: "{}" },
    end(1, { type: "tool-call", id: "c1", name: "bash", arguments: "{}" }),
    fin("tool-call")
  ]);
  assert.equal(leakedTag(chunks), false);
  assert.equal(emittedText(chunks), "\u67E5\u4E00\u4E0B\u3002\n");
  assert.equal(chunks.some((c) => c.type === "block-start" && c.blockType === "tool-call"), true);
  assert.deepEqual(chunks.at(-1), fin("tool-call"));
});
test("\u88AB\u4E22\u5F03\u7684\u5757\u4E0D\u4F1A\u541E\u6389\u540E\u9762\u7684\u5DE5\u5177\u8C03\u7528", async () => {
  const chunks = await run([
    start(0, "text"),
    delta(0, TAG_CALLS),
    end(0, { type: "text", text: TAG_CALLS }),
    start(1, "tool-call"),
    { type: "tool-call-delta", index: 1, id: "c1", name: "bash", argumentsDelta: "{}" },
    end(1, { type: "tool-call", id: "c1", name: "bash", arguments: "{}" }),
    fin("tool-call")
  ]);
  assert.equal(emittedText(chunks), "");
  assert.deepEqual(chunks.at(-1), fin("tool-call"));
});
test("\u7EAF\u5DE5\u5177\u8C03\u7528\u6D41\u539F\u6837\u901A\u8FC7", async () => {
  const input = [
    start(0, "tool-call"),
    { type: "tool-call-delta", index: 0, id: "c1", name: "bash", argumentsDelta: "{}" },
    end(0, { type: "tool-call", id: "c1", name: "bash", arguments: "{}" }),
    fin("tool-call")
  ];
  assert.deepEqual(await run(input), input);
});
test("\u540C\u4E00\u8F6E\u591A\u4E2A\u6587\u672C\u5757\u5404\u81EA\u8FC7\u5B88\u536B", async () => {
  const chunks = await run([
    start(0, "text"),
    delta(0, "\u7B2C\u4E00\u5757\u5E72\u51C0"),
    end(0, { type: "text", text: "\u7B2C\u4E00\u5757\u5E72\u51C0" }),
    start(1, "text"),
    delta(1, "\u7B2C\u4E8C\u5757\u6F0F\u4E86 "),
    delta(1, TAG_CALLS),
    end(1, { type: "text", text: `\u7B2C\u4E8C\u5757\u6F0F\u4E86 ${TAG_CALLS}` }),
    fin("stop")
  ]);
  assert.equal(leakedTag(chunks), false);
  assert.equal(emittedText(chunks), "\u7B2C\u4E00\u5757\u5E72\u51C0\u7B2C\u4E8C\u5757\u6F0F\u4E86 ");
  assert.equal(chunks.at(-1).reason.failure.code, "EMPTY_RESPONSE");
});
test("\u6D41\u5728\u5757\u4E2D\u9014\u7ED3\u675F\uFF1A\u4E0D\u541E\u5DF2\u6536\u5230\u7684\u5185\u5BB9", async () => {
  const chunks = await run([start(0, "text"), delta(0, "\u534A\u622A\u56DE\u7B54")]);
  assert.equal(emittedText(chunks), "\u534A\u622A\u56DE\u7B54");
});
test("\u7EAF\u7A7A\u767D\u5757\u539F\u6837\u901A\u8FC7", async () => {
  const input = [start(0, "text"), delta(0, "\n"), end(0, { type: "text", text: "\n" }), fin("stop")];
  assert.deepEqual(await run(input), input);
});
test("\u5168\u6587\u53EA\u5728 block-end \u4E0A\uFF08\u65E0\u589E\u91CF\uFF09\uFF1A\u7167\u6837\u68C0\u67E5", async () => {
  const chunks = await run([start(0, "text"), end(0, { type: "text", text: `\u5B8C\u6210\u3002
${TAG_INVOKE}` }), fin("stop")]);
  assert.equal(leakedTag(chunks), false);
  assert.equal(chunks.some((c) => c.type === "block-end"), false);
  assert.equal(chunks.at(-1).reason.failure.code, "EMPTY_RESPONSE");
});
test("\u65E0\u589E\u91CF\u7684\u5E72\u51C0\u5757\u539F\u6837\u901A\u8FC7", async () => {
  const input = [start(0, "text"), end(0, { type: "text", text: "\u53EA\u6709 block-end \u7684\u6587\u672C" }), fin("stop")];
  assert.deepEqual(await run(input), input);
});
test("\u63A8\u7406\u5757\u7684 block-end \u665A\u4E8E\u6587\u672C\u5757\u5230\u8FBE\uFF1A\u4E0D\u6539\u5199\u3001\u4E0D\u590D\u5236\u6587\u672C", async () => {
  const reasoningEnd = end(0, { type: "reasoning", text: "\u5148\u60F3\u4E00\u60F3" });
  const chunks = await run([
    start(0, "reasoning"),
    { type: "reasoning-delta", index: 0, text: "\u5148\u60F3\u4E00\u60F3" },
    start(1, "text"),
    delta(1, "\u957F\u6B4C\u884C"),
    reasoningEnd,
    end(1, { type: "text", text: "\u957F\u6B4C\u884C" }),
    fin("stop")
  ]);
  assert.equal(emittedText(chunks), "\u957F\u6B4C\u884C");
  assert.deepEqual(chunks.filter((c) => c.type === "block-end"), [reasoningEnd, end(1, { type: "text", text: "\u957F\u6B4C\u884C" })]);
  assert.equal(chunks.filter((c) => c.type === "block-end" && c.block?.type === "text").length, 1);
});
test("\u6587\u672C\u5757\u672A\u6536\u5230\u589E\u91CF\u524D\uFF0C\u522B\u7684\u5757 block-end \u5148\u5230\u4E5F\u4E0D\u8BEF\u5224", async () => {
  const reasoningEnd = end(0, { type: "reasoning", text: "\u5148\u60F3\u4E00\u60F3" });
  const chunks = await run([
    start(0, "reasoning"),
    start(1, "text"),
    reasoningEnd,
    delta(1, "\u6B63\u6587"),
    end(1, { type: "text", text: "\u6B63\u6587" }),
    fin("stop")
  ]);
  assert.equal(emittedText(chunks), "\u6B63\u6587");
  assert.deepEqual(chunks.filter((c) => c.type === "block-end"), [reasoningEnd, end(1, { type: "text", text: "\u6B63\u6587" })]);
});
test("\u5168\u6587\u53EA\u5728 block-end \u4E0A\u7684\u5E72\u51C0\u957F\u6587\uFF1A\u4E0D\u5728 probe \u9636\u6BB5\u88AB\u8BEF\u541E", async () => {
  const input = [start(0, "text"), end(0, { type: "text", text: "\u8FD9\u662F\u4E00\u6BB5\u6CA1\u6709\u589E\u91CF\u7684\u5B8C\u6574\u56DE\u7B54\u3002" }), fin("stop")];
  assert.deepEqual(await run(input), input);
});
