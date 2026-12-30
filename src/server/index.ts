// dsh-workbuddy-theme — 宿主端（node）。
//
// 效果全在 client.js：主题通过宿主公开的 ctx.theme.overrideTokens()
// 叠加一层令牌覆盖（配色 + 字体），再注入一段只描述结构细节的 CSS。
// 宿主端做两件事：
//   1. 可选字体：客户端开启时，把仓库/CDN 上的 HarmonyOS Sans SC 拉一次到 profile 私有目录；
//   2. 设置页页脚的版本号/仓库地址；
//   3. 启动加载页的注入行（铺色 + 启动动画）。
// 宠物/用量/增强/活动等接口已迁往独立包 dsh-familiars。
import { mkdir, readFile, rename, stat, unlink, writeFile } from 'node:fs/promises'
import type { Stats } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

type Dispose = () => void
type RouteHandler = (req: IncomingMessage, res: ServerResponse) => void

interface WebServer {
  register(route: { kind: 'prefix'; path: string; handler: RouteHandler }): Dispose | void
}

interface ThemeContext {
  get(name: string): unknown
  on?(event: 'webserver/index-inject', listener: (table: unknown) => void): Dispose
  effect?(fn: () => Dispose, label: string): void
}

interface PluginManager {
  installBundle(name: string, options: { enabled: boolean; registry: string }): Promise<{
    application?: string
    target?: string
    error?: unknown
  }>
}

interface SessionController {
  create(options: { sessionId: string; cwd: string; agentPreset?: string }): Promise<{ sessionId: string }>
}

interface WorkspaceRegistry {
  list(): Array<{
    sessionIds?: string[]
    detachSession?(sessionId: string): Promise<void>
  }>
}

interface PluginMeta {
  name: string
  version: string
  repo: string
  homepage: string
}

function errorMessage(error: unknown): string {
  const value = error as { message?: unknown } | null | undefined
  return String(value?.message ?? error)
}

export const name = 'dsh-workbuddy-theme'
/* 只硬依赖 webServer；sessionController / workspaceRegistry 按需 ctx.get，
   低版本宿主缺这两个服务时主题照常加载，仅无工作区独立会话功能降级不可用。 */
export const inject = ['webServer']

/* ---- 按需字体：不随 npm 包分发，首次开启时由宿主端下载到 profile 私有目录 ---- */
const FONT_BASE = '/dsh-workbuddy-theme/font'
const FONT_FILE = 'harmonyos-sc-regular.woff2'
const FONT_MIN_BYTES = 64 * 1024
const FONT_MAX_BYTES = 24 * 1024 * 1024
const FONT_FETCH_TIMEOUT_MS = 20_000
/* 首选国内 AtomGit（GitCode 内核，raw 预览被禁用、走 API 直链），境外源依次兜底。 */
const FONT_SOURCES = [
  `https://api.gitcode.com/api/v5/repos/elegant001/dsh-workbuddy-theme-assets/raw/${FONT_FILE}?ref=main`,
  `https://cdn.jsdelivr.net/gh/elegant01/dsh-workbuddy-theme@main/assets/${FONT_FILE}`,
  `https://fastly.jsdelivr.net/gh/elegant01/dsh-workbuddy-theme@main/assets/${FONT_FILE}`,
  `https://raw.githubusercontent.com/elegant01/dsh-workbuddy-theme/main/assets/${FONT_FILE}`,
]

function fontDir(ctx: ThemeContext): string {
  let root: string | undefined
  try {
    const profile = ctx.get('profileContext') as { dir?: string } | null | undefined
    root = profile?.dir
  } catch { /* profileContext 未注入 */ }
  if (!root) root = join(homedir(), '.dsh', 'profiles', 'desktop')
  return join(root, 'data', 'dsh-workbuddy-theme', 'fonts')
}

async function fontState(ctx: ThemeContext): Promise<{ present: boolean; bytes: number }> {
  const path = join(fontDir(ctx), FONT_FILE)
  try {
    const info = await stat(path)
    return { present: info.isFile() && info.size >= FONT_MIN_BYTES, bytes: info.isFile() ? info.size : 0 }
  } catch {
    return { present: false, bytes: 0 }
  }
}

