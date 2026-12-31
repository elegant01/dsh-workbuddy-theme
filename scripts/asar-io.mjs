// 通用 asar 读写工具：提取/替换单文件（保持其它条目字节不变），只做最小头重写。
import fs from 'node:fs'

export function openAsar(asarPath) {
  const fd = fs.openSync(asarPath, 'r')
  const head = Buffer.alloc(16)
  fs.readSync(fd, head, 0, 16, 0)
  const headerSize = head.readUInt32LE(4)
  const jsonSize = head.readUInt32LE(12)
  const jb = Buffer.alloc(jsonSize)
  fs.readSync(fd, jb, 0, jsonSize, 16)
  const header = JSON.parse(jb.toString('utf8'))
  const dataStart = 8 + headerSize
  return { fd, head, header, jsonSize, dataStart, fileSize: fs.fstatSync(fd).size }
}

export function walkAsar(node, prefix = '', out = []) {
  for (const [name, child] of Object.entries(node.files || {})) {
    const full = prefix ? prefix + '/' + name : name
    if (child.files) walkAsar(child, full, out)
    else out.push({ path: full, entry: child })
  }
  return out
}

function toItems(header) {
  const list = []
  const visit = (node, prefix) => {
    for (const [name, child] of Object.entries(node.files || {})) {
      const full = prefix ? prefix + '/' + name : name
      if (child.files) visit(child, full)
      else list.push({ path: full, entry: child })
    }
  }
  visit(header, '')
  return list
}

/** 把 header 里的偏移按新数据顺序重写；返回 { buffer } 或抛错。 */
export function rebuildAsar(asarPath, replacements) {
  const { header, dataStart, fileSize } = openAsar(asarPath)
  const items = toItems(header)
  const index = new Map(items.map((it) => [it.path, it]))
  const src = fs.openSync(asarPath, 'r')
  const srcBuf = Buffer.alloc(fileSize - dataStart)
  fs.readSync(src, srcBuf, 0, srcBuf.length, dataStart)
  fs.closeSync(src)
  let offset = 0
  const parts = []
  for (const it of items) {
    const next = replacements.get(it.path)
    if (next !== undefined) {
      it.entry.offset = String(offset)
      it.entry.size = next.length
      delete it.entry.integrity
      parts.push(next)
      offset += next.length
    } else {
      const off = Number(it.entry.offset)
      const buf = srcBuf.subarray(off, off + it.entry.size)
      it.entry.offset = String(offset)
      parts.push(buf)
      offset += buf.length
    }
  }
  const json = Buffer.from(JSON.stringify(header), 'utf8')
  // asar 头：4 字节 pickle 大小 + 4 字节 payload 大小 + payload，对齐到 4 字节
  const aligned = 8 + json.length
  const pad = (4 - (aligned % 4)) % 4
  const headerBuf = Buffer.alloc(16 + json.length + pad)
  headerBuf.writeUInt32LE(4 + 4 + json.length + pad, 0)
  headerBuf.writeUInt32LE(headerBuf.length - 8, 4)
  headerBuf.writeUInt32LE(4 + json.length + pad, 8)
  headerBuf.writeUInt32LE(json.length, 12)
  json.copy(headerBuf, 16)
  return { buffer: Buffer.concat([headerBuf, ...parts]), items, index }
}

export function writeAsarAtomic(asarPath, outPath) {
  const tmp = outPath + '.tmp'
  fs.copyFileSync(asarPath, tmp)
  return tmp
}
