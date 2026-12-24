// dsh-familiars — DSML 泄漏守卫（宿主端，node）。
//
// 一些 OpenAI 兼容网关（第三方中转、企业网关）转发 DeepSeek 的工具调用时
// 解析失败，会把 DSML 控制标签当普通文本吐出来：
//
//     </｜｜DSML｜｜ invoke>
//     </｜｜DSML｜｜ calls>
//
// 宿主收到的是正常 stop：这一轮静默结束，带标签的消息还会写进会话历史，
// 之后每次请求都带着它，模型跟着模仿，泄漏一路延续。泄漏有两种形状：
//   - 整个文本块只有标签（模型直接调工具，没有正文）；
//   - 正文后面跟标签（模型先说一句「我看看……」再调工具，网关只在
//     工具调用那部分解析失败）——块开头看着完全正常，最容易漏。
//
// 本模块包在 llm/stream 外面，按块处理：
//   1. 文本块开头先扣住，判出「正文 / 泄漏」之前不外发；
//   2. 判定为正文后按尾部窗口外流：始终压住最后 TAIL_HOLD 个字符
//     （比最长标签前缀长），标签拆在多个增量里也不会提前漏出去，
//     正文照常逐字流式显示；
//   3. 块内任何位置检出标签：该块剩余内容不再外发、block-end 丢弃，
//      标签进不了会话；
//   4. 整轮没有工具调用时，把结尾的 finish(stop) 改写成
//      error(EMPTY_RESPONSE)——宿主重试插件默认把它当可重试错误，
//      自动重发请求；重试是干净的新请求，脏消息不进历史；
//   5. 标签后面真有工具调用（finish 是 tool-call）时不动 finish，
//      只剥标签，工具照跑。
//
// 只看文本块，推理块不检查；不解析标签内部结构、不改写正文语义。
// 代价：命中标签时正文末尾最多 TAIL_HOLD 个字符被一起丢掉——
// 那一轮本来就要重试，重试成功后是新文本，不影响结果。

// 宿主 LLM chunk 由各适配器动态生成，字段形状不固定。
type LlmChunk = any

/* 实测出现过的分隔写法：全角双竖线最常见，单竖线和 ASCII 是同一协议的不同序列化。 */
const SEPARATORS = ['｜｜', '||', '｜', '|']

/* 只可能来自泄漏控制语法的开头片段（开标签与闭标签两种）。 */
const CONTROL_NAMES = [
  'begin▁of▁sentence', 'end▁of▁sentence', 'separator',
  'assistant', 'user', 'system', 'im_start', 'im_sep', 'im_end',
  'meta_sep', 'meta_start', 'fim_prefix', 'fim_middle', 'fim_suffix',
  'ghissue', 'ghreview', 'ghcontrol', 'ghci', 'python', 'jupyter',
]
const TOKEN_SEPARATORS = ['｜', '|']
const CONTROL_HEADS = CONTROL_NAMES.flatMap((name) =>
  TOKEN_SEPARATORS.map((sep) => `<${sep}${name}`),
)

/* 开始片段覆盖 DSML、think 带编号形式，以及已知的模型序列化控制 token。 */
const TAG_HEADS = [
  ...SEPARATORS.flatMap((sep) => [`</${sep}DSML${sep}`, `<${sep}DSML${sep}`]),
  '</think:', '<think:',
  ...CONTROL_HEADS,
]

const SEP_PATTERN = '(?:｜｜|\\|\\||｜|\\|)'
const TOKEN_SEP_PATTERN = '(?:｜|\\|)'
const CONTROL_PATTERN = `(?:${CONTROL_NAMES.join('|')})`
const TAG_RE = new RegExp(
  `<\\/?(?:${SEP_PATTERN}DSML${SEP_PATTERN}|think:)|<${TOKEN_SEP_PATTERN}${CONTROL_PATTERN}(?=[｜|_>▁])`,
)

/* 流式外发时压住的尾部字符数：必须长于最长标签前缀，跨增量才拦得住。 */
const TAIL_HOLD = 16