/** 从仓库/CDN 拉字体到 profile 私有目录。只在用户开启且本机未装时调用。 */
async function downloadFont(ctx: ThemeContext): Promise<{ bytes: number }> {
  let bytes: Buffer | null = null
  let lastError: string | null = null
  for (const url of FONT_SOURCES) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(FONT_FETCH_TIMEOUT_MS) })
      if (!response.ok) {
        lastError = `HTTP ${response.status}`
        continue
      }
      const buf = Buffer.from(await response.arrayBuffer())
      if (buf.length < FONT_MIN_BYTES || buf.length > FONT_MAX_BYTES) {
        lastError = `unexpected size ${buf.length}`
        continue
      }
      if (buf.subarray(0, 4).toString('latin1') !== 'wOF2') {
        lastError = 'not a woff2 file'
        continue
      }
      bytes = buf
      break
    } catch (error) {
      lastError = errorMessage(error)
    }
  }
  if (bytes === null) {
    throw Object.assign(new Error(`font download failed: ${lastError ?? 'no source'}`), { code: 'download_failed' })
  }
  const dir = fontDir(ctx)
  await mkdir(dir, { recursive: true })
  const target = join(dir, FONT_FILE)
  // 唯一临时名：两个窗口同时点「开」时不会互相覆盖。
  const tmp = `${target}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp`
  try {
    await writeFile(tmp, bytes)
    await rename(tmp, target)
  } catch (error) {
    await unlink(tmp).catch(() => {})
    throw error
  }
  return { bytes: bytes.length }
}

/* ---- 设置页页脚：版本号/仓库地址直接读插件自己的 package.json，
   发布新版本后不用再手工同步任何常量。 ---- */
const META_BASE = '/dsh-workbuddy-theme/meta'
const FAMILIARS_API = '/dsh-workbuddy-theme/familiars'
const PLUGIN_META_URL = new URL('./package.json', import.meta.url)
let pluginMetaCache: PluginMeta | null = null
async function pluginMeta(): Promise<PluginMeta> {
  if (pluginMetaCache !== null) return pluginMetaCache
  try {
    const pkg = JSON.parse(await readFile(PLUGIN_META_URL, 'utf8')) as {
      name?: unknown
      version?: unknown
      repository?: { url?: unknown }
      homepage?: unknown
    }
    pluginMetaCache = {
      name: String(pkg.name ?? 'dsh-workbuddy-theme'),
      version: String(pkg.version ?? ''),
      repo: String(pkg.repository?.url ?? '').replace(/^git\+/, '').replace(/\.git$/, ''),
      homepage: String(pkg.homepage ?? ''),
    }
  } catch {
    pluginMetaCache = { name: 'dsh-workbuddy-theme', version: '', repo: '', homepage: '' }
  }
  return pluginMetaCache
}

/* ---- 启动加载页 ----
   宿主在客户端插件加载之前就渲染了 boot 屏（[data-dsh-boot]），主题的令牌/结构样式
   那时还挂不上，只能走宿主的 index-inject 注入表提前铺色。两层：
   1) 兜底：把 boot 卡片的令牌换成主题色（开关关掉「启动动画」时就是这一层）；
   2) 启动动画：整页 SVG（光场 + 星芒 + 涟漪 + 尘点）盖住宿主加载页，
      只在宿主转圈存在时显示；加载失败没有转圈，自动让位给宿主自己的报错界面。
   颜色与 client.js 的 SKIN_PRESETS / STATIC_TOKENS 一致：无皮肤用交互色档，
   选了皮肤用皮肤画布与主色（皮肤只做浅色）；深色整体回落宿主暗色 + 薄荷绿。 */
