
    /** 年度使用报告：限时活动（入口与接口都到 2027-01-01 为止），无开关、默认展示。
     *  数据来自宿主路由 /dsh-familiars/year-report/summary（只读聚合本机会话日志）。
     *  署名用打工人标签（yrWorkerLabel：搬砖人/燃料添加者/牛马），不读任何账号信息。
     *  视觉基准：他批准的 dsh-wrapped.html（2026-12-24）——深藏青外底 + 32px 圆角
     *  卡片 8 页翻页 + 底部三按钮操作栏；1~7 页插画风，第 8 页极简暖白数据页。 */
    const YR_DEADLINE = new Date(2027, 0, 1).getTime()
    const YR_FETCH = '/dsh-familiars/year-report/summary'
    const YR_PROGRESS = '/dsh-familiars/year-report/progress'
    const YR_STYLE_ID = 'dsh-familiars-yr-css'
    const YR_MONO = `ui-monospace,SFMono-Regular,Menlo,Consolas,monospace`
    const YR_CSS = `
.dsh-wb-yr-layer{position:fixed;inset:0;z-index:1200;display:none}
.dsh-wb-yr-layer.dsh-wb-yr-open{display:block}
.dsh-wb-yr-navy{position:absolute;inset:0;background:#0B1033;display:flex;justify-content:center;overflow:hidden;color:#fff;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif;-webkit-font-smoothing:antialiased}
.dsh-wb-yr-navy *{margin:0;padding:0;box-sizing:border-box}
.dsh-wb-yr-phone{width:100%;max-width:480px;height:100%;display:flex;flex-direction:column;padding:18px 14px 12px;position:relative;margin:0 auto}
.dsh-wb-yr-close{position:absolute;top:16px;right:16px;z-index:3;width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:transparent;color:#fff;cursor:pointer;display:grid;place-items:center}
.dsh-wb-yr-close:hover{border-color:#f050a0;color:#f050a0}
.dsh-wb-yr-cardwrap{flex:1;min-height:0;display:flex;padding-bottom:12px}
.dsh-wb-yr-card{flex:1;min-height:0;border-radius:32px;overflow:hidden;position:relative;padding:18px 20px 22px;display:flex;flex-direction:column;animation:dshWbYrSlide .35s ease}
@keyframes dshWbYrSlide{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.dsh-wb-yr-navy .topbar{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
.dsh-wb-yr-navy .dots{display:flex;gap:7px;align-items:center}
.dsh-wb-yr-navy .dots i{width:10px;height:10px;border-radius:50%;border:1.5px dashed rgba(255,255,255,.55);background:transparent;cursor:pointer}
.dsh-wb-yr-navy .dots i.done{border-style:solid;border-color:transparent}
.dsh-wb-yr-navy .dots i.cur{box-shadow:0 0 0 2.5px rgba(255,255,255,.9)}
.dsh-wb-yr-navy .dots i.c1{background:#F05B9A}.dsh-wb-yr-navy .dots i.c2{background:#F5C84C}
.dsh-wb-yr-navy .dots i.c3{background:#4FAE6A}.dsh-wb-yr-navy .dots i.c4{background:#8A6FE8}
.dsh-wb-yr-navy .dots i.c5{background:#F28A3C}.dsh-wb-yr-navy .dots i.c6{background:#2E6BE6}
.dsh-wb-yr-navy .dots i.c7{background:#E8443A}.dsh-wb-yr-navy .dots i.c8{background:#B06FE8}
.dsh-wb-yr-navy .top-icons{display:flex;gap:12px;font-size:15px;opacity:.9}
.dsh-wb-yr-navy .topbar2{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;font-size:12px}
.dsh-wb-yr-navy .chapter{font-weight:700;letter-spacing:.06em}
.dsh-wb-yr-navy .egg{padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.2);font-size:11px}
.dsh-wb-yr-navy .eyebrow{font-size:13px;letter-spacing:.14em;opacity:.85;margin-bottom:6px}
.dsh-wb-yr-navy .giant{font-size:96px;font-weight:900;line-height:.95;letter-spacing:-.01em}
.dsh-wb-yr-navy .giant small{font-size:20px;font-weight:700;letter-spacing:.05em;margin-left:8px}
.dsh-wb-yr-navy .h1{font-size:34px;font-weight:800;line-height:1.15;letter-spacing:.02em}
.dsh-wb-yr-navy .sub{font-size:14px;line-height:1.8;opacity:.88;margin-top:10px}
.dsh-wb-yr-navy .capsule-cta{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:auto;padding:12px 16px;border-radius:999px;background:rgba(255,255,255,.16);font-size:12.5px;cursor:pointer;border:0;color:inherit;width:100%;text-align:left}
.dsh-wb-yr-navy .capsule-cta b{font-weight:600}
.dsh-wb-yr-navy .cat{position:absolute;width:74px;height:64px}
.dsh-wb-yr-navy .cat .head{position:absolute;left:8px;top:14px;width:58px;height:48px;background:#fff;border-radius:46% 46% 50% 50%}
.dsh-wb-yr-navy .cat .ear{position:absolute;top:4px;width:0;height:0;border-left:11px solid transparent;border-right:11px solid transparent;border-bottom:16px solid #fff}
.dsh-wb-yr-navy .cat .ear.l{left:12px;transform:rotate(-14deg)}
.dsh-wb-yr-navy .cat .ear.r{right:12px;transform:rotate(14deg)}
.dsh-wb-yr-navy .cat .eye{position:absolute;top:32px;width:6px;height:8px;border-radius:50%;background:#14162E}
.dsh-wb-yr-navy .cat .eye.l{left:24px}.dsh-wb-yr-navy .cat .eye.r{right:24px}
.dsh-wb-yr-navy .cat .blush{position:absolute;top:42px;width:8px;height:5px;border-radius:50%;background:rgba(240,91,154,.5)}
.dsh-wb-yr-navy .cat .blush.l{left:16px}.dsh-wb-yr-navy .cat .blush.r{right:16px}
.dsh-wb-yr-navy .cat .tail{position:absolute;right:-14px;top:34px;width:22px;height:22px;border:5px solid #fff;border-left:0;border-bottom:0;border-radius:0 14px 0 0}
.dsh-wb-yr-navy .ball{border-radius:50%;display:inline-block}
.dsh-wb-yr-navy .balloon{position:absolute;border-radius:50% 50% 50% 50%/55% 55% 45% 45%}
.dsh-wb-yr-navy .balloon::after{content:"";position:absolute;left:50%;top:100%;width:1.5px;height:34px;background:rgba(255,255,255,.6)}
.dsh-wb-yr-navy .star{position:absolute;color:#F5C84C;font-size:18px}
/* 第 1 页 · 封面 */
.dsh-wb-yr-navy .p1{background:#2E6BE6;color:#fff}
.dsh-wb-yr-navy .p1 .logo-row{display:flex;align-items:center;gap:10px;margin:6px 0 30px}
.dsh-wb-yr-navy .p1 .logo-g{width:40px;height:40px;border-radius:12px;background:#fff;color:#2E6BE6;display:grid;place-items:center;font-size:24px;font-weight:900}
.dsh-wb-yr-navy .p1 .logo-tag{font-size:13px;letter-spacing:.1em;opacity:.9}
.dsh-wb-yr-navy .p1 .h1{font-size:40px}
.dsh-wb-yr-navy .p1 .giant{font-size:118px;margin-top:34px;text-shadow:6px 6px 0 rgba(11,16,51,.28)}
.dsh-wb-yr-navy .p1 .scene{position:relative;flex:1;min-height:150px;margin-top:8px}
.dsh-wb-yr-navy .p1 .cloud{position:absolute;border-radius:999px;background:rgba(255,255,255,.22)}
.dsh-wb-yr-navy .p1 .cat{right:26px;bottom:44px}
.dsh-wb-yr-navy .p1 .b1{left:30px;bottom:120px;width:56px;height:66px;background:#F05B9A}
.dsh-wb-yr-navy .p1 .b2{left:96px;bottom:150px;width:44px;height:52px;background:#F5C84C}
.dsh-wb-yr-navy .p1 .b3{left:60px;bottom:60px;width:38px;height:46px;background:#8A6FE8}
/* 第 2 页 · 全年对话（纸底） */
.dsh-wb-yr-navy .p2{background:#F6F4EE;color:#14162E}
.dsh-wb-yr-navy .p2 .dots i{border-color:rgba(20,22,46,.4)}
.dsh-wb-yr-navy .p2 .dots i.cur{box-shadow:0 0 0 2.5px #14162E}
.dsh-wb-yr-navy .p2 .egg{background:rgba(20,22,46,.08)}
.dsh-wb-yr-navy .p2 .capsule-cta{background:rgba(20,22,46,.08)}
.dsh-wb-yr-navy .p2 .giant{font-size:88px}
.dsh-wb-yr-navy .p2 .months{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:26px;position:relative}
.dsh-wb-yr-navy .p2 .m-cell{aspect-ratio:1.25;border-radius:12px;background:#EAE7DC;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:12px;color:#6D7385}
.dsh-wb-yr-navy .p2 .m-cell b{font-size:16px;color:#14162E}
.dsh-wb-yr-navy .p2 .m-cell.lv1{background:#F9D9E8}
.dsh-wb-yr-navy .p2 .m-cell.lv2{background:#F3A9CC}
.dsh-wb-yr-navy .p2 .m-cell.lv3{background:#F05B9A;color:#fff}
.dsh-wb-yr-navy .p2 .m-cell.lv3 b{color:#fff}
.dsh-wb-yr-navy .p2 .m-cell.lv4{background:#D63C7F;color:#fff}
.dsh-wb-yr-navy .p2 .m-cell.lv4 b{color:#fff}
.dsh-wb-yr-navy .p2 .sticker{position:absolute;right:-6px;top:-14px;background:#F5C84C;color:#14162E;font-size:11px;font-weight:700;padding:5px 10px;border-radius:10px 10px 10px 2px;transform:rotate(6deg);box-shadow:0 3px 0 rgba(20,22,46,.15);z-index:2}
.dsh-wb-yr-navy .p2 .sticker small{display:block;font-weight:500;font-size:10px}
.dsh-wb-yr-navy .p2 .p2-foot{display:flex;justify-content:space-between;align-items:flex-end;margin-top:auto}
.dsh-wb-yr-navy .p2 .mini-stats{display:flex;gap:22px}
.dsh-wb-yr-navy .p2 .mini-stats small{display:block;font-size:11px;color:#6D7385}
.dsh-wb-yr-navy .p2 .mini-stats b{font-size:22px;font-weight:800}
.dsh-wb-yr-navy .p2 .cat{position:relative;right:auto;bottom:auto}
/* 第 3 页 · 最忙的一天 */
.dsh-wb-yr-navy .p3{background:#2E6BE6;color:#fff}
.dsh-wb-yr-navy .p3 .giant{font-size:86px}
.dsh-wb-yr-navy .p3 .tower{position:absolute;right:44px;bottom:170px;width:54px;height:190px;border-radius:10px 10px 0 0;background:repeating-linear-gradient(180deg,#E8443A 0 16px,#fff 16px 32px)}
.dsh-wb-yr-navy .p3 .tower::before{content:"";position:absolute;left:50%;top:-14px;transform:translateX(-50%);width:26px;height:14px;border-radius:8px 8px 0 0;background:#F5C84C}
.dsh-wb-yr-navy .p3 .cat{right:34px;bottom:300px;transform:scale(.85)}
.dsh-wb-yr-navy .p3 .clock{position:absolute;left:30px;bottom:220px;width:56px;height:56px;border-radius:50%;background:#fff;border:4px solid #14162E}
.dsh-wb-yr-navy .p3 .clock::before{content:"";position:absolute;left:50%;top:50%;width:3px;height:18px;background:#14162E;transform:translate(-50%,-100%);border-radius:2px}
.dsh-wb-yr-navy .p3 .clock::after{content:"";position:absolute;left:50%;top:50%;width:14px;height:3px;background:#F05B9A;transform:translate(0,-50%);border-radius:2px}
.dsh-wb-yr-navy .p3 .week{display:flex;align-items:flex-end;gap:8px;height:110px;margin-top:auto;padding:14px 12px 10px;background:rgba(240,91,154,.9);border-radius:20px}
.dsh-wb-yr-navy .p3 .wk{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end}
.dsh-wb-yr-navy .p3 .wk i{display:block;width:100%;border-radius:6px 6px 0 0;background:rgba(255,255,255,.55)}
.dsh-wb-yr-navy .p3 .wk.hot i{background:#fff}
.dsh-wb-yr-navy .p3 .wk span{font-size:10px;opacity:.9}
.dsh-wb-yr-navy .p3 .wk.hot span{font-weight:800}
.dsh-wb-yr-navy .p3 .capsule-cta{margin-top:14px}
/* 第 4 页 · 最长连续（浅粉底） */
.dsh-wb-yr-navy .p4{background:#F6DCE8;color:#14162E}
.dsh-wb-yr-navy .p4 .dots i{border-color:rgba(20,22,46,.4)}
.dsh-wb-yr-navy .p4 .dots i.cur{box-shadow:0 0 0 2.5px #14162E}
.dsh-wb-yr-navy .p4 .egg{background:rgba(20,22,46,.08)}
.dsh-wb-yr-navy .p4 .capsule-cta{background:rgba(20,22,46,.08)}
.dsh-wb-yr-navy .p4 .giant{font-size:92px}
.dsh-wb-yr-navy .p4 .caterpillar{display:flex;align-items:center;margin-top:auto;padding:20px 0 8px;position:relative}
.dsh-wb-yr-navy .p4 .caterpillar .ball{width:30px;height:30px;margin-left:-6px;box-shadow:inset -4px -5px 0 rgba(11,16,51,.12);flex:none}
.dsh-wb-yr-navy .p4 .caterpillar .ball:first-of-type{margin-left:0}
.dsh-wb-yr-navy .p4 .worm-note{text-align:center;font-size:12px;color:#6D7385;padding:6px 0 4px}
.dsh-wb-yr-navy .p4 .cat{position:relative;margin:10px auto 0;transform:scale(.9)}
/* 第 5 页 · 对话节奏 */
.dsh-wb-yr-navy .p5{background:#2E6BE6;color:#fff}
.dsh-wb-yr-navy .p5 .giant{font-size:88px}
.dsh-wb-yr-navy .p5 .fuel{display:flex;align-items:center;gap:26px;margin-top:auto;margin-bottom:26px}
.dsh-wb-yr-navy .p5 .donut{position:relative;width:150px;height:150px;border-radius:50%;flex:none;margin-bottom:24px}
.dsh-wb-yr-navy .p5 .donut::after{content:"";position:absolute;inset:18px;border-radius:50%;background:#2E6BE6}
.dsh-wb-yr-navy .p5 .donut b{position:absolute;inset:0;display:grid;place-items:center;z-index:1;font-size:26px;font-weight:800}
.dsh-wb-yr-navy .p5 .donut small{position:absolute;left:0;right:0;top:100%;margin-top:10px;text-align:center;font-size:12px;opacity:.9}
.dsh-wb-yr-navy .p5 .fuel-stats{display:flex;flex-direction:column;gap:14px}
.dsh-wb-yr-navy .p5 .fuel-stats small{display:block;font-size:11px;opacity:.75}
.dsh-wb-yr-navy .p5 .fuel-stats b{font-size:22px;font-weight:800;font-variant-numeric:tabular-nums}
.dsh-wb-yr-navy .p5 .cat{right:16px;bottom:120px;transform:scale(.85)}
.dsh-wb-yr-navy .p5 .capsule-cta{margin-top:16px}
/* 第 6 页 · 趁手工具 */
.dsh-wb-yr-navy .p6{background:#2E6BE6;color:#fff}
.dsh-wb-yr-navy .p6 .giant{font-size:56px;letter-spacing:0}
.dsh-wb-yr-navy .p6 .balloons{position:relative;flex:1;min-height:220px;margin-top:14px}
.dsh-wb-yr-navy .p6 .bl{position:absolute;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-weight:800;border-radius:50%}
.dsh-wb-yr-navy .p6 .bl small{font-weight:600;font-size:12px;opacity:.95}
.dsh-wb-yr-navy .p6 .bl::after{content:"";position:absolute;left:50%;top:100%;width:1.5px;height:44px;background:rgba(255,255,255,.55)}
.dsh-wb-yr-navy .p6 .bl1{left:8px;top:26px;width:128px;height:128px;background:#F05B9A;font-size:22px}
.dsh-wb-yr-navy .p6 .bl2{right:26px;top:6px;width:92px;height:92px;background:#F5C84C;color:#14162E;font-size:18px}
.dsh-wb-yr-navy .p6 .bl3{right:66px;top:118px;width:80px;height:80px;background:#4FAE6A;font-size:16px}
.dsh-wb-yr-navy .p6 .palette{position:absolute;left:14px;bottom:6px;width:64px;height:48px;border-radius:50% 50% 46% 46%;background:#fff}
.dsh-wb-yr-navy .p6 .palette i{position:absolute;width:10px;height:10px;border-radius:50%}
.dsh-wb-yr-navy .p6 .cat{right:16px;bottom:0;transform:scale(.85)}
/* 第 7 页 · 新的疆土（蓝+绿地） */
.dsh-wb-yr-navy .p7{background:#2E6BE6;color:#fff;padding-bottom:0}
.dsh-wb-yr-navy .p7 .giant{font-size:96px}
.dsh-wb-yr-navy .p7 .field{position:relative;margin:auto -20px 0;flex:1;min-height:250px;background:linear-gradient(180deg,rgba(79,174,106,0) 0%,#3E9E5C 34%,#358B50 100%);padding:0 20px}
.dsh-wb-yr-navy .p7 .sprouts{position:absolute;left:0;right:0;bottom:86px;display:flex;justify-content:space-around;align-items:flex-end;padding:0 26px}
.dsh-wb-yr-navy .p7 .sprout{display:flex;flex-direction:column;align-items:center}
.dsh-wb-yr-navy .p7 .sprout .stem{width:3px;height:26px;background:#1F6B38;border-radius:2px}
.dsh-wb-yr-navy .p7 .sprout .leaf{width:22px;height:14px;border-radius:50% 50% 50% 0;background:#7FD695;transform:rotate(-24deg);margin-bottom:-4px}
.dsh-wb-yr-navy .p7 .sprout .flower{width:20px;height:20px;border-radius:50%;margin-bottom:-2px;border:3px solid #fff}
.dsh-wb-yr-navy .p7 .cat{left:26px;bottom:66px;transform:scale(.9)}
.dsh-wb-yr-navy .p7 .can{position:absolute;left:96px;bottom:96px;width:44px;height:34px;border-radius:8px 8px 10px 10px;background:#F5C84C;transform:rotate(18deg)}
.dsh-wb-yr-navy .p7 .can::before{content:"";position:absolute;right:-16px;top:2px;width:18px;height:6px;border-radius:3px;background:#F5C84C;transform:rotate(30deg)}
.dsh-wb-yr-navy .p7 .drop{position:absolute;width:5px;height:8px;border-radius:50% 50% 60% 60%;background:#BFE3FF}
.dsh-wb-yr-navy .p7 .maple{position:absolute;right:30px;bottom:150px;font-size:26px;transform:rotate(-16deg)}
.dsh-wb-yr-navy .p7 .capsule-cta{position:absolute;left:20px;right:20px;bottom:22px;width:auto}
/* 第 8 页 · DSH 极简收尾页 */
.dsh-wb-yr-navy .p8{background:#F7F7F2;color:#14161A;padding:26px 24px 20px}
.dsh-wb-yr-navy .p8 .d-hd{display:flex;justify-content:space-between;align-items:baseline}
.dsh-wb-yr-navy .p8 .d-hd b{font-size:20px;font-weight:800;letter-spacing:.02em}
.dsh-wb-yr-navy .p8 .d-hd span{font-size:12px;color:#6E7264}
.dsh-wb-yr-navy .p8 .d-title{font-size:56px;font-weight:800;line-height:1.05;margin-top:26px;letter-spacing:.01em}
.dsh-wb-yr-navy .p8 .d-user{font-size:15px;color:#6E7264;margin-top:10px}
.dsh-wb-yr-navy .p8 .d-range{font-size:13.5px;color:#6E7264;margin-top:4px}
.dsh-wb-yr-navy .p8 .d-giant{display:flex;align-items:baseline;gap:12px;margin-top:18px}
.dsh-wb-yr-navy .p8 .d-giant b{font-size:68px;font-weight:800;font-variant-numeric:tabular-nums;line-height:1}
.dsh-wb-yr-navy .p8 .d-giant span{font-size:15px;color:#6E7264}
.dsh-wb-yr-navy .p8 .d-heat{display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,8px);grid-auto-columns:8px;gap:3px;margin-top:22px;justify-content:space-between}
.dsh-wb-yr-navy .p8 .d-heat i{width:8px;height:8px;border-radius:1.5px;background:#E6E6E1}
.dsh-wb-yr-navy .p8 .d-heat i.a1{background:#B9B9B0}
.dsh-wb-yr-navy .p8 .d-heat i.a2{background:#6F6F66}
.dsh-wb-yr-navy .p8 .d-heat i.a3{background:#2A2A26}
.dsh-wb-yr-navy .p8 .d-heat i.pk{background:#EC4899}
.dsh-wb-yr-navy .p8 .d-heatnote{display:flex;justify-content:space-between;font-size:10px;color:#6E7264;margin-top:6px}
.dsh-wb-yr-navy .p8 .d-s4{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:18px}
.dsh-wb-yr-navy .p8 .d-s4>div{border-top:1.5px solid #14161A;padding-top:8px}
.dsh-wb-yr-navy .p8 .d-s4 small{display:block;font-size:10px;color:#6E7264;margin-bottom:5px}
.dsh-wb-yr-navy .p8 .d-s4 b{font-size:15px;font-weight:800;font-variant-numeric:tabular-nums}
.dsh-wb-yr-navy .p8 .d-bar1{height:24px;background:#EC4899;margin-top:22px;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 10px;color:#fff;font-size:11px;font-weight:600;font-variant-numeric:tabular-nums}
.dsh-wb-yr-navy .p8 .d-bar1 span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsh-wb-yr-navy .p8 .d-bar2{margin-top:12px}
.dsh-wb-yr-navy .p8 .d-bar2 .lab{display:flex;justify-content:space-between;gap:10px;margin-bottom:5px;font-size:10px;color:#6E7264}
.dsh-wb-yr-navy .p8 .d-bar2 .lab em{font-style:normal;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsh-wb-yr-navy .p8 .d-bar2 i{display:block;height:6px;background:#14161A}
.dsh-wb-yr-navy .p8 .d-bar2 span{font-size:10px;color:#6E7264;font-variant-numeric:tabular-nums;white-space:nowrap}
.dsh-wb-yr-navy .p8 .d-title2{display:flex;justify-content:space-between;align-items:flex-end;margin-top:auto;padding-top:18px;gap:12px}
.dsh-wb-yr-navy .p8 .d-title2 small{display:block;font-size:11px;color:#6E7264;letter-spacing:.24em;margin-bottom:6px}
.dsh-wb-yr-navy .p8 .d-title2 p{font-size:13px;font-weight:700;color:#3A3D33;max-width:180px;line-height:1.5}
.dsh-wb-yr-navy .p8 .d-title2 b{font-size:26px;font-weight:800;color:#EC4899;white-space:nowrap}
.dsh-wb-yr-navy .p8 .d-ft{display:flex;justify-content:space-between;margin-top:14px;padding-top:10px;border-top:1px solid rgba(20,22,26,.18);font-size:10px;color:#6E7264}
/* 底部固定操作栏 */
.dsh-wb-yr-navy .actions{display:flex;gap:10px;padding:0 2px}
.dsh-wb-yr-navy .abtn{flex:1;height:46px;border-radius:999px;font-size:14px;font-weight:700;border:0;cursor:pointer;letter-spacing:.02em}
.dsh-wb-yr-navy .abtn.replay{background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,.5)}
.dsh-wb-yr-navy .abtn.save{background:#F6C744;color:#121735}
.dsh-wb-yr-navy .abtn.share{background:#F25D95;color:#fff}
.dsh-wb-yr-navy .toast{position:absolute;left:50%;bottom:84px;transform:translateX(-50%);background:rgba(20,22,46,.92);color:#fff;font-size:12.5px;padding:9px 16px;border-radius:999px;opacity:0;transition:opacity .25s;pointer-events:none;z-index:5;white-space:nowrap}
.dsh-wb-yr-navy .toast.on{opacity:1}
/* 加载 / 失败 */
.dsh-wb-yr-navy .loading{margin:auto;width:100%;max-width:360px;color:#fff;padding:0 10px}
.dsh-wb-yr-navy .load-line{font:13px ui-monospace,Menlo,monospace;margin-bottom:14px}
.dsh-wb-yr-navy .loadbar{height:4px;background:rgba(255,255,255,.18);overflow:hidden;border-radius:2px}
.dsh-wb-yr-navy .loadbar i{display:block;height:100%;width:0;background:#F25D95;transition:width .4s ease}
.dsh-wb-yr-navy .loadbar.ind i{width:35%;transition:none;animation:dshWbYrInd 1.3s ease-in-out infinite}
@keyframes dshWbYrInd{0%{margin-left:-35%}100%{margin-left:100%}}
.dsh-wb-yr-navy .load-note{margin-top:14px;font:11px ui-monospace,Menlo,monospace;color:rgba(255,255,255,.55)}
.dsh-wb-yr-navy .load-err{color:#F6A9C6;font:13px ui-monospace,Menlo,monospace}
.dsh-wb-yr-navy .load-err button{margin-left:12px;padding:5px 12px;border:1px solid rgba(242,93,149,.6);background:transparent;color:#F6A9C6;cursor:pointer;font:12px ui-monospace,Menlo,monospace;border-radius:6px}
/* 工具行入口按钮 */
.dsh-wb-yr-entry{width:28px;height:28px;display:grid;place-items:center;border-radius:8px;color:inherit;background:none;border:0;cursor:pointer;padding:0}
.dsh-wb-yr-entry:hover{background:rgba(0,0,0,.06)}
.dsh-wb-yr-entry svg{width:16px;height:16px;display:block}
/* 立牌旁的年报气泡：锚点与 .dsh-wb-perch 同容器（.dsh-wb-actions），
   显隐跟立牌走（默认仅新会话页 composerHero）。 */
.dsh-wb-yr-bubble{display:none;position:absolute;right:100px;bottom:calc(100% + 22px);z-index:6;align-items:center;gap:8px;padding:8px 8px 8px 12px;border-radius:6px;background:var(--dsw-alias-bg-layer-1,#fff);border:1px solid rgba(16,16,32,.14);box-shadow:0 4px 12px rgba(16,16,32,.1);cursor:pointer;white-space:nowrap;font:12.5px/1.4 Inter,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif}
.an3WzG_composerHero .dsh-wb-yr-bubble{display:flex}
.dsh-wb-yr-bubble::after{content:"";position:absolute;right:-5.5px;top:50%;width:10px;height:10px;margin-top:-5px;background:inherit;border-top:1px solid rgba(16,16,32,.14);border-right:1px solid rgba(16,16,32,.14);transform:rotate(45deg)}
.dsh-wb-yr-bubble:hover{border-color:rgba(240,80,160,.5)}
.dsh-wb-yr-bubble-text{color:#101020}
.dsh-wb-yr-bubble-cta{color:#f050a0;font-weight:600}
.dsh-wb-yr-bubble-x{display:grid;place-items:center;width:20px;height:20px;border:0;border-radius:4px;background:none;color:#8a8a92;cursor:pointer;font:14px/1 ui-monospace,Menlo,monospace;padding:0}
.dsh-wb-yr-bubble-x:hover{background:rgba(16,16,32,.07);color:#101020}
`
    function installYearReportStyle() {
      document.getElementById(YR_STYLE_ID)?.remove()
      const el = document.createElement('style')
      el.id = YR_STYLE_ID
      el.textContent = YR_CSS
      document.head.appendChild(el)
      return () => { document.getElementById(YR_STYLE_ID)?.remove() }
    }

    /** 人格规则：全部从摘要 JSON 推导，≤11 条；主人格取优先级最高的一类，
        副签从其余命中规则里按权重取前两条。 */
    function yrPersonaOf(p) {
      const msgTotal = p.msgTotal || p.hours.reduce((a, b) => a + b, 0)
      const shellNames = new Set(['ops_bash', 'pwsh', 'bash'])
      const shell = p.tools.reduce((a, [n, c]) => a + (shellNames.has(n) ? c : 0), 0)
      const shellShare = p.toolTotal > 0 ? shell / p.toolTotal : 0
      const weekendShare = msgTotal > 0 ? (p.dow[0] + p.dow[6]) / msgTotal : 0
      const workdayShare = msgTotal > 0 ? (p.dow[1] + p.dow[2] + p.dow[3] + p.dow[4] + p.dow[5]) / msgTotal : 0
      const dayShare = msgTotal > 0 ? p.hours.slice(9, 19).reduce((a, b) => a + b, 0) / msgTotal : 0
      const pctText = (x) => `${Math.round(x * 100)}%`
      const tags = []
      if (p.lateRatio >= 10) tags.push({ id: 'night', weight: 10, name: '夜猫子', desc: `深夜（0–6 点）贡献了 ${p.lateRatio}% 的对话` })
      if (p.lateRatio <= 1 && msgTotal >= 1000) tags.push({ id: 'early', weight: 4, name: '自律作息', desc: `深夜只占 ${p.lateRatio}%，几乎不熬夜` })
      if (shellShare >= 0.5) tags.push({ id: 'shell', weight: 9, name: '命令行原住民', desc: `shell 占了全部工具调用的 ${pctText(shellShare)}` })
      if (p.cacheHit >= 70) tags.push({ id: 'cache', weight: 8, name: '缓存理财师', desc: `缓存命中率 ${p.cacheHit}%，省下了大头开销` })
      if (weekendShare >= 0.3) tags.push({ id: 'weekend', weight: 9, name: '周末战士', desc: `周末贡献了 ${pctText(weekendShare)} 的对话` })
      if (workdayShare >= 0.8 && dayShare >= 0.6) tags.push({ id: 'commuter', weight: 9, name: '通勤型', desc: `周一到周五的白天贡献了近九成对话` })
      if (p.longestStreak >= 30) tags.push({ id: 'streak', weight: 7, name: '铁人连续', desc: `最长连续使用 ${p.longestStreak} 天` })
      else if (p.longestStreak >= 13) tags.push({ id: 'streak', weight: 5, name: '连续作战', desc: `最长连续使用 ${p.longestStreak} 天` })
      if (p.peakTurns >= 100) tags.push({ id: 'burst', weight: 6, name: '单日爆发', desc: `单日最高 ${p.peakTurns} 轮（${p.peakDay}）` })
      if (p.toolTotal >= 50000) tags.push({ id: 'toolmaster', weight: 8, name: '工具狂魔', desc: `全年 ${p.toolTotal.toLocaleString()} 次工具调用` })
      if (p.completionRate >= 90 && p.ended >= 100) tags.push({ id: 'finisher', weight: 5, name: '有始有终', desc: `轮次完成率 ${p.completionRate}%` })
      const pick = (id) => tags.find((t) => t.id === id)
      let main
      if (pick('night')) main = { id: 'night', title: '深夜驯兽师', desc: `一年里 ${p.lateRatio}% 的对话发生在凌晨。别人睡觉的时候，你在和模型较劲。` }
      else if (pick('commuter')) main = { id: 'commuter', title: '通勤型架构师', desc: `工作时间高度规律：白天贡献了近九成对话，深夜占比只有 ${p.lateRatio}%。不靠熬夜堆产量，靠 ${p.cacheHit}% 的缓存命中率和 ${p.toolTotal.toLocaleString()} 次工具调用稳步推进。` }
      else if (pick('weekend')) main = { id: 'weekend', title: '周末造物主', desc: `周末贡献了 ${pctText(weekendShare)} 的对话。工作日归工作，周末才是你的建造时间。` }
      else if (pick('toolmaster')) main = { id: 'toolmaster', title: '工具狂魔本魔', desc: `全年 ${p.toolTotal.toLocaleString()} 次工具调用，平均每个活跃日 ${Math.round(p.toolTotal / Math.max(1, p.activeDays))} 次。` }
      else main = { id: 'steady', title: '稳定输出型选手', desc: `${p.activeDays} 个活跃日、${p.turns.toLocaleString()} 轮对话，没有极端峰值，但一直在场。` }
      const subs = tags.filter((t) => t.id !== main.id).sort((a, b) => b.weight - a.weight).slice(0, 2)
      let hash = 0
      for (const ch of main.title) hash = (hash + ch.codePointAt(0)) % 97
      return { ...main, subs, no: (hash % 13) + 1, shellShare }
    }

    /** 数字格式化：千分位空格分组。 */
    const yrFmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
    const yrFmtToken = (n) => {
      if (n >= 1e8) return `${Math.round(n / 1e7) / 10} 亿`
      if (n >= 1e4) return `${Math.round(n / 1e3) / 10} 万`
      return String(n)
    }

    /** 署名标签：不要真实账号名，打工人自嘲三选一，按轮次取模（同一数据集稳定）。 */
    const YR_WORKER_LABELS = ['搬砖人', '燃料添加者', '牛马']
    function yrWorkerLabel(p) {
      return YR_WORKER_LABELS[(p.turns ?? 0) % YR_WORKER_LABELS.length]
    }

    /** 贡献热力图数据：最近 371 天（53 列 × 7 行，列=周，行=周日~周六），
        按轮次分 5 级；峰值日单独标 pk。 */
    function yrHeatCells(days, peakDay) {
      const pad2 = (n) => String(n).padStart(2, '0')
      const keyOf = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
      const values = Object.values(days)
      const q = (p) => {
        const v = values.filter((n) => n > 0).sort((a, b) => a - b)
        return v.length === 0 ? 0 : v[Math.min(v.length - 1, Math.floor(v.length * p))]
      }
      const th = [q(0.4), q(0.65), q(0.85), q(0.97)]
      const level = (n) => {
        if (!n || n <= 0) return 0
        let l = 1
        for (let i = 0; i < th.length; i++) if (n >= th[i] && th[i] > 0) l = i + 2
        return Math.min(4, l)
      }
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const end = new Date(today)
      end.setDate(end.getDate() + (6 - end.getDay()))
      const start = new Date(end)
      start.setDate(start.getDate() - 370)
      const cells = []
      for (let i = 0; i < 371; i++) {
        const d = new Date(start)
        d.setDate(start.getDate() + i)
        const key = keyOf(d)
        const n = days[key] ?? 0
        cells.push({ key, n, level: key === peakDay ? 'pk' : `l${level(n)}`, future: d > today })
      }
      return cells
    }

    /** 最活跃月份（按轮次）。 */
    function yrPeakMonth(days) {
      const byMonth = new Map()
      for (const [k, v] of Object.entries(days)) {
        const m = Number(k.slice(5, 7))
        byMonth.set(m, (byMonth.get(m) ?? 0) + v)
      }
      let best = 0
      let bestV = 0
      for (const [m, v] of byMonth) {
        if (v > bestV) { best = m; bestV = v }
      }
      return best
    }

    /** 分享卡：canvas 渲 1080×1920 PNG（极简暖白第 8 页的竖版），本地生成不上传。 */
    function yrRenderShareCard(p, persona, heat) {
      const W = 1080
      const H = 1920
      const cv = document.createElement('canvas')
      cv.width = W
      cv.height = H
      const g = cv.getContext('2d')
      const mono = (size, weight = 600) => `${weight} ${size}px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace`
      const sans = (size, weight = 700) => `${weight} ${size}px -apple-system,'PingFang SC','Microsoft YaHei',sans-serif`
      const INK = '#14161A'
      const FG = '#6E7264'
      const PINK = '#EC4899'
      g.fillStyle = '#F7F7F2'
      g.fillRect(0, 0, W, H)
      const M = 80
      // 头部：logo + 年份标签
      g.fillStyle = INK
      g.font = sans(40, 800)
      g.fillText('DSH', M, 210)
      g.font = mono(30)
      g.fillStyle = FG
      g.textAlign = 'right'
      g.fillText(`${p.year} · 年 度 报 告`, W - M, 210)
      g.textAlign = 'left'
      // 大标题 + 用户行
      g.fillStyle = INK
      g.font = sans(104, 700)
      g.fillText(`我 的 ${p.year}`, M, 380)
      g.font = mono(34)
      g.fillStyle = FG
      g.fillText(`${yrWorkerLabel(p)} · 从 ${p.firstDate ?? '—'} 相遇`, M, 458)
      g.fillText(`全 年 使 用 · 截 至 ${p.generatedAt.slice(5, 7)} 月 ${p.generatedAt.slice(8, 10)} 日`, M, 570)
      // 巨号数字：轮次
      g.fillStyle = INK
      g.font = sans(150, 800)
      g.fillText(yrFmt(p.turns), M - 6, 760)
      const giantW = g.measureText(yrFmt(p.turns)).width
      g.font = mono(30)
      g.fillStyle = FG
      g.fillText('轮 对 话', M + giantW + 16, 760)
      // 热力图
      const heatTop = 830
      const gap = 5
      const cell = Math.floor((W - M * 2 - gap * 52) / 53)
      const LEVELS = { l0: '#E6E6E1', l1: '#D8D8CF', l2: '#B9B9B0', l3: '#6F6F66', l4: '#2A2A26', pk: PINK }
      heat.forEach((c, i) => {
        const col = Math.floor(i / 7)
        const row = i % 7
        g.fillStyle = LEVELS[c.future ? 'l0' : c.level] ?? LEVELS.l0
        g.fillRect(M + col * (cell + gap), heatTop + row * (cell + gap), cell, cell)
      })
      g.font = mono(22)
      g.fillStyle = FG
      g.fillText('少', M, heatTop + 7 * (cell + gap) + 30)
      g.textAlign = 'right'
      g.fillText('多', W - M, heatTop + 7 * (cell + gap) + 30)
      g.textAlign = 'left'
      // 四列统计
      const s4Top = heatTop + 7 * (cell + gap) + 78
      const s4 = [
        ['最 长 连 续', `${p.longestStreak} 天`],
        ['最 活 跃 月 份', `${yrPeakMonth(p.days)} 月`],
        ['最 爱 周 几', ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][p.dow.indexOf(Math.max(...p.dow))]],
        ['活 跃 天 数', `${p.activeDays} 天`],
      ]
      const colW = (W - M * 2 - 3 * 40) / 4
      s4.forEach(([label, value], i) => {
        const x = M + i * (colW + 40)
        g.fillStyle = INK
        g.fillRect(x, s4Top, colW, 3)
        g.font = mono(24)
        g.fillStyle = FG
        g.fillText(label, x, s4Top + 42)
        g.font = sans(46, 700)
        g.fillStyle = INK
        g.fillText(value, x, s4Top + 100)
      })
      // 模型横条：第一名全宽粉，二三名墨条（与第 8 页一致，工具已有专页）
      const barTop = s4Top + 168
      const top = p.models.slice(0, 3)
      const modelTotal = p.models.reduce((a, [, c]) => a + c, 0)
      if (top.length > 0 && modelTotal > 0) {
        g.fillStyle = PINK
        g.fillRect(M, barTop, W - M * 2, 44)
        g.fillStyle = '#fff'
        g.font = mono(26, 600)
        g.fillText(top[0][0], M + 18, barTop + 31)
        g.textAlign = 'right'
        g.fillText(`${Math.round((top[0][1] / modelTotal) * 100)}%`, W - M - 18, barTop + 31)
        g.textAlign = 'left'
        top.slice(1).forEach(([name, count], i) => {
          const y = barTop + 62 + i * 34
          g.font = mono(20)
          g.fillStyle = FG
          g.fillText(`${name} · ${Math.round((count / modelTotal) * 100)}%`, M, y + 8)
          g.fillStyle = INK
          g.fillRect(M, y + 16, (W - M * 2) * (count / top[0][1]), 12)
        })
      }
      // 年度称号
      const capY = H - 330
      g.fillStyle = FG
      g.font = mono(24)
      g.fillText('年 度 称 号', M, capY)
      g.font = mono(26)
      g.fillText(persona.subs[0]?.desc ?? '', M, capY + 42)
      g.fillStyle = PINK
      g.font = sans(64, 800)
      g.textAlign = 'right'
      g.fillText(persona.title, W - M, capY + 52)
      g.textAlign = 'left'
      // 底部
      g.strokeStyle = 'rgba(20,22,26,.18)'
      g.beginPath()
      g.moveTo(M, H - 132.5)
      g.lineTo(W - M, H - 132.5)
      g.stroke()
      g.font = mono(24)
      g.fillStyle = FG
      g.fillText('dsh · 本 机 会 话 日 志', M, H - 76)
      g.textAlign = 'right'
      g.fillText(`只 读 · ${p.generatedAt.slice(0, 10)} 生 成`, W - M, H - 76)
      g.textAlign = 'left'
      return cv
    }

    function makeYearReportOverlay(React) {
      const h = React.createElement
      const CLOSE_SVG = h('svg', { viewBox: '0 0 16 16', 'aria-hidden': true },
        h('path', { d: 'm4 4 8 8M12 4l-8 8', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' }))
      const DOW_NAMES = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
      const DOW_MON_FIRST = [1, 2, 3, 4, 5, 6, 0]
      const BALL_COLORS = ['#F05B9A', '#F5C84C', '#4FAE6A', '#8A6FE8', '#F28A3C', '#2E6BE6', '#E8443A']
      const fmtDay = (k) => (k ? `${Number(k.slice(5, 7))}月${Number(k.slice(8, 10))}日` : '—')
      const dowNameOf = (k) => DOW_NAMES[new Date(`${k}T00:00:00`).getDay()]

      const Cat = ({ style }) => h('div', { className: 'cat', style },
        h('i', { className: 'ear l' }), h('i', { className: 'ear r' }),
        h('div', { className: 'head' }),
        h('i', { className: 'eye l' }), h('i', { className: 'eye r' }),
        h('i', { className: 'blush l' }), h('i', { className: 'blush r' }),
        h('i', { className: 'tail' }))
      Cat.displayName = 'YrCat'

      /** 卡片顶栏：8 彩点（≤当前页实心、当前页加白环、之后虚线）+ 星/播放 + 章节名 + 彩蛋胶囊。 */
      const TopBar = ({ page, chapter, eggText, onGo }) => h('div', null,
        h('div', { className: 'topbar' },
          h('div', { className: 'dots' },
            Array.from({ length: 8 }, (_, i) => h('i', {
              key: i,
              className: `c${i + 1}${i + 1 <= page ? ' done' : ''}${i + 1 === page ? ' cur' : ''}`,
              onClick: () => onGo(i),
            }))),
          h('div', { className: 'top-icons' }, '☆ ▶')),
        h('div', { className: 'topbar2' },
          h('div', { className: 'chapter' }, chapter),
          h('div', null, h('span', { className: 'egg' }, eggText))))
      TopBar.displayName = 'YrTopBar'

      const Capsule = ({ left, mid, right, onNext }) => h('button', { type: 'button', className: 'capsule-cta', onClick: onNext },
        h('b', null, left), h('span', null, mid), h('span', null, right ?? '↑'))
      Capsule.displayName = 'YrCapsule'

      function YrReport({ payload, onClose }) {
        const persona = React.useMemo(() => yrPersonaOf(payload), [payload])
        const heat = React.useMemo(() => yrHeatCells(payload.days ?? {}, payload.peakDay), [payload])
        const [slide, setSlide] = React.useState(0)
        const [notice, setNotice] = React.useState('')
        const noticeTimer = React.useRef(0)
        const say = (text) => {
          setNotice(text)
          clearTimeout(noticeTimer.current)
          noticeTimer.current = setTimeout(() => setNotice(''), 3200)
        }
        React.useEffect(() => () => clearTimeout(noticeTimer.current), [])
        const go = (i) => setSlide(Math.max(0, Math.min(7, i)))
        const next = () => setSlide((s) => Math.min(7, s + 1))
        React.useEffect(() => {
          const onKey = (e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') setSlide((s) => Math.min(7, s + 1))
            else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') setSlide((s) => Math.max(0, s - 1))
          }
          window.addEventListener('keydown', onKey)
          return () => window.removeEventListener('keydown', onKey)
        }, [])
        /* 数据派生 */
        const days = payload.days ?? {}
        const monthTotals = Array(12).fill(0)
        for (const [k, v] of Object.entries(days)) monthTotals[Number(k.slice(5, 7)) - 1] += v
        const monthsActive = monthTotals.filter((v) => v > 0).length
        const monthMax = Math.max(...monthTotals)
        const peakMonth = yrPeakMonth(days)
        const dowPeakIdx = payload.dow.indexOf(Math.max(...payload.dow))
        const dowPeak = DOW_NAMES[dowPeakIdx]
        const dowMonFirst = DOW_MON_FIRST.map((i) => payload.dow[i] ?? 0)
        const dowMax = Math.max(...dowMonFirst)
        const avg = payload.activeDays > 0 ? Math.round(payload.turns / payload.activeDays) : 0
        const peakPct = payload.turns > 0 ? Math.max(1, Math.round((payload.peakTurns / payload.turns) * 100)) : 0
        const egg = eggCollectionInfo()
        const eggText = `🎁 彩蛋 ${egg.litCount}/${egg.total}`
        const accountLabel = yrWorkerLabel(payload)
        const shellPct = Math.round((persona.shellShare ?? 0) * 100)
        const top3 = payload.tools.slice(0, 3)
        const top1Pct = payload.toolTotal > 0 && top3.length > 0 ? Math.round((top3[0][1] / payload.toolTotal) * 100) : 0
        const topModels = payload.models.slice(0, 5)
        const modelTotal = payload.models.reduce((a, [, c]) => a + c, 0)
        const untilText = `${Number(payload.generatedAt.slice(5, 7))} 月 ${Number(payload.generatedAt.slice(8, 10))} 日`
        const monthLv = (v) => (v <= 0 ? '' : v === monthMax ? 'lv4' : v >= monthMax * 0.5 ? 'lv3' : v >= monthMax * 0.25 ? 'lv2' : 'lv1')
        const streakTail = payload.longestStreak >= 14 ? '，已经超过两周' : payload.longestStreak >= 10 ? '，快顶满两周' : payload.longestStreak >= 7 ? '，已经顶满一整周' : '，再加把劲就满一周'
        const saveCard = () => {
          try {
            yrRenderShareCard(payload, persona, heat).toBlob((blob) => {
              if (blob === null) { say('生成图片失败'); return }
              const a = document.createElement('a')
              a.href = URL.createObjectURL(blob)
              a.download = `dsh-${payload.year}-year-report.png`
              a.click()
              setTimeout(() => URL.revokeObjectURL(a.href), 5000)
              say('已保存 1080×1920 PNG 分享卡')
            }, 'image/png')
          } catch { say('生成图片失败') }
        }
        const copyCard = async () => {
          try {
            const blob = await new Promise((resolve) => yrRenderShareCard(payload, persona, heat).toBlob(resolve, 'image/png'))
            if (blob === null || typeof ClipboardItem === 'undefined' || !navigator.clipboard?.write) throw new Error('no clipboard')
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
            say('分享卡已复制到剪贴板')
          } catch {
            say('复制不可用，已改为保存图片')
            saveCard()
          }
        }
        const p8heat = heat.slice(-294)
        const slides = [
          /* 01 封面 */
          h('section', { key: 'p1', className: 'dsh-wb-yr-card p1' },
            h(TopBar, { page: 1, chapter: '01 · 封面', eggText, onGo: go }),
            h('div', { className: 'logo-row' },
              h('div', { className: 'logo-g' }, 'D'),
              h('div', { className: 'logo-tag' }, `DSH · ${payload.year} 年度报告`)),
            h('h1', { className: 'h1' }, '常驻的一年'),
            h('p', { className: 'sub' }, monthsActive >= 2
              ? `相遇的 ${monthsActive} 个月里，有 ${payload.activeDays} 天都有你的身影`
              : `从 ${payload.firstDate ?? '—'} 相遇，${payload.activeDays} 天都有你的身影`),
            h('div', { className: 'giant' }, String(payload.year)),
            h('div', { className: 'scene' },
              h('div', { className: 'cloud', style: { left: '10px', top: '24px', width: '86px', height: '26px' } }),
              h('div', { className: 'cloud', style: { right: '34px', top: '0', width: '64px', height: '20px' } }),
              h('span', { className: 'star', style: { left: '150px', top: '10px' } }, '✦'),
              h('span', { className: 'star', style: { right: '100px', top: '60px', fontSize: '12px' } }, '✦'),
              h('div', { className: 'balloon b1' }), h('div', { className: 'balloon b2' }), h('div', { className: 'balloon b3' }),
              h(Cat, null)),
            h(Capsule, { left: `${payload.year} · 年度报告`, mid: '下一章 · 全年对话', right: `上滑 · 共 8 章 ↑`, onNext: next })),
          /* 02 全年对话 */
          h('section', { key: 'p2', className: 'dsh-wb-yr-card p2' },
            h(TopBar, { page: 2, chapter: '02 · 全年对话', eggText, onGo: go }),
            h('div', { className: 'eyebrow' }, 'YEAR IN CONVERSATION'),
            h('div', { className: 'giant' }, yrFmt(payload.turns), h('small', null, '轮对话')),
            h('p', { className: 'sub', style: { color: '#6D7385' } }, `日均 ${avg} 轮，每一轮都算数`),
            h('div', { className: 'months' },
              peakMonth > 0 ? h('div', { className: 'sticker' }, `${peakMonth}月最忙`,
                h('small', null, `${fmtDay(payload.peakDay)} · ${payload.peakTurns}轮`)) : null,
              monthTotals.map((v, i) => h('div', { key: i, className: `m-cell ${monthLv(v)}` },
                v > 0 ? h('b', null, yrFmt(v)) : null,
                h('span', null, `${i + 1}月`)))),
            h('div', { className: 'p2-foot' },
              h('div', { className: 'mini-stats' },
                h('div', null, h('small', null, '活跃天数'), h('b', null, String(payload.activeDays))),
                h('div', null, h('small', null, '活跃日平均'), h('b', null, String(avg)))),
              h(Cat, null)),
            h(Capsule, { left: '02 · 全年对话', mid: '下一章 · 最忙的一天', onNext: next })),
          /* 03 最忙的一天 */
          h('section', { key: 'p3', className: 'dsh-wb-yr-card p3' },
            h(TopBar, { page: 3, chapter: '03 · 最忙的一天', eggText, onGo: go }),
            h('div', { className: 'eyebrow' }, 'PEAK DAY'),
            h('div', { className: 'giant' }, String(payload.peakTurns), h('small', null, '轮')),
            h('h1', { className: 'h1', style: { fontSize: '28px', marginTop: '12px' } }, '格外亮眼的一天'),
            h('p', { className: 'sub' }, `${fmtDay(payload.peakDay)} · ${dowNameOf(payload.peakDay)}`, h('br', null),
              `一天就拿下全年 ${peakPct}% 的对话`),
            h('span', { className: 'star', style: { right: '140px', top: '180px' } }, '✦'),
            h('span', { className: 'star', style: { right: '60px', top: '150px', fontSize: '12px' } }, '✦'),
            h('div', { className: 'tower' }),
            h(Cat, null),
            h('div', { className: 'clock' }),
            h('div', { className: 'week' },
              dowMonFirst.map((v, i) => h('div', { key: i, className: `wk${v === dowMax && v > 0 ? ' hot' : ''}` },
                h('i', { style: { height: `${Math.max(4, Math.round((v / Math.max(1, dowMax)) * 72))}px` } }),
                h('span', null, `周${'一二三四五六日'[i]}`)))),
            h(Capsule, { left: '03 · 最忙的一天', mid: '上滑看下一页', onNext: next })),
          /* 04 最长连续 */
          h('section', { key: 'p4', className: 'dsh-wb-yr-card p4' },
            h(TopBar, { page: 4, chapter: '04 · 最长连续', eggText, onGo: go }),
            h('div', { className: 'eyebrow' }, 'LONGEST STREAK'),
            h('div', { className: 'giant' }, String(payload.longestStreak), h('small', null, '天 · 不间断')),
            h('p', { className: 'sub', style: { color: '#6D7385' } },
              payload.streakFrom !== null && payload.streakFrom !== undefined
                ? `从 ${fmtDay(payload.streakFrom)} 到 ${fmtDay(payload.streakTo)}`
                : '还没有连成串的记录',
              h('br', null),
              `${Math.min(payload.longestStreak, 13)} 颗毛球连成一串${payload.longestStreak > 0 ? streakTail : ''}`),
            h(Cat, null),
            h('div', { className: 'caterpillar' },
              Array.from({ length: Math.min(Math.max(payload.longestStreak, 0), 13) }, (_, b) =>
                h('i', { key: b, className: 'ball', style: { background: BALL_COLORS[b % BALL_COLORS.length] } }))),
            h('div', { className: 'worm-note' }, '摸摸毛虫'),
            h(Capsule, { left: '04 · 最长连续', mid: '下一章 · 对话的节奏', onNext: next })),
          /* 05 token 消耗 */
          h('section', { key: 'p5', className: 'dsh-wb-yr-card p5' },
            h(TopBar, { page: 5, chapter: '05 · token 消耗', eggText, onGo: go }),
            h('div', { className: 'eyebrow' }, 'TOKEN BILL'),
            h('h1', { className: 'h1', style: { fontSize: '26px' } }, '燃料都烧在哪了'),
            h('div', { className: 'giant' }, yrFmtToken(payload.tin + payload.tout + payload.tcache), h('small', null, 'token')),
            h('p', { className: 'sub' }, `轮次完成率 ${payload.completionRate}%，有始有终`),
            h('div', { className: 'fuel' },
              h('div', {
                className: 'donut',
                style: { background: `conic-gradient(#F25D95 ${payload.cacheHit}%, rgba(255,255,255,.18) 0)` },
              },
                h('b', null, `${payload.cacheHit}%`),
                h('small', null, '缓存命中率')),
              h('div', { className: 'fuel-stats' },
                h('div', null, h('small', null, '输入'), h('b', null, yrFmtToken(payload.tin))),
                h('div', null, h('small', null, '输出'), h('b', null, yrFmtToken(payload.tout))),
                h('div', null, h('small', null, '缓存读'), h('b', null, yrFmtToken(payload.tcache))))),
            h(Cat, null),
            h(Capsule, { left: '05 · token 消耗', mid: '下一章 · 趁手工具', onNext: next })),
          /* 06 趁手工具 */
          h('section', { key: 'p6', className: 'dsh-wb-yr-card p6' },
            h(TopBar, { page: 6, chapter: '06 · 趁手工具', eggText, onGo: go }),
            h('div', { className: 'eyebrow' }, 'FAVORITE TOOL'),
            h('h1', { className: 'h1', style: { fontSize: '26px' } }, shellPct >= 50 ? '命令行原住民' : '头号趁手工具'),
            h('div', { className: 'giant' }, top3.length > 0 ? top3[0][0] : '—'),
            h('p', { className: 'sub' },
              `占全部工具调用的 ${top1Pct}%`, h('br', null),
              shellPct >= 50 ? `shell 三兄弟合计 ${shellPct}%，终端就是你的家` : `全年 ${yrFmt(payload.toolTotal)} 次工具调用`),
            h('div', { className: 'balloons' },
              top3.length > 0 ? h('div', { className: 'bl bl1' },
                h('b', null, `${top1Pct}%`), h('small', null, top3[0][0])) : null,
              top3.length > 1 ? h('div', { className: 'bl bl2' },
                h('b', null, `${Math.round((top3[1][1] / payload.toolTotal) * 100)}%`), h('small', null, top3[1][0])) : null,
              top3.length > 2 ? h('div', { className: 'bl bl3' },
                h('b', null, `${Math.round((top3[2][1] / payload.toolTotal) * 100)}%`), h('small', null, top3[2][0])) : null,
              h('div', { className: 'palette' },
                h('i', { style: { left: '10px', top: '12px', background: '#F05B9A' } }),
                h('i', { style: { left: '26px', top: '8px', background: '#F5C84C' } }),
                h('i', { style: { right: '12px', top: '14px', background: '#4FAE6A' } }),
                h('i', { style: { left: '18px', bottom: '10px', background: '#8A6FE8' } })),
              h(Cat, null)),
            h(Capsule, { left: '06 · 趁手工具', mid: '下一章 · 新的疆土', onNext: next })),
          /* 07 新的疆土 */
          h('section', { key: 'p7', className: 'dsh-wb-yr-card p7' },
            h(TopBar, { page: 7, chapter: '07 · 新的疆土', eggText, onGo: go }),
            h('div', { className: 'eyebrow' }, 'NEW TERRITORY'),
            h('div', { className: 'giant' }, String(payload.cwds), h('small', null, '个工作区')),
            h('p', { className: 'sub' }, `${payload.cwds} 颗种子已经发芽`, h('br', null), '每一个都是新的开始'),
            h('div', { className: 'field' },
              h('span', { className: 'maple' }, '🍁'),
              h(Cat, null),
              h('div', { className: 'can' }),
              h('i', { className: 'drop', style: { left: '150px', bottom: '118px' } }),
              h('i', { className: 'drop', style: { left: '162px', bottom: '106px' } }),
              h('i', { className: 'drop', style: { left: '172px', bottom: '96px' } }),
              h('div', { className: 'sprouts' },
                h('div', { className: 'sprout' }, h('i', { className: 'flower', style: { background: '#F05B9A' } }), h('i', { className: 'stem' })),
                h('div', { className: 'sprout' }, h('i', { className: 'leaf' }), h('i', { className: 'stem', style: { height: '20px' } })),
                h('div', { className: 'sprout' }, h('i', { className: 'flower', style: { background: '#F5C84C' } }), h('i', { className: 'stem', style: { height: '32px' } })),
                h('div', { className: 'sprout' }, h('i', { className: 'leaf' }), h('i', { className: 'stem', style: { height: '18px' } })),
                h('div', { className: 'sprout' }, h('i', { className: 'flower', style: { background: '#8A6FE8' } }), h('i', { className: 'stem' })),
                h('div', { className: 'sprout' }, h('i', { className: 'flower', style: { background: '#F28A3C' } }), h('i', { className: 'stem', style: { height: '24px' } }))),
              h(Capsule, { left: '07 · 新的疆土', mid: '最后一章 · 我的 2026', onNext: next }))),
          /* 08 DSH 极简收尾页 */
          h('section', { key: 'p8', className: 'dsh-wb-yr-card p8' },
            h('div', { className: 'd-hd' }, h('b', null, 'DSH'), h('span', null, `${payload.year} · 年度报告`)),
            h('div', { className: 'd-title' }, `我的 ${payload.year}`),
            h('div', { className: 'd-user' }, `${accountLabel} · 从 ${payload.firstDate ?? '—'} 相遇`),
            h('div', { className: 'd-range' }, `全年使用 · 截至 ${untilText}`),
            h('div', { className: 'd-giant' }, h('b', null, yrFmt(payload.turns)), h('span', null, '轮 对 话')),
            h('div', { className: 'd-heat' },
              p8heat.map((c) => h('i', {
                key: c.key,
                className: c.future ? '' : c.level === 'pk' ? 'pk' : c.level === 'l4' ? 'a3' : c.level === 'l3' ? 'a2' : c.level === 'l2' ? 'a1' : c.level === 'l1' ? 'a1' : '',
                title: `${c.key} · ${c.n} 轮`,
              }))),
            h('div', { className: 'd-heatnote' }, h('span', null, '少'), h('span', null, '多')),
            h('div', { className: 'd-s4' },
              h('div', null, h('small', null, '最长连续'), h('b', null, `${payload.longestStreak} 天`)),
              h('div', null, h('small', null, '最活跃月份'), h('b', null, `${peakMonth} 月`)),
              h('div', null, h('small', null, '最爱周几'), h('b', null, dowPeak)),
              h('div', null, h('small', null, '活跃天数'), h('b', null, `${payload.activeDays} 天`))),
            topModels.length > 0 ? h('div', { className: 'd-bar1' },
              h('span', null, topModels[0][0]),
              h('span', null, `${Math.round((topModels[0][1] / modelTotal) * 100)}%`)) : null,
            topModels.slice(1).map(([name, count]) => h('div', { className: 'd-bar2', key: name },
              h('div', { className: 'lab' },
                h('em', null, name),
                h('span', null, `${Math.round((count / modelTotal) * 100)}%`)),
              h('i', { style: { width: `${Math.max(4, Math.round((count / topModels[0][1]) * 100))}%` } }))),
            h('div', { className: 'd-title2' },
              h('div', null,
                h('small', null, '年 度 称 号'),
                h('p', null, persona.subs[0]?.desc ?? `${payload.activeDays} 个活跃日`)),
              h('b', null, persona.title)),
            h('div', { className: 'd-ft' },
              h('span', null, 'dsh · 本机会话日志'),
              h('span', null, `只读 · ${payload.generatedAt.slice(0, 10)} 生成`))),
        ]
        return h('div', { className: 'dsh-wb-yr-navy' },
          h('button', { type: 'button', className: 'dsh-wb-yr-close', onClick: onClose, 'aria-label': '关闭年报' }, CLOSE_SVG),
          h('div', { className: 'dsh-wb-yr-phone' },
            h('div', { className: 'dsh-wb-yr-cardwrap', key: slide }, slides[slide]),
            h('div', { className: 'actions' },
              h('button', { type: 'button', className: 'abtn replay', onClick: () => go(0) }, '重播'),
              h('button', { type: 'button', className: 'abtn save', onClick: saveCard }, '保存这一页'),
              h('button', { type: 'button', className: 'abtn share', onClick: () => { void copyCard() } }, '分享给好友')),
            h('div', { className: `toast${notice !== '' ? ' on' : ''}` }, notice)))
      }
      YrReport.displayName = 'YrReport'

      function YrOverlay({ onClose }) {
        const [phase, setPhase] = React.useState('loading')
        const [payload, setPayload] = React.useState(null)
        const [prog, setProg] = React.useState(null)
        const [round, setRound] = React.useState(0)
        React.useEffect(() => {
          let cancelled = false
          fetch(YR_FETCH, { headers: { 'x-dsh-workbuddy': 'dsh' }, signal: AbortSignal.timeout(180000) })
            .then(async (res) => {
              if (!res.ok) throw new Error(`HTTP ${res.status}`)
              return res.json()
            })
            .then((data) => {
              if (cancelled) return
              setPayload(data)
              setPhase('ready')
            })
            .catch(() => { if (!cancelled) setPhase('error') })
          return () => { cancelled = true }
        }, [round])
        // 加载期间轮询扫描进度（host /progress）；拿不到就只显示不定态进度条。
        React.useEffect(() => {
          if (phase !== 'loading') return undefined
          let live = true
          const poll = () => {
            fetch(YR_PROGRESS, { headers: { 'x-dsh-workbuddy': 'dsh' }, signal: AbortSignal.timeout(8000) })
              .then((res) => (res.ok ? res.json() : null))
              .then((j) => {
                if (live && j !== null && Number.isSafeInteger(j.total) && j.total > 0) setProg(j)
              })
              .catch(() => { /* 进度拿不到不影响主请求 */ })
          }
          poll()
          const timer = setInterval(poll, 700)
          return () => { live = false; clearInterval(timer) }
        }, [phase, round])
        React.useEffect(() => {
          const onKey = (e) => { if (e.key === 'Escape') onClose() }
          window.addEventListener('keydown', onKey)
          const prevOverflow = document.body.style.overflow
          document.body.style.overflow = 'hidden'
          return () => {
            window.removeEventListener('keydown', onKey)
            document.body.style.overflow = prevOverflow
          }
        }, [onClose])
        return h('div', { className: 'dsh-wb-yr-layer dsh-wb-yr-open' },
          phase === 'ready' && payload !== null
            ? h(YrReport, { payload, onClose })
            : h('div', { className: 'dsh-wb-yr-navy' },
              h('button', { type: 'button', className: 'dsh-wb-yr-close', onClick: onClose, 'aria-label': '关闭年报' }, CLOSE_SVG),
              h('div', { className: 'dsh-wb-yr-phone' },
                h('div', { className: 'loading' },
                  phase === 'loading'
                    ? h('div', null,
                      h('div', { className: 'load-line' },
                        prog !== null && prog.total > 0
                          ? `已扫描 ${prog.done} / ${prog.total} 个会话文件 · ${Math.round((prog.done / prog.total) * 100)}%`
                          : '正在扫描本机会话日志…'),
                      h('div', { className: `loadbar${prog !== null && prog.total > 0 ? '' : ' ind'}` },
                        h('i', prog !== null && prog.total > 0 ? { style: { width: `${Math.round((prog.done / prog.total) * 100)}%` } } : null)),
                      h('div', { className: 'load-note' }, '首次全量扫描约需半分钟，之后只重扫变动文件'))
                    : h('div', { className: 'load-err' }, '年报数据加载失败（首次扫描全量日志可能需要一两分钟）',
                      h('button', { type: 'button', onClick: () => { setPhase('loading'); setRound((x) => x + 1) } }, '重试'))))))
      }

      return YrOverlay
    }

    function makeYearReportEntry(React) {
      const h = React.createElement
      const YrOverlay = makeYearReportOverlay(React)
      const YR_ICON = h('svg', { viewBox: '0 0 16 16', 'aria-hidden': true },
        h('rect', { x: 2.5, y: 3, width: 11, height: 10.5, rx: 1.5, fill: 'none', stroke: 'currentColor', strokeWidth: 1.2 }),
        h('path', { d: 'M2.5 6h11', stroke: 'currentColor', strokeWidth: 1.2 }),
        h('path', { d: 'M5.2 8.6v3M8 7.6v4M10.8 9.6v2', stroke: 'currentColor', strokeWidth: 1.2, strokeLinecap: 'round' }))
      return function WorkBuddyYearReportEntry() {
        const [open, setOpen] = React.useState(false)
        const [, force] = React.useReducer((x) => x + 1, 0)
        React.useEffect(() => {
          const fn = () => force()
          gateListeners.add(fn)
          return () => { gateListeners.delete(fn) }
        }, [])
        // 与概览卡同约束：只在新会话页（composerHero 布局）挂入口，
        // 聊天页输入卡的 transform 祖先会把 position:fixed 困成局部定位。
        const inHero = document.querySelector('[class*="composerHero"]') !== null
        if (!petsEnabled() || Date.now() >= YR_DEADLINE || !inHero) return null
        return h('div', { style: { display: 'contents' } },
          h('button', {
            type: 'button',
            className: 'dsh-wb-yr-entry',
            title: '2026 年度使用报告',
            'aria-label': '年度使用报告',
            'aria-haspopup': 'dialog',
            'aria-expanded': open,
            onClick: () => setOpen(true),
          }, YR_ICON),
          open ? h(YrOverlay, { onClose: () => setOpen(false) }) : null)
      }
    }

    /** 年报悬浮气泡：贴在立牌（perch）旁边，2026-12-24 他要求加（工具行入口找不到）。
        点气泡本体开年报；× 永久关闭（localStorage 记 dismissed，活动到期反正也消失）。 */
    const YR_BUBBLE_KEY = 'dsh-workbuddy-theme:yr-bubble'
    function yrBubbleDismissed() {
      try { return localStorage.getItem(YR_BUBBLE_KEY) === '1' } catch { return false }
    }

    function makeYearReportBubble(React) {
      const h = React.createElement
      const YrOverlay = makeYearReportOverlay(React)
      return function WorkBuddyYearReportBubble() {
        const [open, setOpen] = React.useState(false)
        const [dismissed, setDismissed] = React.useState(yrBubbleDismissed)
        const [, force] = React.useReducer((x) => x + 1, 0)
        React.useEffect(() => {
          const fn = () => force()
          gateListeners.add(fn)
          return () => { gateListeners.delete(fn) }
        }, [])
        if (!petsEnabled() || Date.now() >= YR_DEADLINE || dismissed) return null
        const dismiss = (event) => {
          event.stopPropagation()
          try { localStorage.setItem(YR_BUBBLE_KEY, '1') } catch { /* 隐私模式写不了，忽略 */ }
          setDismissed(true)
        }
        return h('div', { style: { display: 'contents' } },
          h('div', {
            className: 'dsh-wb-yr-bubble',
            role: 'button',
            tabIndex: 0,
            'aria-label': '打开你的 2026 年度使用报告',
            onClick: () => setOpen(true),
            onKeyDown: (event) => {
              if (event.key !== 'Enter' && event.key !== ' ') return
              event.preventDefault()
              setOpen(true)
            },
          },
            h('span', { className: 'dsh-wb-yr-bubble-text' }, '你的 2026 年报出炉了'),
            h('span', { className: 'dsh-wb-yr-bubble-cta' }, '点击查看 →'),
            h('button', {
              type: 'button',
              className: 'dsh-wb-yr-bubble-x',
              'aria-label': '关闭并不再提示',
              title: '关闭并不再提示',
              onClick: dismiss,
            }, '×')),
          open ? h(YrOverlay, { onClose: () => setOpen(false) }) : null)
      }
    }