const RETRY_MESSAGE =
  '模型输出了未解析的内部控制标记，本轮无效。'

/**
 * 判定一段文本块开头属于哪一类。
 * 返回 'wait'（还判不出，继续等增量）/ 'prose'（正常正文）/ 'tag'（泄漏标签）。
 */
export function judgeOpening(text: string): 'wait' | 'prose' | 'tag' {
  const head = text.replace(/^\s+/, '')
  if (head === '') return 'wait'
  for (const tag of TAG_HEADS) {
    if (head.startsWith(tag)) return 'tag'
  }
  // 增量可能正好切在标签中间（如先来个 "<" 再来 "/｜"）：仍是任一标签前缀的前缀就继续等
  for (const tag of TAG_HEADS) {
    if (tag.startsWith(head)) return 'wait'
  }
  return 'prose'
}

/** 文本里任何位置带 DSML 标签。 */
export function hasControlMarker(text: string): boolean {
  return TAG_RE.test(text)
}

/** block-end 自带的整块文本里带标签（有的适配器不发增量，全文只在 block-end 上）。 */
function endCarriesTag(chunk: LlmChunk): boolean {
  const block = chunk.block
  return block !== null && typeof block === 'object' && block.type === 'text' && hasControlMarker(block.text ?? '')
}

function joinedDeltas(chunks: LlmChunk[]): string {
  let out = ''
  for (const chunk of chunks) {
    if (chunk.type === 'text-delta') out += chunk.text
  }
  return out
}

/**
 * 包一层原始 LLM chunk 流：剥掉泄漏的 DSML 标签块，必要时把 finish 改写成可重试错误。
 *
 * @param {AsyncIterable<any>} source
 * @param {(message: string) => void} [onNote] 命中丢弃时的提示（日志用，不许影响请求）
 */
