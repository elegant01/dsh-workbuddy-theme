import { test } from 'node:test'
import assert from 'node:assert/strict'
import { judgeOpening, hasControlMarker, filterDsmlStream } from '../src/server/dsml-guard.js'

type TestChunk = {
  type: string
  index?: number
  blockType?: string
  text?: string
  block?: { type?: string; text?: string }
  reason?: { kind?: string; failure?: { code?: string } }
  [key: string]: unknown
}

const BAR = '｜'
const TAG_INVOKE = `</${BAR}${BAR}DSML${BAR}${BAR} invoke>`
const TAG_CALLS = `</${BAR}${BAR}DSML${BAR}${BAR} calls>`

const start = (index: number, blockType: string): TestChunk => ({ type: 'block-start', index, blockType })
const delta = (index: number, text: string): TestChunk => ({ type: 'text-delta', index, text })
const end = (index: number, block: TestChunk): TestChunk => ({ type: 'block-end', index, block })
const fin = (kind: string): TestChunk => ({ type: 'finish', reason: { kind } })

function streamOf(text: string, kind = 'stop'): TestChunk[] {
  return [start(0, 'text'), delta(0, text), end(0, { type: 'text', text }), fin(kind)]
}

function streamOfSlices(slices: string[], kind = 'stop'): TestChunk[] {
  return [
    start(0, 'text'),
    ...slices.map((text) => delta(0, text)),
    end(0, { type: 'text', text: slices.join('') }),
    fin(kind),
  ]
}

async function run(chunks: TestChunk[]): Promise<TestChunk[]> {
  const out: TestChunk[] = []
  async function* source(): AsyncGenerator<TestChunk> {
    for (const chunk of chunks) yield chunk
  }
  for await (const chunk of filterDsmlStream(source(), () => {})) out.push(chunk as TestChunk)
  return out
}

const emittedText = (chunks: TestChunk[]): string => chunks.filter((c) => c.type === 'text-delta').map((c) => c.text ?? '').join('')

const leakedTag = (chunks: TestChunk[]): boolean =>
  chunks.some(
    (c) =>
      (c.type === 'text-delta' && hasControlMarker(c.text ?? '')) ||
      (c.type === 'block-end' && hasControlMarker(c.block?.text ?? '')),
  )

test('judgeOpening：正文立即放行', () => {
  assert.equal(judgeOpening('你好'), 'prose')
  assert.equal(judgeOpening(`  ${BAR}`), 'prose')
})

test('judgeOpening：标签前缀未完整时继续等', () => {
  assert.equal(judgeOpening(''), 'wait')
  assert.equal(judgeOpening('  '), 'wait')
  assert.equal(judgeOpening('<'), 'wait')
  assert.equal(judgeOpening(`</${BAR}`), 'wait')
  assert.equal(judgeOpening(`</${BAR}${BAR}DSML`), 'wait')
  assert.equal(judgeOpening(`</${BAR}${BAR}DSML${BAR}${BAR}`), 'tag')
})

test('judgeOpening：DSML、think 与序列化控制 token 都认', () => {
  assert.equal(judgeOpening(`</${BAR}DSML${BAR} invoke>`), 'tag')
  assert.equal(judgeOpening('</||DSML|| invoke>'), 'tag')
  assert.equal(judgeOpening('</think:6124c78e>'), 'tag')
  assert.equal(judgeOpening('<think:6124c78e>'), 'tag')
  assert.equal(judgeOpening('<｜assistant｜>'), 'tag')
  assert.equal(judgeOpening('<|im_start|>'), 'tag')
})

test('hasControlMarker：任意位置命中', () => {
  assert.equal(hasControlMarker(`说完了。${TAG_INVOKE}`), true)
  assert.equal(hasControlMarker(`a\n${TAG_CALLS}\nb`), true)
  assert.equal(hasControlMarker('a < b，x | y || z'), false)
})

test('think 标记从正文中间开始时，长标记也不会漏出前缀', async () => {
  const marker = `</think:${'a'.repeat(80)}>`
  const chunks = await run(streamOfSlices(['先给结论。', marker.slice(0, 8), marker.slice(8)]))
  assert.equal(leakedTag(chunks), false)
  assert.equal(emittedText(chunks), '先给结论。')
  assert.equal(chunks.at(-1)!.reason!.failure!.code, 'EMPTY_RESPONSE')
})

test('think 标记分拆在多个增量中仍完整拦截', async () => {
  const chunks = await run(streamOfSlices(['回答 ', '</thi', 'nk:', '6124', 'c78e', '> 尾部']))
  assert.equal(leakedTag(chunks), false)
  assert.equal(emittedText(chunks), '回答 ')
  assert.equal(chunks.at(-1)!.reason!.failure!.code, 'EMPTY_RESPONSE')
})

