# 生成 3 张 dsh-familiars 宣传图：单文件自包含 HTML -> headless Chrome 截图
import base64, subprocess, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
CHROME = r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"

def b64(name):
    with open(os.path.join(HERE, name), "rb") as f:
        return "data:image/png;base64," + base64.b64encode(f.read()).decode()

PETS = {p: b64(f"{p}.png") for p in ["dsh-maid", "gpt-girl", "claude-girl", "gemini-girl", "qwen-girl"]}

CSS_BASE = """
* { margin:0; padding:0; box-sizing:border-box; }
body { font-family:'Microsoft YaHei','PingFang SC',sans-serif; overflow:hidden; position:relative; }
img.pet { position:absolute; image-rendering:auto; filter:drop-shadow(0 10px 22px rgba(0,0,0,.45)); }
"""

# 帧真实宽高（裁切后的角色包围盒），布局按宽度精确计算，不许出画布
FRAME_W = {"dsh-maid": 199, "gpt-girl": 255, "claude-girl": 217, "gemini-girl": 219, "qwen-girl": 261}
FRAME_H = 208
HERO_ORDER = ["claude-girl", "gemini-girl", "dsh-maid", "gpt-girl", "qwen-girl"]
HERO_HEIGHTS = {"claude-girl": 300, "gemini-girl": 320, "dsh-maid": 380, "gpt-girl": 330, "qwen-girl": 340}
HERO_STEP = 146  # 相邻宠物左缘间距，簇拥式交叠
_hero_x, _hero_imgs = 0, []
for i, pid in enumerate(HERO_ORDER):
    w = FRAME_W[pid] * HERO_HEIGHTS[pid] / FRAME_H
    _hero_imgs.append(
        f'<img class="pet" src="{PETS[pid]}" style="left:{_hero_x:.0f}px; bottom:170px; '
        f'height:{HERO_HEIGHTS[pid]}px; z-index:{5 - abs(i - 2)};">'
    )
    _hero_x += HERO_STEP
HERO_STAGE_W = int(_hero_x - HERO_STEP + FRAME_W["qwen-girl"] * HERO_HEIGHTS["qwen-girl"] / FRAME_H) + 10
HERO_IMGS = "".join(_hero_imgs)

