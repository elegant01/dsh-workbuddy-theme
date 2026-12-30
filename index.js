import { mkdir, readFile, rename, stat, unlink, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
function errorMessage(error) {
  const value = error;
  return String(value?.message ?? error);
}
const name = "dsh-workbuddy-theme";
const inject = ["webServer"];
const FONT_BASE = "/dsh-workbuddy-theme/font";
const FONT_FILE = "harmonyos-sc-regular.woff2";
const FONT_MIN_BYTES = 64 * 1024;
const FONT_MAX_BYTES = 24 * 1024 * 1024;
const FONT_FETCH_TIMEOUT_MS = 2e4;
const FONT_SOURCES = [
  `https://api.gitcode.com/api/v5/repos/elegant001/dsh-workbuddy-theme-assets/raw/${FONT_FILE}?ref=main`,
  `https://cdn.jsdelivr.net/gh/elegant01/dsh-workbuddy-theme@main/assets/${FONT_FILE}`,
  `https://fastly.jsdelivr.net/gh/elegant01/dsh-workbuddy-theme@main/assets/${FONT_FILE}`,
  `https://raw.githubusercontent.com/elegant01/dsh-workbuddy-theme/main/assets/${FONT_FILE}`
];
function fontDir(ctx) {
  let root;
  try {
    const profile = ctx.get("profileContext");
    root = profile?.dir;
  } catch {
  }
  if (!root) root = join(homedir(), ".dsh", "profiles", "desktop");
  return join(root, "data", "dsh-workbuddy-theme", "fonts");
}
async function fontState(ctx) {
  const path = join(fontDir(ctx), FONT_FILE);
  try {
    const info = await stat(path);
    return { present: info.isFile() && info.size >= FONT_MIN_BYTES, bytes: info.isFile() ? info.size : 0 };
  } catch {
    return { present: false, bytes: 0 };
  }
}
async function downloadFont(ctx) {
  let bytes = null;
  let lastError = null;
  for (const url of FONT_SOURCES) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(FONT_FETCH_TIMEOUT_MS) });
      if (!response.ok) {
        lastError = `HTTP ${response.status}`;
        continue;
      }
      const buf = Buffer.from(await response.arrayBuffer());
      if (buf.length < FONT_MIN_BYTES || buf.length > FONT_MAX_BYTES) {
        lastError = `unexpected size ${buf.length}`;
        continue;
      }
      if (buf.subarray(0, 4).toString("latin1") !== "wOF2") {
        lastError = "not a woff2 file";
        continue;
      }
      bytes = buf;
      break;
    } catch (error) {
      lastError = errorMessage(error);
    }
  }
  if (bytes === null) {
    throw Object.assign(new Error(`font download failed: ${lastError ?? "no source"}`), { code: "download_failed" });
  }
  const dir = fontDir(ctx);
  await mkdir(dir, { recursive: true });
  const target = join(dir, FONT_FILE);
  const tmp = `${target}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp`;
  try {
    await writeFile(tmp, bytes);
    await rename(tmp, target);
  } catch (error) {
    await unlink(tmp).catch(() => {
    });
    throw error;
  }
  return { bytes: bytes.length };
}
const META_BASE = "/dsh-workbuddy-theme/meta";
const FAMILIARS_API = "/dsh-workbuddy-theme/familiars";
const PLUGIN_META_URL = new URL("./package.json", import.meta.url);
let pluginMetaCache = null;
async function pluginMeta() {
  if (pluginMetaCache !== null) return pluginMetaCache;
  try {
    const pkg = JSON.parse(await readFile(PLUGIN_META_URL, "utf8"));
    pluginMetaCache = {
      name: String(pkg.name ?? "dsh-workbuddy-theme"),
      version: String(pkg.version ?? ""),
      repo: String(pkg.repository?.url ?? "").replace(/^git\+/, "").replace(/\.git$/, ""),
      homepage: String(pkg.homepage ?? "")
    };
  } catch {
    pluginMetaCache = { name: "dsh-workbuddy-theme", version: "", repo: "", homepage: "" };
  }
  return pluginMetaCache;
}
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
/* \u515C\u5E95\u5C42\uFF1Aboot \u5361\u7247\u4EE4\u724C\u8DDF\u4E3B\u9898\u8D70\u3002\u4EE4\u724C\u5199\u5728\u5361\u7247\u4E0A\uFF0C\u5361\u7247\u79FB\u9664\u540E\u4E0D\u6C61\u67D3\u6B63\u5E38\u754C\u9762\u3002 */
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
/* \u5BBF\u4E3B\u8FD9\u884C\u63D0\u793A\u5199\u6B7B\u82F1\u6587\u3001\u4E0D\u8DDF\u4E2D\u6587\u754C\u9762\uFF1B\u4E2D\u6587\u73AF\u5883\u6362\u6210\u540C\u4E49\u77ED\u53E5\uFF08\u5931\u8D25\u6001\u6CA1\u6709\u8F6C\u5708\uFF0C\u4E0D\u53D7\u5F71\u54CD\uFF09\u3002 */
html[data-dsh-wb-boot][data-dsh-wb-boot-lang="zh"] [data-dsh-boot]:has([data-dsh-boot-spinner]) > div > div:last-child{font-size:0}
html[data-dsh-wb-boot][data-dsh-wb-boot-lang="zh"] [data-dsh-boot]:has([data-dsh-boot-spinner]) > div > div:last-child::after{content:'\u6B63\u5728\u52A0\u8F7D\u2026';font-size:11px;line-height:16px}
/* \u542F\u52A8\u52A8\u753B\uFF08\u6574\u9875 SVG\uFF09\uFF1A\u5F00\u5173\u6253\u5F00\u4E14\u5BBF\u4E3B\u8FD8\u5728\u8F6C\u5708\u65F6\u8986\u76D6\u52A0\u8F7D\u9875\uFF1B
   boot \u5C4F\u79FB\u9664\u540E\u5F15\u5BFC\u9875\uFF08onboarding\uFF09\u62C9\u8BBE\u7F6E\u7684\u300C\u6B63\u5728\u52A0\u8F7D\u8BBE\u7F6E\u2026\u300D\u4E5F\u4E00\u5E76\u76D6\u4F4F\uFF0C
   \u5C5E\u6027\u7531 BOOT_SCRIPT \u63A2\u6D4B\u6302/\u64A4\u3002 */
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
`;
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
  <text class="ws-hint ws-hint-zh" x="720" y="518" text-anchor="middle">\u6B63\u5728\u52A0\u8F7D\u2026</text>
  <text class="ws-hint ws-hint-en" x="720" y="518" text-anchor="middle">Loading\u2026</text>
</svg>
</div>
<div class="wb-boot-hint"></div>
</div>`;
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
/* \u5F15\u5BFC\u9875\u300C\u6B63\u5728\u52A0\u8F7D\u8BBE\u7F6E\u2026\u300D\u51FA\u73B0\u671F\u95F4\u5EF6\u7EED\u542F\u52A8\u52A8\u753B\uFF0820 \u79D2\u4E0A\u9650\uFF0C\u9632\u5BBF\u4E3B\u5361\u6B7B\u65F6\u906E\u7F69\u6C38\u6302\uFF09\u3002 */
var cap=Date.now()+20000,mo=null;
var probe=function(){
var els=document.querySelectorAll('[role=\\"status\\"]');
for(var i=0;i<els.length;i++){
var t=(els[i].textContent||'').replace(/^\\s+|\\s+$/g,'');
if(t==='\u6B63\u5728\u52A0\u8F7D\u8BBE\u7F6E\u2026')return true;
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
}catch(e){}})()`;
const BOOT_CUSTOM_SCRIPT = `(function(){try{
/* \u542F\u52A8\u6587\u6848\u6C60\uFF1A\u6BCF\u6B21\u542F\u52A8\u968F\u673A\u4E00\u6761\uFF08client.js \u7684 BOOT_TEXT_POOL \u6709\u540C\u4E00\u4EFD\u526F\u672C\uFF0C\u6539\u8981\u540C\u6B65\uFF09\u3002 */
var pool=['\u{1F680} \u5C0F\u706B\u7BAD\u6B63\u5728\u52A0\u71C3\u6599','\u{1F4E1} \u6B63\u5728\u8FDE\u63A5\u4FE1\u53F7','\u{1F687} \u6B63\u5728\u7A7F\u8FC7\u96A7\u9053','\u{1F9FA} \u6B63\u5728\u628A\u597D\u4E1C\u897F\u635E\u51FA\u6765','\u26FD \u71C3\u6599\u52A0\u6CE8\u4E2D\uFF0C\u9A6C\u4E0A\u51FA\u53D1','\u{1F6F0}\uFE0F \u6B63\u5728\u8FFD\u8E2A\u536B\u661F\u4FE1\u53F7','\u{1F30A} \u6B63\u5728\u6253\u635E\u7F51\u4E0A\u7684\u597D\u4E1C\u897F','\u2728 \u661F\u661F\u90FD\u5DF2\u5C31\u4F4D'];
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
}catch(e){}})()`;
const STANDALONE_BASE = "/dsh-workbuddy-theme/standalone";
async function createStandaloneSession(ctx, options) {
  const controller = ctx.get("sessionController");
  if (!controller || typeof controller.create !== "function") throw new Error("\u5BBF\u4E3B\u4E0D\u652F\u6301\u72EC\u7ACB\u4F1A\u8BDD\u521B\u5EFA");
  const cwd = join(process.env.DSH_HOME?.trim() || join(homedir(), ".dsh"), "data", "no-workspace");
  await mkdir(cwd, { recursive: true });
  const agentPreset = typeof options.agentPreset === "string" && options.agentPreset !== "" ? options.agentPreset : void 0;
  const created = await controller.create({
    sessionId: `session-${crypto.randomUUID()}`,
    cwd,
    ...agentPreset ? { agentPreset } : {}
  });
  return created.sessionId;
}
async function detachSession(ctx, sessionId) {
  if (sessionId.trim() === "") throw new Error("\u7F3A\u5C11\u4F1A\u8BDD ID");
  const registry = ctx.get("workspaceRegistry");
  if (!registry || typeof registry.list !== "function") throw new Error("\u5BBF\u4E3B\u4E0D\u652F\u6301\u79FB\u51FA\u5DE5\u4F5C\u533A");
  for (const workspace of registry.list()) {
    if (workspace.sessionIds?.includes(sessionId) && typeof workspace.detachSession === "function") {
      await workspace.detachSession(sessionId);
    }
  }
}
async function readJson(req) {
  let text = "";
  for await (const chunk of req) {
    text += String(chunk);
    if (text.length > 16 * 1024) throw new Error("\u8BF7\u6C42\u4F53\u8FC7\u5927");
  }
  if (text === "") return {};
  const value = JSON.parse(text);
  if (value === null || typeof value !== "object" || Array.isArray(value)) throw new Error("\u8BF7\u6C42\u4F53\u5E94\u4E3A\u5BF9\u8C61");
  return value;
}
function sendJson(res, status, value) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-cache" });
  res.end(JSON.stringify(value));
}
function apply(ctx) {
  let webServer;
  try {
    webServer = ctx.get("webServer");
  } catch {
    return;
  }
  if (!webServer) return;
  const registerRoutes = () => {
    const disposers = [];
    const add = (route) => {
      disposers.push(webServer.register(route));
    };
    const guarded = (req, res) => {
      if (req.headers["x-dsh-workbuddy"] === "dsh") return true;
      sendJson(res, 403, { error: "forbidden" });
      return false;
    };
    add({
      kind: "prefix",
      path: FONT_BASE,
      handler: (req, res) => {
        void (async () => {
          const url = new URL(req.url ?? "/", "http://localhost");
          const path = url.pathname;
          if (req.method === "GET" && path === `${FONT_BASE}/state`) {
            if (!guarded(req, res)) return;
            sendJson(res, 200, await fontState(ctx));
            return;
          }
          if (req.method === "GET" && path === `${FONT_BASE}/file`) {
            const pathname = join(fontDir(ctx), FONT_FILE);
            let info;
            try {
              info = await stat(pathname);
              if (!info.isFile()) throw new Error("not a file");
            } catch {
              sendJson(res, 404, { error: "font not downloaded" });
              return;
            }
            const etag = `"${info.size.toString(16)}-${Math.trunc(info.mtimeMs).toString(16)}"`;
            if (req.headers["if-none-match"] === etag) {
              res.writeHead(304, { etag, "cache-control": "no-cache" });
              res.end();
              return;
            }
            let bytes;
            try {
              bytes = await readFile(pathname);
            } catch {
              sendJson(res, 404, { error: "font not downloaded" });
              return;
            }
            res.writeHead(200, {
              "content-type": "font/woff2",
              "cache-control": "no-cache",
              "x-content-type-options": "nosniff",
              etag
            });
            res.end(bytes);
            return;
          }
          if (req.method === "POST" && path === `${FONT_BASE}/download`) {
            if (!guarded(req, res)) return;
            try {
              const result = await downloadFont(ctx);
              sendJson(res, 200, { ok: true, ...result });
            } catch (error) {
              const failure = error;
              sendJson(res, 400, { ok: false, error: { code: failure?.code ?? "download_error", message: errorMessage(error) } });
            }
            return;
          }
          sendJson(res, 404, { error: "not found" });
        })().catch(() => {
          if (!res.headersSent) sendJson(res, 500, { error: "font route failed" });
          else res.end();
        });
      }
    });
    add({
      kind: "prefix",
      path: META_BASE,
      handler: (req, res) => {
        void (async () => {
          const url = new URL(req.url ?? "/", "http://localhost");
          if (req.method === "GET" && url.pathname === `${META_BASE}/state`) {
            if (!guarded(req, res)) return;
            sendJson(res, 200, await pluginMeta());
            return;
          }
          sendJson(res, 404, { error: "not found" });
        })().catch(() => {
          if (!res.headersSent) sendJson(res, 500, { error: "meta read failed" });
          else res.end();
        });
      }
    });
    add({
      kind: "prefix",
      path: STANDALONE_BASE,
      handler: (req, res) => {
        void (async () => {
          if (!guarded(req, res)) return;
          const url = new URL(req.url ?? "/", "http://localhost");
          if (req.method !== "POST") {
            sendJson(res, 404, { ok: false, error: { message: "not found" } });
            return;
          }
          if (url.pathname === `${STANDALONE_BASE}/create`) {
            const body = await readJson(req);
            const sessionId = await createStandaloneSession(ctx, body);
            sendJson(res, 200, { ok: true, sessionId });
            return;
          }
          if (url.pathname === `${STANDALONE_BASE}/detach`) {
            const body = await readJson(req);
            await detachSession(ctx, String(body.sessionId ?? ""));
            sendJson(res, 200, { ok: true, sessionId: String(body.sessionId ?? "") });
            return;
          }
          sendJson(res, 404, { ok: false, error: { message: "not found" } });
        })().catch((error) => {
          if (!res.headersSent) sendJson(res, 500, { ok: false, error: { message: errorMessage(error) } });
          else res.end();
        });
      }
    });
    add({
      kind: "prefix",
      path: FAMILIARS_API,
      handler: (req, res) => {
        void (async () => {
          const url = new URL(req.url ?? "/", "http://localhost");
          if (req.method === "POST" && url.pathname === `${FAMILIARS_API}/install`) {
            if (!guarded(req, res)) return;
            let manager;
            try {
              manager = ctx.get("pluginManager");
            } catch {
              manager = void 0;
            }
            if (!manager || typeof manager.installBundle !== "function") {
              sendJson(res, 503, { ok: false, error: { code: "management-required" } });
              return;
            }
            const result = await manager.installBundle("dsh-familiars", {
              enabled: true,
              registry: "https://registry.npmjs.org/"
            });
            sendJson(res, 200, {
              ok: result?.application !== "failed" && result?.application !== "cancelled",
              application: result?.application ?? "failed",
              target: result?.target ?? "dsh-familiars",
              error: result?.error ?? null
            });
            return;
          }
          sendJson(res, 404, { error: "not found" });
        })().catch((error) => {
          if (!res.headersSent) {
            sendJson(res, 500, { ok: false, error: { code: "operation-error", diagnostic: errorMessage(error) } });
          } else res.end();
        });
      }
    });
    return () => {
      for (const dispose of disposers) {
        try {
          dispose?.();
        } catch {
        }
      }
    };
  };
  const registerBootSkin = () => {
    if (typeof ctx.on !== "function") return () => {
    };
    return ctx.on("webserver/index-inject", (table) => {
      if (!Array.isArray(table)) return;
      table.push({ kind: "style", text: BOOT_STYLE });
      table.push({ kind: "html", placement: "body", html: BOOT_SPLASH_HTML });
      table.push({ kind: "script", placement: "body", text: BOOT_CUSTOM_SCRIPT });
      table.push({ kind: "script", placement: "head", text: BOOT_SCRIPT });
    });
  };
  const install = () => {
    const disposers = [registerRoutes(), registerBootSkin()];
    return () => {
      for (const dispose of disposers) {
        try {
          dispose?.();
        } catch {
        }
      }
    };
  };
  if (typeof ctx.effect === "function") {
    try {
      ctx.effect(install, "dsh-workbuddy-theme: http routes and boot skin");
      return;
    } catch {
    }
  }
  return install();
}
export {
  apply,
  inject,
  name
};