test('角色与消息边界控制 token 都被拦截', async () => {
  for (const marker of ['<｜assistant｜>', '<|im_start|>', '<｜meta_sep｜>analysis']) {
    const chunks = await run(streamOf(`结果：${marker}隐藏内容`))
    assert.equal(leakedTag(chunks), false, marker)
    assert.equal(emittedText(chunks), '结果：', marker)
    assert.equal(chunks.at(-1)!.reason!.failure!.code, 'EMPTY_RESPONSE', marker)
  }
})

test('较长控制 token 跨增量时不会先泄漏开头', async () => {
  const marker = '<｜begin▁of▁sentence｜>'
  const chunks = await run(streamOfSlices(['回答完成。', marker.slice(0, 8), marker.slice(8)]))
  assert.equal(leakedTag(chunks), false)
  assert.equal(emittedText(chunks), '回答完成。')
  assert.equal(chunks.at(-1)!.reason!.failure!.code, 'EMPTY_RESPONSE')
})

test('干净正文原样通过，finish 不动', async () => {
  const text = '答案是 42，a < b 成立。'
  const chunks = await run(streamOf(text))
  assert.equal(emittedText(chunks), text)
  assert.deepEqual(chunks.at(-1), fin('stop'))
  assert.equal(leakedTag(chunks), false)
})

test('正文不等整块收完：尾部窗口只压最后几个字符', async () => {
  const text = '长'.repeat(200)
  const chunks = await run(streamOfSlices([text.slice(0, 120), text.slice(120)]))
  const deltas = chunks.filter((c) => c.type === 'text-delta')
  assert.ok(deltas.length >= 2, '尾部窗口不能攒住整块')
  assert.equal(emittedText(chunks), text)
  assert.ok(deltas[0]!.text!.length > 16, '第一帧就流出大部分内容')
})

test('整块纯标签：块整体丢弃，finish 改写成 EMPTY_RESPONSE', async () => {
  const chunks = await run(streamOf(`${TAG_INVOKE}\n${TAG_CALLS}`))
  assert.equal(emittedText(chunks), '')
  assert.equal(chunks.some((c) => c.type === 'block-start'), false)
  assert.equal(chunks.some((c) => c.type === 'block-end'), false)
  assert.equal(chunks.at(-1)!.reason!.kind, 'error')
  assert.equal(chunks.at(-1)!.reason!.failure!.code, 'EMPTY_RESPONSE')
})

test('标签拆在多个增量里也能认出来', async () => {
  const pieces = ['<', `/${BAR}`, `${BAR}DSML`, `${BAR}${BAR} invoke>`, '\n', TAG_CALLS]
  const chunks = await run(streamOfSlices(pieces))
  assert.equal(emittedText(chunks), '')
  assert.equal(chunks.at(-1)!.reason!.failure!.code, 'EMPTY_RESPONSE')
})

test('正文后跟标签：截断标签、保留正文、finish 改写', async () => {
  const text = `我先看下日志。\n${TAG_INVOKE}\n${TAG_CALLS}`
  const chunks = await run(streamOf(text))
  assert.equal(leakedTag(chunks), false)
  assert.equal(emittedText(chunks), '我先看下日志。\n')
  assert.equal(chunks.at(-1)!.reason!.kind, 'error')
  assert.equal(chunks.at(-1)!.reason!.failure!.code, 'EMPTY_RESPONSE')
})

test('正文后标签拆增量：照样截断', async () => {
  const slices = ['先看 ', 'Chrome。', '<', `/${BAR}${BAR}`, 'DSML', `${BAR}${BAR} invoke>`]
  const chunks = await run(streamOfSlices(slices))
  assert.equal(leakedTag(chunks), false)
  assert.equal(emittedText(chunks), '先看 Chrome。')
  assert.equal(chunks.at(-1)!.reason!.failure!.code, 'EMPTY_RESPONSE')
})

test('标签落在尾部窗口内也跑不掉', async () => {
  const text = `正文正文正文正文${TAG_INVOKE}`
  const chunks = await run(streamOf(text))
  assert.equal(leakedTag(chunks), false)
  assert.ok(emittedText(chunks).startsWith('正文正文正文正文'))
  assert.equal(chunks.at(-1)!.reason!.failure!.code, 'EMPTY_RESPONSE')
})

test('标签后真有工具调用：只剥标签，finish 保持 tool-call', async () => {
  const chunks = await run([
    start(0, 'text'),
    delta(0, '查一下。\n'),
    delta(0, `${TAG_INVOKE}\n${TAG_CALLS}`),
    end(0, { type: 'text', text: `查一下。\n${TAG_INVOKE}\n${TAG_CALLS}` }),
    start(1, 'tool-call'),
    { type: 'tool-call-delta', index: 1, id: 'c1', name: 'bash', argumentsDelta: '{}' },
    end(1, { type: 'tool-call', id: 'c1', name: 'bash', arguments: '{}' }),
    fin('tool-call'),
  ])
  assert.equal(leakedTag(chunks), false)
  assert.equal(emittedText(chunks), '查一下。\n')
  assert.equal(chunks.some((c) => c.type === 'block-start' && c.blockType === 'tool-call'), true)
  assert.deepEqual(chunks.at(-1), fin('tool-call'))
})

