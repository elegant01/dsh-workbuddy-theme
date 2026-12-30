#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const check = process.argv.includes('--check')

const CLIENT_BANNER = `window.__ModuleLoader__.load({
  id: 'dsh-workbuddy-theme',
  factory(require) {
    var module = { exports: {} }
    var exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })
`
const CLIENT_FOOTER = `    return module.exports
  },
})`

const targets = [
  {
    name: 'client',
    options: {
      entryPoints: ['src/client/entry.ts'],
      bundle: true,
      format: 'cjs',
      platform: 'browser',
      target: 'es2022',
      external: ['react'],
      outfile: 'client.js',
      banner: { js: CLIENT_BANNER },
      footer: { js: CLIENT_FOOTER },
    },
  },
  {
    name: 'server',
    options: {
      entryPoints: ['src/server/index.ts'],
      bundle: false,
      format: 'esm',
      platform: 'node',
      target: 'node18',
      outfile: 'index.js',
    },
  },
]

let failed = false
for (const { name, options } of targets) {
  const result = await build({ ...options, absWorkingDir: root, write: false, logLevel: 'silent' })
  for (const file of result.outputFiles) {
    const rel = path.relative(root, file.path)
    if (check) {
      const current = fs.existsSync(file.path) ? fs.readFileSync(file.path, 'utf8') : null
      if (current === file.text) console.log(`CHECK PASS：${rel} 与源码一致`)
      else {
        console.error(`CHECK FAIL：${rel} 不是最新构建产物`)
        failed = true
      }
    } else {
      fs.writeFileSync(file.path, file.contents)
      console.log(`build OK：${name} -> ${rel} (${file.contents.length} bytes)`)
    }
  }
}
if (failed) process.exit(1)