const BOOT_STYLE = `
html[data-dsh-wb-boot]{
  --wb-boot-canvas:#ffffff;
  --wb-boot-label:#1a1a1a;
  --wb-boot-label-weak:#5c5c5c;
  --wb-boot-ring:#e6e6e6;
  --wb-boot-accent:#00c29a;
  --wb-boot-accent-2:#5E67FA;
  --wb-boot-blob-a:.08;
  --wb-boot-blob-b:.06;
  --wb-boot-blob-c:.04;
}
html[data-dsh-wb-boot][data-dsh-wb-boot-accent="indigo"]{--wb-boot-accent:#4f6ef7}
html[data-dsh-wb-boot][data-dsh-wb-boot-accent="amber"]{--wb-boot-accent:#d97706;--wb-boot-accent-2:#d97706}
html[data-dsh-wb-boot][data-dsh-wb-boot-skin="purple"]{--wb-boot-canvas:#F7FAFF;--wb-boot-label:#05082ee6;--wb-boot-label-weak:#05082e80;--wb-boot-ring:#e0eafe;--wb-boot-accent:#5E67FA;--wb-boot-accent-2:#5E67FA}
html[data-dsh-wb-boot][data-dsh-wb-boot-skin="qqblue"]{--wb-boot-canvas:#f7fcff;--wb-boot-label:#06263ce6;--wb-boot-label-weak:#06263c80;--wb-boot-ring:#e0f2fe;--wb-boot-accent:#0099ff;--wb-boot-accent-2:#0099ff}
html[data-dsh-wb-boot][data-dsh-wb-boot-skin="blue-video-fallback"]{--wb-boot-canvas:#f5f9ff;--wb-boot-label:#001f4fe6;--wb-boot-label-weak:#001f4f80;--wb-boot-ring:#dce8ff;--wb-boot-accent:#3a66ac;--wb-boot-accent-2:#3a66ac}
html[data-dsh-wb-boot][data-dsh-wb-boot-skin="green"]{--wb-boot-canvas:#f6f8f5;--wb-boot-label:#12261ae6;--wb-boot-label-weak:#12261a80;--wb-boot-ring:#dce7dd;--wb-boot-accent:#3c8c4e}
html[data-dsh-wb-boot][data-dsh-wb-boot-skin="mint"]{--wb-boot-canvas:#F8FDFF;--wb-boot-label:#00232ce6;--wb-boot-label-weak:#00232c80;--wb-boot-ring:#d5eef4;--wb-boot-accent:#194253;--wb-boot-accent-2:#194253}
html[data-dsh-wb-boot]:has(body[data-ds-dark-theme]){
  --wb-boot-canvas:#141518;
  --wb-boot-label:#ffffffeb;
  --wb-boot-label-weak:#ffffff73;
  --wb-boot-ring:#2a2c31;
  --wb-boot-accent:#2dd4b0;
  --wb-boot-accent-2:#5E67FA;
  --wb-boot-blob-a:.08;
  --wb-boot-blob-b:.07;
  --wb-boot-blob-c:.06;
}
html[data-dsh-wb-boot]:has(body[data-ds-dark-theme])[data-dsh-wb-boot-accent="indigo"]{--wb-boot-accent:#8b9dfc}
html[data-dsh-wb-boot]:has(body[data-ds-dark-theme])[data-dsh-wb-boot-accent="amber"]{--wb-boot-accent:#f0a04b}
/* 兜底层：boot 卡片令牌跟主题走。令牌写在卡片上，卡片移除后不污染正常界面。 */
html[data-dsh-wb-boot] [data-dsh-boot]{
  --dsw-alias-bg-base:var(--wb-boot-canvas);
  --dsw-alias-label-primary:var(--wb-boot-label);
  --dsw-alias-label-tertiary:var(--wb-boot-label-weak);
  --dsw-alias-border-l2:var(--wb-boot-ring);
  --dsw-alias-brand-primary:var(--wb-boot-accent);
}
html[data-dsh-wb-boot] [data-dsh-boot] > div > div:first-child{
  font-size:13px;
  line-height:20px;
  letter-spacing:.16em;
}
html[data-dsh-wb-boot] [data-dsh-boot-spinner]{
  width:18px;
  height:18px;
  box-shadow:0 0 0 5px color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, transparent);
}
/* 宿主这行提示写死英文、不跟中文界面；中文环境换成同义短句（失败态没有转圈，不受影响）。 */
html[data-dsh-wb-boot][data-dsh-wb-boot-lang="zh"] [data-dsh-boot]:has([data-dsh-boot-spinner]) > div > div:last-child{font-size:0}
html[data-dsh-wb-boot][data-dsh-wb-boot-lang="zh"] [data-dsh-boot]:has([data-dsh-boot-spinner]) > div > div:last-child::after{content:'正在加载…';font-size:11px;line-height:16px}
/* 启动动画（整页 SVG）：开关打开且宿主还在转圈时覆盖加载页；
   boot 屏移除后引导页（onboarding）拉设置的「正在加载设置…」也一并盖住，
   属性由 BOOT_SCRIPT 探测挂/撤。 */
.wb-boot-splash{display:none;position:fixed;inset:0;z-index:2147483000;pointer-events:none;background:var(--wb-boot-canvas)}
html[data-dsh-wb-boot][data-dsh-wb-boot-splash] body:has([data-dsh-boot-spinner]) .wb-boot-splash,
html[data-dsh-wb-boot][data-dsh-wb-boot-splash][data-dsh-wb-boot-onboarding] .wb-boot-splash{display:block}
.wb-boot-splash-art{width:100%;height:100%}
.wb-boot-splash-art > svg{display:block;width:100%;height:100%}
.wb-boot-splash .wb-boot-hint{display:none;position:absolute;left:0;right:0;top:57.6%;text-align:center;font-size:14px;line-height:20px;color:var(--wb-boot-label-weak);letter-spacing:.02em}
.wb-boot-splash.wb-boot-splash-custom .wb-boot-hint{display:block}
.wb-boot-splash .ws-hint{font-size:14px;fill:var(--wb-boot-label-weak);letter-spacing:.02em}
.wb-boot-splash .ws-mark-a{stop-color:color-mix(in srgb, var(--wb-boot-accent) 62%, #ffffff)}
.wb-boot-splash .ws-mark-b{stop-color:var(--wb-boot-accent)}
html[data-dsh-wb-boot-lang="zh"] .wb-boot-splash .ws-hint-en{display:none}
html:not([data-dsh-wb-boot-lang="zh"]) .wb-boot-splash .ws-hint-zh{display:none}
.wb-boot-splash .ws-blob{transform-box:fill-box;transform-origin:center;will-change:transform}
.wb-boot-splash .ws-b1{animation:wbSplashD1 24s ease-in-out infinite}
.wb-boot-splash .ws-b2{animation:wbSplashD2 28s ease-in-out infinite}
.wb-boot-splash .ws-b3{animation:wbSplashD3 20s ease-in-out infinite}
@keyframes wbSplashD1{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(64px,42px) scale(1.07)}}
@keyframes wbSplashD2{0%,100%{transform:translate(0,0) scale(1.03)}50%{transform:translate(-72px,-50px) scale(.97)}}
@keyframes wbSplashD3{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(-40px,54px) scale(1.1)}}
.wb-boot-splash .ws-star{transform-box:fill-box;transform-origin:center;animation:wbSplashBreathe 1.9s ease-in-out infinite,wbSplashDrift 22s linear infinite;filter:drop-shadow(0 0 14px color-mix(in srgb, var(--wb-boot-accent) 38%, transparent))}
@keyframes wbSplashBreathe{0%,100%{transform:scale(.94)}50%{transform:scale(1.05)}}
@keyframes wbSplashDrift{to{transform:rotate(360deg)}}
.wb-boot-splash .ws-ripple{fill:none;stroke:color-mix(in srgb, var(--wb-boot-accent) 55%, transparent);stroke-width:1.2;transform-box:fill-box;transform-origin:center;opacity:0;animation:wbSplashRipple 3.4s ease-out infinite}
.wb-boot-splash .ws-r2{animation-delay:1.13s}
.wb-boot-splash .ws-r3{animation-delay:2.26s}
@keyframes wbSplashRipple{0%{transform:scale(.5);opacity:.32}65%{opacity:.05}100%{transform:scale(3.1);opacity:0}}
.wb-boot-splash .ws-dust circle{fill:var(--wb-boot-accent);opacity:.12;will-change:transform,opacity;animation:wbSplashFloat 18s ease-in-out infinite}
.wb-boot-splash .ws-dust circle:nth-child(2n){animation-duration:24s;animation-delay:-6s}
.wb-boot-splash .ws-dust circle:nth-child(3n){animation-duration:30s;animation-delay:-13s}
@keyframes wbSplashFloat{0%,100%{transform:translate(0,0);opacity:.08}50%{transform:translate(18px,-26px);opacity:.22}}
@media (prefers-reduced-motion: reduce){
  .wb-boot-splash *{animation:none !important}
}
`