test('被丢弃的块不会吞掉后面的工具调用', async () => {
  const chunks = await run([
    start(0, 'text'),
    delta(0, TAG_CALLS),
    end(0, { type: 'text', text: TAG_CALLS }),
    start(1, 'tool-call'),
    { type: 'tool-call-delta', index: 1, id: 'c1', name: 'bash', argumentsDelta: '{}' },
    end(1, { type: 'tool-call', id: 'c1', name: 'bash', arguments: '{}' }),
    fin('tool-call'),
  ])
  assert.equal(emittedText(chunks), '')
  assert.deepEqual(chunks.at(-1), fin('tool-call'))
})

test('纯工具调用流原样通过', async () => {
  const input = [
    start(0, 'tool-call'),
    { type: 'tool-call-delta', index: 0, id: 'c1', name: 'bash', argumentsDelta: '{}' },
    end(0, { type: 'tool-call', id: 'c1', name: 'bash', arguments: '{}' }),
    fin('tool-call'),
  ]
  assert.deepEqual(await run(input), input)
})

test('同一轮多个文本块各自过守卫', async () => {
  const chunks = await run([
    start(0, 'text'),
    delta(0, '第一块干净'),
    end(0, { type: 'text', text: '第一块干净' }),
    start(1, 'text'),
    delta(1, '第二块漏了 '),
    delta(1, TAG_CALLS),
    end(1, { type: 'text', text: `第二块漏了 ${TAG_CALLS}` }),
    fin('stop'),
  ])
  assert.equal(leakedTag(chunks), false)
  assert.equal(emittedText(chunks), '第一块干净第二块漏了 ')
  assert.equal(chunks.at(-1)!.reason!.failure!.code, 'EMPTY_RESPONSE')
})

test('流在块中途结束：不吞已收到的内容', async () => {
  const chunks = await run([start(0, 'text'), delta(0, '半截回答')])
  assert.equal(emittedText(chunks), '半截回答')
})

test('纯空白块原样通过', async () => {
  const input = [start(0, 'text'), delta(0, '\n'), end(0, { type: 'text', text: '\n' }), fin('stop')]
  assert.deepEqual(await run(input), input)
})

test('全文只在 block-end 上（无增量）：照样检查', async () => {
  const chunks = await run([start(0, 'text'), end(0, { type: 'text', text: `完成。\n${TAG_INVOKE}` }), fin('stop')])
  assert.equal(leakedTag(chunks), false)
  assert.equal(chunks.some((c) => c.type === 'block-end'), false)
  assert.equal(chunks.at(-1)!.reason!.failure!.code, 'EMPTY_RESPONSE')
})

test('无增量的干净块原样通过', async () => {
  const input = [start(0, 'text'), end(0, { type: 'text', text: '只有 block-end 的文本' }), fin('stop')]
  assert.deepEqual(await run(input), input)
})

test('推理块的 block-end 晚于文本块到达：不改写、不复制文本', async () => {
  const reasoningEnd = end(0, { type: 'reasoning', text: '先想一想' })
  const chunks = await run([
    start(0, 'reasoning'),
    { type: 'reasoning-delta', index: 0, text: '先想一想' },
    start(1, 'text'),
    delta(1, '长歌行'),
    reasoningEnd,
    end(1, { type: 'text', text: '长歌行' }),
    fin('stop'),
  ])
  assert.equal(emittedText(chunks), '长歌行')
  assert.deepEqual(chunks.filter((c) => c.type === 'block-end'), [reasoningEnd, end(1, { type: 'text', text: '长歌行' })])
  assert.equal(chunks.filter((c) => c.type === 'block-end' && c.block?.type === 'text').length, 1)
})

test('文本块未收到增量前，别的块 block-end 先到也不误判', async () => {
  const reasoningEnd = end(0, { type: 'reasoning', text: '先想一想' })
  const chunks = await run([
    start(0, 'reasoning'),
    start(1, 'text'),
    reasoningEnd,
    delta(1, '正文'),
    end(1, { type: 'text', text: '正文' }),
    fin('stop'),
  ])
  assert.equal(emittedText(chunks), '正文')
  assert.deepEqual(chunks.filter((c) => c.type === 'block-end'), [reasoningEnd, end(1, { type: 'text', text: '正文' })])
})

test('全文只在 block-end 上的干净长文：不在 probe 阶段被误吞', async () => {
  const input = [start(0, 'text'), end(0, { type: 'text', text: '这是一段没有增量的完整回答。' }), fin('stop')]
  assert.deepEqual(await run(input), input)
})