# ---------- 1. hero ----------
hero = f"""<!doctype html><html><head><meta charset="utf-8"><style>{CSS_BASE}
body {{ width:1792px; height:1024px;
  background:
    radial-gradient(900px 600px at 82% 18%, rgba(94,140,255,.28), transparent 60%),
    radial-gradient(700px 500px at 12% 88%, rgba(64,200,160,.16), transparent 60%),
    linear-gradient(135deg,#171d36 0%,#0d1126 60%,#0a0e1f 100%); color:#fff; }}
.dots {{ position:absolute; inset:0; background-image:radial-gradient(rgba(255,255,255,.07) 1.5px, transparent 1.5px); background-size:34px 34px; }}
.left {{ position:absolute; left:110px; top:200px; width:640px; }}
.eyebrow {{ display:inline-block; padding:10px 22px; border-radius:999px; font-size:26px; letter-spacing:4px;
  color:#9db4ff; border:1.5px solid rgba(157,180,255,.4); background:rgba(157,180,255,.08); }}
h1 {{ font-size:118px; font-weight:800; margin:38px 0 8px; letter-spacing:2px;
  background:linear-gradient(92deg,#fff 30%,#a9c1ff 75%,#7fe0c3); -webkit-background-clip:text; background-clip:text; color:transparent; }}
.sub {{ font-size:38px; color:#c4cee8; margin:18px 0 46px; }}
.chips {{ display:flex; gap:16px; flex-wrap:wrap; }}
.chip {{ font-size:26px; padding:14px 26px; border-radius:14px; background:rgba(255,255,255,.07);
  border:1px solid rgba(255,255,255,.14); color:#dbe4ff; }}
.chip b {{ color:#7fe0c3; font-weight:600; }}
.ver {{ position:absolute; left:110px; bottom:64px; font-size:24px; color:#6b7699; letter-spacing:1px; }}
.stage {{ position:absolute; right:0; bottom:0; width:{HERO_STAGE_W}px; height:560px; }}
.bar {{ position:absolute; left:-40px; right:0; bottom:118px; height:78px; border-radius:20px 0 0 0;
  background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.05));
  border:1px solid rgba(255,255,255,.18); border-bottom:none; border-right:none; backdrop-filter:blur(4px); }}
.win {{ position:absolute; left:-40px; right:0; bottom:0; height:120px; border-radius:0;
  background:rgba(255,255,255,.045); border:1px solid rgba(255,255,255,.12); border-top:none; border-right:none; }}
.traffic {{ position:absolute; top:28px; left:-12px; display:flex; gap:12px; }}
.traffic i {{ width:20px; height:20px; border-radius:50%; }}
</style></head><body>
<div class="dots"></div>
<div class="left">
  <span class="eyebrow">DSH 桌面客户端插件</span>
  <h1>Buddy 陪伴精灵</h1>
  <div class="sub">5 只内置动作包桌宠 · 会工作、会庆祝、陪你深夜写代码</div>
  <div class="chips">
    <span class="chip"><b>20+</b> 动作状态机</span><span class="chip">会话内<b>搜索</b></span>
    <span class="chip">新会话<b>概览</b></span><span class="chip">桌面<b>宠物窗</b></span><span class="chip"><b>12</b> 枚彩蛋</span>
  </div>
</div>
<div class="ver">dsh-familiars v0.4.0 · MIT · 素材非商用</div>
<div class="stage">
  <div class="bar"><div class="traffic"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i></div></div>
  <div class="win"></div>
  {HERO_IMGS}
</div>
</body></html>"""

# ---------- 2. pet window ----------
petwin = f"""<!doctype html><html><head><meta charset="utf-8"><style>{CSS_BASE}
body {{ width:1536px; height:1024px;
  background:linear-gradient(160deg,#1a2038 0%,#232c4d 45%,#151a2e 100%); color:#fff; }}
.wallpaper {{ position:absolute; inset:0;
  background:radial-gradient(800px 500px at 70% 20%, rgba(255,170,90,.14), transparent 60%),
             radial-gradient(600px 600px at 20% 90%, rgba(90,140,255,.18), transparent 60%); }}
.panel {{ position:absolute; border-radius:18px; background:rgba(16,20,36,.82);
  border:1px solid rgba(255,255,255,.09); filter:blur(1.5px); }}
.editor {{ left:60px; top:120px; width:640px; height:760px; padding:34px; }}
.editor .ln {{ height:20px; border-radius:6px; margin:22px 0; }}
.chat {{ left:760px; top:180px; width:520px; height:640px; padding:30px; }}
.bub {{ border-radius:14px; margin:18px 0; }}
.petzone {{ position:absolute; right:150px; bottom:90px; width:400px; height:640px; }}
.status {{ position:absolute; left:50%; transform:translateX(-50%); width:340px;
  background:rgba(22,27,46,.94); border:1px solid rgba(255,255,255,.14); border-radius:16px;
  padding:16px 20px; box-shadow:0 12px 32px rgba(0,0,0,.5); }}
.status .t {{ font-size:22px; color:#e8edff; display:flex; align-items:center; gap:10px; }}
.status .d {{ font-size:18px; color:#8b96b8; margin-top:6px; }}
.dot {{ width:12px; height:12px; border-radius:50%; flex:none; }}
.x {{ position:absolute; right:14px; top:14px; width:26px; height:26px; border-radius:8px;
  background:rgba(255,255,255,.08); color:#9aa6c8; font-size:16px; display:flex; align-items:center; justify-content:center; }}
.title {{ position:absolute; left:80px; top:64px; }}
.title h2 {{ font-size:64px; font-weight:800; letter-spacing:1px; }}
.title p {{ font-size:28px; color:#aab6d8; margin-top:14px; }}
</style></head><body>
<div class="wallpaper"></div>
<div class="panel editor">
  <div class="ln" style="width:42%;background:rgba(122,162,255,.35)"></div>
  <div class="ln" style="width:68%;background:rgba(255,255,255,.10)"></div>
  <div class="ln" style="width:55%;background:rgba(127,224,195,.30)"></div>
  <div class="ln" style="width:74%;background:rgba(255,255,255,.08)"></div>
  <div class="ln" style="width:38%;background:rgba(255,190,110,.30)"></div>
  <div class="ln" style="width:62%;background:rgba(255,255,255,.10)"></div>
  <div class="ln" style="width:50%;background:rgba(122,162,255,.25)"></div>
</div>
<div class="panel chat">
  <div class="bub" style="width:70%;height:56px;background:rgba(122,162,255,.20);margin-left:auto"></div>
  <div class="bub" style="width:86%;height:96px;background:rgba(255,255,255,.08)"></div>
  <div class="bub" style="width:64%;height:56px;background:rgba(122,162,255,.20);margin-left:auto"></div>
  <div class="bub" style="width:78%;height:72px;background:rgba(255,255,255,.08)"></div>
</div>
<div class="title"><h2>桌面宠物窗</h2><p>透明置顶 · 会话状态气泡 · 点哪条关哪条</p></div>
<div class="petzone">
  <div class="status" style="top:0;">
    <div class="t"><span class="dot" style="background:#3ddc97"></span>写周报 · 运行中</div>
    <div class="d">02:13 · 点击直达会话</div><span class="x">×</span>
  </div>
  <div class="status" style="top:96px;">
    <div class="t"><span class="dot" style="background:#ff6b6b"></span>数据整理 · 已中断</div>
    <div class="d">关掉的会话不再顶出气泡</div><span class="x">×</span>
  </div>
  <img class="pet" src="{PETS['dsh-maid']}" style="left:50%; transform:translateX(-50%); bottom:0; height:430px; filter:drop-shadow(0 14px 26px rgba(0,0,0,.55));">
</div>
</body></html>"""