/* 整页启动动画的 DOM：内联 SVG，配色全走上面的变量，深浅/皮肤自动跟随。 */
const BOOT_SPLASH_HTML = `<div class="wb-boot-splash" aria-hidden="true">
<div class="wb-boot-splash-art">
<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" focusable="false">
  <defs>
    <filter id="wbBootSoft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="70"/></filter>
    <filter id="wbBootSoft2" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="55"/></filter>
    <linearGradient id="wbBootMark" x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
      <stop class="ws-mark-a"/><stop offset="1" class="ws-mark-b"/>
    </linearGradient>
  </defs>
  <rect width="1440" height="900" fill="var(--wb-boot-canvas)"/>
  <g class="ws-blob ws-b1"><circle cx="250" cy="200" r="380" fill="var(--wb-boot-accent)" fill-opacity="var(--wb-boot-blob-a)" filter="url(#wbBootSoft)"/></g>
  <g class="ws-blob ws-b2"><circle cx="1240" cy="800" r="420" fill="var(--wb-boot-accent)" fill-opacity="var(--wb-boot-blob-b)" filter="url(#wbBootSoft)"/></g>
  <g class="ws-blob ws-b3"><circle cx="1090" cy="90" r="300" fill="var(--wb-boot-accent-2)" fill-opacity="var(--wb-boot-blob-c)" filter="url(#wbBootSoft2)"/></g>
  <g class="ws-dust">
    <circle cx="210" cy="640" r="2.4"/><circle cx="380" cy="180" r="1.8"/>
    <circle cx="560" cy="760" r="2"/><circle cx="860" cy="140" r="2.6"/>
    <circle cx="1040" cy="700" r="1.8"/><circle cx="1210" cy="330" r="2.2"/>
    <circle cx="1330" cy="620" r="1.6"/><circle cx="650" cy="300" r="1.5"/>
    <circle cx="300" cy="420" r="1.6"/><circle cx="1120" cy="520" r="2"/>
  </g>
  <g transform="translate(720 425)">
    <circle class="ws-ripple" r="52"/><circle class="ws-ripple ws-r2" r="52"/><circle class="ws-ripple ws-r3" r="52"/>
  </g>
  <g transform="translate(720 425)">
    <svg class="ws-star" x="-36" y="-36" width="72" height="72" viewBox="0 0 64 64">
      <path fill="url(#wbBootMark)" d="M32 4c1.9 14.3 11.7 24.1 26 26-14.3 1.9-24.1 11.7-26 26-1.9-14.3-11.7-24.1-26-26 14.3-1.9 24.1-11.7 26-26Z"/>
    </svg>
  </g>
  <text class="ws-hint ws-hint-zh" x="720" y="518" text-anchor="middle">正在加载…</text>
  <text class="ws-hint ws-hint-en" x="720" y="518" text-anchor="middle">Loading…</text>
</svg>
</div>
<div class="wb-boot-hint"></div>
</div>`

