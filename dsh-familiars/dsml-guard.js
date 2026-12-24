const SEPARATORS = ["\uFF5C\uFF5C", "||", "\uFF5C", "|"];
const CONTROL_NAMES = [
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
const TOKEN_SEPARATORS = ["\uFF5C", "|"];
const CONTROL_HEADS = CONTROL_NAMES.flatMap(
  (name) => TOKEN_SEPARATORS.map((sep) => `<${sep}${name}`)
);
const TAG_HEADS = [
  ...SEPARATORS.flatMap((sep) => [`</${sep}DSML${sep}`, `<${sep}DSML${sep}`]),
  "</think:",
  "<think:",
  ...CONTROL_HEADS
];
const SEP_PATTERN = "(?:\uFF5C\uFF5C|\\|\\||\uFF5C|\\|)";
const TOKEN_SEP_PATTERN = "(?:\uFF5C|\\|)";
const CONTROL_PATTERN = `(?:${CONTROL_NAMES.join("|")})`;
const TAG_RE = new RegExp(
  `<\\/?(?:${SEP_PATTERN}DSML${SEP_PATTERN}|think:)|<${TOKEN_SEP_PATTERN}${CONTROL_PATTERN}(?=[\uFF5C|_>\u2581])`
);
const TAIL_HOLD = 16;
const RETRY_MESSAGE = "\u6A21\u578B\u8F93\u51FA\u4E86\u672A\u89E3\u6790\u7684\u5185\u90E8\u63A7\u5236\u6807\u8BB0\uFF0C\u672C\u8F6E\u65E0\u6548\u3002";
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
export {
  filterDsmlStream,
  hasControlMarker,
  judgeOpening
};