# ---------- 3. enhancements ----------
cells = "".join(
    f'<div style="width:26px;height:26px;border-radius:6px;background:{c}"></div>'
    for row in [
        ["#e8f5ee","#bfe6d2","#7fd0ab","#3ab87f","#1f9d63","#e8f5ee","#bfe6d2"] * 2,
        ["#bfe6d2","#7fd0ab","#e8f5ee","#1f9d63","#3ab87f","#7fd0ab","#e8f5ee"] * 2,
        ["#e8f5ee","#e8f5ee","#3ab87f","#bfe6d2","#7fd0ab","#1f9d63","#bfe6d2"] * 2,
    ]
    for c in row
)
enh = f"""<!doctype html><html><head><meta charset="utf-8"><style>{CSS_BASE}
body {{ width:1536px; height:1024px; background:linear-gradient(150deg,#f4f6fb 0%,#e9edf7 55%,#dfe6f4 100%); color:#1c2340; }}
h2 {{ position:absolute; left:80px; top:64px; font-size:60px; font-weight:800; }}
.sub {{ position:absolute; left:80px; top:150px; font-size:26px; color:#5a6484; }}
.win {{ position:absolute; left:120px; top:240px; width:880px; height:660px; border-radius:24px;
  background:#fff; box-shadow:0 30px 80px rgba(30,40,90,.18); border:1px solid #e3e8f4; padding:36px; }}
.msg {{ border-radius:16px; padding:20px 24px; margin:18px 0; font-size:24px; line-height:1.5; }}
.msg.u {{ background:#eef3ff; width:62%; margin-left:auto; color:#33417a; }}
.msg.a {{ background:#f6f8fc; width:84%; color:#39415e; border:1px solid #edf0f8; }}
mark {{ background:#d9f3c8; color:#2c7a3f; border-radius:5px; padding:0 5px; }}
mark.cur {{ background:#ffd66e; color:#7a5b00; }}
.search {{ position:absolute; right:34px; top:30px; display:flex; align-items:center; gap:12px;
  background:#fff; border:1px solid #e0e6f2; border-radius:14px; padding:12px 18px; font-size:21px;
  color:#4a5476; box-shadow:0 8px 24px rgba(30,40,90,.12); }}
.input {{ position:absolute; left:36px; right:36px; bottom:30px; height:84px; border-radius:18px;
  border:1.5px solid #dfe5f2; background:#fbfcfe; display:flex; align-items:center; padding:0 26px;
  font-size:22px; color:#9aa4c0; }}
.card {{ position:absolute; background:#fff; border-radius:20px; border:1px solid #e3e8f4;
  box-shadow:0 20px 50px rgba(30,40,90,.14); padding:26px; }}
.card .h {{ font-size:22px; font-weight:700; color:#2a3358; margin-bottom:16px; }}
.heat {{ right:90px; top:230px; width:420px; }}
.grid {{ display:grid; grid-template-columns:repeat(14,26px); gap:6px; }}
.stat {{ right:90px; top:560px; width:420px; }}
.pill {{ display:inline-block; background:#f0f4ff; border:1px solid #dfe6fb; color:#41549b;
  border-radius:999px; padding:10px 20px; font-size:20px; margin:6px 8px 0 0; }}
.label {{ position:absolute; font-size:21px; font-weight:700; color:#fff; padding:10px 20px;
  border-radius:999px; box-shadow:0 8px 20px rgba(30,40,90,.25); }}
</style></head><body>
<h2>界面增强</h2><div class="sub">搜索 · 概览 · 立牌 —— 装上是客户端本来的样子</div>
<div class="win">
  <div class="search">🔍 token&nbsp;&nbsp;<b style="color:#2c7a3f">2/5</b>&nbsp;&nbsp;↑ ↓</div>
  <div class="msg u">这轮用了多少 <mark class="cur">token</mark>？</div>
  <div class="msg a">本轮消耗 1,842 <mark>token</mark>（ deepseek-chat ）。上周同时段均值 1,530 <mark>token</mark>，明细在概览里……</div>
  <div class="msg a" style="width:60%">已按时间排序，另外两处命中在下面 ↓</div>
  <div class="input">输入消息，或让「增强」润色草稿…
    <img src="{PETS['dsh-maid']}" style="position:absolute; right:14px; bottom:52px; height:180px; filter:drop-shadow(0 8px 16px rgba(0,0,0,.25));">
  </div>
</div>
<div class="card heat"><div class="h">新会话概览 · 热力图</div><div class="grid">{cells}</div></div>
<div class="card stat"><div class="h">本周对比</div>
  <span class="pill">Tokens 128K ↑ 23%</span><span class="pill">会话 46 ↑ 12%</span><span class="pill">贪吃蛇最高分 1,280</span>
</div>
<div class="label" style="left:120px; top:216px; background:#3aa9ff;">会话内搜索</div>
<div class="label" style="right:90px; top:196px; background:#3ab87f;">新会话概览</div>
<div class="label" style="left:850px; bottom:120px; background:#8a6cf0;">宠物立牌</div>
</body></html>"""

jobs = [("promo-hero", hero, 1792, 1024), ("promo-petwindow", petwin, 1536, 1024), ("promo-enhance", enh, 1536, 1024)]
for name, html, w, h in jobs:
    hp = os.path.join(HERE, f"{name}.html")
    with open(hp, "w", encoding="utf-8") as f:
        f.write(html)
    out = os.path.join(HERE, f"{name}.png")
    r = subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                        f"--window-size={w},{h}", "--force-device-scale-factor=2",
                        f"--screenshot={out}", f"file:///{hp.replace(os.sep,'/')}"],
                       capture_output=True, text=True, timeout=120)
    print(name, "rc=", r.returncode, os.path.getsize(out) if os.path.exists(out) else "NO OUTPUT")
    if r.stderr.strip():
        print(r.stderr[-400:])