/* 只把用户的选择（开/关、启动动画、皮肤、交互色档、中文界面）写成 html 属性，配色全在 CSS 里；
   boot 屏出现时客户端插件还没机会跑，这里读 localStorage 是这一屏唯一的用户状态来源。 */
const BOOT_SCRIPT = `(function(){try{
var k='dsh-workbuddy-theme:';
if(localStorage.getItem(k+'enabled')==='0')return;
var r=document.documentElement;
r.setAttribute('data-dsh-wb-boot','');
if(localStorage.getItem(k+'boot-splash')!=='0')r.setAttribute('data-dsh-wb-boot-splash','');
var skin=localStorage.getItem(k+'skin');
if(skin==='purple'||skin==='qqblue'||skin==='blue-video-fallback'||skin==='green'||skin==='mint')r.setAttribute('data-dsh-wb-boot-skin',skin);
else{
var accent=localStorage.getItem(k+'accent');
if(accent==='indigo'||accent==='amber')r.setAttribute('data-dsh-wb-boot-accent',accent);
}
if(/^zh/i.test(navigator.language||''))r.setAttribute('data-dsh-wb-boot-lang','zh');
/* 引导页「正在加载设置…」出现期间延续启动动画（20 秒上限，防宿主卡死时遮罩永挂）。 */
var cap=Date.now()+20000,mo=null;
var probe=function(){
var els=document.querySelectorAll('[role=\\"status\\"]');
for(var i=0;i<els.length;i++){
var t=(els[i].textContent||'').replace(/^\\s+|\\s+$/g,'');
if(t==='正在加载设置…')return true;
}
return false;
};
var sync=function(){
if(Date.now()>cap){r.removeAttribute('data-dsh-wb-boot-onboarding');if(mo)mo.disconnect();return}
if(probe())r.setAttribute('data-dsh-wb-boot-onboarding','');
else r.removeAttribute('data-dsh-wb-boot-onboarding');
};
var startWatch=function(){
if(!window.MutationObserver)return;
if(!document.body){setTimeout(startWatch,100);return}
sync();
mo=new MutationObserver(sync);
mo.observe(document.body,{childList:true,subtree:true});
};
startWatch();
setTimeout(function(){r.removeAttribute('data-dsh-wb-boot-onboarding');if(mo)mo.disconnect()},20000);
}catch(e){}})()`

/* 自定义启动 SVG：设置页把用户贴的 SVG 存进 localStorage，这段脚本在启动动画容器之后
   执行（body 注入按表顺序），清洗后替换内置动画。只留图形与样式：去掉脚本类元素、
   on* 事件、外链 href/src 与 style 里的 @import/远程 url，避免把任意网页代码带进应用域。 */
