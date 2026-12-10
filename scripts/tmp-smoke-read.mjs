#!/usr/bin/env node
import fs from 'node:fs'
const html = fs.readFileSync(process.argv[2], 'utf8')
const m = html.match(/<pre id="out">([\s\S]*?)<\/pre>/)
if (!m) { console.log('NO-OUT'); process.exit(1) }
console.log(m[1])
