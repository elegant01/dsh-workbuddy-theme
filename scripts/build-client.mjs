#!/usr/bin/env node
/* 把 src/ 片段按文件名顺序拼接成单文件 client.js（宿主只加载单文件 client）。
 * 片段必须是连续有序的行区间切分；行为变化只能通过改片段内容实现，
 * build 本身不做任何变换。node scripts/build-client.mjs [--check] */
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(new URL('..', import.meta.url).pathname.replace(/^\/(\w:)/, '$1'))
const srcDir = path.join(root, 'src')
const fragments = fs.readdirSync(srcDir).filter((f) => f.endsWith('.js')).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
const joined = fragments.map((f) => fs.readFileSync(path.join(srcDir, f), 'utf8')).join('')
const outPath = path.join(root, 'client.js')

if (process.argv.includes('--check')) {
  const current = fs.readFileSync(outPath, 'utf8')
  if (current === joined) { console.log('CHECK PASS：src/ 重组与 client.js 逐字节一致'); process.exit(0) }
  console.error('CHECK FAIL：src/ 重组结果与 client.js 不一致')
  process.exit(1)
}
fs.writeFileSync(outPath, joined)
console.log('build OK：', fragments.join(' + '), '->', 'client.js', joined.length, 'bytes')