const BOOT_CUSTOM_SCRIPT = `(function(){try{
/* 启动文案池：每次启动随机一条（client.js 的 BOOT_TEXT_POOL 有同一份副本，改要同步）。 */
var pool=['🚀 小火箭正在加燃料','📡 正在连接信号','🚇 正在穿过隧道','🧺 正在把好东西捞出来','⛽ 燃料加注中，马上出发','🛰️ 正在追踪卫星信号','🌊 正在打捞网上的好东西','✨ 星星都已就位'];
var text=pool[Math.floor(Math.random()*pool.length)];
var hint=document.querySelector('.wb-boot-splash .wb-boot-hint');
if(hint)hint.textContent=text;
var hints=document.querySelectorAll('.wb-boot-splash .ws-hint');
for(var i=0;i<hints.length;i++)hints[i].textContent=text;
var raw=localStorage.getItem('dsh-workbuddy-theme:boot-svg');
if(!raw||raw.length>307200)return;
var doc=new DOMParser().parseFromString(raw,'image/svg+xml');
if(doc.getElementsByTagName('parsererror').length)return;
var root=doc.documentElement;
if(!root||String(root.nodeName).toLowerCase()!=='svg')return;
var bad={script:1,foreignobject:1,iframe:1,object:1,embed:1,audio:1,video:1};
function scrub(el){
var tag=String(el.nodeName).toLowerCase();
if(bad[tag]){if(el.parentNode)el.parentNode.removeChild(el);return}
var attrs=el.attributes||[];
for(var i=attrs.length-1;i>=0;i--){
var name=String(attrs[i].name).toLowerCase();
var val=String(attrs[i].value||'');
if(name.slice(0,2)==='on'){el.removeAttribute(attrs[i].name);continue}
if(name==='href'||name==='xlink:href'||name==='src'){
var v=val.trim().toLowerCase();
if(v.charAt(0)!=='#'&&v.slice(0,5)!=='data:')el.removeAttribute(attrs[i].name);
continue;
}
if(name==='style'&&/@import|expression\\(|javascript:|url\\(\\s*['"]?(https?|javascript)/i.test(val))el.removeAttribute(attrs[i].name);
}
}
var all=root.getElementsByTagName('*');
var list=[];
for(var i=0;i<all.length;i++)list.push(all[i]);
scrub(root);
for(var i=0;i<list.length;i++)scrub(list[i]);
var styles=root.getElementsByTagName('style');
for(var i=styles.length-1;i>=0;i--){
var t=styles[i];
if(/@import|javascript:|url\\(\\s*['"]?https?:/i.test(t.textContent||'')){if(t.parentNode)t.parentNode.removeChild(t)}
}
var art=document.querySelector('.wb-boot-splash .wb-boot-splash-art');
if(!art)return;
var node=document.importNode(root,true);
var num=/^\\s*([0-9.]+)(px)?\\s*$/i;
var mw=num.exec(node.getAttribute('width')||'');
var mh=num.exec(node.getAttribute('height')||'');
node.setAttribute('width','100%');
node.setAttribute('height','100%');
art.textContent='';
art.appendChild(node);
var splash=art.parentNode;
if(splash&&splash.classList)splash.classList.add('wb-boot-splash-custom');
if(!node.getAttribute('viewBox')){
if(mw&&mh&&parseFloat(mw[1])>0&&parseFloat(mh[1])>0)node.setAttribute('viewBox','0 0 '+parseFloat(mw[1])+' '+parseFloat(mh[1]));
else{
var fit=function(tries){
if(node.getAttribute('viewBox'))return;
var box=null;
try{box=node.getBBox()}catch(e){}
if(box&&box.width>0&&box.height>0){node.setAttribute('viewBox',box.x+' '+box.y+' '+box.width+' '+box.height);return}
if(tries>0)setTimeout(function(){fit(tries-1)},150);
};
fit(20);
}
}
}catch(e){}})()`


const STANDALONE_BASE = '/dsh-workbuddy-theme/standalone'

async function createStandaloneSession(ctx: ThemeContext, options: Record<string, unknown>): Promise<string> {
  const controller = ctx.get('sessionController') as SessionController | null | undefined
  if (!controller || typeof controller.create !== 'function') throw new Error('宿主不支持独立会话创建')
  const cwd = join(process.env.DSH_HOME?.trim() || join(homedir(), '.dsh'), 'data', 'no-workspace')
  await mkdir(cwd, { recursive: true })
  const agentPreset = typeof options.agentPreset === 'string' && options.agentPreset !== '' ? options.agentPreset : undefined
  const created = await controller.create({
    sessionId: `session-${crypto.randomUUID()}`,
    cwd,
    ...(agentPreset ? { agentPreset } : {}),
  })
  return created.sessionId
}