export async function* filterDsmlStream(
  source: AsyncIterable<LlmChunk>,
  onNote?: (message: string) => void,
): AsyncGenerator<LlmChunk, void, unknown> {
  /* stage：'free' 块外 | 'probe' 块头判定中 | 'pass' 正文外发中 | 'void' 丢弃中 */
  let stage: 'free' | 'probe' | 'pass' | 'void' = 'free'
  /** probe 阶段攒下的块内 chunk。 */
  let stash: LlmChunk[] | null = null
  /** 已压住未外发的尾部窗口。 */
  let tail = ''
  /** 本块已外发的正文，block-end 重写时保持诚实。 */
  let sent = ''
  /** 当前打开的文本块 index。 */
  let openIndex: number | undefined
  /** 本轮因标签丢弃的块数。 */
  let dropped = 0
  /** 有工具调用到达客户端，本轮可用。 */
  let toolCall = false

  const note = (message: string): void => {
    if (typeof onNote === 'function') onNote(message)
  }

  const send = function* (chunk: LlmChunk): Generator<LlmChunk, void, unknown> {
    sent += chunk.text
    yield chunk
  }

  const drainTail = function* (template: LlmChunk): Generator<LlmChunk, void, unknown> {
    if (tail === '') return
    const text = tail
    tail = ''
    yield* send({ ...template, text })
  }

  const resetBlock = function* (): Generator<never, void, unknown> {
    stage = 'free'
    stash = null
    tail = ''
    sent = ''
    openIndex = undefined
  }

  /* 正文经尾部窗口外发；检出标签立即截断本块。 */
  const feedText = function* (template: LlmChunk, text: string): Generator<LlmChunk, void, unknown> {
    tail += text
    const hit = TAG_RE.exec(tail)
    if (hit !== null) {
      const keep = tail.slice(0, hit.index)
      tail = ''
      dropped += 1
      stage = 'void'
      if (keep !== '') yield* send({ ...template, text: keep })
      note('丢弃带 DSML 标签的文本块')
      return
    }
    const cut = Math.max(0, tail.length - TAIL_HOLD)
    if (cut === 0) return
    const out = tail.slice(0, cut)
    tail = tail.slice(cut)
    yield* send({ ...template, text: out })
  }

  for await (const chunk of source) {
    if (chunk === null || typeof chunk !== 'object') {
      yield chunk
      continue
    }

    if (chunk.type === 'block-start' && chunk.blockType === 'tool-call') toolCall = true

    if (chunk.type === 'block-start' && chunk.blockType === 'text') {
      stage = 'probe'
      stash = [chunk]
      tail = ''
      sent = ''
      openIndex = chunk.index
      continue
    }

    if (stage === 'probe') {
      if (chunk.type === 'text-delta') {
        if (chunk.index !== openIndex) { yield chunk; continue }
        stash!.push(chunk)
        const verdict = judgeOpening(joinedDeltas(stash!))
        if (verdict === 'wait') continue
        const held = stash!
        stash = null
        if (verdict === 'tag') {
          stage = 'void'
          dropped += 1
          note('丢弃整块 DSML 标签')
          continue
        }
        stage = 'pass'
        yield held[0]
        yield* feedText(chunk, joinedDeltas(held))
        continue
      }

      if (chunk.type === 'block-end') {
        // 别的块（例如文本之前先开的推理块）收尾：原样放行，继续等本块。
        if (chunk.index !== openIndex) { yield chunk; continue }
        // 没有增量、全文在 block-end 上的适配器，也要在这里检查
        if (endCarriesTag(chunk)) {
          dropped += 1
          note('丢弃带 DSML 标签的文本块')
          yield* resetBlock()
          continue
        }
        // 纯空白块：无可判定，原样放行
        for (const held of stash!) yield held
        yield chunk
        yield* resetBlock()
        continue
      }

      // 其他带索引的外来块 chunk：原样放行，不打断当前文本块判定
      if (chunk.index !== undefined && chunk.index !== openIndex) { yield chunk; continue }

      // 无索引的控制 chunk（finish / usage 等）：块原样放行，再走常规处理
      for (const held of stash!) yield held
      yield* resetBlock()
    }

    if (stage === 'pass') {
      if (chunk.type === 'text-delta') {
        if (chunk.index !== openIndex) { yield chunk; continue }
        yield* feedText(chunk, chunk.text)
        continue
      }
      if (chunk.type === 'block-end') {
        if (chunk.index !== openIndex) { yield chunk; continue }
        if (endCarriesTag(chunk)) {
          // 最终文本带着增量里没出现过的标签
          tail = ''
          dropped += 1
          note('丢弃带 DSML 标签的文本块')
          yield* resetBlock()
          continue
        }
        yield* drainTail({ type: 'text-delta', index: openIndex })
        yield { ...chunk, block: { type: 'text', text: sent } }
        yield* resetBlock()
        continue
      }
      if (chunk.index !== undefined && chunk.index !== openIndex) { yield chunk; continue }
      yield* drainTail({ type: 'text-delta', index: openIndex })
      yield* resetBlock()
    }

    if (stage === 'void') {
      if (chunk.type === 'text-delta') {
        if (chunk.index !== openIndex) yield chunk
        continue
      }
      if (chunk.type === 'block-end') {
        if (chunk.index !== openIndex) { yield chunk; continue }
        yield* resetBlock()
        continue
      }
      if (chunk.index !== undefined && chunk.index !== openIndex) { yield chunk; continue }
      yield* resetBlock()
    }

    if (chunk.type === 'finish' && dropped > 0 && !toolCall && chunk.reason?.kind === 'stop') {
      note('本轮有 DSML 标签且无工具调用，改写为可重试错误交给宿主重发')
      yield {
        type: 'finish',
        reason: {
          kind: 'error',
          failure: { message: RETRY_MESSAGE, code: 'EMPTY_RESPONSE' },
        },
      }
      continue
    }

    yield chunk
  }

  // 流在块中途结束：绝不静默吞内容
  if (stage === 'probe' && stash !== null) {
    for (const held of stash) yield held
  } else if (stage === 'pass') {
    yield* drainTail({ type: 'text-delta', index: openIndex })
  }
}
