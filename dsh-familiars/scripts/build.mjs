#!/usr/bin/env node
/* 构建 dsh-familiars：TypeScript 源码 -> 发布产物（产物路径与历史一致）。
 *  - src/client/entry.ts  -> client.js（esbuild bundle，外套宿主 __ModuleLoader__ 工厂壳）
 *  - src/server/*.ts      -> 根目录同名 .js（ESM，仅转译不打包）
 *  - src/pet-window/*.ts  -> pet-window/*.js（CommonJS，Electron 壳）
 *  - test/*.test.ts       -> test/*.test.js（node --test 直接跑产物）
 * 类型检查独立走 npm run typecheck（tsc --noEmit）。
 * 用法：node scripts/build.mjs [--check]（--check 只比对产物是否最新，不写盘） */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const check = process.argv.includes('--check')

/** 宿主只加载单文件 client：bundle 外面套与原手写版完全一致的工厂壳。 */
const CLIENT_BANNER = `window.__ModuleLoader__.load({
  id: 'dsh-familiars',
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
      outfile: 'client.js',
      banner: { js: CLIENT_BANNER },
      footer: { js: CLIENT_FOOTER },
    },
  },
  {
    name: 'server',
    options: {
      entryPoints: ['src/server/index.ts', 'src/server/dsml-guard.ts', 'src/server/restart-patch.ts', 'src/server/restart-watch.ts', 'src/server/year-report.ts', 'src/server/model-defaults.ts', 'src/server/balance.ts'],
      bundle: false,
      format: 'esm',
      platform: 'node',
      target: 'node18',
      outdir: '.',
      outbase: 'src/server',
    },
  },
  {
    name: 'pet-window',
    options: {
      entryPoints: ['src/pet-window/main.ts', 'src/pet-window/preload.ts'],
      bundle: false,
      format: 'cjs',
      platform: 'node',
      target: 'node18',
      outdir: 'pet-window',
      outbase: 'src/pet-window',
    },
  },
  {
    name: 'test',
    options: {
      entryPoints: ['test/dsml-guard.test.ts', 'test/year-report.test.ts', 'test/model-defaults.test.ts', 'test/balance.test.ts'],
      // 测试直接 import TS 源码并打包成自包含产物，避免引用根目录构建产物造成路径错位。
      bundle: true,
      format: 'esm',
      platform: 'node',
      target: 'node18',
      outdir: 'test',
      outbase: 'test',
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
      if (current === file.text) {
        console.log(`CHECK PASS：${rel} 与源码一致`)
      } else {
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