async function detachSession(ctx: ThemeContext, sessionId: string): Promise<void> {
  if (sessionId.trim() === '') throw new Error('缺少会话 ID')
  const registry = ctx.get('workspaceRegistry') as WorkspaceRegistry | null | undefined
  if (!registry || typeof registry.list !== 'function') throw new Error('宿主不支持移出工作区')
  for (const workspace of registry.list()) {
    if (workspace.sessionIds?.includes(sessionId) && typeof workspace.detachSession === 'function') {
      await workspace.detachSession(sessionId)
    }
  }
}

async function readJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  let text = ''
  for await (const chunk of req) {
    text += String(chunk)
    if (text.length > 16 * 1024) throw new Error('请求体过大')
  }
  if (text === '') return {}
  const value = JSON.parse(text) as unknown
  if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new Error('请求体应为对象')
  return value as Record<string, unknown>
}

function sendJson(res: ServerResponse, status: number, value: unknown): void {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-cache' })
  res.end(JSON.stringify(value))
}


export function apply(ctx: ThemeContext): void | Dispose {
  let webServer: WebServer | null | undefined
  try {
    webServer = ctx.get('webServer') as WebServer | null | undefined
  } catch {
    return
  }
  if (!webServer) return
  /* 路由注册必须跟插件生命周期回收：热重载会再次 apply，旧路由不注销就会
     「webserver: duplicate prefix route」。用 ctx.effect 托管，退化时手动返回注销函数。 */
  const registerRoutes = (): Dispose => {
    const disposers: Array<Dispose | void> = []
    const add = (route: { kind: 'prefix'; path: string; handler: RouteHandler }): void => {
      disposers.push(webServer.register(route))
    }
    /* 只服务 DSH 内部：renderer 的 fetch 统一带 x-dsh-workbuddy 头，宿主校验。
       浏览器跨站请求发不出自定义头（CORS 预检必失败），裸 curl / 链接预览抓取
       一律 403。二进制素材路径（font/file）走 @font-face / 背景图
       加载带不了自定义头，且无敏感数据，不设防。 */
    const guarded = (req: IncomingMessage, res: ServerResponse): boolean => {
      if (req.headers['x-dsh-workbuddy'] === 'dsh') return true
      sendJson(res, 403, { error: 'forbidden' })
      return false
    }
    add({
    kind: 'prefix',
    path: FONT_BASE,
    handler: (req, res) => {
      void (async () => {
        const url = new URL(req.url ?? '/', 'http://localhost')
        const path = url.pathname
        if (req.method === 'GET' && path === `${FONT_BASE}/state`) {
          if (!guarded(req, res)) return
          sendJson(res, 200, await fontState(ctx))
          return
        }
        if (req.method === 'GET' && path === `${FONT_BASE}/file`) {
          const pathname = join(fontDir(ctx), FONT_FILE)
          let info: Stats
          try {
            info = await stat(pathname)
            if (!info.isFile()) throw new Error('not a file')
          } catch {
            sendJson(res, 404, { error: 'font not downloaded' })
            return
          }
          // size+mtime 当 ETag：插件更新换字体后下一次加载就能拿到新文件，平时只回 304。
          const etag = `"${info.size.toString(16)}-${Math.trunc(info.mtimeMs).toString(16)}"`
          if (req.headers['if-none-match'] === etag) {
            res.writeHead(304, { etag, 'cache-control': 'no-cache' })
            res.end()
            return
          }
          let bytes: Buffer
          try {
            bytes = await readFile(pathname)
          } catch {
            sendJson(res, 404, { error: 'font not downloaded' })
            return
          }
          res.writeHead(200, {
            'content-type': 'font/woff2',
            'cache-control': 'no-cache',
            'x-content-type-options': 'nosniff',
            etag,
          })
          res.end(bytes)
          return
        }
        if (req.method === 'POST' && path === `${FONT_BASE}/download`) {
          if (!guarded(req, res)) return
          try {
            const result = await downloadFont(ctx)
            sendJson(res, 200, { ok: true, ...result })
          } catch (error) {
            const failure = error as { code?: unknown } | null | undefined
            sendJson(res, 400, { ok: false, error: { code: failure?.code ?? 'download_error', message: errorMessage(error) } })
          }
          return
        }
        sendJson(res, 404, { error: 'not found' })
      })().catch(() => {
        if (!res.headersSent) sendJson(res, 500, { error: 'font route failed' })
        else res.end()
      })
    },
  })
  add({
    kind: 'prefix',
    path: META_BASE,
    handler: (req, res) => {
      void (async () => {
        const url = new URL(req.url ?? '/', 'http://localhost')
        if (req.method === 'GET' && url.pathname === `${META_BASE}/state`) {
          if (!guarded(req, res)) return
          sendJson(res, 200, await pluginMeta())
          return
        }
        sendJson(res, 404, { error: 'not found' })
      })().catch(() => {
        if (!res.headersSent) sendJson(res, 500, { error: 'meta read failed' })
        else res.end()
      })
    },
  })
  add({
    kind: 'prefix',
    path: STANDALONE_BASE,
    handler: (req, res) => {
      void (async () => {
        if (!guarded(req, res)) return
        const url = new URL(req.url ?? '/', 'http://localhost')
        if (req.method !== 'POST') {
          sendJson(res, 404, { ok: false, error: { message: 'not found' } })
          return
        }
        if (url.pathname === `${STANDALONE_BASE}/create`) {
          const body = await readJson(req)
          const sessionId = await createStandaloneSession(ctx, body)
          sendJson(res, 200, { ok: true, sessionId })
          return
        }
        if (url.pathname === `${STANDALONE_BASE}/detach`) {
          const body = await readJson(req)
          await detachSession(ctx, String(body.sessionId ?? ''))
          sendJson(res, 200, { ok: true, sessionId: String(body.sessionId ?? '') })
          return
        }
        sendJson(res, 404, { ok: false, error: { message: 'not found' } })
      })().catch((error) => {
        if (!res.headersSent) sendJson(res, 500, { ok: false, error: { message: errorMessage(error) } })
        else res.end()
      })
    },
  })
  /* 设置页引导卡「一键安装 Buddy 陪伴精灵」：走宿主自己的 pluginManager.installBundle，
     由宿主完成 pnpm 安装、profile 依赖/激活列表接线与热加载；失败时返回错误码。 */
  add({
    kind: 'prefix',
    path: FAMILIARS_API,
    handler: (req, res) => {
      void (async () => {
        const url = new URL(req.url ?? '/', 'http://localhost')
        if (req.method === 'POST' && url.pathname === `${FAMILIARS_API}/install`) {
          if (!guarded(req, res)) return
          let manager: PluginManager | undefined
          try {
            manager = ctx.get('pluginManager') as PluginManager | undefined
          } catch {
            manager = undefined
          }
          if (!manager || typeof manager.installBundle !== 'function') {
            sendJson(res, 503, { ok: false, error: { code: 'management-required' } })
            return
          }
          const result = await manager.installBundle('dsh-familiars', {
            enabled: true,
            registry: 'https://registry.npmjs.org/',
          })
          sendJson(res, 200, {
            ok: result?.application !== 'failed' && result?.application !== 'cancelled',
            application: result?.application ?? 'failed',
            target: result?.target ?? 'dsh-familiars',
            error: result?.error ?? null,
          })
          return
        }
        sendJson(res, 404, { error: 'not found' })
      })().catch((error) => {
        if (!res.headersSent) {
          sendJson(res, 500, { ok: false, error: { code: 'operation-error', diagnostic: errorMessage(error) } })
        } else res.end()
      })
    },
  })
    return () => {
      for (const dispose of disposers) {
        try { dispose?.() } catch { /* 已注销 */ }
      }
    }
  }
  /* boot 屏上色的注入行：桌面端在宿主 ready 时收集、浏览器端在每次 index 渲染时收集。 */
  const registerBootSkin = (): Dispose => {
    if (typeof ctx.on !== 'function') return () => {}
    return ctx.on('webserver/index-inject', (table) => {
      if (!Array.isArray(table)) return
      table.push({ kind: 'style', text: BOOT_STYLE })
      table.push({ kind: 'html', placement: 'body', html: BOOT_SPLASH_HTML })
      table.push({ kind: 'script', placement: 'body', text: BOOT_CUSTOM_SCRIPT })
      table.push({ kind: 'script', placement: 'head', text: BOOT_SCRIPT })
    })
  }
  const install = (): Dispose => {
    const disposers = [registerRoutes(), registerBootSkin()]
    return () => {
      for (const dispose of disposers) {
        try { dispose?.() } catch { /* 已注销 */ }
      }
    }
  }
  if (typeof ctx.effect === 'function') {
    try {
      ctx.effect(install, 'dsh-workbuddy-theme: http routes and boot skin')
      return
    } catch { /* 宿主版本不支持 effect，退回直接注册 */ }
  }
  return install()
}
