window.__ModuleLoader__.load({
  id: 'dsh-workbuddy-theme',
  factory(require) {
    var module = { exports: {} }
    var exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })

"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/entry.ts
var entry_exports = {};
__export(entry_exports, {
  React: () => React,
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(entry_exports);

// src/client/tokens.ts
var SOURCE = "dsh-workbuddy-theme";
var UI_FONT = '"PingFang SC", "Microsoft YaHei", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
var CODE_FONT = '"Cascadia Code", "JetBrains Mono", "SFMono-Regular", Menlo, Consolas, "PingFang SC", monospace';
var BRAND = { light: "#00c29a", dark: "#2dd4b0" };
var BRAND_HOVER = { light: "#40d1b3", dark: "#4fe0c0" };
var ACCENTS = {
  mint: {
    "--wb-control-on": { light: "#00c29a", dark: "#2dd4b0" },
    "--wb-control-on-hover": { light: "#40d1b3", dark: "#4fe0c0" },
    "--dsw-static-deepseek-500": { light: "#00c29a", dark: "#2dd4b0" },
    "--dsw-static-deepseek-450": { light: "#42c8a4", dark: "#30be9e" },
    "--dsw-static-deepseek-400": { light: "#00a885", dark: "#2dd4b0" },
    "--dsw-static-blue-500": { light: "#00c29a", dark: "#2dd4b0" },
    "--dsw-static-blue-450": { light: "#00ad89", dark: "#4dd8b6" },
    "--dsw-static-blue-400": { light: "#009979", dark: "#2dd4b0" },
    "--dsw-static-deepseek-50": { light: "#edf9f5", dark: "#1b2421" }
  },
  indigo: {
    "--wb-control-on": { light: "#4f6ef7", dark: "#8b9dfc" },
    "--wb-control-on-hover": { light: "#6f86f9", dark: "#a5b3fd" },
    "--dsw-static-deepseek-500": { light: "#4f6ef7", dark: "#8b9dfc" },
    "--dsw-static-deepseek-450": { light: "#6d84f8", dark: "#7e93f6" },
    "--dsw-static-deepseek-400": { light: "#3f5fe0", dark: "#8b9dfc" },
    "--dsw-static-blue-500": { light: "#4f6ef7", dark: "#8b9dfc" },
    "--dsw-static-blue-450": { light: "#5d77f7", dark: "#93a5fd" },
    "--dsw-static-blue-400": { light: "#4a63e0", dark: "#8b9dfc" },
    "--dsw-static-deepseek-50": { light: "#eef1fe", dark: "#1e2233" }
  },
  amber: {
    "--wb-control-on": { light: "#d97706", dark: "#f0a04b" },
    "--wb-control-on-hover": { light: "#e79a3a", dark: "#f5b56a" },
    "--dsw-static-deepseek-500": { light: "#d97706", dark: "#f0a04b" },
    "--dsw-static-deepseek-450": { light: "#e08a24", dark: "#e99a3d" },
    "--dsw-static-deepseek-400": { light: "#c76a05", dark: "#f0a04b" },
    "--dsw-static-blue-500": { light: "#d97706", dark: "#f0a04b" },
    "--dsw-static-blue-450": { light: "#dd8223", dark: "#f3ab5c" },
    "--dsw-static-blue-400": { light: "#cc6f04", dark: "#f0a04b" },
    "--dsw-static-deepseek-50": { light: "#fdf3e5", dark: "#2a221a" }
  }
};
var FONT_TOKENS = {
  "--dsw-font-family": { light: UI_FONT, dark: UI_FONT },
  "--ds-font-family-code": { light: CODE_FONT, dark: CODE_FONT }
};
var SEMANTIC_TOKENS = {
  "--wb-bubble-fill": { light: "#f2f2f2", dark: "#ffffff1a" },
  "--wb-border": { light: "#e6e6e6", dark: "#2a2c31" },
  /* 预览与令牌校验脚本会引用到它；真实环境里 body 的 font-family 已是 DSH 的
     --dsw-font-family（我们在 FONT_TOKENS 里给了值），这里给一份兜底即可。 */
  "--dsw-font-family": { light: UI_FONT, dark: UI_FONT },
  /* 开关轨道、复选框、发送按钮、光标全部走 --dsw-alias-brand-primary，
     而它指向 neutral-bluish-1000。那个档位必须是「正文色」（深灰），不能是品牌绿，
     否则整个界面的交互色会一起变绿、并且正文也就没了层次。
     这里把交互色单独拆出来，供第 18 节的自绘控件使用。 */
  "--wb-control-on": { light: BRAND.light, dark: BRAND.dark },
  "--wb-control-on-hover": { light: BRAND_HOVER.light, dark: BRAND_HOVER.dark },
  /* diff 代码块的六个色是宿主写死的 rgb，不派生静态色阶，
     不覆盖的话改主题后仍是宿主的绿/红。浅色换成 WorkBuddy 的
     green/red 色阶；暗色沿用宿主原值。 */
  "--dsw-alias-file-diff-added-bg": { light: "#d9eddc", dark: "rgb(31, 49, 36)" },
  "--dsw-alias-file-diff-added-gutter": { light: "#e4f2e6", dark: "rgb(19, 32, 22)" },
  "--dsw-alias-file-diff-added-marker": { light: "#31a354", dark: "rgb(65, 201, 119)" },
  "--dsw-alias-file-diff-deleted-bg": { light: "#ffd9d3", dark: "rgb(60, 31, 27)" },
  "--dsw-alias-file-diff-deleted-gutter": { light: "#ffe4df", dark: "rgb(40, 19, 14)" },
  "--dsw-alias-file-diff-deleted-marker": { light: "#ec1313", dark: "rgb(250, 66, 62)" }
};
var SKIN_PRESETS = [
  {
    "id": "purple",
    "name": "\u84DD\u7D2B \xB7 Clear Sky",
    "accent": {
      "--wb-control-on": {
        "light": "#5E67FA",
        "dark": "#5E67FA"
      },
      "--wb-control-on-hover": {
        "light": "#4C55ECe6",
        "dark": "#4C55ECe6"
      },
      "--dsw-static-deepseek-500": {
        "light": "#5E67FA",
        "dark": "#5E67FA"
      },
      "--dsw-static-deepseek-450": {
        "light": "#8E96FC",
        "dark": "#8E96FC"
      },
      "--dsw-static-deepseek-400": {
        "light": "#2C34C4",
        "dark": "#2C34C4"
      },
      "--dsw-static-blue-500": {
        "light": "#5E67FA",
        "dark": "#5E67FA"
      },
      "--dsw-static-blue-450": {
        "light": "#8E96FC",
        "dark": "#8E96FC"
      },
      "--dsw-static-blue-400": {
        "light": "#2C34C4",
        "dark": "#2C34C4"
      },
      "--dsw-static-deepseek-50": {
        "light": "#f4f7fd",
        "dark": "#20233a"
      }
    },
    "bubble": {
      "light": "#E5EEFF",
      "dark": "#2c2c2e"
    },
    "border": {
      "light": "#e0eafe",
      "dark": "#3a3a3c"
    },
    "shadow": {
      "popover": "0 12px 24px -8px #05082e0f, 0 2px 4px -4px #05082e14",
      "stroke": "#e0eafe"
    },
    "surface": {
      "--dsw-alias-bg-base": "#F7FAFF",
      "--dsw-alias-bg-layer-1": "#ffffff",
      "--dsw-alias-bg-layer-2": "#ffffff",
      "--dsw-alias-bg-layer-3": "#ffffff",
      "--dsw-alias-bg-module-platform": "#E5EEFF",
      "--dsw-alias-bg-multi-select": "#EDF2FF",
      "--dsw-alias-bg-overlay": "#d6e2ff",
      "--dsw-alias-bg-skeleton": "#5E67FA1a",
      "--dsw-alias-card-fill": "#ffffff",
      "--dsw-alias-card-fill-hover": "#ebf1ff",
      "--dsw-alias-interactive-bg-hover": "#DEE7FF",
      "--dsw-alias-interactive-bg-active": "#EDF2FF",
      "--dsw-alias-interactive-bg-hover-solid": "#ebf1ff",
      "--dsw-alias-border-l1": "#05082e14",
      "--dsw-alias-border-l2": "#e0eafe",
      "--dsw-alias-border-l3": "#c7daff",
      "--dsw-alias-border-l4": "#c7daff",
      "--dsw-alias-border-selected": "#5E67FA",
      "--dsw-alias-label-primary": "#05082ee6",
      "--dsw-alias-label-secondary": "#05082eb3",
      "--dsw-alias-label-tertiary": "#05082e80",
      "--dsw-alias-label-caption": "#05082e4d",
      "--dsw-alias-label-dimmed": "#05082e4d",
      "--dsw-alias-link": "#111cb1",
      "--dsw-alias-button-info-fill": "#5E67FA",
      "--dsw-alias-button-info-hover": "#8E96FC",
      "--dsw-alias-button-primary-fill": "#5E67FA",
      "--dsw-alias-button-primary-hover": "#2C34C4",
      "--dsw-alias-markdown-inline-code": "#E5EEFF",
      "--dsw-alias-markdown-code-block": "#E5EEFF",
      "--dsw-alias-markdown-code-block-banner": "#E5EEFF",
      "--dsw-alias-markdown-tag": "#d1e0ff",
      "--dsw-alias-switch-thumb": "#f7f8f9",
      "--dsw-alias-scrollbar-bg-l1": "#05082e33",
      "--dsw-alias-scrollbar-bg-l2": "#05082e1f",
      "--dsw-alias-scrollbar-hover-l1": "#05082e4d",
      "--dsw-alias-scrollbar-hover-l2": "#05082e4d",
      "--dsw-specific-sidebar-fill": "#E5EEFF",
      "--dsw-specific-input-major": "#F0F4FF",
      "--dsw-specific-menu": "#ffffff",
      "--dsw-specific-selector": "#EDF2FF",
      "--dsw-specific-tip": "#05082ee6",
      "--dsw-specific-login-input": "#F0F4FF"
    }
  },
  {
    "id": "qqblue",
    "name": "\u6674\u7A7A\u84DD",
    "accent": {
      "--wb-control-on": {
        "light": "#0099ff",
        "dark": "#0099ff"
      },
      "--wb-control-on-hover": {
        "light": "#0c8bdfe6",
        "dark": "#0c8bdfe6"
      },
      "--dsw-static-deepseek-500": {
        "light": "#0099ff",
        "dark": "#0099ff"
      },
      "--dsw-static-deepseek-450": {
        "light": "#42b4ff",
        "dark": "#42b4ff"
      },
      "--dsw-static-deepseek-400": {
        "light": "#0a78c2",
        "dark": "#0a78c2"
      },
      "--dsw-static-blue-500": {
        "light": "#0099ff",
        "dark": "#0099ff"
      },
      "--dsw-static-blue-450": {
        "light": "#42b4ff",
        "dark": "#42b4ff"
      },
      "--dsw-static-blue-400": {
        "light": "#0a78c2",
        "dark": "#0a78c2"
      },
      "--dsw-static-deepseek-50": {
        "light": "#f3fafe",
        "dark": "#132a3b"
      }
    },
    "bubble": {
      "light": "#e6f4ff",
      "dark": "#2c2c2e"
    },
    "border": {
      "light": "#e0f2fe",
      "dark": "#3a3a3c"
    },
    "shadow": {
      "popover": "0 12px 24px -8px #06263c0f, 0 2px 4px -4px #06263c14",
      "stroke": "#e0f2fe"
    },
    "surface": {
      "--dsw-alias-bg-base": "#f7fcff",
      "--dsw-alias-bg-layer-1": "#ffffff",
      "--dsw-alias-bg-layer-2": "#ffffff",
      "--dsw-alias-bg-layer-3": "#ffffff",
      "--dsw-alias-bg-module-platform": "#ccebff",
      "--dsw-alias-bg-multi-select": "#edf8ff",
      "--dsw-alias-bg-overlay": "#d6efff",
      "--dsw-alias-bg-skeleton": "#0099ff1a",
      "--dsw-alias-card-fill": "#ffffff",
      "--dsw-alias-card-fill-hover": "#ebf7ff",
      "--dsw-alias-interactive-bg-hover": "#def2ff",
      "--dsw-alias-interactive-bg-active": "#dbf1ff",
      "--dsw-alias-interactive-bg-hover-solid": "#ebf7ff",
      "--dsw-alias-border-l1": "#06263c14",
      "--dsw-alias-border-l2": "#e0f2fe",
      "--dsw-alias-border-l3": "#c2e7ff",
      "--dsw-alias-border-l4": "#c2e7ff",
      "--dsw-alias-border-selected": "#0099ff",
      "--dsw-alias-label-primary": "#06263ce6",
      "--dsw-alias-label-secondary": "#06263cb3",
      "--dsw-alias-label-tertiary": "#06263c80",
      "--dsw-alias-label-caption": "#06263c4d",
      "--dsw-alias-label-dimmed": "#06263c4d",
      "--dsw-alias-link": "#0966a5",
      "--dsw-alias-button-info-fill": "#0099ff",
      "--dsw-alias-button-info-hover": "#42b4ff",
      "--dsw-alias-button-primary-fill": "#0099ff",
      "--dsw-alias-button-primary-hover": "#0a78c2",
      "--dsw-alias-markdown-inline-code": "#e6f4ff",
      "--dsw-alias-markdown-code-block": "#e6f4ff",
      "--dsw-alias-markdown-code-block-banner": "#e6f4ff",
      "--dsw-alias-markdown-tag": "#d1edff",
      "--dsw-alias-switch-thumb": "#f2f9fe",
      "--dsw-alias-scrollbar-bg-l1": "#06263c33",
      "--dsw-alias-scrollbar-bg-l2": "#06263c1f",
      "--dsw-alias-scrollbar-hover-l1": "#06263c4d",
      "--dsw-alias-scrollbar-hover-l2": "#06263c4d",
      "--dsw-specific-sidebar-fill": "#ccebff",
      "--dsw-specific-input-major": "#f0f9ff",
      "--dsw-specific-menu": "#ffffff",
      "--dsw-specific-selector": "#edf8ff",
      "--dsw-specific-tip": "#06263ce6",
      "--dsw-specific-login-input": "#f0f9ff"
    }
  },
  {
    "id": "blue-video-fallback",
    "name": "\u67D4\u548C\u84DD",
    "accent": {
      "--wb-control-on": {
        "light": "#3a66ac",
        "dark": "#3a66ac"
      },
      "--wb-control-on-hover": {
        "light": "#4e79bee6",
        "dark": "#4e79bee6"
      },
      "--dsw-static-deepseek-500": {
        "light": "#3a66ac",
        "dark": "#3a66ac"
      },
      "--dsw-static-deepseek-450": {
        "light": "#88a9db",
        "dark": "#88a9db"
      },
      "--dsw-static-deepseek-400": {
        "light": "#22406e",
        "dark": "#22406e"
      },
      "--dsw-static-blue-500": {
        "light": "#3a66ac",
        "dark": "#3a66ac"
      },
      "--dsw-static-blue-450": {
        "light": "#88a9db",
        "dark": "#88a9db"
      },
      "--dsw-static-blue-400": {
        "light": "#22406e",
        "dark": "#22406e"
      },
      "--dsw-static-deepseek-50": {
        "light": "#f4f8ff",
        "dark": "#1b232f"
      }
    },
    "bubble": {
      "light": "#e6efff",
      "dark": "#2c2c2e"
    },
    "border": {
      "light": "#dce8ff",
      "dark": "#3a3a3c"
    },
    "shadow": {
      "popover": "0 12px 24px -8px #001f4f0f, 0 2px 4px -4px #001f4f14",
      "stroke": "#dce8ff"
    },
    "surface": {
      "--dsw-alias-bg-base": "#f5f9ff",
      "--dsw-alias-bg-layer-1": "#ffffff",
      "--dsw-alias-bg-layer-2": "#ffffff",
      "--dsw-alias-bg-layer-3": "#ffffff",
      "--dsw-alias-bg-module-platform": "#A8C1F0",
      "--dsw-alias-bg-multi-select": "#e6efff",
      "--dsw-alias-bg-overlay": "#B9CFF6",
      "--dsw-alias-bg-skeleton": "#3a66ac1a",
      "--dsw-alias-card-fill": "#ffffff",
      "--dsw-alias-card-fill-hover": "#e9f2ff",
      "--dsw-alias-interactive-bg-hover": "#e3edff",
      "--dsw-alias-interactive-bg-active": "#A8C1F0",
      "--dsw-alias-interactive-bg-hover-solid": "#e9f2ff",
      "--dsw-alias-border-l1": "#001f4f14",
      "--dsw-alias-border-l2": "#dce8ff",
      "--dsw-alias-border-l3": "#c4daf5",
      "--dsw-alias-border-l4": "#c4daf5",
      "--dsw-alias-border-selected": "#3a66ac",
      "--dsw-alias-label-primary": "#001f4fe6",
      "--dsw-alias-label-secondary": "#001f4fb3",
      "--dsw-alias-label-tertiary": "#001f4f80",
      "--dsw-alias-label-caption": "#001f4f4d",
      "--dsw-alias-label-dimmed": "#001f4f4d",
      "--dsw-alias-link": "#3a66ac",
      "--dsw-alias-button-info-fill": "#3a66ac",
      "--dsw-alias-button-info-hover": "#88a9db",
      "--dsw-alias-button-primary-fill": "#3a66ac",
      "--dsw-alias-button-primary-hover": "#22406e",
      "--dsw-alias-markdown-inline-code": "#e6efff",
      "--dsw-alias-markdown-code-block": "#e6efff",
      "--dsw-alias-markdown-code-block-banner": "#e6efff",
      "--dsw-alias-markdown-tag": "#d6e4fc",
      "--dsw-alias-switch-thumb": "#f7f8f9",
      "--dsw-alias-scrollbar-bg-l1": "#001f4f33",
      "--dsw-alias-scrollbar-bg-l2": "#001f4f1f",
      "--dsw-alias-scrollbar-hover-l1": "#001f4f4d",
      "--dsw-alias-scrollbar-hover-l2": "#001f4f4d",
      "--dsw-specific-sidebar-fill": "#e6efff",
      "--dsw-specific-input-major": "#eef3ff",
      "--dsw-specific-menu": "#ffffff",
      "--dsw-specific-selector": "#e6efff",
      "--dsw-specific-tip": "#001f4fe6",
      "--dsw-specific-login-input": "#eef3ff"
    }
  },
  {
    "id": "green",
    "name": "\u68EE\u6797\u7EFF",
    "accent": {
      "--wb-control-on": {
        "light": "#3c8c4e",
        "dark": "#3c8c4e"
      },
      "--wb-control-on-hover": {
        "light": "#358a49e6",
        "dark": "#358a49e6"
      },
      "--dsw-static-deepseek-500": {
        "light": "#3c8c4e",
        "dark": "#3c8c4e"
      },
      "--dsw-static-deepseek-450": {
        "light": "#88bd92",
        "dark": "#88bd92"
      },
      "--dsw-static-deepseek-400": {
        "light": "#256d37",
        "dark": "#256d37"
      },
      "--dsw-static-blue-500": {
        "light": "#3c8c4e",
        "dark": "#3c8c4e"
      },
      "--dsw-static-blue-450": {
        "light": "#88bd92",
        "dark": "#88bd92"
      },
      "--dsw-static-blue-400": {
        "light": "#256d37",
        "dark": "#256d37"
      },
      "--dsw-static-deepseek-50": {
        "light": "#f4f7f4",
        "dark": "#1b2822"
      }
    },
    "bubble": {
      "light": "#e8f0e9",
      "dark": "#2c2c2e"
    },
    "border": {
      "light": "#dce7dd",
      "dark": "#3a3a3c"
    },
    "shadow": {
      "popover": "0 12px 24px -8px #12261a0f, 0 2px 4px -4px #12261a14",
      "stroke": "#dce7dd"
    },
    "surface": {
      "--dsw-alias-bg-base": "#f6f8f5",
      "--dsw-alias-bg-layer-1": "#ffffff",
      "--dsw-alias-bg-layer-2": "#ffffff",
      "--dsw-alias-bg-layer-3": "#ffffff",
      "--dsw-alias-bg-module-platform": "#e8f0e9",
      "--dsw-alias-bg-multi-select": "#edf2ed",
      "--dsw-alias-bg-overlay": "#d8e4d9",
      "--dsw-alias-bg-skeleton": "#3e8a4f1a",
      "--dsw-alias-card-fill": "#ffffff",
      "--dsw-alias-card-fill-hover": "#ecf2ec",
      "--dsw-alias-interactive-bg-hover": "#dde8df",
      "--dsw-alias-interactive-bg-active": "#edf2ed",
      "--dsw-alias-interactive-bg-hover-solid": "#ecf2ec",
      "--dsw-alias-border-l1": "#12261a14",
      "--dsw-alias-border-l2": "#dce7dd",
      "--dsw-alias-border-l3": "#cde0ce",
      "--dsw-alias-border-l4": "#cde0ce",
      "--dsw-alias-border-selected": "#3c8c4e",
      "--dsw-alias-label-primary": "#12261ae6",
      "--dsw-alias-label-secondary": "#12261ab3",
      "--dsw-alias-label-tertiary": "#12261a80",
      "--dsw-alias-label-caption": "#12261a4d",
      "--dsw-alias-label-dimmed": "#12261a4d",
      "--dsw-alias-link": "#1f7237",
      "--dsw-alias-button-info-fill": "#3c8c4e",
      "--dsw-alias-button-info-hover": "#88bd92",
      "--dsw-alias-button-primary-fill": "#3c8c4e",
      "--dsw-alias-button-primary-hover": "#256d37",
      "--dsw-alias-markdown-inline-code": "#e8f0e9",
      "--dsw-alias-markdown-code-block": "#e8f0e9",
      "--dsw-alias-markdown-code-block-banner": "#e8f0e9",
      "--dsw-alias-markdown-tag": "#d5e5d6",
      "--dsw-alias-switch-thumb": "#f7f8f9",
      "--dsw-alias-scrollbar-bg-l1": "#12261a33",
      "--dsw-alias-scrollbar-bg-l2": "#12261a1f",
      "--dsw-alias-scrollbar-hover-l1": "#12261a4d",
      "--dsw-alias-scrollbar-hover-l2": "#12261a4d",
      "--dsw-specific-sidebar-fill": "#e8f0e9",
      "--dsw-specific-input-major": "#f0f5f0",
      "--dsw-specific-menu": "#ffffff",
      "--dsw-specific-selector": "#edf2ed",
      "--dsw-specific-tip": "#12261ae6",
      "--dsw-specific-login-input": "#f0f5f0"
    }
  },
  {
    "id": "mint",
    "name": "\u6DF1\u6D77\u9752",
    "accent": {
      "--wb-control-on": {
        "light": "#194253",
        "dark": "#194253"
      },
      "--wb-control-on-hover": {
        "light": "#2b7791e6",
        "dark": "#2b7791e6"
      },
      "--dsw-static-deepseek-500": {
        "light": "#194253",
        "dark": "#194253"
      },
      "--dsw-static-deepseek-450": {
        "light": "#74b4c8",
        "dark": "#74b4c8"
      },
      "--dsw-static-deepseek-400": {
        "light": "#0f2f3d",
        "dark": "#0f2f3d"
      },
      "--dsw-static-blue-500": {
        "light": "#194253",
        "dark": "#194253"
      },
      "--dsw-static-blue-450": {
        "light": "#74b4c8",
        "dark": "#74b4c8"
      },
      "--dsw-static-blue-400": {
        "light": "#0f2f3d",
        "dark": "#0f2f3d"
      },
      "--dsw-static-deepseek-50": {
        "light": "#f2fbfc",
        "dark": "#161e23"
      }
    },
    "bubble": {
      "light": "#E5FAFF",
      "dark": "#2c2c2e"
    },
    "border": {
      "light": "#d5eef4",
      "dark": "#3a3a3c"
    },
    "shadow": {
      "popover": "0 12px 24px -8px #00232c0f, 0 2px 4px -4px #00232c14",
      "stroke": "#d5eef4"
    },
    "surface": {
      "--dsw-alias-bg-base": "#F8FDFF",
      "--dsw-alias-bg-layer-1": "#ffffff",
      "--dsw-alias-bg-layer-2": "#ffffff",
      "--dsw-alias-bg-layer-3": "#ffffff",
      "--dsw-alias-bg-module-platform": "#E5FAFF",
      "--dsw-alias-bg-multi-select": "#E5FAFF",
      "--dsw-alias-bg-overlay": "#cdedf5",
      "--dsw-alias-bg-skeleton": "#1942531a",
      "--dsw-alias-card-fill": "#ffffff",
      "--dsw-alias-card-fill-hover": "#e0f6fb",
      "--dsw-alias-interactive-bg-hover": "#D6F0F6",
      "--dsw-alias-interactive-bg-active": "#D2EEF4",
      "--dsw-alias-interactive-bg-hover-solid": "#e0f6fb",
      "--dsw-alias-border-l1": "#00232c14",
      "--dsw-alias-border-l2": "#d5eef4",
      "--dsw-alias-border-l3": "#bce7ef",
      "--dsw-alias-border-l4": "#bce7ef",
      "--dsw-alias-border-selected": "#194253",
      "--dsw-alias-label-primary": "#00232ce6",
      "--dsw-alias-label-secondary": "#00232cb3",
      "--dsw-alias-label-tertiary": "#00232c80",
      "--dsw-alias-label-caption": "#00232c4d",
      "--dsw-alias-label-dimmed": "#00232c4d",
      "--dsw-alias-link": "#194253",
      "--dsw-alias-button-info-fill": "#194253",
      "--dsw-alias-button-info-hover": "#74b4c8",
      "--dsw-alias-button-primary-fill": "#194253",
      "--dsw-alias-button-primary-hover": "#0f2f3d",
      "--dsw-alias-markdown-inline-code": "#E5FAFF",
      "--dsw-alias-markdown-code-block": "#E5FAFF",
      "--dsw-alias-markdown-code-block-banner": "#E5FAFF",
      "--dsw-alias-markdown-tag": "#cdedf5",
      "--dsw-alias-switch-thumb": "#f7f8f9",
      "--dsw-alias-scrollbar-bg-l1": "#00232c33",
      "--dsw-alias-scrollbar-bg-l2": "#00232c1f",
      "--dsw-alias-scrollbar-hover-l1": "#00232c4d",
      "--dsw-alias-scrollbar-hover-l2": "#00232c4d",
      "--dsw-specific-sidebar-fill": "#E5FAFF",
      "--dsw-specific-input-major": "#EAF7FA",
      "--dsw-specific-menu": "#ffffff",
      "--dsw-specific-selector": "#E5FAFF",
      "--dsw-specific-tip": "#00232ce6",
      "--dsw-specific-login-input": "#EAF7FA"
    }
  }
];
var STATIC_TOKENS = {
  "--dsw-static-neutral-bluish-00": { light: "#ffffff", dark: "#ffffff" },
  /* 暗色档映射自 WorkBuddy 官方暗色令牌（:root,.cr-theme 块）：
     bg-canvas #141414 / bg-primary #1a1b1e / bg-elevated #242629 /
     text-primary #ffffffeb / secondary #ffffffa6 / tertiary #ffffff73。 */
  "--dsw-static-neutral-bluish-50": { light: "#f7f7f7", dark: "#ffffffeb" },
  "--dsw-static-neutral-bluish-55": { light: "#f5f5f5", dark: "#f8f9fb" },
  "--dsw-static-neutral-bluish-60": { light: "#f4f4f4", dark: "#f7f8fa" },
  "--dsw-static-neutral-bluish-75": { light: "#f2f2f2", dark: "#f4f5f7" },
  "--dsw-static-neutral-bluish-90": { light: "#efefef", dark: "#f0f2f5" },
  "--dsw-static-neutral-bluish-100": { light: "#f2f2f2", dark: "#ffffffeb" },
  "--dsw-static-neutral-bluish-150": { light: "#ebebeb", dark: "#e9ecf2" },
  "--dsw-static-neutral-bluish-200": { light: "#e6e6e6", dark: "#e1e5ee" },
  "--dsw-static-neutral-bluish-300": { light: "#d9d9d9", dark: "#ffffffa6" },
  "--dsw-static-neutral-bluish-310": { light: "#d4d4d4", dark: "#cad2db" },
  "--dsw-static-neutral-bluish-400": { light: "#b3b3b3", dark: "#ffffff73" },
  "--dsw-static-neutral-bluish-500": { light: "#8c8c8c", dark: "#ffffff59" },
  "--dsw-static-neutral-bluish-600": { light: "#5c5c5c", dark: "#ffffff40" },
  "--dsw-static-neutral-bluish-700": { light: "#474747", dark: "#61666b" },
  "--dsw-static-neutral-bluish-750": { light: "#4a4a4a", dark: "#34373d" },
  "--dsw-static-neutral-bluish-800": { light: "#3d3d3d", dark: "#2a2c31" },
  "--dsw-static-neutral-bluish-850": { light: "#333333", dark: "#242629" },
  "--dsw-static-neutral-bluish-875": { light: "#2b2b2b", dark: "#1a1b1e" },
  "--dsw-static-neutral-bluish-900": { light: "#141414", dark: "#141518" },
  "--dsw-static-neutral-bluish-950": { light: "#1a1a1a", dark: "#141414" },
  "--dsw-static-neutral-bluish-1000": { light: "#1a1a1a", dark: "#0f1115" },
  "--dsw-static-neutral-00": { light: "#ffffff", dark: "#ffffff" },
  "--dsw-static-neutral-50": { light: "#fafafa", dark: "#fafafa" },
  "--dsw-static-neutral-100": { light: "#f5f5f5", dark: "#f5f5f5" },
  "--dsw-static-neutral-150": { light: "#ededed", dark: "#ededed" },
  "--dsw-static-neutral-200": { light: "#e5e5e5", dark: "#e5e5e5" },
  "--dsw-static-neutral-250": { light: "#dcdcdc", dark: "#dcdcdc" },
  "--dsw-static-neutral-300": { light: "#d4d4d4", dark: "#d4d4d4" },
  "--dsw-static-neutral-400": { light: "#a3a3a3", dark: "#a3a3a3" },
  "--dsw-static-neutral-500": { light: "#7f7f7f", dark: "#8c8c8c" },
  "--dsw-static-neutral-550": { light: "#6b6b6b", dark: "#6b6b6b" },
  "--dsw-static-neutral-600": { light: "#545454", dark: "#545454" },
  "--dsw-static-neutral-700": { light: "#3c3c3c", dark: "#3c3c3c" },
  "--dsw-static-neutral-800": { light: "#292929", dark: "#2a2c31" },
  "--dsw-static-neutral-850": { light: "#212121", dark: "#242629" },
  "--dsw-static-neutral-900": { light: "#0f0f0f", dark: "#181818" },
  "--dsw-static-neutral-1000": { light: "#000000", dark: "#0f0f0f" },
  "--dsw-static-amber-100": { light: "#ffecd9", dark: "#3a2f1f" },
  "--dsw-static-amber-400": { light: "#f9b35b", dark: "#c48b31" },
  "--dsw-static-amber-500": { light: "#f59e0b", dark: "#f7ad31" },
  "--dsw-static-amber-600": { light: "#c57e07", dark: "#da982a" },
  "--dsw-static-amber-900": { light: "#442901", dark: "#875d16" },
  "--dsw-static-blue-50": { light: "#ecf3ff", dark: "#1d2127" },
  "--dsw-static-blue-50p": { light: "#e0e6f2", dark: "#24282e" },
  "--dsw-static-blue-75": { light: "#e3ecff", dark: "#222731" },
  "--dsw-static-blue-100": { light: "#dae6ff", dark: "#262e3c" },
  "--dsw-static-blue-300": { light: "#93b3fc", dark: "#4e6898" },
  "--dsw-static-blue-400": { light: "#009979", dark: "#2dd4b0" },
  "--dsw-static-blue-450": { light: "#00ad89", dark: "#4dd8b6" },
  "--dsw-static-blue-500": { light: "#00c29a", dark: "#2dd4b0" },
  "--dsw-static-blue-600": { light: "#3e63c4", dark: "#6b95e1" },
  "--dsw-static-blue-800": { light: "#1e346c", dark: "#4e6da8" },
  "--dsw-static-blue-900": { light: "#101e44", dark: "#405b8c" },
  "--dsw-static-blue-950": { light: "#091431", dark: "#39527f" },
  "--dsw-static-deepseek-50": { light: "#edf9f5", dark: "#1b2421" },
  "--dsw-static-deepseek-100": { light: "#dbf3ea", dark: "#21352f" },
  "--dsw-static-deepseek-200": { light: "#b6e7d6", dark: "#2a594c" },
  "--dsw-static-deepseek-300": { light: "#8edbc1", dark: "#30806c" },
  "--dsw-static-deepseek-400": { light: "#00a885", dark: "#2dd4b0" },
  "--dsw-static-deepseek-450": { light: "#42c8a4", dark: "#30be9e" },
  "--dsw-static-deepseek-500": { light: "#00c29a", dark: "#2dd4b0" },
  "--dsw-static-deepseek-600": { light: "#009c7b", dark: "#26bb9b" },
  "--dsw-static-deepseek-700-delete": { light: "#00775e", dark: "#20a286" },
  "--dsw-static-deepseek-800": { light: "#005542", dark: "#1a8a72" },
  "--dsw-static-deepseek-900": { light: "#003427", dark: "#14735f" },
  "--dsw-static-green-100": { light: "#d9eddc", dark: "#233427" },
  "--dsw-static-green-400": { light: "#64b676", dark: "#45a767" },
  "--dsw-static-green-500": { light: "#31a354", dark: "#4ed17e" },
  "--dsw-static-green-500-a08": { light: "#31a35414", dark: "#4ed17e14" },
  "--dsw-static-green-500-a12": { light: "#31a3541f", dark: "#4ed17e1f" },
  "--dsw-static-green-900": { light: "#062a11", dark: "#277242" },
  "--dsw-static-red-50": { light: "#ffece9", dark: "#271b1a" },
  "--dsw-static-red-100": { light: "#ffd9d3", dark: "#3b2221" },
  "--dsw-static-red-400": { light: "#f75d4f", dark: "#bf4948" },
  "--dsw-static-red-400-a12": { light: "#f75d4f1f", dark: "#bf49481f" },
  "--dsw-static-red-500": { light: "#ec1313", dark: "#f05555" },
  "--dsw-static-red-600": { light: "#be0d0d", dark: "#d44a4a" },
  "--dsw-static-red-600-a08": { light: "#be0d0d14", dark: "#d44a4a14" },
  "--dsw-static-red-900": { light: "#420101", dark: "#832b2b" },
  "--dsw-static-violet-400": { light: "#9185ff", dark: "#8671c6" },
  "--dsw-static-violet-600": { light: "#624dce", dark: "#937add" }
};

// src/client/host.ts
var HOST_CTX = null;
function setHostContext(ctx) {
  HOST_CTX = ctx;
}
function hostRemote() {
  try {
    return HOST_CTX !== null && HOST_CTX.remote ? HOST_CTX.remote : null;
  } catch {
    return null;
  }
}

// src/client/runtime.ts
var ENABLED_KEY = "dsh-workbuddy-theme:enabled";
function isEnabled() {
  try {
    return localStorage.getItem(ENABLED_KEY) !== "0";
  } catch {
    return true;
  }
}
function writeEnabled(next) {
  try {
    if (next) localStorage.removeItem(ENABLED_KEY);
    else localStorage.setItem(ENABLED_KEY, "0");
  } catch {
  }
}
var dispose = [];
function track(fn) {
  if (typeof fn === "function") dispose.push(fn);
}
function teardown() {
  for (const fn of dispose.reverse()) {
    try {
      fn();
    } catch (error) {
      console.warn("[dsh-workbuddy-theme] cleanup failed", error);
    }
  }
  dispose = [];
}
var ON_SWITCH = { call: () => {
} };
var REAPPLY = { call: () => {
} };
var gateListeners = /* @__PURE__ */ new Set();
function notifyGate() {
  for (const fn of gateListeners) {
    try {
      fn();
    } catch {
    }
  }
}

// src/client/styles.ts
var STYLE_ID = "dsh-workbuddy-theme-css";
var WIDGET_STYLE_ID = "dsh-workbuddy-theme-widget-css";
var CSS = `
[data-dsh-wb] {
  --wb-radius: 12px;
  --wb-input-radius: 24px;
  --wb-fs-body: var(--dsh-content-font-size, 14px);
  --wb-lh-body: calc(22px + var(--dsh-content-font-delta, 0px));
}

/* \u5B57\u53F7\u5BC6\u5EA6\u6863\uFF1Adata-dsh-wb-density \u7531\u8BBE\u7F6E\u9875\u5199\u5165\u3002
   \u6807\u51C6\u6863\u4E0D\u52A8\uFF0C\u7EE7\u7EED\u8DDF\u968F\u5BBF\u4E3B\u8BBE\u7F6E\u91CC\u7684\u5B57\u53F7\u8C03\u8282\uFF08--dsh-content-font-*\uFF09\u3002 */
[data-dsh-wb][data-dsh-wb-density="compact"] { --wb-fs-body: 13px; --wb-lh-body: 21px; }
[data-dsh-wb][data-dsh-wb-density="roomy"] { --wb-fs-body: 15px; --wb-lh-body: 23px; }

html[data-dsh-wb-session-density="compact"][data-dsh-wb] [data-row-key^="session:"] {
  height: 28px;
  min-height: 28px;
  padding: 0 8px;
  font-size: 12px;
  line-height: 18px;
}
html[data-dsh-wb-session-density="compact"][data-dsh-wb] [data-row-key^="session:"] span {
  font-size: 12px;
  line-height: 18px;
}
html[data-dsh-wb-session-density="roomy"][data-dsh-wb] [data-row-key^="session:"] {
  height: 40px;
  min-height: 40px;
  padding: 0 8px;
  font-size: 15px;
  line-height: 23px;
}
html[data-dsh-wb-session-density="roomy"][data-dsh-wb] [data-row-key^="session:"] span {
  font-size: 15px;
  line-height: 23px;
}

/* ============ 1. \u5BF9\u8BDD\u533A\u6B63\u6587 ============ */
[class*="_markdown"] { letter-spacing: 0.1px; }

/* \u7528\u6237\u6D88\u606F\u6C14\u6CE1\uFF1Adata-message-bubble \u7531 UserMessageBubble \u53D1\u5E03\uFF08\u7A33\u5B9A\u5C5E\u6027\uFF09\uFF0C
   ._bubble_1sgyj_1 \u662F\u5168\u5C40\u6837\u5F0F\u7C7B\u540D\uFF0C\u4EC5\u4F5C\u515C\u5E95\u3002
   WorkBuddy \u7684\u6C14\u6CE1\u662F**\u4E2D\u6027\u7070**\uFF0C\u4E0D\u662F\u54C1\u724C\u8272\u7684\u6D45\u8272\u7248 \u2014\u2014 \u6240\u4EE5\u8FD9\u91CC\u4E0D\u76F4\u63A5\u7528
   --dsw-specific-bubble\uFF08\u5B83\u6D45\u8272\u6307\u5411 deepseek-50\uFF0C\u4F1A\u8DDF\u7740\u53D8\u8584\u8377\u7EFF\uFF09\uFF0C
   \u800C\u662F\u660E\u6697\u5404\u53D6\u4E00\u4E2A\u4E2D\u6027\u6863\uFF1A\u6D45\u8272 gray-3 / \u6DF1\u8272\u6DF1\u7070\u3002 */
[data-dsh-wb] [data-message-bubble],
[data-dsh-wb] ._bubble_1sgyj_1 {
  background: var(--wb-bubble-fill);
  border-radius: var(--wb-radius);
  padding: 10px 14px;
  color: var(--dsw-alias-label-primary);
}

/* ============ 2. \u8F93\u5165\u5361 ============
   DSH \u8F93\u5165\u5361\u672C\u8EAB\u65E0 border\uFF0C\u89C6\u89C9\u6846\u6765\u81EA --dsw-elevation-stroke\uFF08\u5185\u5BB9\u76D2\u5185 .5px\uFF09
   + --dsw-elevation-soft \u67D4\u5149\u3002WorkBuddy \u662F\u5355\u5C42 1px \u5B9E\u8FB9\u3001\u4E0D\u5916\u53D1\u5149\u3001\u805A\u7126\u4E0D\u6539\u63CF\u8FB9\uFF0C
   \u6240\u4EE5\u53EA\u6362 box-shadow\uFF0C\u4E0D\u5F15\u5165 border\u3002\u63CF\u8FB9\u8272\u7528 border-l2\uFF0C\u6DF1\u6D45\u4E24\u6001\u90FD\u6210\u7ACB\u3002 */
[data-dsh-wb] [data-composer-card] {
  border: 0;
  border-radius: var(--wb-input-radius);
  box-shadow: 0 0 0 1px var(--dsw-alias-border-l3), 0 2px 4px -4px rgb(0 0 0 / 6%);
  transition: box-shadow 0.18s ease;
}
[data-dsh-wb] [data-composer-card]:focus-within {
  box-shadow: 0 0 0 1px var(--dsw-alias-border-l3), 0 2px 4px -4px rgb(0 0 0 / 6%);
}
[data-dsh-wb] [data-composer-input] {
  font-size: var(--wb-fs-body);
  line-height: var(--wb-lh-body);
  color: var(--dsw-alias-label-primary);
  caret-color: var(--dsw-static-deepseek-500);
}
[data-dsh-wb] [data-composer-placeholder],
[data-dsh-wb] textarea::placeholder {
  color: var(--dsw-alias-label-caption);
}
[data-dsh-wb] [class*="GRgSLq_row"] { padding: 2px 10px 8px; }
[data-dsh-wb] [class*="GRgSLq_select"] {
  font-size: 13px;
  color: var(--dsw-alias-label-secondary);
}
[data-dsh-wb] [class*="GRgSLq_add"] { border-radius: 8px; }
/* \u53D1\u9001\u6309\u94AE\uFF1A\u5BBF\u4E3B .GRgSLq_primary \u5DF2\u6709 34px \u5706\u5F62 + --dsw-alias-button-info-fill
   \u5E95\u8272\uFF08\u6211\u4EEC\u628A\u8FD9\u6863\u4EE4\u724C\u6539\u6210\u4E86\u54C1\u724C\u7EFF\uFF09\uFF0C\u8FD9\u91CC\u53EA\u8865\u5BBF\u4E3B\u6CA1\u5199\u7684 hover \u6863\u4E0E\u7981\u7528\u6001\u3002
   \u6CE8\u610F\u4E0D\u8981\u91CD\u5199 background \u7B80\u5199\uFF0C\u5426\u5219\u4F1A\u8986\u76D6\u5BBF\u4E3B\u81EA\u5DF1\u7684\u72B6\u6001\u5207\u6362\u3002 */
[data-dsh-wb] [class*="GRgSLq_primary"]:hover:not(:disabled) {
  background-color: var(--dsw-alias-button-info-hover);
  color: #fff;
}
[data-dsh-wb] [class*="GRgSLq_primary"]:disabled {
  background-color: #0003;
  color: #fff;
}
/* \u8F93\u5165\u5361\u5DE6\u4E0B\u89D2\u7684\u300C+\u300D\uFF1AWorkBuddy \u662F 8px \u5706\u89D2\u3001\u65E0\u8FB9\u6846\u3001\u60AC\u505C\u6DE1\u7070 */
[data-dsh-wb] [class*="GRgSLq_add"] {
  border-radius: 8px;
  color: var(--dsw-alias-label-secondary);
}
[data-dsh-wb] [class*="GRgSLq_add"]:hover {
  background-color: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}

/* ============ 3. \u5DE5\u5177\u884C ============
   data-tool \u7531 ToolRow \u6839\u8282\u70B9\u53D1\u5E03\uFF08\u503C=\u5DE5\u5177\u540D\uFF09\uFF0Cdata-state / data-variant \u540C\u8282\u70B9\u3002
   WorkBuddy \u5DE5\u5177\u5361 8px \u5706\u89D2\u3001\u60AC\u505C 4% \u9ED1\u5E95\u3002 */
[data-dsh-wb] [data-tool] {
  border-radius: 6px;
  transition: background-color 0.16s ease;
}
[data-dsh-wb] [data-tool]:hover { background-color: var(--dsw-alias-interactive-bg-hover); }
[data-dsh-wb] [class*="hKdVjq_ioCard"],
[data-dsh-wb] [class*="hKdVjq_terminalBody"] {
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l2);
}

/* ============ 4. \u4FA7\u680F ============
   \u5BBF\u4E3B\u4FA7\u680F\u7C7B\u540D\uFF08SidebarRoot_module_css_default\uFF09\u6CA1\u6709 data-* \u5C5E\u6027\uFF0C
   \u53EA\u80FD\u6309 .wtg9ga_* \u7CBE\u786E\u547D\u4E2D\uFF1B\u547D\u4E2D\u5931\u8D25\u65F6\u6574\u4E2A\u533A\u5757\u4E0D\u751F\u6548\uFF08\u89C1 probe()\uFF09\uFF0C
   \u4E0D\u4F1A\u628A\u534A\u5957\u89C4\u5219\u7559\u5728\u9875\u9762\u4E0A\u3002 */
[data-dsh-wb] .wtg9ga_root { padding: 6px 8px; }
[data-dsh-wb] .wtg9ga_panelRow {
  min-height: 40px;
  border-radius: 8px;
  padding: 9px 8px;
  font-size: var(--wb-fs-body);
  line-height: var(--wb-lh-body);
  font-weight: 400;
  color: var(--dsw-alias-label-primary);
}
[data-dsh-wb] .wtg9ga_panelRow:hover { background-color: var(--dsw-alias-interactive-bg-hover); }
[data-dsh-wb] .wtg9ga_panelRow.wtg9ga_panelActive,
[data-dsh-wb] .wtg9ga_panelRow[aria-expanded="true"] {
  background-color: var(--dsw-alias-interactive-bg-active);
  color: var(--dsw-alias-label-primary);
}

/* ============ 4b. \u5E94\u7528\u5BFC\u822A\u575E ============
   \u76F4\u63A5\u91CD\u6392\u5BBF\u4E3B\u5168\u5C40\u9762\u677F\uFF1A\u5DE6\u8F68\u4ECD\u662F\u539F\u751F PanelRow\uFF0C\u9875\u9762\u5207\u6362\u3001\u56FA\u5B9A\u5165\u53E3\u548C\u66F4\u591A\u83DC\u5355
   \u5168\u90E8\u6CBF\u7528\u5BBF\u4E3B\uFF1B\u53F3\u4FA7\u7EE7\u7EED\u662F\u5DE5\u4F5C\u533A\u4E0E\u4F1A\u8BDD\u5217\u8868\u3002\u6536\u8D77\u4FA7\u680F\u3001\u79FB\u52A8\u62BD\u5C49\u65F6\u9000\u51FA\u6B64\u5E03\u5C40\u3002 */
html[data-dsh-wb-nav="on"] {
  --wb-nav-rail: 60px;
  --wb-nav-dock-top: 60px;
  --wb-nav-card-radius: 18px;
  /* \u575E\u884C\u9AD8\u4E0E\u884C\u8DDD\u8DDF\u4F1A\u8BDD\u5217\u8868\u540C\u8282\u62CD\uFF08\u6807\u51C6 32+2\uFF09\uFF0C\u5BC6\u5EA6\u6863\u72EC\u7ACB\u914D\u7F6E\uFF08\u9ED8\u8BA4\u6807\u51C6\uFF09\u3002 */
  --wb-nav-row-h: 32px;
  --wb-nav-row-gap: 2px;
  /* \u60AC\u6D6E\u6258\u76D8\uFF1A\u9762\u7528\u5BBF\u4E3B\u6700\u4EAE\u7684\u4E00\u6863 --dsw-alias-bg-layer-1\uFF08\u4E94\u5957\u6D45\u8272\u76AE\u80A4\u90FD\u662F\u7EAF\u767D\uFF09\uFF0C
     \u5E95\u4E0B\u7684\u4FA7\u680F\u662F\u5E26\u54C1\u724C\u8272\u7684 --dsw-specific-sidebar-fill \u2014\u2014 \u4E00\u767D\u4E00\u8272\uFF0C\u5361\u7247\u624D\u771F\u7684\u50CF
     \u300C\u53E0\u5728\u4FA7\u680F\u4E0A\u9762\u300D\uFF0C\u800C\u4E0D\u662F\u628A\u4FA7\u680F\u6D82\u4E86\u4E00\u5757\u3002
     \u6D6E\u8D77\u9760\u56DB\u5C42\uFF1A1px \u5916\u63CF\u8FB9\u5B9A\u8FB9\u754C\u3001\u5185\u9AD8\u5149\u5B9A\u539A\u5EA6\u30010-2px \u63A5\u89E6\u5F71\u8D34\u5730\u3001
     5-34px \u73AF\u5883\u5F71\u4EA4\u4EE3\u60AC\u7A7A\u9AD8\u5EA6\u3002\u6A21\u7CCA\u534A\u5F84\u538B\u5728 34px \u4EE5\u5185\uFF0C\u6295\u5F71\u624D\u94FA\u5F97\u8FDB\u4FA7\u680F\u7559\u767D\u91CC\u3002 */
  --wb-nav-card-bg: linear-gradient(
    180deg,
    var(--dsw-alias-bg-layer-1, #fff) 0%,
    color-mix(in srgb, var(--dsw-alias-bg-layer-1, #fff) 92%, var(--dsw-alias-bg-base, #fff)) 100%
  );
  --wb-nav-card-border: color-mix(in srgb, #0f172a 9%, transparent);
  --wb-nav-card-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.95),
    inset 0 -1px 0 rgba(15, 23, 42, 0.04),
    0 0 0 1px var(--wb-nav-card-border),
    0 2px 4px -1px rgba(15, 23, 42, 0.1),
    0 7px 14px -3px rgba(15, 23, 42, 0.15),
    0 16px 26px -8px rgba(15, 23, 42, 0.19),
    0 28px 44px -18px rgba(15, 23, 42, 0.24);
  --wb-nav-card-shadow-hover:
    inset 0 1px 0 rgba(255, 255, 255, 0.95),
    inset 0 -1px 0 rgba(15, 23, 42, 0.04),
    0 0 0 1px var(--wb-nav-card-border),
    0 2px 4px -1px rgba(15, 23, 42, 0.1),
    0 9px 18px -3px rgba(15, 23, 42, 0.18),
    0 20px 32px -8px rgba(15, 23, 42, 0.22),
    0 34px 52px -20px rgba(15, 23, 42, 0.28);
  /* inset \u4FDD\u6301\u539F\u5361\u7247\u5BBD\u5EA6\uFF1Bshift \u53EA\u6574\u4F53\u5E73\u79FB\uFF0C\u907F\u514D\u7528\u7F29\u5BBD\u7684\u65B9\u5F0F\u51CF\u5C0F\u5DE5\u4F5C\u533A\u95F4\u8DDD\u3002 */
  --wb-nav-card-inset: 8px;
  --wb-nav-card-shift: 6px;
  --wb-nav-content-shift: -4px;
}
html[data-dsh-wb-nav="on"]:has(body[data-ds-dark-theme]) {
  /* \u6697\u8272\u540C\u6837\u53EA\u6539\u5149\u7167\uFF0C\u9762\u7EE7\u7EED\u53D6\u5BBF\u4E3B\u81EA\u5DF1\u300C\u6BD4\u5E95\u8272\u4EAE\u4E00\u7EA7\u300D\u7684 layer-1\u3002 */
  --wb-nav-card-bg: linear-gradient(
    180deg,
    color-mix(in srgb, var(--dsw-alias-bg-layer-1, #2b2b2e) 96%, #fff) 0%,
    var(--dsw-alias-bg-layer-1, #2b2b2e) 100%
  );
  --wb-nav-card-border: rgba(255, 255, 255, 0.1);
  --wb-nav-card-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.09),
    inset 0 -1px 0 rgba(0, 0, 0, 0.45),
    0 0 0 1px var(--wb-nav-card-border),
    0 2px 4px -1px rgba(0, 0, 0, 0.52),
    0 7px 14px -3px rgba(0, 0, 0, 0.58),
    0 16px 26px -8px rgba(0, 0, 0, 0.64),
    0 28px 44px -18px rgba(0, 0, 0, 0.7);
  --wb-nav-card-shadow-hover:
    inset 0 1px 0 rgba(255, 255, 255, 0.11),
    inset 0 -1px 0 rgba(0, 0, 0, 0.45),
    0 0 0 1px var(--wb-nav-card-border),
    0 2px 4px -1px rgba(0, 0, 0, 0.52),
    0 9px 18px -3px rgba(0, 0, 0, 0.62),
    0 20px 32px -8px rgba(0, 0, 0, 0.68),
    0 34px 52px -20px rgba(0, 0, 0, 0.74);
}
html[data-dsh-wb-nav="on"][data-dsh-wb-nav-density="compact"] { --wb-nav-row-h: 28px; }
html[data-dsh-wb-nav="on"][data-dsh-wb-nav-density="roomy"] { --wb-nav-row-h: 40px; }
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) {
  position: relative;
  box-sizing: border-box;
  width: calc(var(--wb-nav-panel-w, 232px) + var(--wb-nav-rail)) !important;
  padding-left: calc(var(--wb-nav-rail) + var(--dsh-sidebar-inline-padding) + var(--wb-nav-content-shift));
}
/* \u6536\u8D77\u6001\uFF1A\u5BBF\u4E3B\u628A\u8FD9\u5217\u538B\u6210 0\uFF0C\u575E\u81EA\u5DF1\u6491\u8D77\u4E00\u6761\u7A84\u8F68\uFF0C\u5361\u7247\u4ECD\u7136\u60AC\u5728\u8FD9\u4E00\u5217\u91CC\u3002 */
html[data-dsh-wb-nav="on"] .wtg9ga_root.wtg9ga_collapsed:not([role="dialog"]) {
  --wb-nav-rail: 60px;
  width: var(--wb-nav-rail) !important;
  padding: 0 !important;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_scrollRegion {
  position: static;
  container-type: normal;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelList {
  position: absolute;
  inset: var(--wb-nav-dock-top) auto auto calc(var(--wb-nav-card-inset) + var(--wb-nav-card-shift));
  z-index: 2;
  display: flex;
  box-sizing: border-box;
  width: calc(var(--wb-nav-rail) - var(--wb-nav-card-inset) * 2);
  max-height: calc(100% - var(--wb-nav-dock-top) - 168px);
  margin: 0;
  padding: 4px;
  flex-direction: column;
  gap: var(--wb-nav-row-gap);
  overflow-x: hidden;
  overflow-y: auto;
  border: 0;
  border-radius: var(--wb-nav-card-radius);
  background: var(--wb-nav-card-bg);
  box-shadow: var(--wb-nav-card-shadow);
  scrollbar-width: none;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelList::-webkit-scrollbar {
  display: none;
}
/* \u4E24\u5F20\u5361\u7247\u90FD\u662F\u60AC\u5728\u4FA7\u680F\u4E0A\u65B9\u7684\u6258\u76D8\uFF1A\u60AC\u505C\u65F6\u6295\u5F71\u8DDF\u7740\u300C\u62AC\u9AD8\u300D\uFF0C\u4F4D\u7F6E\u4E0D\u52A8\u3002 */
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelList,
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea {
  transition: box-shadow 0.24s var(--ds-ease-in-out, ease);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelList:hover,
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea:hover {
  box-shadow: var(--wb-nav-card-shadow-hover);
}
/* \u5207\u6863 / \u5F00\u575E / \u6536\u8D77\u4FA7\u680F\u65F6 nav-dock.ts \u4F1A\u5728\u6839\u8282\u70B9\u6302 340ms \u7684 .dsh-wb-nav-anim\u3002
   \u53EA\u6709\u8FD9\u51E0\u767E\u6BEB\u79D2\u91CC\u624D\u5F00\u51E0\u4F55\u8FC7\u6E21\uFF1B\u5E73\u65F6\u4E0D\u6302\uFF0C\u62D6\u4FA7\u680F\u5BBD\u5EA6\u65F6\u4E0D\u4F1A\u88AB\u8FC7\u6E21\u62D6\u51FA\u5C3E\u5DF4\u3002 */
html[data-dsh-wb-motion="on"].dsh-wb-nav-anim .wtg9ga_root {
  transition:
    width 0.28s var(--ds-ease-in-out, ease),
    padding-left 0.28s var(--ds-ease-in-out, ease),
    padding-right 0.28s var(--ds-ease-in-out, ease);
}
html[data-dsh-wb-motion="on"].dsh-wb-nav-anim .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelList,
html[data-dsh-wb-motion="on"].dsh-wb-nav-anim .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea {
  transition:
    box-shadow 0.24s var(--ds-ease-in-out, ease),
    width 0.28s var(--ds-ease-in-out, ease);
}
/* \u9996\u5217\u5BBD\u5EA6\u7531 JS \u5199\u5728 frame \u7684\u5185\u8054\u6837\u5F0F\u4E0A\uFF0C\u5207\u6863\u65F6\u5355\u72EC\u8865\u4E00\u6761\u8FC7\u6E21\u3002 */
html[data-dsh-wb-motion="on"].dsh-wb-nav-anim .mP3x-q_frame {
  transition: grid-template-columns 0.28s var(--ds-ease-in-out, ease);
}
/* \u5F00\u575E\u7684\u5165\u573A\uFF1A\u5361\u7247\u4ECE\u4FA7\u680F\u91CC\u62AC\u4E00\u4E0B\u518D\u843D\u5B9A\u3002\u5C5E\u6027\u4E00\u51FA\u73B0\u5C31\u64AD\u4E00\u6B21\uFF0C\u5207\u6863\u4E0D\u4F1A\u91CD\u64AD\u3002 */
html[data-dsh-wb-motion="on"][data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelList,
html[data-dsh-wb-motion="on"][data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea {
  animation: dsh-wb-nav-lift 0.32s cubic-bezier(0.22, 0.9, 0.24, 1) backwards;
}
@keyframes dsh-wb-nav-lift {
  from { opacity: 0; transform: translateY(6px) scale(0.98); }
  to { opacity: 1; transform: none; }
}
/* \u5173\u575E\u7684\u9000\u573A\uFF1A\u5C5E\u6027\u8FD8\u6CA1\u64A4\u3001\u5BBF\u4E3B\u6837\u5F0F\u8FD8\u6CA1\u63A5\u7BA1\u4E4B\u524D\uFF0C\u5361\u7247\u5148\u6C89\u4E0B\u53BB\u6D88\u5931\u3002
   \u8FD9\u6761\u5FC5\u987B\u5199\u5728 dsh-wb-nav-lift \u4E4B\u540E \u2014\u2014 \u4E24\u6761\u7279\u5F02\u6027\u76F8\u540C\uFF0C\u9760\u987A\u5E8F\u8986\u76D6\u5165\u573A\u52A8\u753B\u3002 */
html[data-dsh-wb-motion="on"].dsh-wb-nav-leaving .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelList,
html[data-dsh-wb-motion="on"].dsh-wb-nav-leaving .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea,
html[data-dsh-wb-motion="on"].dsh-wb-nav-leaving .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join {
  /* \u5165\u573A\u52A8\u753B\u7684\u4E25\u683C\u9006\u653E\uFF1A\u65F6\u957F\u3001\u4F4D\u79FB\u3001\u7F29\u653E\u4E00\u81F4\uFF0C\u7F13\u52A8\u66F2\u7EBF\u53D6 (1-x2,1-y2,1-x1,1-y1)\u3002 */
  animation: dsh-wb-nav-sink 0.32s cubic-bezier(0.76, 0, 0.78, 0.1) both;
}
@keyframes dsh-wb-nav-sink {
  from { opacity: 1; transform: none; }
  to { opacity: 0; transform: translateY(6px) scale(0.98); }
}
@media (prefers-reduced-motion: reduce) {
  html[data-dsh-wb-motion="on"].dsh-wb-nav-anim .wtg9ga_root,
  html[data-dsh-wb-motion="on"].dsh-wb-nav-anim .mP3x-q_frame,
  html[data-dsh-wb-motion="on"].dsh-wb-nav-anim .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelList,
  html[data-dsh-wb-motion="on"].dsh-wb-nav-anim .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea,
  html[data-dsh-wb-motion="on"][data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelList,
  html[data-dsh-wb-motion="on"][data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea {
    transition: none;
    animation: none;
  }
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea {
  position: absolute;
  left: calc(var(--wb-nav-card-inset) + var(--wb-nav-card-shift));
  bottom: 8px;
  z-index: 3;
  /* \u5BBF\u4E3B\u5728\u6536\u8D77\u6001\u628A footArea \u76F4\u63A5 display:none\uFF0C\u8FD9\u91CC\u6539\u56DE\u53EF\u89C1\uFF1B\u533A\u57DF\u5217\u8868\u4ECD\u9690\u85CF\u3002 */
  display: flex;
  box-sizing: border-box;
  width: calc(var(--wb-nav-rail) - var(--wb-nav-card-inset) * 2);
  padding: 4px;
  border: 0;
  border-radius: var(--wb-nav-card-radius);
  background: var(--wb-nav-card-bg);
  box-shadow: var(--wb-nav-card-shadow);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea > .wtg9ga_footerActions {
  align-items: center;
  justify-content: center;
  min-height: 0;
}
/* sidebar.footer.action \u69FD\u4F4D\u5373\u4F7F\u6CA1\u6709\u4EFB\u4F55\u63D2\u4EF6\u8D21\u732E\uFF0C\u5BBF\u4E3B\u4E5F\u7167\u6837\u6E32\u67D3\u8FD9\u4E2A\u5BB9\u5668\u3002
   \u4E4B\u524D\u7ED9\u5B83\u7559\u4E86 36px \u7684 min-height\uFF0C\u5361\u7247\u9876\u90E8\u5C31\u591A\u51FA\u4E00\u6761\u7A7A\u5E26\uFF1B\u7A7A\u69FD\u4F4D\u76F4\u63A5\u4E0D\u53C2\u4E0E\u5E03\u5C40\uFF0C
   \u7B49\u771F\u6709\u63D2\u4EF6\u6CE8\u5165\u65F6\u624D\u6309\u5185\u5BB9\u6491\u9AD8\u3002 */
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea > .wtg9ga_footerActions:empty {
  display: none;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea > .wtg9ga_footerActions {
  flex-direction: column;
}
/* \u300C\u65B0\u7248\u672C\u300D\u6309\u94AE\uFF1A\u5BBF\u4E3B\u628A\u5B83\u6E32\u67D3\u5728\u8BBE\u7F6E\u533A\u90A3\u4E00\u884C\uFF08\u7D27\u6328\u5934\u50CF\uFF09\uFF0C\u662F\u300C14px \u56FE\u6807 + \u7248\u672C/\u8FDB\u5EA6\u6587\u5B57\u300D\u7684\u80F6\u56CA\u3002
   \u8FF7\u4F60\u8F68\u91CC\u628A\u8FD9\u4E00\u884C\u6539\u6210\u7AD6\u6392\u5012\u5E8F \u2014\u2014 \u4E0B\u8F7D\u56FE\u6807\u5728\u4E0A\u3001\u5934\u50CF\u5728\u4E0B\uFF0C\u4E24\u4E2A\u90FD\u6536\u6210 36px \u56FE\u6807\u4F4D\uFF1B
   \u6587\u5B57\u4ECD\u5728 DOM \u91CC\uFF0C\u7528 aria-label \u548C tooltip \u627F\u8F7D\uFF0C\u65E0\u969C\u788D\u4E0D\u964D\u7EA7\u3002 */
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea .AnXs9G_triggerRow {
  flex-direction: column-reverse;
  align-items: center;
  gap: 2px;
  height: auto;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea .VUhOWa_indicator {
  display: inline-flex;
  justify-content: center;
  grid-template-columns: none;
  column-gap: 0;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 0;
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea .VUhOWa_indicator > span + span {
  display: none;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea .VUhOWa_indicator .VUhOWa_icon {
  width: 18px;
  height: 18px;
}
@media (hover: hover) {
  html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea .VUhOWa_indicator:hover {
    background-color: var(--dsw-alias-interactive-bg-hover);
    color: var(--dsw-alias-label-primary);
  }
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea {
  display: flex;
  justify-content: center;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea ._5Qcc8a_root,
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea ._5Qcc8a_anchor,
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea .AnXs9G_triggerRow {
  flex: none;
  width: 36px;
  margin: 0;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea ._5Qcc8a_trigger,
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea .AnXs9G_trigger {
  flex: none;
  justify-content: center;
  gap: 0;
  width: 36px;
  height: 36px;
  padding: 0;
  border-inline: 0;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea ._5Qcc8a_label,
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_settingsArea .AnXs9G_triggerLabel {
  display: none;
}
html[data-dsh-wb-nav="on"][data-dsh-wb-nav-join="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea {
  top: var(--wb-nav-foot-top, auto);
  bottom: auto;
}
html[data-dsh-wb-nav="on"][data-dsh-wb-nav-join="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelList {
  border-radius: var(--wb-nav-card-radius) var(--wb-nav-card-radius) 0 0;
}
html[data-dsh-wb-nav="on"][data-dsh-wb-nav-join="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea {
  border-radius: 0 0 var(--wb-nav-card-radius) var(--wb-nav-card-radius);
}
html[data-dsh-wb-motion="on"].dsh-wb-nav-anim .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea {
  transition:
    box-shadow 0.24s var(--ds-ease-in-out, ease),
    width 0.28s var(--ds-ease-in-out, ease),
    top 0.28s var(--ds-ease-in-out, ease);
}
/* \u4E0A\u4E0B\u5361\u7247\u4E4B\u95F4\u7684\u8FDE\u63A5\uFF1A\u5206\u79BB\u6001\u662F\u7AD6\u865A\u7EBF + \u4E2D\u95F4\u56FE\u6807\uFF0C\u5408\u5E76\u6001\u540C\u4E00\u575E\u5185\u4EE5\u6A2A\u7EBF\u5206\u9694\u3002
   \u8282\u70B9\u7531 nav-dock.ts \u6302\u5728 .wtg9ga_root \u4E0A\uFF0C\u6574\u884C\u90FD\u53EF\u70B9\u51FB\u5207\u6362\u3002 */
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join {
  position: absolute;
  left: calc(var(--wb-nav-card-inset) + var(--wb-nav-card-shift) + (var(--wb-nav-rail) - var(--wb-nav-card-inset) * 2) / 2);
  width: calc(var(--wb-nav-rail) - var(--wb-nav-card-inset) * 2);
  z-index: 4;
  transform: translateX(-50%);
  cursor: pointer;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join::before {
  content: "";
  position: absolute;
  left: 50%;
  top: 0;
  bottom: 0;
  width: 1.5px;
  color: color-mix(in srgb, #334155 28%, transparent);
  background: repeating-linear-gradient(to bottom, currentColor 0 4px, transparent 4px 12px);
  pointer-events: none;
  transition: color 0.18s ease;
}
html[data-dsh-wb-nav="on"]:has(body[data-ds-dark-theme]) .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join::before {
  color: rgba(255, 255, 255, 0.26);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join:hover::before {
  color: color-mix(in srgb, var(--wb-control-on, #0e9b6e) 42%, transparent);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join.is-joined::before {
  display: none;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join.is-joined::after {
  content: "";
  position: absolute;
  left: 50%;
  top: 50%;
  width: 20px;
  height: 1px;
  transform: translateX(-50%);
  background: color-mix(in srgb, #334155 28%, transparent);
  pointer-events: none;
  transition: background-color 0.18s ease;
}
html[data-dsh-wb-nav="on"]:has(body[data-ds-dark-theme]) .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join.is-joined::after {
  background: rgba(255, 255, 255, 0.26);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join.is-joined:hover::after {
  background: color-mix(in srgb, var(--wb-control-on, #0e9b6e) 42%, transparent);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join.is-joined:hover {
  cursor: ew-resize;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join > .dsh-wb-nav-join-btn {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: color-mix(in srgb, var(--wb-nav-card-bg, #fff) 92%, transparent);
  border-radius: 4px;
  color: color-mix(in srgb, #334155 78%, transparent);
  opacity: 0;
  cursor: pointer;
  transition: opacity 0.16s ease, transform 0.18s ease;
}
html[data-dsh-wb-nav="on"]:has(body[data-ds-dark-theme]) .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join > .dsh-wb-nav-join-btn {
  color: rgba(255, 255, 255, 0.82);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join:hover .dsh-wb-nav-join-btn {
  background: color-mix(in srgb, var(--wb-control-on, #0e9b6e) 14%, var(--wb-nav-card-bg, #fff));
  color: var(--wb-control-on, #0e9b6e);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join:hover .dsh-wb-nav-join-btn,
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join > .dsh-wb-nav-join-btn:focus-visible {
  opacity: 1;
}
@media (hover: none) {
  html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join > .dsh-wb-nav-join-btn {
    opacity: 1;
  }
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join > .dsh-wb-nav-join-btn:hover {
  transform: translate(-50%, -50%) scale(1.12);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join > .dsh-wb-nav-join-btn svg {
  width: 12px;
  height: 12px;
  fill: currentColor;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join.is-joined > .dsh-wb-nav-join-btn {
  display: none;
  width: 28px;
  height: 16px;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) > .dsh-wb-nav-join.is-joined > .dsh-wb-nav-join-btn svg {
  width: 12px;
  height: 12px;
  padding: 0;
  background: transparent;
}

@media (prefers-reduced-motion: reduce) {
  html[data-dsh-wb-motion="on"].dsh-wb-nav-anim .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea {
    transition: none;
  }
}
html[data-windows-titlebar][data-dsh-wb-nav="on"] {
  --wb-nav-dock-top: 48px;
}
/* Windows \u8FF7\u4F60\u575E\u4E0E\u6807\u9898\u680F\u540C\u4E00\u5957\u5BF9\u9F50\uFF1A\u56FE\u6807\u4E2D\u7EBF\u5BF9\u9F50 12+28/2=26px \u7684\u6536\u8D77\u6309\u94AE\uFF1B
   \u5361\u7247\u9876\u8FB9\u5BF9\u9F50\u6807\u5FD7\u4E2D\u7EBF\uFF08logoRow 40px \u534A\u9AD8 20 + brandIdentity \u4E0B\u79FB 1\uFF09\u3002
   \u53F3\u4FA7\u533A\u57DF\u518D\u5DE6\u79FB 4px\uFF0C\u575E\u5361\u53F3\u7F18\u5230 logo/\u65B0\u4F1A\u8BDD/\u5DE5\u4F5C\u533A\u7EDF\u4E00\u7559 6px\u3002 */
html[data-windows-titlebar][data-dsh-wb-nav="on"] {
  --wb-nav-dock-top: 21px;
  --wb-nav-card-shift: -4px;
  --wb-nav-content-shift: -14px;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelEntry {
  flex: none;
  border-inline: 0;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelEntryWide > :first-child {
  flex: none;
  min-width: 0;
}
/* \u6536\u8D77\u4FA7\u680F\u65F6\u5BBF\u4E3B\u628A wide \u7F6E\u4E3A false\uFF0C.wtg9ga_panelEntryWide \u8FD9\u4E2A class \u968F\u4E4B\u6D88\u5931\uFF0C
   \u666E\u901A\u884C\u4F1A\u56DE\u843D\u5230\u5BBF\u4E3B\u7684 .wtg9ga_collapsed .wtg9ga_panelRow\uFF0836\xD736\uFF09\uFF0C\u800C\u300C\u66F4\u591A\u300D\u90A3\u4E00\u884C
   \u4ECD\u5728\u4E0B\u9762\u8FD9\u6761\u884C\u9AD8\u89C4\u5219\u91CC \u2014\u2014 \u6536\u8D77\u540E\u884C\u9AD8\u4E0D\u4E00\u81F4\uFF0C\u56FE\u6807\u770B\u7740\u5FFD\u5927\u5FFD\u5C0F\u3002
   \u628A\u6536\u8D77\u6001\u7684\u666E\u901A\u884C\u4E5F\u5E76\u8FDB\u540C\u4E00\u6761\u89C4\u5219\uFF0C\u4E24\u79CD\u72B6\u6001\u7EDF\u4E00\u8D70 --wb-nav-row-h\u3002 */
html[data-dsh-wb-nav="on"] .wtg9ga_root.wtg9ga_collapsed:not([role="dialog"]) .wtg9ga_panelRow,
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelEntryWide .wtg9ga_panelRow,
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_moreAnchor .wtg9ga_panelRow {
  justify-content: center;
  display: flex;
  flex-direction: row;
  align-items: center;
  width: 100%;
  height: var(--wb-nav-row-h);
  min-height: var(--wb-nav-row-h);
  margin: 0;
  padding: 0;
  border-inline: 0;
  /* \u5BBF\u4E3B\u7ED9\u9762\u677F\u884C\u7559\u4E86 6px \u7684\u6807\u7B7E\u95F4\u8DDD\u3002\u6807\u9898\u6536\u6210 0 \u5BBD\u540E\u8FD9\u534A\u683C\u95F4\u8DDD\u4ECD\u7136\u751F\u6548\uFF0C
     \u56FE\u6807\u88AB\u9876\u5F97\u5DE6\u504F\u7EA6 3px\uFF1B\u6536\u8D77\u4FA7\u680F\u65F6\u5BBF\u4E3B\u6839\u672C\u4E0D\u6E32\u67D3\u6807\u9898\uFF0C\u6240\u4EE5\u90A3\u4FA7\u53CD\u800C\u5C45\u4E2D\u3002
     \u8FD9\u91CC\u6E05\u6389\u95F4\u8DDD\uFF0C\u56FE\u6807\u4FDD\u6301\u5C45\u4E2D\u3002 */
  gap: 0;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelTrailing,
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelUnpin {
  display: none;
}
/* \u5BBF\u4E3B\u6E32\u67D3\u9762\u677F\u56FE\u6807\u7528\u7684\u662F size: wide ? 16 : 18\uFF0C\u800C wide \u5728\u4FA7\u680F\u6536\u8D77\u65F6\u4F1A\u53D8 false\uFF0C
   \u56FE\u6807\u4E8E\u662F\u4ECE 16px \u8DF3\u5230 18px\u3002\u5C3A\u5BF8\u843D\u5728 svg \u7684 width/height \u5C5E\u6027\u4E0A\uFF0C\u666E\u901A\u58F0\u660E\u5373\u53EF\u8986\u76D6\u3002
   \u9489\u6210 16px\uFF0C\u6536\u8D77/\u5C55\u5F00\u4FDD\u6301\u540C\u4E00\u5927\u5C0F\u3002 */
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelGlyph svg {
  width: 16px;
  height: 16px;
  flex: none;
}
/* \u6807\u9898\u4E0D\u518D\u7528 display:none \u786C\u5207 \u2014\u2014 \u6536\u6210 0 \u5BBD + \u900F\u660E\uFF0C\u53EA\u7559 DOM \u4F9B\u65E0\u969C\u788D\u4E0E\u63D0\u793A\u4F7F\u7528\u3002 */
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelTitle {
  display: block;
  max-width: 0;
  opacity: 0;
  overflow: hidden;
  white-space: nowrap;
  margin-left: 0;
  transition:
    max-width 0.28s var(--ds-ease-in-out, ease),
    opacity 0.2s var(--ds-ease-in-out, ease),
    margin-left 0.28s var(--ds-ease-in-out, ease);
}
/* \u60AC\u505C\uFF1A\u6574\u884C\u62AC\u8D77 1px + \u56FE\u6807\u5F39\u6027\u653E\u5927\uFF0C\u50CF\u4ECE\u6258\u76D8\u4E0A\u88AB\u634F\u8D77\u6765\u3002 */
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelRow {
  transition: transform 0.18s cubic-bezier(0.34, 1.56, 0.64, 1), background-color 0.16s ease, box-shadow 0.18s ease;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelRow:hover {
  transform: translateY(-1px);
  box-shadow: 0 3px 8px -4px rgba(15, 23, 42, 0.3);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelRow svg {
  transition: transform 0.18s cubic-bezier(0.34, 1.56, 0.64, 1);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelRow:hover svg {
  transform: scale(1.1);
}
/* \u6FC0\u6D3B\u6001\uFF1A\u6539\u6210\u5361\u7247\u5185\u7684\u54C1\u724C\u8272\u80F6\u56CA\u3002\u539F\u7AD6\u6761 left:-6px \u843D\u5728 overflow:hidden \u5916\uFF0C\u5B9E\u9645\u88AB\u88C1\u6389\u3002 */
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelEntryActive .wtg9ga_panelRow,
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelEntry .wtg9ga_panelRow[aria-expanded="true"] {
  background-color: color-mix(in srgb, var(--wb-control-on) 14%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--wb-control-on) 26%, transparent);
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelEntry[draggable="true"] {
  cursor: grab;
}
html[data-dsh-wb-nav="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelEntry.is-drag-over {
  background: var(--dsw-alias-interactive-bg-active);
}
html[data-dsh-wb-nav-light="on"] .wtg9ga_root:not([role="dialog"]) .dsh-wb-nav-light-layer {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  border-radius: inherit;
  pointer-events: none;
}
html[data-dsh-wb-nav-light="on"] .dsh-wb-nav-light-canvas {
  display: block;
  width: 100%;
  height: 100%;
}
html[data-dsh-wb-nav-light="on"] .wtg9ga_root:not([role="dialog"]) .dsh-wb-nav-light-layer::after {
  content: "";
  position: absolute;
  inset: 0;
  padding: 1px;
  border-radius: inherit;
  background: radial-gradient(72px circle at var(--wb-nav-light-x, 50%) var(--wb-nav-light-y, 50%), #edf5ff 0, #eee9fa66 38%, transparent 74%);
  opacity: var(--wb-nav-light-alpha, 0);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask-composite: exclude;
}
html[data-dsh-wb-nav-light="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelEntry,
html[data-dsh-wb-nav-light="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_moreAnchor {
  position: relative;
  z-index: 1;
}
html[data-dsh-wb-nav-light="on"] .wtg9ga_root:not([role="dialog"]) .wtg9ga_panelRow svg {
  filter: drop-shadow(0 0 4px rgba(202, 216, 244, var(--wb-nav-icon-light, 0)));
}
/* \u4E0B\u534A\u5361\u7247\uFF08footArea\uFF09\u7684\u5149\u611F\u5C42\uFF1A\u5C42\u4EE5 inset:0 \u94FA\u6EE1\u6574\u5F20\u5361\u7247\uFF0C\u5185\u5BB9\u5143\u7D20\u8981\u62AC\u5230\u5C42\u4E0A\u65B9\uFF0C
   \u5426\u5219\u56FE\u6807\u548C\u8BBE\u7F6E\u533A\u4F1A\u88AB\u534A\u900F\u660E\u5C42\u538B\u4F4F\u3001\u4E5F\u6536\u4E0D\u5230 pointer \u4E8B\u4EF6\u3002 */
html[data-dsh-wb-nav-light="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea > .wtg9ga_footerActions,
html[data-dsh-wb-nav-light="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea > .wtg9ga_settingsArea {
  position: relative;
  z-index: 1;
}
html[data-dsh-wb-nav-light="on"] .wtg9ga_root:not([role="dialog"]) > .wtg9ga_footArea svg {
  filter: drop-shadow(0 0 4px rgba(202, 216, 244, var(--wb-nav-icon-light, 0)));
}
/* ============ 4c. \u5DE5\u4F5C\u533A\u56FE\u6807\u4E0E\u989C\u8272 ============ */
html[data-dsh-wb-ws-appearance="on"] [data-dsh-wb-ws-native-icon] {
  display: none;
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-row-icon {
  width: 16px;
  height: 16px;
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-row-icon > svg {
  width: 16px;
  height: 16px;
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-editor-label {
  margin: 16px 0 6px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-icon-grid,
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-color-grid {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-icon-choice {
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-icon-choice:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-icon-choice.is-on {
  border-color: var(--dsw-alias-state-business-primary);
  background: var(--dsw-alias-bg-layer-1);
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-icon-choice > svg {
  width: 16px;
  height: 16px;
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-color-choice {
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  background: var(--dsw-alias-bg-layer-2);
  cursor: pointer;
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-color-choice::before {
  content: "";
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--dsh-wb-ws-color);
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-color-choice:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-color-choice.is-on {
  border-color: var(--dsw-alias-state-business-primary);
  background: var(--dsw-alias-bg-layer-1);
}
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-icon-choice:focus-visible,
html[data-dsh-wb-ws-appearance="on"] .dsh-wb-ws-color-choice:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary);
  outline-offset: 2px;
}
/* ============ 5. \u4EE3\u7801\u5757 ============ */
html[data-dsh-wb-codehl="on"][data-dsh-wb] [class*="_markdown"] pre {
  border-radius: 8px;
  background-color: var(--dsw-static-neutral-bluish-50, #f7f7f7);
}
html[data-dsh-wb-codehl="on"][data-dsh-wb] [class*="_markdown"] [class*="_block"] {
  --dsl-code-block-border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l2);
  background-color: var(--dsw-static-neutral-bluish-50, #f7f7f7);
}
html[data-dsh-wb-codehl="on"][data-dsh-wb]:has(body[data-ds-dark-theme]) [class*="_markdown"] pre,
html[data-dsh-wb-codehl="on"][data-dsh-wb]:has(body[data-ds-dark-theme]) [class*="_markdown"] [class*="_block"] {
  background-color: var(--dsw-static-neutral-bluish-900, #141518);
}

/* ============ 6. \u6B63\u6587\u6392\u7248 ============ */
/* WorkBuddy \u6B63\u6587\u884C\u9AD8 22px\uFF08DSH \u662F 24px\uFF09\uFF0C\u6BB5\u95F4\u8DDD 12px\uFF08DSH 16px\uFF09\uFF0C
   \u6574\u4F53\u66F4\u7D27\u51D1\u3002\u7528 --dsh-content-font-delta \u8054\u52A8\u8BBE\u7F6E\u91CC\u7684\u5B57\u53F7\u8C03\u8282\u3002 */
[data-dsh-wb] [class*="_markdown"] {
  letter-spacing: 0;
  font-size: var(--wb-fs-body);
  line-height: var(--wb-lh-body);
}
[data-dsh-wb] [class*="_markdown"] p {
  margin: 12px 0;
}
[data-dsh-wb] [class*="_markdown"] :where(h1, h2, h3) {
  margin: 24px 0 12px;
}
[data-dsh-wb] [class*="_markdown"] :where(h4, h5, h6) {
  margin: 16px 0 8px;
}

/* ============ 7. \u884C\u5185\u4EE3\u7801 ============
   DSH \u9ED8\u8BA4\u662F\u300C\u30025px \u8FB9\u6846 + \u6D45\u5E95\u65B9\u5757\u300D\uFF0CWorkBuddy \u662F\u65E0\u8FB9\u6846\u3001\u53EA\u9760\u5E95\u8272\u533A\u5206\uFF0C
   \u5706\u89D2 4px\u3002\u53BB\u6389\u8FB9\u6846\u8BA9\u5B83\u66F4\u50CF\u6587\u5B57\u800C\u4E0D\u662F\u63A7\u4EF6\u3002 */
[data-dsh-wb] [class*="_markdown"] :not(pre) > code {
  border: 0;
  border-radius: 4px;
  padding: 1px 5px;
  background-color: var(--dsw-alias-markdown-inline-code);
  font-size: .857em;
}

/* ============ 8. \u4EE3\u7801\u5757 ============
   \u5168\u90E8\u8D70\u5BBF\u4E3B\u81EA\u5DF1\u7684 --dsl-code-block-* \u53D8\u91CF\uFF0C\u4E0D\u6539\u7C7B\u540D\u3002
   WorkBuddy \u7684\u4EE3\u7801\u5757\uFF1A8px \u5706\u89D2\u3001\u6807\u9898\u680F\u4E0E\u6B63\u6587\u540C\u5E95\u8272\u4F46\u6709\u4E00\u6761\u5206\u9694\u7EBF\u3001
   \u6807\u9898\u680F 12px\u3001\u6B63\u6587 13px/22px\u3002 */
html[data-dsh-wb-codehl="on"][data-dsh-wb] [class*="_block_7gxqk"] {
  --dsl-code-block-border-radius: 8px;
  --dsl-code-block-banner-font: 12px/20px var(--dsw-font-family);
}
html[data-dsh-wb-codehl="on"][data-dsh-wb] [class*="_block_7gxqk"] [class*="_banner_7gxqk"] {
  padding: 8px 14px;
  border-bottom: 1px solid var(--dsw-alias-border-l2);
  color: var(--dsw-alias-label-secondary);
}
html[data-dsh-wb-codehl="on"][data-dsh-wb] [class*="_block_7gxqk"] [class*="_infostring_7gxqk"] {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
}
html[data-dsh-wb-codehl="on"][data-dsh-wb] [class*="_block_7gxqk"] pre {
  padding: 14px 16px;
  font-size: 13px;
  line-height: 22px;
}

/* ============ 8b. \u4EE3\u7801\u8BED\u6CD5\u9AD8\u4EAE\uFF08WorkBuddy/GitHub \u6D45\u8272\u7CFB\uFF09 ============
   \u53EA\u91CD\u6392\u5BBF\u4E3B shiki \u7684 --shiki-token-* \u53D8\u91CF\uFF0C\u4E0D\u52A8\u7C7B\u540D\uFF1B\u8272\u503C\u91CF\u81EA
   WorkBuddy --wb-code-syntax-*\u3002\u5F00\u5173\u5C5E\u6027\u89C1 applyCodehlGate()\u3002 */
html[data-dsh-wb-codehl="on"] {
  --shiki-token-keyword: #0550ae;
  --shiki-token-string: #0a3069;
  --shiki-token-string-expression: #0a3069;
  --shiki-token-constant: #953800;
  --shiki-token-function: #8250df;
  --shiki-token-comment: #6e7781;
  --shiki-token-parameter: var(--dsw-alias-label-primary);
  --shiki-token-punctuation: var(--dsw-alias-label-primary);
  --shiki-token-link: #0550ae;
}
/* \u6697\u8272\u6863\uFF1AWorkBuddy IDE Night \u8BED\u6CD5\u8272\uFF08keyword blue-10 #79c0ff / string #a5d6ff /
   number #ffa657 / function #d2a8ff / error #ff7b72\uFF1B\u6CE8\u91CA = \u6B63\u6587 60%\uFF09\u3002 */
html[data-dsh-wb-codehl="on"]:has(body[data-ds-dark-theme]) {
  --shiki-token-keyword: #79c0ff;
  --shiki-token-string: #a5d6ff;
  --shiki-token-string-expression: #a5d6ff;
  --shiki-token-constant: #ffa657;
  --shiki-token-function: #d2a8ff;
  --shiki-token-comment: #ffffff99;
  --shiki-token-parameter: var(--dsw-alias-label-primary);
  --shiki-token-punctuation: var(--dsw-alias-label-primary);
  --shiki-token-link: #79c0ff;
}
html[data-dsh-wb-codehl="on"] [class*="_markdown"] pre span[style*="--shiki-token-comment"] {
  font-style: italic;
}

/* ============ 8c. \u5217\u8868/\u6309\u94AE\u52A8\u6548\uFF08WorkBuddy motion \u4EE4\u724C\uFF09 ============
   \u60AC\u505C .15s standard \u7F13\u52A8\u6DE1\u5165\u3001\u6309\u538B 8% \u9ED1\u3001\u6309\u94AE\u6309\u538B\u6DF1\u4E00\u6863\uFF1B
   \u8272\u503C\u91CF\u81EA --wb-motion-* / --wb-bg-active\u3002\u5F00\u5173\u5C5E\u6027\u89C1 applyMotionGate()\u3002 */
html[data-dsh-wb-motion="on"] .wtg9ga_panelRow,
html[data-dsh-wb-motion="on"] [data-tool],
html[data-dsh-wb-motion="on"] [class*="GRgSLq_add"] {
  transition: background-color .15s cubic-bezier(.4, 0, .2, 1), color .15s cubic-bezier(.4, 0, .2, 1);
}
html[data-dsh-wb-motion="on"] .wtg9ga_panelRow:active,
html[data-dsh-wb-motion="on"] [data-tool]:active,
html[data-dsh-wb-motion="on"] [class*="GRgSLq_add"]:active {
  background-color: color-mix(in srgb, #000 8%, transparent);
}
html[data-dsh-wb-motion="on"] [class*="GRgSLq_primary"] {
  transition: background-color .15s cubic-bezier(.4, 0, .2, 1), filter .1s cubic-bezier(.4, 0, .2, 1);
}
html[data-dsh-wb-motion="on"] [class*="GRgSLq_primary"]:active:not(:disabled) {
  filter: brightness(.92);
}
/* \u5DE5\u5177\u884C\u6267\u884C\u4E2D\uFF1Arunning / preparing \u65F6\u884C\u5185\u4E00\u6761\u54C1\u724C\u8272\u7CFB\u67D4\u5149\u7F13\u6162\u626B\u8FC7\u3002
   \u5BBF\u4E3B\u81EA\u5DF1\u6E32\u67D3\u7684\u72B6\u6001\u6587\u6848\u4FDD\u7559\u4E0D\u52A8\uFF0C\u53EA\u53E0\u52A0\u70B9\u7F00\uFF1B\u53D7\u52A8\u6548\u5F00\u5173\u4E0E\u7CFB\u7EDF\u51CF\u5F31\u52A8\u6548\u53CC\u91CD\u95E8\u63A7\u3002 */
html[data-dsh-wb-motion="on"] :is([data-tool][data-state="running"], [data-tool][data-state="preparing"]) {
  position: relative;
}
html[data-dsh-wb-motion="on"] :is([data-tool][data-state="running"], [data-tool][data-state="preparing"])::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 8px;
  pointer-events: none;
  background: linear-gradient(100deg,
    transparent 30%,
    color-mix(in srgb, var(--dsw-alias-brand-primary, #0e9f6e) 12%, transparent) 50%,
    transparent 70%);
  background-size: 240% 100%;
  animation: dsh-wb-tool-sheen 1.8s ease-in-out infinite;
}
@keyframes dsh-wb-tool-sheen {
  from { background-position: 130% 0; }
  to { background-position: -40% 0; }
}
@media (prefers-reduced-motion: reduce) {
  html[data-dsh-wb-motion="on"] :is([data-tool][data-state="running"], [data-tool][data-state="preparing"])::after {
    animation: none;
    background: none;
  }
}

/* ============ 9. \u5F15\u7528\u5757 ============
   WorkBuddy \u7528 3px \u54C1\u724C\u8272\u6DE1\u7EBF\uFF08\u4E0D\u662F\u7070\uFF09\uFF0C\u6587\u5B57\u964D\u4E00\u6863\u3002 */
[data-dsh-wb] [class*="_markdown"] blockquote {
  border-left: 3px solid var(--dsw-static-neutral-bluish-200);
  padding: 2px 0 2px 14px;
  margin: 16px 0;
  color: var(--dsw-alias-label-secondary);
}
[data-dsh-wb] [class*="_markdown"] blockquote p:first-child { margin-top: 0; }
[data-dsh-wb] [class*="_markdown"] blockquote p:last-child { margin-bottom: 0; }

/* ============ 10. \u8868\u683C ============
   DSH \u9ED8\u8BA4\u65E0\u5916\u6846\u3002WorkBuddy \u662F\u300C\u5706\u89D2\u5916\u6846 + \u8868\u5934\u6DE1\u5E95 + \u884C\u5206\u9694\u7EBF\u300D\u3002
   \u6CE8\u610F\uFF1A\u5BBF\u4E3B\u8868\u683C\u7684\u6A2A\u5411\u6EDA\u52A8\u6761\u662F\u9010\u884C\u6EDA\u52A8\u6761\u65B9\u6848\uFF08.md-table-wide \u7528
   overflow-x:hidden + padding-bottom \u6A21\u62DF\uFF09\uFF0C\u8FD9\u91CC**\u4E0D\u80FD**\u5199 overflow:hidden\uFF0C
   \u5426\u5219\u4F1A\u628A\u6A2A\u5411\u6EDA\u52A8\u6761\u548C\u53F3\u4FA7\u8D85\u51FA\u90E8\u5206\u4E00\u8D77\u88C1\u6389\u3002 */
[data-dsh-wb] [class*="_tableScroll_rve47"] {
  margin: 16px 0;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
}
[data-dsh-wb] [class*="_tableScroll_rve47"] table {
  border-collapse: separate;
  border-spacing: 0;
}
[data-dsh-wb] [class*="_tableScroll_rve47"] th {
  background-color: var(--dsw-static-neutral-bluish-50);
  border-bottom: 1px solid var(--dsw-alias-border-l2);
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
  padding: 10px 14px;
}
[data-dsh-wb] [class*="_tableScroll_rve47"] td {
  padding: 10px 14px;
  border-bottom: 1px solid var(--dsw-alias-border-l1);
}
[data-dsh-wb] [class*="_tableScroll_rve47"] tr:last-child td { border-bottom: 0; }
[data-dsh-wb] [class*="_tableScroll_rve47"] th:first-child,
[data-dsh-wb] [class*="_tableScroll_rve47"] td:first-child { padding-left: 14px; }
[data-dsh-wb] [class*="_tableScroll_rve47"] td:last-child { padding-right: 14px; }
/* \u8868\u683C\u6491\u6EE1\u5706\u89D2\u5916\u6846\u7684\u56DB\u4E2A\u89D2\uFF1A\u9996\u884C\u4E0A\u5706\u89D2\u3001\u672B\u884C\u4E0B\u5706\u89D2 */
[data-dsh-wb] [class*="_tableScroll_rve47"] thead tr:first-child th:first-child { border-top-left-radius: 7px; }
[data-dsh-wb] [class*="_tableScroll_rve47"] thead tr:first-child th:last-child { border-top-right-radius: 7px; }
[data-dsh-wb] [class*="_tableScroll_rve47"] tbody tr:last-child td:first-child { border-bottom-left-radius: 7px; }
[data-dsh-wb] [class*="_tableScroll_rve47"] tbody tr:last-child td:last-child { border-bottom-right-radius: 7px; }

/* ============ 11. \u5217\u8868 ============
   WorkBuddy \u9879\u76EE\u7B26\u53F7\u662F\u4E2D\u6027\u7070\u5C0F\u5706\u70B9\uFF0C\u884C\u95F4\u8DDD 6px\u3002 */
[data-dsh-wb] [class*="_markdown"] :where(ul, ol) { margin: 12px 0; padding-left: 20px; }
[data-dsh-wb] [class*="_markdown"] li::marker { color: var(--dsw-alias-label-tertiary); }

/* ============ 12. \u5206\u9694\u7EBF ============ */
[data-dsh-wb] [class*="_markdown"] hr {
  margin: 24px 0;
  height: 1px;
  background: var(--dsw-alias-border-l2);
}

/* ============ 13. \u5DE5\u5177\u5361\u5C55\u5F00\u6001 ============
   WorkBuddy \u5C55\u5F00\u4F53\u7684\u6807\u9898\u662F 14px\uFF0C\u5185\u5BB9 13px/22px\uFF0C\u5185\u8FB9\u8DDD 12px 16px\u3002 */
[data-dsh-wb] [class*="hKdVjq_ioCard"] > *:first-child,
[data-dsh-wb] [class*="hKdVjq_terminalBody"] > *:first-child {
  font-size: 14px;
}

/* ============ 14. \u6EDA\u52A8\u6761 ============
   WorkBuddy \u6EDA\u52A8\u6761\u5F88\u7EC6\u3001\u65E0\u8F68\u9053\u5E95\u3001\u60AC\u505C\u624D\u660E\u663E\u3002 */
[data-dsh-wb] ::-webkit-scrollbar { width: 8px; height: 8px; }
[data-dsh-wb] ::-webkit-scrollbar-track { background: transparent; }
[data-dsh-wb] ::-webkit-scrollbar-thumb {
  background-color: var(--dsw-alias-scrollbar-bg-l1);
  border-radius: 4px;
  border: 2px solid transparent;
  background-clip: content-box;
}
[data-dsh-wb] ::-webkit-scrollbar-thumb:hover {
  background-color: var(--dsw-alias-scrollbar-hover-l1);
}

/* ============ 15. \u9009\u4E2D\u6587\u5B57 ============
   \u9ED8\u8BA4\u662F\u7CFB\u7EDF\u84DD\uFF0C\u6539\u6210\u54C1\u724C\u8272 20% \u900F\u660E\u3002 */
[data-dsh-wb] ::selection {
  background-color: rgb(0 194 154 / 20%);
  color: var(--dsw-alias-label-primary);
}

/* ============ 16. \u94FE\u63A5 ============
   WorkBuddy \u94FE\u63A5\u662F\u54C1\u724C\u6DF1\u7EFF #009273\uFF0C\u65E0\u4E0B\u5212\u7EBF\uFF0C\u60AC\u505C\u624D\u52A0\u865A\u7EBF\u3002 */
[data-dsh-wb] [class*="_markdown"] a {
  color: var(--dsw-alias-link);
  text-decoration: none;
}
[data-dsh-wb] [class*="_markdown"] a:hover {
  text-decoration: underline dotted;
  text-underline-offset: 3px;
}

/* ============ 17. \u81EA\u52A8\u5316\u4EFB\u52A1\u5361\u7247 ============
   WorkBuddy \u5B9A\u65F6\u4EFB\u52A1\u5361\u7247\u955C\u50CF\uFF1A\u7F51\u683C\u5361\u7247\uFF08154px \u5B9A\u9AD8\u3001\u63CF\u8FF0\u884C\u3001\u5934\u90E8\u542F\u7528\u5F00\u5173\u3001
   \u5E95\u90E8\u5DE6\u6392\u671F\u53F3\u4FA7\u4E0B\u6B21\u6267\u884C\u65F6\u95F4\uFF09\u3002\u6765\u6E90\uFF1AWorkBuddy 5.13.1 automation-ob_QSg_Y.css \u7684 .atm-task-card\u3002
   \u5F00\u5173\u5C5E\u6027\u89C1 applyAutomationCardsGate()\uFF1A\u5173\u6389\u6062\u590D\u5BBF\u4E3B\u5355\u5217\u5217\u8868\u539F\u6837\u3002

   \u5BBF\u4E3B\u884C\u7ED3\u6784\uFF08dsh-client-ui-schedule\uFF0CTaskManagerPage_module_css_default\uFF09\uFF1A
     ul.olCj9W_listRows > li > button.olCj9W_row
       > svg.olCj9W_rowGlyph + span.olCj9W_rowContent
           > span.olCj9W_rowTitle + span.olCj9W_rowSummary > span.olCj9W_metadata \xD7 1~3
   JS \u589E\u5F3A\uFF0827-automation-cards.js\uFF09\u4ECE React fiber \u7684 record/\u5BBF\u4E3B\u56DE\u8C03\u8865\u5145\uFF1A
     .dsh-wb-auto-desc    \u63CF\u8FF0\uFF08record.prompt \u4E24\u884C\u622A\u65AD\uFF0C\u63D2\u5728\u6807\u9898\u540E\uFF09
     .dsh-wb-auto-switch  \u542F\u7528\u5F00\u5173\uFF08\u6682\u505C/\u6062\u590D\u8D70\u5BBF\u4E3B\u6CE8\u5165\u56DE\u8C03\uFF09
     .dsh-wb-auto-run     \u7ACB\u5373\u6267\u884C\uFF08\u4EC5\u60AC\u505C/\u805A\u7126\u663E\u793A\uFF0C\u8D70\u5BBF\u4E3B\u6CE8\u5165\u56DE\u8C03\uFF09
   \u8865\u4E0D\u9F50\u7684\u884C\uFF08fiber \u8BFB\u4E0D\u5230 record\uFF09\u4FDD\u6301\u5361\u7247\u89C2\u611F\u3001\u4E0D\u5B9A\u9AD8\uFF0C\u7B49\u4E0B\u4E00\u8F6E\u626B\u63CF\u3002 */

/* \u5217\u8868\u4ECE\u5355\u5217\u6539\u6210\u7F51\u683C\uFF1A\u5217\u5BBD\u673A\u5236\u7167 WorkBuddy auto-fit minmax(360px,1fr)\uFF0C
   \u5E38\u89C4\u7A97\u53E3\u4E00\u884C\u4E24\u5F20\uFF0C\u8BE6\u60C5\u9762\u677F\u6324\u7A84\u6216\u7A97\u53E3\u53D8\u5C0F\u65F6\u81EA\u52A8\u584C\u6210\u4E00\u5217 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listPane {
  position: relative;
  container-type: inline-size;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listRows {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}
@container (max-width: 600px) {
  [data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listRows {
    grid-template-columns: minmax(0, 1fr);
  }
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listRows > li {
  position: relative;
  min-width: 0;
}

/* \u4E00\u884C = \u4E00\u5F20\u5361\u7247\uFF1A16px \u5706\u89D2\u3001\u63CF\u8FB9\u3001\u6D45\u9634\u5F71\u300120px \u5185\u8FB9\u8DDD\uFF08WorkBuddy 20/20/16\uFF09 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_row {
  box-sizing: border-box;
  position: relative;
  border-radius: 16px;
  outline: 1px solid var(--wb-border);
  outline-offset: -1px;
  padding: 20px 20px 16px;
  gap: 12px;
  align-items: stretch;
  box-shadow: 0 4px 12px rgb(0 0 0 / 3%);
  transition: background-color 0.15s, outline-color 0.15s, box-shadow 0.15s;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_row:hover {
  outline-color: var(--dsw-alias-border-l3);
}
/* \u9009\u4E2D\u6001\uFF1A\u63CF\u8FB9\u52A0\u6DF1\uFF0C\u5E95\u8272\u6CBF\u7528\u5BBF\u4E3B\u9009\u4E2D */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_row.olCj9W_selectedRow {
  outline-color: var(--dsw-alias-border-l3);
}
/* \u589E\u5F3A\u6210\u529F\uFF08\u63CF\u8FF0/\u5F00\u5173\u8865\u9F50\uFF09\u7684\u5361\u7247\u624D\u5B9A 154px */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_row.dsh-wb-auto-card {
  height: 154px;
}

/* \u56FE\u6807\uFF1AWorkBuddy __head \u7684\u72B6\u6001\u56FE\u6807\u89C2\u611F */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_rowGlyph {
  width: 16px;
  height: 16px;
  margin-top: 4px;
  flex: none;
  color: var(--dsw-alias-label-tertiary);
}

/* \u5185\u5BB9\u533A\u7AD6\u5411\u94FA\u6EE1\uFF1A\u6807\u9898\u5728\u4E0A\u3001\u5E95\u90E8\u6761\u8D34\u5E95 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_rowContent {
  gap: 0;
  min-height: 0;
}

/* \u4EFB\u52A1\u540D\u79F0\u52A0\u6DF1\u52A0\u7C97\uFF1B\u53F3\u4FA7\u4E3A\u60AC\u505C\u64CD\u4F5C\u4E0E\u5F00\u5173\u9884\u7559\u7A7A\u95F4 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_row.dsh-wb-auto-card .olCj9W_rowTitle {
  color: var(--dsw-alias-label-primary);
  font-size: 16px;
  font-weight: 700;
  line-height: 24px;
  padding-right: 96px;
}

/* \u63CF\u8FF0\u884C = WorkBuddy __desc\uFF1A14px \u4E24\u884C\u622A\u65AD\uFF0C\u56FA\u5B9A 44px \u6491\u8D77\u5361\u7247\u9AD8\u5EA6 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-desc {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  height: 44px;
  margin-top: 4px;
  font-size: 14px;
  line-height: 22px;
  color: var(--dsw-alias-label-tertiary);
  overflow-wrap: anywhere;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-desc:empty {
  display: none;
}

/* \u5E95\u90E8\u6761 = WorkBuddy __foot\uFF1A\u8D34\u5E95\u3001\u5206\u9694\u7EBF\u3001\u5782\u76F4\u5C45\u4E2D */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_rowSummary {
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid var(--dsw-alias-border-l2);
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  margin-bottom: 0;
  font-size: 14px;
  line-height: 22px;
  color: var(--dsw-alias-label-tertiary);
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_rowSummary .olCj9W_metadata {
  font-size: 14px;
  line-height: 22px;
  color: inherit;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}
/* Keep the absolute next-run stamp, but omit its redundant relative status phrase (e.g. \u201C\u8FDB\u884C\u4E2D\u201D). */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_rowSummary [class*="_nextRunRelative"] {
  display: none;
}
/* Active rows end with next-run details; paused/ended rows end with their cadence. */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_rowSummary .olCj9W_metadata:last-child {
  margin-left: auto;
  flex: none;
  max-width: 62%;
  text-align: right;
}
/* \u6BB5\u4E4B\u95F4\u7684 \xB7 \u5206\u9694\u7B26\uFF1Aflex \u5E03\u5C40\u4E0B\u6539\u6210\u5C0F\u95F4\u9694 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_rowSummary .olCj9W_metadata + .olCj9W_metadata::before {
  content: "";
  padding: 0;
}

/* \u542F\u7528\u5F00\u5173\uFF1AWorkBuddy __switch \u89C2\u611F\uFF0836\xD720 \u8F68\u9053 + 16px \u6ED1\u5757\uFF0C\u4E0E\u5BBF\u4E3B Switch \u540C\u5C3A\u5BF8\uFF09\uFF0C
   \u70B9\u51FB\u76F4\u8C03\u5BBF\u4E3B remote.schedule.edit\uFF0C\u4E0E\u8BE6\u60C5\u9875\u6682\u505C/\u6062\u590D\u540C\u4E00\u63A5\u53E3 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listRows > li > .dsh-wb-auto-switch {
  position: absolute;
  z-index: 2;
  top: 20px;
  right: 20px;
  width: 36px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background-color: var(--dsw-static-neutral-bluish-200);
  cursor: pointer;
  transition: background-color 0.15s ease, opacity 0.15s ease;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listRows > li > .dsh-wb-auto-switch::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 3px rgb(0 0 0 / 18%);
  transition: transform 0.15s ease;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-switch[aria-checked="true"] {
  background-color: var(--wb-control-on) !important;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-switch[aria-checked="true"]::after {
  transform: translateX(16px);
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-switch:disabled {
  cursor: default;
  opacity: 0.55;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-switch.is-pending {
  opacity: 0.6;
  pointer-events: none;
}

/* \u7ACB\u5373\u6267\u884C\uFF1A\u4EC5\u5361\u7247\u60AC\u505C/\u952E\u76D8\u805A\u7126\u65F6\uFF0C\u5728\u542F\u505C\u5F00\u5173\u5DE6\u4FA7\u9732\u51FA\u64AD\u653E\u56FE\u6807 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listRows > li > .dsh-wb-auto-run {
  position: absolute;
  z-index: 2;
  top: 16px;
  right: 64px;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  pointer-events: none;
  cursor: pointer;
  transition: opacity 0.15s, color 0.15s, background-color 0.15s;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listRows > li:hover > .dsh-wb-auto-run,
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listRows > li:focus-within > .dsh-wb-auto-run {
  opacity: 1;
  pointer-events: auto;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listRows > li > .dsh-wb-auto-run:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--wb-control-on);
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listRows > li > .dsh-wb-auto-run.is-pending {
  opacity: 0.55;
  cursor: progress;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listPane.dsh-wb-auto-bulk-mode .dsh-wb-auto-run {
  display: none;
}

/* \u6682\u505C / \u5DF2\u7ED3\u675F\uFF1A\u5185\u5BB9\u964D\u7070\u4F46\u4EFB\u52A1\u540D\u4ECD\u4FDD\u6301\u9AD8\u5BF9\u6BD4\u5EA6 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_endedRow.dsh-wb-auto-card {
  box-shadow: none;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_endedRow.dsh-wb-auto-card .dsh-wb-auto-desc {
  color: var(--dsw-alias-label-caption);
}

/* \u5217\u8868\u5E95\u90E8\u7559\u4E00\u70B9\u547C\u5438 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listPane {
  padding-bottom: 8px;
}

/* \u6279\u91CF\u7BA1\u7406\u5165\u53E3\uFF1A\u63D2\u5728\u65B0\u5EFA\u64CD\u4F5C\u5DE6\u4FA7\uFF0C\u9ED8\u8BA4\u53EA\u51FA\u73B0\u6587\u5B57\u6309\u94AE */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-manage {
  height: 32px;
  padding: 0 12px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  white-space: nowrap;
  cursor: pointer;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-manage:hover,
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-manage.is-active {
  border-color: var(--wb-control-on);
  color: var(--wb-control-on);
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-manage:disabled {
  opacity: 0.55;
  cursor: default;
}

/* \u6279\u91CF\u9009\u62E9\uFF1Acheckbox \u653E\u5728\u5361\u7247\u5DE6\u7F18\uFF0C\u4E0E\u884C\u6309\u94AE\u540C\u7EA7\uFF0C\u907F\u514D\u5D4C\u5957\u4EA4\u4E92\u63A7\u4EF6 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-checkbox {
  display: none;
  position: absolute;
  z-index: 3;
  top: 20px;
  left: 18px;
  width: 16px;
  height: 16px;
  margin: 0;
  accent-color: var(--wb-control-on);
  cursor: pointer;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listPane.dsh-wb-auto-bulk-mode .dsh-wb-auto-checkbox {
  display: block;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listPane.dsh-wb-auto-bulk-mode .olCj9W_row {
  padding-left: 44px;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listPane.dsh-wb-auto-bulk-mode .olCj9W_rowGlyph {
  display: none;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listPane.dsh-wb-auto-bulk-mode .olCj9W_rowTitle {
  padding-right: 48px;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .olCj9W_listPane.dsh-wb-auto-bulk-mode {
  padding-bottom: 68px;
}

/* \u5E95\u90E8\u6279\u91CF\u64CD\u4F5C\u680F\uFF1A\u56FA\u5B9A\u5728\u4EFB\u52A1\u5217\u8868\u7A97\u683C\u5E95\u90E8\uFF1B\u7981\u7528\u6001\u660E\u786E\u4E0D\u53EF\u70B9\uFF0C\u542F\u7528\u6001\u7EA2\u8272 */
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-toolbar {
  position: absolute;
  z-index: 5;
  right: 0;
  bottom: 0;
  left: 0;
  min-height: 60px;
  padding: 10px 20px;
  border-top: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base);
  box-shadow: 0 -4px 14px rgb(0 0 0 / 4%);
  display: flex;
  align-items: center;
  gap: 14px;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-toolbar[hidden] {
  display: none;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-select-all {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  white-space: nowrap;
  cursor: pointer;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-select-all input {
  width: 16px;
  height: 16px;
  margin: 0;
  accent-color: var(--wb-control-on);
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-count {
  margin-right: auto;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  white-space: nowrap;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-count b {
  color: var(--wb-control-on);
  font-weight: 600;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-delete {
  height: 32px;
  min-width: 64px;
  padding: 0 14px;
  border: 1px solid #c63737;
  border-radius: var(--dsw-radius-md);
  background: #c63737;
  color: #fff;
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-delete:hover:not(:disabled) {
  border-color: #a92d2d;
  background: #a92d2d;
}
[data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-delete:disabled {
  border-color: var(--dsw-alias-border-l2);
  background: var(--dsw-static-neutral-bluish-100, #f1f2f2);
  color: var(--dsw-alias-label-caption);
  cursor: not-allowed;
}
@media (max-width: 680px) {
  [data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-toolbar { padding-inline: 12px; gap: 10px; }
  [data-dsh-wb][data-dsh-wb-automation-cards="on"] .dsh-wb-auto-count { font-size: 12px; }
}

/* ============ 18. \u8868\u5355\u63A7\u4EF6 ============
   DSH \u9ED8\u8BA4\u7684\u4E3B\u8272\u4F53\u7CFB\u662F\u84DD\uFF0C\u5F00\u5173/\u590D\u9009\u6846\u90FD\u662F\u300C\u5BBF\u4E3B\u9ED8\u8BA4\u84DD + accent-color\u300D\u3002
   \u8FD9\u91CC\u7EDF\u4E00\u5230 WorkBuddy \u7684\u54C1\u724C\u7EFF\uFF0C\u5E76\u8BA9\u6240\u6709\u4EA4\u4E92\u63A7\u4EF6\u7684\u624B\u611F\u4E00\u81F4\u3002

   \u7C7B\u540D\u6765\u6E90\uFF08index-lh_YM6sT.css\uFF09\uFF1A
     ._switch_1ik0f_5      \u5F00\u5173\u8F68\u9053 36\xD720\uFF0C\u80CC\u666F var(--dsw-alias-border-l3)
     ._thumb_1ik0f_33      \u5F00\u5173\u6ED1\u5757 16\xD716\uFF0C\u9009\u4E2D\u65F6 translate(16px)
     ._checkbox_1wz3s_1    \u590D\u9009\u6846\uFF0Cinput 16\xD716\uFF0Caccent-color
   \u539F\u751F accent-color \u7684\u52FE\u8272\u56FA\u5B9A\u6309\u586B\u5145\u4EAE\u5EA6\u8D70\uFF08\u4EAE\u7EFF=\u9ED1\u52FE\uFF09\uFF0C\u6240\u4EE5\u590D\u9009\u6846
   \u5728\u4E0B\u9762\u6539\u6210\u81EA\u7ED8\u7EFF\u5E95\u767D\u52FE\uFF1B\u5F00\u5173\u4ECD\u7528 accent-color \u7684\u601D\u8DEF\uFF0C\u76F4\u63A5\u4E0A\u54C1\u724C\u7EFF\u3002 */

/* \u5F00\u5173\u5173\u95ED\u6001\uFF1AWorkBuddy \u7528\u66F4\u6D45\u7684\u7070\uFF0C\u8FB9\u7F18\u66F4\u67D4\u548C */
[data-dsh-wb] ._switch_1ik0f_5 {
  background-color: var(--dsw-static-neutral-bluish-200);
  transition: background-color 0.15s ease;
}

/* \u5F00\u5173\u6253\u5F00\u6001\uFF1A\u54C1\u724C\u7EFF\u8F68\u9053\u3002
   \u5BBF\u4E3B Switch \u7684 DOM \u662F <button role="switch" aria-checked={checked} class="_switch_1ik0f_5">\uFF0C
   \u6253\u5F00\u6001\u53EA\u4F53\u73B0\u5728 aria-checked \u4E0A\uFF0C\u6CA1\u6709 data-state\u3002 */
[data-dsh-wb] ._switch_1ik0f_5[aria-checked="true"] {
  background-color: var(--wb-control-on);
}

/* \u6ED1\u5757\u4FDD\u6301\u767D\u8272\u5706\u70B9\uFF0C\u4E0D\u52A0\u9634\u5F71\uFF08WorkBuddy \u7684 --wb-switch-thumb-shadow: none\uFF09 */
[data-dsh-wb] ._thumb_1ik0f_33 {
  box-shadow: none;
}

/* \u590D\u9009\u6846\uFF1A\u81EA\u7ED8\u7EFF\u5E95\u767D\u52FE\u3002
   accent-color \u7684\u52FE\u8272\u7531\u6D4F\u89C8\u5668\u6309\u586B\u5145\u8272\u4EAE\u5EA6\u51B3\u5B9A\uFF0C#00c29a \u5C5E\u4E2D\u4EAE\u5EA6\uFF0C\u52FE\u5FC5\u662F\u9ED1\u7684\uFF0C
   \u52FE\u8272\u65E0\u6CD5\u5355\u72EC\u6539\uFF0C\u6240\u4EE5\u5BF9\u771F\u5B9E input \u5173\u6389\u539F\u751F\u5916\u89C2\u81EA\u5DF1\u753B\u3002
   \u672A\u52FE\u6001\u63CF\u8FB9\u7528 border-l3\uFF08\u4E0E\u5F00\u5173\u5173\u95ED\u6001\u8F68\u9053\u540C\u6863\uFF09\uFF0C\u52FE\u9009\u6001\u5E95\u8272\u5403 --wb-control-on\u3002
   \u5BBF\u4E3B ._checkbox_1wz3s_1 input \u662F 16\xD716 \u88F8 input\uFF0C\u5C3A\u5BF8\u4ECD\u7531\u5BBF\u4E3B\u7BA1\uFF0C
   \u8FD9\u91CC\u53EA\u7BA1\u5916\u89C2\uFF1B\u52FE\u7684 SVG \u7528\u767E\u5206\u6BD4\u7F29\u653E\uFF0C\u975E 16px \u7684\u6846\u4E5F\u4E0D\u4F1A\u53D8\u5F62\u3002
   \u6CA1\u5339\u914D\u5230\u771F\u5B9E input \u7684 DOM\uFF08\u5BBF\u4E3B\u81EA\u7ED8\u7684\u5047\u590D\u9009\u6846\uFF09\u4E0D\u53D7\u5F71\u54CD\uFF0C\u7EF4\u6301\u539F\u72B6\u3002 */
[data-dsh-wb] ._checkbox_1wz3s_1 input[type="checkbox"],
[data-dsh-wb] input[type="checkbox"] {
  appearance: none;
  margin: 0;
  /* \u65E0\u7C7B\u540D\u7684\u88F8 input\uFF08\u5982 dsh-codebuddy-cli \u7684\u52FE\u9009\u884C\uFF09\u5C3A\u5BF8\u5168\u9760\u539F\u751F\u5916\u89C2\u6491\u7740\uFF0C
     \u5173\u6389 appearance \u4F1A\u584C\u6210 0 \u5BBD\u3001\u63CF\u8FB9\u6324\u6210\u4E00\u6761\u7AD6\u7EBF\u3002\u7528 min \u515C\u5E95\uFF1A
     \u5BBF\u4E3B ._checkbox_1wz3s_1 \u7684\u663E\u5F0F 16px \u4ECD\u7136\u4F18\u5148\u3002 */
  min-width: 13px;
  min-height: 13px;
  flex: none;
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: 5px;
  background: transparent;
  background-position: center;
  background-repeat: no-repeat;
  background-size: 68%;
  cursor: inherit;
}

/* \u9009\u4E2D\u6001\uFF1A\u2705 \u98CE\u2014\u2014\u53BB\u63CF\u8FB9\u3001\u7EFF\u5E95\u3001\u7C97\u767D\u5706\u5934\u52FE */
[data-dsh-wb] input[type="checkbox"]:checked {
  border-color: transparent;
  background-color: var(--wb-control-on);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M3.6 8.6l3 3.2 6-7.6' fill='none' stroke='%23ffffff' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
}

[data-dsh-wb] input[type="checkbox"]:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}

/* \u5355\u9009\u6846\uFF1A\u4E0E\u5F00\u5173\u540C\u65CF\uFF08Switch \u8BED\u8A00\uFF09\u2014\u2014\u672A\u9009\u4E2D\u6D45\u7070\u63CF\u8FB9\u7A7A\u5FC3\u5706\uFF0C
   \u9009\u4E2D\u6574\u9897\u53D8\u54C1\u724C\u7EFF + \u4E2D\u5FC3\u767D\u70B9\uFF08\u5BF9\u5E94\u5F00\u5173\u7684\u7EFF\u8F68\u9053+\u767D\u6ED1\u5757\uFF09\uFF0C\u6241\u5E73\u65E0\u9634\u5F71\u3002
   accent-color \u53EA\u80FD\u67D3\u4E2D\u5FC3\u70B9\u3001\u5916\u5708\u4ECD\u662F\u539F\u751F\u63CF\u8FB9\uFF0C\u6539\u4E0D\u4E86\u6240\u4EE5\u6574\u9897\u81EA\u5DF1\u753B\u3002
   \u767D\u70B9\u7528 radial-gradient \u6309 closest-side \u53D6\u534A\u5F84\uFF0C\u968F\u63A7\u4EF6\u5C3A\u5BF8\u7B49\u6BD4\u7F29\u653E\u3002 */
[data-dsh-wb] input[type="radio"] {
  appearance: none;
  margin: 0;
  min-width: 13px;
  min-height: 13px;
  flex: none;
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: 50%;
  background: transparent;
  cursor: inherit;
}

[data-dsh-wb] input[type="radio"]:checked {
  border-color: var(--wb-control-on);
  background-color: var(--wb-control-on);
  background-image: radial-gradient(circle closest-side, #fff 0 52%, transparent 53%);
}

[data-dsh-wb] input[type="radio"]:focus-visible {
  outline: var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: 2px;
}

/* ============ 19. \u5BF9\u8BDD\u6846 ============
   \u5BBF\u4E3B\u5BF9\u8BDD\u6846\u662F --dsw-radius-panel = 28px\uFF0CWorkBuddy \u7684\u5F39\u7A97\u662F 16px\u3002
   \u951A\u70B9\u7528 data-shortcut-modal\uFF08\u5BBF\u4E3B Dialog \u7EC4\u4EF6\u53D1\u5E03\u7684\u5C5E\u6027\uFF0C\u6240\u6709\u5FEB\u6377\u5F39\u7A97\u90FD\u6709\uFF1B
   \u65E7\u7C7B\u540D ._dialog_14mp3_33 \u5DF2\u968F 0.2.2-rc.5 \u6539\u540D\u6F02\u79FB\u4E3A _dialog_1ytzq_33\uFF0C\u5F03\u7528\uFF09\u3002
   \u53EA\u6539\u5706\u89D2\uFF0C\u4E0D\u6539\u5BBD\u9AD8\u3001padding \u4E0E\u9634\u5F71\uFF08\u90A3\u4E9B\u5BBF\u4E3B\u8C03\u5F97\u6BD4 WorkBuddy \u7EC6\uFF09\u3002 */
[data-dsh-wb] [data-shortcut-modal] {
  border-radius: 16px;
}

/* \u5BF9\u8BDD\u6846\u6807\u9898 16px/500 \u5BBF\u4E3B\u5DF2\u7ECF\u662F\u4E86\uFF0C\u4FDD\u6301\u4E0D\u52A8\uFF1B\u8FD9\u91CC\u8BA9\u5173\u95ED\u6309\u94AE\u66F4\u8D34\u5408\u5706\u89D2 */
[data-dsh-wb] [data-shortcut-modal] [class*="_close_"] {
  border-radius: 6px;
}

/* ============ 20. \u63D0\u793A\u6846\u4E0E\u60AC\u505C\u5361\u7247 ============
   WorkBuddy \u7684 tooltip\uFF1A\u6DF1\u5E95\u300112px \u5706\u89D2\u300112px \u5B57\u53F7\u3002
   \u6765\u6E90\uFF1A._tooltip_38b9q_20\uFF0811px/14px\uFF09\u3001._keys_38b9q_1\uFF0812px\uFF09\u3001
         ._card_bgejw_9\uFF08\u60AC\u505C\u5361 244px \u5BBD\u300112px \u5706\u89D2\u3001#2C2C2E \u5E95\uFF09 */
[data-dsh-wb] ._tooltip_38b9q_20 {
  font-size: 12px;
  line-height: 16px;
}

/* \u60AC\u505C\u5361\u7247\u5706\u89D2\u7EDF\u4E00\u5230 12px */
[data-dsh-wb] ._card_bgejw_9 {
  border-radius: 12px;
}

/* ============ 21. \u83DC\u5355 ============
   \u5BBF\u4E3B\u83DC\u5355 padding 4px\u3001\u9879\u76EE\u9AD8\u5EA6\u9760 padding \u6491\uFF084px 7px\uFF09\u3002
   WorkBuddy \u7684\u4E0A\u4E0B\u6587\u83DC\u5355\uFF1A\u9879\u76EE min-height 32px\u300110px \u5706\u89D2\u3001\u60AC\u505C\u6DE1\u7070\u3002
   \u6765\u6E90\uFF1A._menu_3oazc_581 / ._menuItem_3oazc_595 / .js5r2G_item */

[data-dsh-wb] ._menu_3oazc_581 {
  border-radius: 10px;
  padding: 4px;
}

[data-dsh-wb] ._menuItem_3oazc_595 {
  min-height: 32px;
  padding: 6px 10px;
  border-radius: 6px;
}

[data-dsh-wb] .js5r2G_item {
  min-height: 32px;
  padding: 6px 10px;
  border-radius: 6px;
}

/* ============ 22. \u8F93\u5165\u6846\u5360\u4F4D\u6587\u5B57 ============
   WorkBuddy \u7684 placeholder \u662F 30% \u9ED1\uFF08--wb-color-text-primary \u7684 4d\uFF09\u3002
   \u5BBF\u4E3B\u7528 --dsw-alias-label-dimmed\uFF0C\u8FD9\u91CC\u7EDF\u4E00\u5230\u540C\u4E00\u6863\u3002 */
[data-dsh-wb] ._input_14sgc_25::placeholder {
  color: var(--dsw-alias-label-dimmed);
}
/* ============ 23. \u5BF9\u8BDD\u680F\u5BBD\u5EA6\uFF08P0\uFF09============
   WorkBuddy \u7684\u5BF9\u8BDD\u680F\u662F\u56FA\u5B9A 848px\uFF0C\u7A97\u53E3\u5BBD\u4E8E 1681px \u65F6\u63D0\u5230 1008px\u3002
   \u5BBF\u4E3B .an3WzG_body \u7684 --dsh-chat-content-width \u6709\u4E09\u7EA7\u6765\u6E90\uFF1A
     1. var(--dsh-chat-user-width)\uFF1A\u7528\u6237\u62D6\u62FD\u5BBD\u5EA6\u624B\u67C4\u65F6 JS \u5199\u8FDB\u5185\u8054\u6837\u5F0F
     2. clamp(680px, \u5217\u5BBD*0.64, 920px)\uFF1A\u6CA1\u62D6\u8FC7\u65F6\u7684\u9ED8\u8BA4\u503C
   \u6211\u4EEC\u5728 2 \u4E0A\u505A\u6587\u7AE0\uFF1A\u7ED9 fallback \u6362\u6210\u5206\u6863\u5E38\u91CF\u3002
   \u62D6\u62FD\u4F18\u5148\uFF081 \u5728 2 \u524D\u9762\uFF09\uFF0C\u6240\u4EE5\u7528\u6237\u624B\u611F\u4E0D\u53D8\uFF0C\u53EA\u662F\u300C\u6CA1\u8BBE\u8FC7\u300D\u65F6\u7684\u9ED8\u8BA4\u503C\u53D8\u6210 WorkBuddy \u7684\u6863\u4F4D\u3002

   \u7EDD\u5BF9\u4E0D\u8981\u7ED9 [data-conversation-scroll] \u52A0 max-width \u2014\u2014 \u5B83\u662F\u6EE1\u5BBD\u6EDA\u52A8\u5BB9\u5668\uFF0C
   \u7F29\u5B83\u4F1A\u8FDE\u53EF\u6EDA\u52A8\u533A\u57DF\u4E00\u8D77\u7F29\u7A84\uFF080.2.0 \u5C31\u662F\u8FD9\u4E48\u628A\u5BF9\u8BDD\u533A\u5F04\u5C0F\u7684\uFF09\u3002 */
[data-dsh-wb] .an3WzG_body {
  --dsh-chat-content-width: var(--dsh-chat-user-width, 848px);
  --dsh-composer-card-max-width: calc(var(--dsh-chat-content-width) + 32px);
}
@media (min-width: 1681px) {
  [data-dsh-wb] .an3WzG_body { --dsh-chat-content-width: var(--dsh-chat-user-width, 1008px); }
}
/* \u7A84\u7A97\u53E3\u4E0B 848px \u4F1A\u628A\u4E24\u4FA7\u7559\u767D\u6324\u6CA1\uFF0C\u9000\u56DE\u5BBF\u4E3B\u7684\u6D41\u5F0F\u7B97\u5F0F\uFF1A
   \u5217\u5BBD * .86\uFF0C\u5939\u5728 560px \u5230 848px \u4E4B\u95F4\u3002 */
@media (max-width: 1080px) {
  [data-dsh-wb] .an3WzG_body {
    --dsh-chat-content-width: var(--dsh-chat-user-width, clamp(560px, calc(var(--dsh-conversation-column-width, 0px) * .86), 848px));
  }
}

/* ============ 24. \u8F93\u5165\u5361\u5185\u90E8\u5206\u533A\uFF08P0\uFF09============
   WorkBuddy \u8F93\u5165\u5361\u7684\u7EB5\u5411\u8282\u594F\uFF1A
     \u9876\u90E8\u7559 8px \u2192 \u6B63\u6587\uFF0814/22\uFF0C\u5DE6\u53F3 14/8\uFF09\u2192 \u4E0E\u5E95\u90E8\u5DE5\u5177\u6761\u95F4\u8DDD 12px \u2192 \u5DE5\u5177\u6761 padding 2 10 8
   \u5BBF\u4E3B\u662F padding-top:8px\u3001gap:12px\u3001input min-height 36px\u3001row padding 2 8 6\uFF0C
   \u5DEE\u5F97\u4E0D\u591A\uFF0C\u53EA\u628A\u5DE6\u53F3\u5BF9\u9F50\u5230 10px\u3001\u70B9\u53F7\u6309\u94AE\u7559 6px \u547C\u5438\u7A7A\u95F4\u3002 */
[data-dsh-wb] [data-composer-card] { padding-top: 8px; }
[data-dsh-wb] [data-composer-input] { padding: 4px 8px 0 14px; min-height: 36px; }
[data-dsh-wb] [class*="GRgSLq_row"] { padding: 2px 10px 8px; gap: 10px; }
/* \u8F93\u5165\u533A\u6700\u5927\u9AD8\u5EA6 336px\uFF08\u5BBF\u4E3B\u503C\uFF09\uFF0C\u8FD9\u91CC\u4E0D\u6539\uFF0C\u53EA\u786E\u4FDD\u5185\u6EDA\u52A8\u6761\u7528\u6211\u4EEC\u7684\u7EC6\u6A21\u5F0F */

/* ============ 25. \u5DE5\u5177\u5361\u5C55\u5F00\u6001\u9AD8\u5EA6\u4E0A\u9650\uFF08P0\uFF09============
   WorkBuddy \u5C55\u5F00\u4F53 320px \u5C01\u9876\uFF1B\u5BBF\u4E3B .hKdVjq_bodyScroll \u662F 260px\u3002
   \u53D6 320px\uFF0C\u5E76\u4FDD\u8BC1\u5B83\u8DDF\u7740\u5149\u6807/\u5B57\u53F7\u4E00\u8D77\u7F29\u653E\u4E0D\u51FA\u683C\u3002 */
[data-dsh-wb] [class*="hKdVjq_bodyScroll"] { max-height: 320px; }

/* ============ 26. \u8FB9\u89D2\u6D6E\u5C42\u7EDF\u4E00\uFF08\u4EC5\u6D45\u8272\uFF1B\u6697\u8272\u6CBF\u7528\u5BBF\u4E3B\uFF09============
   \u6EDA\u52A8\u6761\uFF1A\u5BBF\u4E3B\u6240\u6709\u6EDA\u52A8\u5BB9\u5668\u4ECE --dsw-alias-scrollbar-* \u53D6\u8272\uFF0C\u91CD\u7ED1\u56DB\u4E2A\u522B\u540D\u5373\u53EF\u5168\u5C40\u751F\u6548\uFF0C
   \u4E0D\u81EA\u7ED8\u6EDA\u52A8\u6761\uFF08scrollbar-width \u975E auto \u4F1A\u5E9F\u6389 webkit \u89C4\u5219\uFF09\u3002
   \u83DC\u5355\uFF1A\u53F3\u952E / \u6A21\u578B\u4E0B\u62C9 / \u8D26\u53F7\u83DC\u5355\u5171\u7528 MenuSurface\uFF08role=menu\uFF09+ menuitem \u89D2\u8272\uFF0C
   \u7528 ARIA \u5C5E\u6027\u951A\u70B9\uFF0C\u4E0D\u4F9D\u8D56\u6784\u5EFA\u54C8\u5E0C\u7C7B\u540D\u3002
   toast\uFF1A\u7C7B\u540D\u5E26\u6784\u5EFA\u54C8\u5E0C\uFF08_toast_af3m1_6\uFF09\uFF0C\u7528 class* \u524D\u7F00\u5339\u914D\u2014\u2014\u5BBF\u4E3B\u5347\u7EA7\u82E5\u6539\u540D\uFF0C
   \u9000\u5316\u8868\u73B0\u53EA\u662F toast \u56DE\u5230\u5BBF\u4E3B\u6DF1\u8272\u836F\u4E38\uFF0C\u4E0D\u7834\u574F\u5E03\u5C40\u3002 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) {
  --dsw-alias-scrollbar-bg-l1: rgba(0, 0, 0, .12) !important;
  --dsw-alias-scrollbar-bg-l2: rgba(0, 0, 0, .15) !important;
  --dsw-alias-scrollbar-hover-l1: rgba(0, 0, 0, .22) !important;
  --dsw-alias-scrollbar-hover-l2: rgba(0, 0, 0, .26) !important;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [role="menu"] {
  background: #ffffff;
  border-radius: 12px;
  border-color: rgba(0, 0, 0, .06);
  box-shadow: 0 10px 30px rgba(0, 0, 0, .14), 0 0 0 1px rgba(0, 0, 0, .03);
  padding: 6px;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [role="menu"] :is([role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]) {
  border-radius: 8px;
  padding: 5px 9px;
  font-size: 12.5px;
}
/* \u6A21\u578B\u4E0B\u62C9\u7684\u9009\u4E2D\u884C\uFF1A\u54C1\u724C\u7EFF 10% \u5E95\u66FF\u4EE3\u5BBF\u4E3B\u7684\u7070\u9009\u4E2D\u3002 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [role="menu"] [role="menuitemradio"][aria-checked="true"] {
  background: rgba(0, 194, 154, .10);
}
/* \u5206\u7EC4\u6807\u9898\uFF08\u6A21\u578B\u83DC\u5355\u7684 sticky heading\uFF09\u53BB\u5BBF\u4E3B\u7070\u5E95\u3002 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [role="menu"] [class*="_heading"] {
  background: transparent;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [role="menu"] [role="separator"] {
  background: rgba(0, 0, 0, .06);
}
/* toast \u767D\u5361\uFF1A\u5BB9\u5668\u6362\u5E95\u6362\u5B57\uFF0C\u52A8\u4F5C\u94FE\u63A5\u6362\u54C1\u724C\u7EFF\uFF1B\u8BED\u4E49\u56FE\u6807\u8272\u6CBF\u7528\u5BBF\u4E3B\uFF08\u7425\u73C0/\u6210\u529F\u7EFF\uFF09\u3002 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_toast"]:not([class*="_toastError"]):not([class*="_toastSuccess"]) {
  background: #ffffff;
  color: rgba(0, 0, 0, .92);
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, .16), 0 0 0 1px rgba(0, 0, 0, .05);
  padding: 11px 14px;
  font-size: 13.5px;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_toast"]:not([class*="_toastError"]):not([class*="_toastSuccess"]) [class*="_action"] {
  color: #00c29a;
}

/* \u8BBE\u7F6E\u5F39\u7A97\uFF08Dialog \u5B9E\u4F8B\uFF0Cdata-shortcut-modal="settings"\uFF09\uFF1A
   \u9634\u5F71\u6362 WorkBuddy \u8F6F\u5F71\uFF1B\u5DE6\u5BFC\u822A\u94FA gray-1 \u5E95 + \u53F3\u5206\u9694\u7EBF\u3001\u884C\u9AD8 34 \u5706\u89D2 8\u3001hover 5% \u9ED1\u3002
   \u9009\u4E2D\u6001\u5BBF\u4E3B\u65E0\u7A33\u5B9A\u6807\u8BB0\uFF0Caria-current/aria-selected \u6709\u5219\u8865 6% \u9ED1\uFF0C\u6CA1\u6709\u5C31\u4FDD\u6301\u5BBF\u4E3B\u9AD8\u4EAE\u3002 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-shortcut-modal="settings"] {
  box-shadow: 0 24px 60px rgba(0, 0, 0, .18), 0 0 0 1px rgba(0, 0, 0, .05);
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-shortcut-modal="settings"] nav {
  background: var(--dsw-static-neutral-bluish-50);
  border-right: 1px solid var(--dsw-alias-border-l2);
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-shortcut-modal="settings"] nav button {
  min-height: 34px;
  border-radius: 8px;
}
@media (hover: hover) {
  html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-shortcut-modal="settings"] nav button:hover {
    background: rgba(0, 0, 0, .05);
  }
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-shortcut-modal="settings"] nav button:is([aria-current="true"], [aria-current="page"], [aria-selected="true"]) {
  background: rgba(0, 0, 0, .06);
}
/* \u8BBE\u7F6E\u5F39\u7A97\u300C\u5916\u89C2\u300D\u4E3B\u9898\u7ACB\u65B9\u4F53\uFF1A\u5BBF\u4E3B\u9009\u4E2D = \u7070\u5E95 + \u7070\u63CF\u8FB9\uFF08\u6D3E\u751F\u81EA\u9759\u6001\u8272\u9636\uFF09\uFF0C
   WorkBuddy \u662F\u54C1\u724C\u7EFF\u63CF\u8FB9 + 8% \u7EFF\u5E95\u3002\u7C7B\u540D\u7528 *_selected_* \u524D\u7F00\uFF0C\u53EA\u5728\u8BBE\u7F6E\u5F39\u7A97\u5185\u7684
   button \u4E0A\u5339\u914D\uFF08\u5BFC\u822A\u9009\u4E2D\u8D70 aria-current\uFF0C\u4E0D\u4F1A\u8BEF\u4F24\uFF09\u3002 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-shortcut-modal="settings"] button[class*="_selected_"] {
  border-color: var(--wb-control-on);
  background: color-mix(in srgb, var(--wb-control-on) 8%, transparent);
}

/* \u8F93\u5165\u6D6E\u5C42\uFF08@ \u5F15\u7528\u83DC\u5355 / \u547D\u4EE4\u9762\u677F\uFF09\u4E0E\u53F3\u952E\u83DC\u5355/\u6A21\u578B\u4E0B\u62C9\u5171\u7528 MenuSurface\u3002
   \u5BBF\u4E3B\u6750\u8D28\u662F\u300C70% \u767D + \u78E8\u7802\u300D\uFF0CWorkBuddy \u662F\u5B9E\u767D\uFF1B\u843D\u70B9\u7528 data-menu-material
   \uFF08\u5BBF\u4E3B\u53D1\u5E03\u7684\u7A33\u5B9A\u5C5E\u6027\uFF09\uFF0C\u5B50\u5C42\u7C7B\u540D _material_* \u505A\u515C\u5E95\u3002\u5916\u58F3\u5706\u89D2/\u8F6F\u5F71\u540C\u6837
   \u6302\u8FD9\u4E2A\u5C5E\u6027\uFF0C\u8986\u76D6\u6CA1\u6709 role=menu \u7684 @ \u83DC\u5355\u4E0E\u547D\u4EE4\u9762\u677F\u3002 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-menu-material] > [class*="_material"] {
  background: #ffffff;
  backdrop-filter: none;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-menu-material] {
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, .14), 0 0 0 1px rgba(0, 0, 0, .03);
}
/* \u884C\u9009\u4E2D\uFF1A\u547D\u4EE4\u9762\u677F\u7684\u9009\u9879\u5728 role=listbox \u91CC\uFF08MenuSurface \u5916\u58F3\u672C\u8EAB\u65E0 role\uFF09\uFF0C
   @ \u83DC\u5355\u662F item+active \u53CC\u7C7B\u300210% \u54C1\u724C\u7EFF\uFF08color-mix \u8DDF\u76AE\u80A4\u8D70\uFF09\u3002 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [role="listbox"] [role="option"][aria-selected="true"],
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="pc3rQa_item"][class*="pc3rQa_active"] {
  background: color-mix(in srgb, var(--wb-control-on) 10%, transparent);
}
/* \u547D\u4EE4\u9762\u677F\uFF1A\u52FE\u9009\u56FE\u6807\u7528\u54C1\u724C\u8272\uFF0C\u641C\u7D22\u6846\u5706\u89D2\u5BF9\u9F50\u83DC\u5355\u884C\u3001\u805A\u7126\u7ED9\u6DE1\u5E95\u3002 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="j99sVW_check"] {
  color: var(--wb-control-on);
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="j99sVW_search"] {
  border-radius: 8px;
  background: rgba(0, 0, 0, .025);
  border-color: transparent;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="j99sVW_search"]:focus {
  background: #ffffff;
  border-color: color-mix(in srgb, var(--wb-control-on) 45%, transparent);
}
/* \u5BA1\u6279/\u6743\u9650\u786E\u8BA4\u5361\uFF1A\u7425\u73C0\u8BED\u4E49\u8272\u7531\u9759\u6001\u8272\u9636\u91CD\u6392\u8DDF\u968F\uFF0C\u8FD9\u91CC\u53EA\u5BF9\u9F50\u5F62\u72B6\u2014\u2014
   \u5BBF\u4E3B radius-xl + \u8B66\u544A\u63CF\u8FB9\uFF0CWB \u5F39\u5361\u662F 14px \u5706\u89D2 + \u8F6F\u5F71\u3002 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="Zf6DNq_card"] {
  border-radius: 14px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, .10);
}

/* \u7EC8\u7AEF/\u547D\u4EE4\u8F93\u51FA\u5757\uFF1A\u5E95\u8272\u548C\u5706\u89D2\u672C\u6765\u5C31\u4E0E\u4EE3\u7801\u5757\u540C\u4EE4\u724C\uFF0C
   \u7F3A\u7684\u662F\u5934\u90E8\u8282\u594F\u3001\u5B57\u53F7\u548C\u590D\u5236\u94AE\u6837\u5F0F\u3002\u56DB\u5904\u5BF9\u9F50\u4EE3\u7801\u5757\uFF1A
   \u2460 \u5934\u90E8\u4E0E banner \u540C\u5E95\u3001\u4E0A\u4E0B 8px\uFF1B\u2461 \u8F93\u51FA 12.5/20\uFF08\u884C\u9AD8\u53D8\u91CF\u540C\u6B65\uFF0C
   runState \u5B9A\u4F4D\u8DDF\u7740\u8D70\uFF09\uFF1B\u2462 \u590D\u5236\u94AE\u4ECE\u5E38\u9A7B\u6587\u5B57\u53D8 24px \u56FE\u6807\u5706\u94AE\uFF0C
   \u590D\u5236\u6210\u529F\u540E\u7531 JS \u6302 .dsh-wb-copied \u77ED\u6682\u6062\u590D\u300C\u5DF2\u590D\u5236\u300D\u6587\u5B57\u53CD\u9988\uFF1B
   \u2463 \u5E95\u90E8\u300C\u5C55\u5F00\u5168\u90E8\u300D\u5C45\u4E2D\u300112px\u3002\u9519\u8BEF\u72B6\u6001\u8272\u6CBF\u7528\u5BBF\u4E3B\u8BED\u4E49\u7EA2\u3002
   \u951A\u70B9\u8DE8\u7248\u672C\uFF1A0.2.2-rc.5 \u7528\u300C_\u540D_\u54C8\u5E0C\u300D\u540E\u7F00\u7C7B\u540D\uFF0C0.3.0 \u8D77\u4E92\u6362\u4E3A
   \u300C\u54C8\u5E0C_\u540D\u300D\u524D\u7F00\uFF08YktDMq_block\uFF09\uFF0C\u540C\u65F6\u65B0\u589E data-terminal* \u7A33\u5B9A\u5C5E\u6027\uFF1B
   \u4E24\u4EE3\u9009\u62E9\u5668\u5E76\u5217\uFF0C\u5BBF\u4E3B\u518D\u6362\u54C8\u5E0C\u4E5F\u53EA\u9700\u8865\u4E00\u4FA7\u3002 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_block_15hvo"],
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-terminal][class*="_block"] {
  --dsl-terminal-line-height: 20px;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_header_15hvo"],
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-terminal] [data-terminal-banner] {
  padding-top: 8px;
  padding-bottom: 8px;
  background: var(--dsw-alias-markdown-code-block-banner);
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_output_15hvo"],
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-terminal] [data-terminal-output],
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_prompt_15hvo"],
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-terminal-banner] > [class*="_prompt"] {
  font-size: 12.5px;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_cwd_15hvo"],
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-terminal] [data-terminal-prompt] {
  font-size: 12px;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_command_15hvo"],
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-terminal] [data-terminal-banner] [class*="_command"] {
  font-weight: 500;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_expand_15hvo"],
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-terminal] [class*="_expand"] {
  text-align: center;
  font-size: 12px;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_copyButton_15hvo"],
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-terminal] [data-terminal-banner] [class*="_copyButton"] {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  width: 24px;
  height: 24px;
  margin-top: -1px;
  padding: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  font-size: 0;
  line-height: 0;
  white-space: nowrap;
  overflow: hidden;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_copyButton_15hvo"]::before,
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-terminal] [data-terminal-banner] [class*="_copyButton"]::before {
  content: "";
  flex: none;
  width: 14px;
  height: 14px;
  background: currentColor;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23000' stroke-width='1.4'%3E%3Crect x='5.5' y='5.5' width='8' height='8' rx='1.5'/%3E%3Cpath d='M10.5 3.5v-1a1 1 0 0 0-1-1h-7a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h1'/%3E%3C/svg%3E") center / contain no-repeat;
}
@media (hover: hover) {
  html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_copyButton_15hvo"]:hover,
  html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-terminal] [data-terminal-banner] [class*="_copyButton"]:hover {
    background: rgba(0, 0, 0, .05);
    color: var(--dsw-alias-label-secondary);
  }
}
/* \u590D\u5236\u6210\u529F\uFF1A\u5BBF\u4E3B\u628A\u6587\u5B57\u5207\u6210\u300C\u5DF2\u590D\u5236\u300D\uFF0C\u8FD9\u91CC\u628A\u6309\u94AE\u5C55\u5F00\u6210 \u56FE\u6807+\u6587\u5B57\u3002 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_copyButton_15hvo"].dsh-wb-copied,
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-terminal] [data-terminal-banner] [class*="_copyButton"].dsh-wb-copied {
  width: auto;
  padding: 0 7px;
  font-size: 12px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [class*="_copyButton_15hvo"].dsh-wb-copied::before,
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-terminal] [data-terminal-banner] [class*="_copyButton"].dsh-wb-copied::before {
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23000' stroke-width='1.8'%3E%3Cpath d='M3 8.5l3.3 3.3L13 5'/%3E%3C/svg%3E") center / contain no-repeat;
}

/* ============ 27. \u4F1A\u8BDD\u9762\u677F\uFF080.3.0 \u65B0\u589E\u53F3\u680F\uFF09============
   0.3.0 \u7ED9\u5BF9\u8BDD\u533A\u52A0\u4E86\u300C\u4F1A\u8BDD\u9762\u677F\u300D\uFF1A\u5934\u90E8 toggle\uFF08\u542B running \u5C9B\uFF09\u3001docked/overlay
   \u4E24\u79CD\u5F62\u6001\u7684\u9762\u677F\u3001\u5206\u8282\u6807\u9898\u3001\u6D3B\u52A8\u884C\u4E0E hover \u5361\u3002\u5BBF\u4E3B\u81EA\u5DF1\u5DF2\u7ECF\u5168\u90E8\u8D70
   --dsw-alias-* \u4EE4\u724C\uFF0C\u8FD9\u91CC\u53EA\u8865\u767D\u5361\u5F62\u72B6\u3001\u6807\u9898\u6392\u5370\u3001\u884C\u60AC\u505C\u4E0E\u54C1\u724C\u7EFF\u70B9\u7F00\u3002
   \u951A\u70B9\u5168\u90E8\u7528\u7A33\u5B9A data-*\uFF08data-session-panel*\u3001data-row-part\uFF09\uFF0C\u4E0D\u53D7\u6784\u5EFA\u54C8\u5E0C
   \u6539\u540D\u5F71\u54CD\uFF1B\u6697\u8272\u4E00\u5F8B\u6CBF\u7528\u5BBF\u4E3B\u3002 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel] {
  border-radius: var(--dsw-radius-xl);
  background: #ffffff;
  box-shadow: 0 10px 30px rgba(0, 0, 0, .10), 0 0 0 1px rgba(0, 0, 0, .04);
  padding-left: 10px;
  padding-right: calc(10px - 2px - var(--dsh-scrollbar-width, 0px));
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel="overlay"] {
  box-shadow: 0 16px 40px rgba(0, 0, 0, .18), 0 0 0 1px rgba(0, 0, 0, .05);
}
/* \u5206\u8282\uFF1A\u6807\u9898\u884C 12px \u534A\u7C97\u3001\u60AC\u505C 3% \u9ED1\u5E95\u3001\u5706\u89D2 8\uFF1B\u6B63\u6587\u4E0E\u884C\u7559\u767D\u66F4\u50CF WorkBuddy \u5361\u7247\u3002 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel-section] {
  padding: 5px 0 7px;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel-section] > :first-child {
  border-radius: 8px;
  transition: background-color .15s ease;
}
@media (hover: hover) {
  html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel-section] > :first-child:hover {
    background: rgba(0, 0, 0, .03);
  }
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel-section] h2 {
  font-size: 12px;
  line-height: 18px;
  font-weight: 600;
  letter-spacing: .02em;
  color: var(--dsw-alias-label-secondary);
}
/* \u8BA1\u6570\u5FBD\u6807\uFF1A\u603B\u91CF\u5FBD\u6807\u6362\u54C1\u724C\u7EFF 12% \u5E95\u3002 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-activity-badges] [data-activity-badge="total"] {
  background: rgba(0, 194, 154, .12);
  color: #009e82;
}
/* \u884C\uFF1A28px \u5355\u884C\u3001\u5706\u89D2 8\u3001\u60AC\u505C 4% \u9ED1\u5E95\uFF1B\u4E24\u884C\u884C\u7684\u7B2C\u4E8C\u884C\u4FDD\u6301\u4E09\u7EA7\u7070\u3002 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel-row] {
  border-radius: 8px;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel-row] [data-row-part="content"] {
  font-size: 12.5px;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel-row] [data-row-part="detail"] {
  font-size: 11.5px;
  color: var(--dsw-alias-label-tertiary);
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel-row] [data-row-part="trailing"] {
  font-size: 11.5px;
  color: var(--dsw-alias-label-tertiary);
  font-variant-numeric: tabular-nums;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel-row]:not(.dsh-wb-panel-buddy-row) [data-row-part="icon"] {
  color: var(--dsw-alias-label-tertiary);
}
/* \u5934\u90E8 toggle\uFF1A\u5706\u89D2 8\u3001\u60AC\u505C 5% \u9ED1\uFF1Brunning \u65F6\u5BBF\u4E3B\u81EA\u5DF1\u753B\u7EFF\u5149\uFF0C\u4E0D\u8986\u76D6\u3002 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel-toggle] {
  border-radius: 8px;
  color: var(--dsw-alias-label-secondary);
}
@media (hover: hover) {
  html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-session-panel-toggle]:hover {
    background: rgba(0, 0, 0, .05);
  }
}

/* ============ 28. \u5212\u8BCD\u6D6E\u6761\uFF080.3.0 Quote \u6C14\u6CE1\uFF09============
   \u9009\u4E2D\u6587\u5B57\u540E\u5F39\u51FA\u7684 [data-selection-action-bar]\uFF1A\u767D\u5361 + \u8F6F\u9634\u5F71 + 8 \u5706\u89D2\uFF0C
   \u300C\u5F15\u7528\u300D\u6309\u94AE\u7528\u54C1\u724C\u7EFF\u5B57\uFF0C\u5176\u4F59\u52A8\u4F5C\u7528\u6B21\u7EA7\u58A8\u8272\u3002 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-selection-action-bar] {
  background: #ffffff;
  border-radius: 10px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, .16), 0 0 0 1px rgba(0, 0, 0, .05);
  padding: 4px;
  gap: 2px;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-selection-action-bar] button {
  border-radius: 7px;
  padding: 4px 9px;
  font-size: 12.5px;
  line-height: 18px;
  color: rgba(0, 0, 0, .78);
  background: transparent;
}
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-selection-action-bar] button:first-child {
  color: #009e82;
  font-weight: 500;
}
/* Buddy \u8FFD\u52A0\u7684\u52A8\u4F5C\uFF08.dsh-wb-selaction\uFF09\u4E0E\u300C\u5F15\u7528\u300D\u540C\u8272\uFF0C\u4E0D\u88AB\u4E0A\u9762\u7684\u57FA\u7840\u58A8\u8272\u76D6\u6389\u3002 */
html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-selection-action-bar] button.dsh-wb-selaction {
  color: #009e82;
  font-weight: 500;
}
@media (hover: hover) {
  html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-selection-action-bar] button:hover {
    background: rgba(0, 0, 0, .05);
    color: rgba(0, 0, 0, .92);
  }
  html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-selection-action-bar] button:first-child:hover {
    background: rgba(0, 194, 154, .10);
    color: #009e82;
  }
  html[data-dsh-wb-surface="on"] body:not([data-ds-dark-theme]) [data-selection-action-bar] button.dsh-wb-selaction:hover {
    background: rgba(0, 194, 154, .10);
    color: #009e82;
  }
}

/* ============ 29. \u7A7A\u8F93\u5165\u6846\u5F15\u5BFC\u8BED\uFF080.3.0 placeholder chain\uFF09============
   \u7EC4\u4EF6\u672C\u4F53\u5728 20-slot-static.js\uFF0C\u8FD9\u91CC\u53EA\u5BF9\u9F50\u5BBF\u4E3B\u5360\u4F4D\u6587\u5B57\u7684\u8272\u9636\u3002 */
[data-dsh-wb] .dsh-wb-placeholder {
  color: var(--dsw-alias-label-dimmed);
  font: inherit;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ============ 30. \u8F93\u5165\u533A\u4E0A\u65B9\u6EDA\u52A8\u8499\u5C42\uFF08\u65E0\u5F00\u5173\uFF0C\u9ED8\u8BA4\u5F00\uFF09============
   \u5B8C\u5168\u8D70\u5BBF\u4E3B\u539F\u751F\u51E0\u4F55\uFF0C\u63D2\u4EF6\u96F6\u6D4B\u91CF\u3001\u96F6\u76D1\u542C\uFF1A

   \u5BBF\u4E3B 0.3.x \u5DF2\u7ECF\u628A composerSeat \u653E\u5728 position:sticky / bottom:0 /
   z-index:9\uFF0C\u5BBD\u5EA6\u94FA\u6EE1 [data-conversation-scroll]\uFF0C\u59CB\u7EC8\u8D34\u7740\u8F93\u5165\u5361\uFF1B
   \u540C\u65F6\u53EA\u5728\u300C\u6CA1\u8DDF\u968F\u5C3E\u90E8\u300D\u65F6\u624D\u6E32\u67D3\u56DE\u5230\u5E95\u90E8\u6309\u94AE\uFF0C\u5E76\u628A\u540C\u4E00\u72B6\u6001\u5199\u6210
   root \u4E0A\u7684 data-chat-following-tail=""\u3002\u4E24\u8005\u7531\u540C\u4E00\u4E2A React state \u9A71\u52A8\uFF0C
   \u6240\u4EE5\u8BFB\u8FD9\u4E2A\u5C5E\u6027\u5C31\u7B49\u4E8E\u8BFB\u6309\u94AE\u7684\u663E\u9690\uFF0C\u4E0D\u9700\u8981\u81EA\u5DF1\u7B97 scrollHeight-scrollTop\u3002

   \u4E8E\u662F\u6E10\u53D8\u76F4\u63A5\u6302 composerSeat \u7684 ::before\uFF1A
     - bottom:100% \u8D34\u5728\u8F93\u5165\u5361\u4E0A\u6CBF\uFF0C\u5411\u4E0A\u94FA 88px\uFF1B
     - left/right:0 \u94FA\u6EE1\u6574\u884C\uFF0C\u628A\u53F3\u4E0A\u89D2\u7ACB\u724C\u548C\u56DE\u5230\u5E95\u90E8\u6309\u94AE\u4E00\u5E76\u538B\u4F4F\uFF1B
     - :has() \u8BFB\u5BBF\u4E3B\u5C5E\u6027\u5207\u663E\u9690\uFF0C\u5BBF\u4E3B\u6D41\u5F0F\u6E32\u67D3\u65F6\u7531\u6D4F\u89C8\u5668\u589E\u91CF\u7EF4\u62A4\uFF0C
       \u4E0D\u518D\u6709\u63D2\u4EF6\u4FA7\u7684 scroll / MutationObserver / rAF / getBoundingClientRect
       \u53C2\u4E0E\uFF0C\u6D41\u5F0F\u5BF9\u8BDD\u4E0D\u4F1A\u56E0\u6B64\u6389\u5E27\u3002

   \u53EA\u6709\u771F\u7684\u6709\u6D88\u606F\u6D41\uFF08[data-chat-flow]\uFF09\u4E14\u6CA1\u8DDF\u968F\u5C3E\u90E8\u65F6\u624D\u4EAE\uFF1B
   hero \u7A7A\u9875\u9762\u6CA1\u6709\u6D88\u606F\u6D41\uFF0C\u4E0D\u4F1A\u8BEF\u663E\u793A\u3002

   \u989C\u8272\u7528\u5BBF\u4E3B composerSeat \u81EA\u5E26\u6E10\u53D8\u540C\u4E00\u4E2A --dsw-alias-bg-base\uFF0C
   \u660E\u6697\u4E3B\u9898\u81EA\u52A8\u8DDF\u968F\uFF1B\u4E0D\u753B\u81EA\u5DF1\u7684\u6309\u94AE\u2014\u2014\u5BBF\u4E3B\u6309\u94AE\u5728\u7ACB\u724C\u5DE6\u4FA7\uFF0C\u91CD\u590D\u53CD\u800C\u7A81\u5140\u3002 */
/* \u8F93\u5165\u5361\u62AC\u5230\u8499\u5C42\u4E4B\u4E0A\uFF1A\u8499\u5C42\u8981\u5411\u4E0B\u63A2\u8FDB seat \u76D6\u4F4F\u90A3\u6BB5\u8FC7\u6E21\u7F1D\uFF0C\u4F46\u4E0D\u80FD\u7CCA\u4F4F\u5361\u5185\u6587\u5B57\u3002
   position:relative \u53EA\u4E3A\u672C\u5C42 z-index \u670D\u52A1\uFF0C\u4E0D\u6539\u5E03\u5C40\u3002 */
[data-dsh-wb] [data-composer-card] { position: relative; z-index: 1; }
[data-dsh-wb] [data-composer-seat]::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  /* \u5E95\u8FB9\u4E0B\u63A2 40px \u8FDB\u5165 seat\uFF08\u5BBF\u4E3B\u81EA\u5E26 36px \u900F\u660E\u2192\u5B9E\u8272\u8FC7\u6E21\u5C31\u5728\u8FD9\u6BB5\uFF09\uFF0C
     \u9AD8\u5EA6\u8865\u540C\u91CF\u8BA9\u4E0A\u6CBF\u4ECD\u505C\u5728 seat \u9876\u8FB9\u4E0A\u65B9 88px\uFF1A\u906E\u7F69\u4E00\u8DEF\u76D6\u5230\u8F93\u5165\u5361\u9876\u8FB9\uFF0C
     \u4E0D\u518D\u5728\u4E24\u8005\u4E4B\u95F4\u7559\u767D\u3002\u5361\u672C\u8EAB z-index:1 \u538B\u5728\u8499\u5C42\u4E0A\uFF0C\u6587\u5B57\u4E0D\u53D7\u5F71\u54CD\u3002 */
  bottom: calc(100% - 40px);
  height: 128px;
  z-index: 0;
  pointer-events: none;
  opacity: 0;
  transition: opacity .24s ease;
  background: linear-gradient(to top,
    var(--dsw-alias-bg-base, var(--dsw-alias-bg-layer-1, #fff)) 0%,
    color-mix(in srgb, var(--dsw-alias-bg-base, var(--dsw-alias-bg-layer-1, #fff)) 92%, transparent) 26%,
    color-mix(in srgb, var(--dsw-alias-bg-base, var(--dsw-alias-bg-layer-1, #fff)) 55%, transparent) 58%,
    transparent 100%);
}
[data-dsh-wb] [data-conversation-scroll]:has([data-chat-flow]):not(:has([data-chat-following-tail])) [data-composer-seat]::before {
  opacity: 1;
}

`;
var WIDGET_CSS = `
/* ============ pets \u56DE\u9000\u4EE4\u724C\uFF08\u62C6\u5206\u9884\u57CB\uFF0CB1 \u5355\u94FE\uFF09============
   theme \u672A\u88C5\u65F6 pets \u90E8\u4EF6\u7684\u989C\u8272\u6765\u6E90\uFF1A\u6D45\u8272\u9ED8\u8BA4\u5199\u5728 :root\uFF0C\u6DF1\u8272\u8986\u76D6\u7528
   html:has(body[data-ds-dark-theme])\uFF08\u4E0E\u4EE3\u7801\u5E93\u65E2\u6709\u6697\u8272\u9009\u62E9\u5668\u540C\u578B\uFF09\u3002
   theme \u5728\u573A\u65F6\u6BCF\u6761\u7528\u6CD5\u7684\u7B2C\u4E00\u5019\u9009 --wb-control-on \u5148\u547D\u4E2D\uFF0C\u8FD9\u5C42\u4E0D\u53C2\u4E0E\u53D6\u8272\uFF1B
   \u5D4C\u5957 var \u5199\u9519\u662F\u9759\u9ED8\u5931\u6548\uFF0C\u6539\u8FD9\u6761\u94FE\u524D\u5148\u8DD1\u56DE\u5F52\u3002 */
:root { --wb-pets-fallback-control-on: #00c29a; }
html:has(body[data-ds-dark-theme]) { --wb-pets-fallback-control-on: #2dd4b0; }

/* ============ 26. \u8BBE\u7F6E\u9875\u6392\u7248\uFF08P2 \u652F\u6491\uFF09============
   \u65B0\u8BBE\u7F6E\u9875\uFF08settings.section: workbuddy\uFF09\u7684\u6837\u5F0F\u3002
   WorkBuddy \u7684\u8BBE\u7F6E\u9879\u662F\u4E00\u884C\u6807\u9898 + \u4E00\u884C\u8BF4\u660E + \u53F3\u4FA7\u63A7\u4EF6\uFF0C\u884C\u95F4\u8DDD 24px\u3002 */
.dsh-wb-panel {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 8px 24px 24px;
  min-width: 0;
  font-size: 14px;
  line-height: 22px;
  color: var(--dsw-alias-label-primary);
}
.dsh-wb-panel-title {
  margin: 22px 0 8px;
  font-size: 16px;
  line-height: 24px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary);
}
.dsh-wb-panel-title:first-child { margin-top: 8px; }
.dsh-wb-panel-hint {
  margin: -4px 0 8px;
  font-size: 12px;
  line-height: 20px;
  color: var(--dsw-alias-label-tertiary);
}
.dsh-wb-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px 24px;
  padding: 14px 0;
  border-bottom: .5px solid var(--dsw-alias-border-l2);
}
.dsh-wb-row:last-child { border-bottom: 0; }
.dsh-wb-row-main { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.dsh-wb-row:not(.dsh-wb-row-stack) > .dsh-wb-row-main { flex: 1 1 220px; }
.dsh-wb-row:not(.dsh-wb-row-stack) > :not(.dsh-wb-row-main) { flex: none; margin-left: auto; }
.dsh-wb-row-stack { flex-direction: column; align-items: stretch; gap: 12px; }
.dsh-wb-skins {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.dsh-wb-skin-card {
  position: relative;
  display: block;
  padding: 0;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 10px;
  overflow: hidden;
  background-color: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color .15s, box-shadow .15s;
}
.dsh-wb-skin-card:hover { border-color: var(--dsw-alias-border-l3); box-shadow: 0 2px 8px rgb(0 0 0 / 7%); }
.dsh-wb-skin-card.is-on { border-color: var(--bk-accent); box-shadow: inset 0 0 0 1px var(--bk-accent); }
.dsh-wb-skin-thumb {
  height: 104px;
  padding: 9px;
  box-sizing: border-box;
  background-color: var(--bk-bg);
}
.dsh-wb-skin-win {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--bk-line);
  border-radius: 6px;
  background-color: var(--bk-card);
  box-shadow: 0 1px 3px rgb(20 30 50 / 8%);
}
.dsh-wb-skin-bar {
  flex: none;
  display: flex;
  align-items: center;
  gap: 3px;
  height: 12px;
  padding: 0 6px;
  border-bottom: 1px solid var(--bk-line);
}
.dsh-wb-skin-bar i { width: 3px; height: 3px; border-radius: 50%; background: currentColor; opacity: .28; }
.dsh-wb-skin-body { flex: 1; display: flex; min-height: 0; }
.dsh-wb-skin-side {
  flex: none;
  width: 36px;
  padding: 7px 6px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  background-color: var(--bk-side);
}
.dsh-wb-skin-side i { display: block; height: 3px; border-radius: 2px; background: currentColor; opacity: .18; }
.dsh-wb-skin-ava { width: 9px; height: 9px; margin-bottom: 1px; border-radius: 50%; background-color: var(--bk-accent); opacity: .85; }
.dsh-wb-skin-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 7px 8px 6px;
}
.dsh-wb-skin-main > i { height: 3px; border-radius: 2px; background: currentColor; opacity: .16; }
.dsh-wb-skin-main > i.l1 { width: 78%; }
.dsh-wb-skin-main > i.l2 { width: 56%; }
.dsh-wb-skin-bub {
  align-self: flex-end;
  width: 58%;
  height: 13px;
  box-sizing: border-box;
  border: 1px solid var(--bk-line);
  border-radius: 5px 5px 2px 5px;
  background-color: var(--bk-bubble);
}
.dsh-wb-skin-composer {
  margin-top: auto;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  height: 14px;
  padding: 0 3px;
  border: 1px solid var(--bk-line);
  border-radius: 5px;
  background-color: var(--bk-card);
}
.dsh-wb-skin-composer span { width: 12px; height: 7px; border-radius: 3.5px; background-color: var(--bk-accent); }
.dsh-wb-skin-cap {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 10px 8px;
  border-top: 1px solid var(--dsw-alias-border-l2);
}
.dsh-wb-skin-name { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-primary); }
.dsh-wb-skin-sub { margin-left: auto; font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-tertiary); }
.dsh-wb-skin-check {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background-color: var(--bk-accent);
  color: #fff;
  font-size: 10px;
  line-height: 16px;
  text-align: center;
}
/* \u539F\u751F DOM \u7248\u5F39\u7A97\u7684\u5361\u662F\u5E38\u9A7B\u8282\u70B9\uFF0C\u52FE\u9009\u9760 is-on \u663E\u9690\uFF1BReact \u7248\u53EA\u5728\u9009\u4E2D\u65F6\u6E32\u67D3\uFF0C\u89C4\u5219\u5BF9\u4E24\u8005\u90FD\u6210\u7ACB\u3002 */
.dsh-wb-skin-card:not(.is-on) .dsh-wb-skin-check { display: none; }
.dsh-wb-pet-chip { display: inline-flex; align-items: center; gap: 8px; }
.dsh-wb-pet-thumb {
  flex: none;
  width: 30px;
  height: 33px;
  border-radius: 6px;
  background-color: var(--dsw-alias-interactive-bg-hover);
  background-repeat: no-repeat;
}
.dsh-wb-pet-name { font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-primary); }
.dsh-wb-pet-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
.dsh-wb-pet-open {
  flex: none;
  border: 1px solid var(--dsw-alias-border-secondary, rgba(15, 23, 42, .18));
  border-radius: 8px;
  padding: 4px 10px;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  line-height: 18px;
  cursor: pointer;
}
.dsh-wb-pet-open:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-fill-secondary, rgba(15, 23, 42, .06)); }
.dsh-wb-pet-list { display: flex; flex-wrap: wrap; gap: 8px; }
.dsh-wb-pet-option {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 3px 10px 3px 4px;
  border: .5px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background-color: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
}
.dsh-wb-pet-option:hover { background-color: var(--dsw-alias-interactive-bg-hover); }
.dsh-wb-pet-option.is-on {
  border-color: var(--wb-control-on);
  box-shadow: inset 0 0 0 1px var(--wb-control-on);
}
.dsh-wb-pet-option:focus-visible { outline: 2px solid var(--wb-control-on); outline-offset: 2px; }

.dsh-wb-row-label { font-size: 14px; line-height: 22px; color: var(--dsw-alias-label-primary); }
.dsh-wb-row-desc { font-size: 12px; line-height: 20px; color: var(--dsw-alias-label-tertiary); }
.dsh-wb-segmented {
  display: inline-flex;
  flex: none;
  flex-wrap: wrap;
  max-width: 100%;
  gap: 2px;
  padding: 2px;
  border-radius: 8px;
  background-color: var(--dsw-alias-interactive-bg-hover);
}
.dsh-wb-segmented > button {
  border: 0;
  border-radius: 6px;
  padding: 4px 12px;
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
  background: transparent;
  cursor: pointer;
}
.dsh-wb-segmented > button[aria-pressed="true"] {
  color: var(--dsw-alias-label-primary);
  background-color: var(--dsw-alias-bg-base);
  box-shadow: 0 1px 2px rgb(0 0 0 / 8%);
}
.dsh-wb-segmented > button:disabled { opacity: .45; cursor: default; }
/* \u6062\u590D\u9ED8\u8BA4 / \u5BFC\u51FA\u914D\u7F6E\u7684\u5C0F\u6309\u94AE */
.dsh-wb-reset-actions { display: inline-flex; gap: 8px; flex: none; }
.dsh-wb-btn {
  padding: 4px 12px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background-color: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
}
.dsh-wb-btn:hover { background-color: var(--dsw-alias-interactive-bg-hover); }
.dsh-wb-btn.is-danger { color: #e03131; }
/* \u5BFC\u5165\u914D\u7F6E\uFF1A\u7C98\u8D34\u5BFC\u51FA\u7684 JSON */
.dsh-wb-import-box {
  width: 100%;
  box-sizing: border-box;
  padding: 8px 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background-color: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font-family: var(--dsw-font-family-code, Consolas, monospace);
  font-size: 12px;
  line-height: 18px;
  resize: vertical;
  outline: none;
}
.dsh-wb-import-box:focus { border-color: var(--dsw-alias-brand-primary); }
/* \u542F\u52A8\u6587\u6848\uFF1A\u5355\u884C\u8F93\u5165 */
.dsh-wb-text-input {
  width: 200px;
  box-sizing: border-box;
  padding: 4px 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background-color: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  outline: none;
}
.dsh-wb-text-input:focus { border-color: var(--dsw-alias-brand-primary); }
/* ============ 28. \u4F1A\u8BDD\u884C\u5FBD\u6807\uFF08P2\uFF09============
   \u6302\u5728 sidebar.session.row.trailing\uFF08list\uFF0Cinline: true\uFF09\uFF0C
   \u6E32\u67D3\u5728\u65F6\u95F4\u6233\u53F3\u8FB9\u3001\u884C hover \u65F6\u968F .rowResting \u4E00\u8D77\u9690\u85CF\u3002
   WorkBuddy \u7684\u4F1A\u8BDD\u884C\u53F3\u8FB9\u662F\u4E00\u4E2A\u5C0F\u5706\u70B9 + \u6781\u5C0F\u7684\u72B6\u6001\u5B57\u3002 */
.dsh-wb-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: var(--dsw-alias-label-tertiary);
  opacity: .55;
}
/* \u8FDB\u884C\u4E2D\u7684\u4F1A\u8BDD\uFF08\u884C\u9996\u5BBF\u4E3B\u72B6\u6001\u70B9 data-state=ongoing\uFF09\u628A\u5C3E\u70B9\u70B9\u4EAE\u6210\u4E3B\u9898\u8272\uFF1B
   \u7B49\u5BA1\u6279/\u7B49\u56DE\u7B54\uFF08warning\uFF09\u7528\u5BBF\u4E3B\u544A\u8B66\u8272\uFF0C\u4E24\u8005\u53EF\u533A\u5206\uFF1B\u5B8C\u6210/\u7A7A\u95F2\u4FDD\u6301\u7070\u8272\u3002 */
html[data-dsh-wb] [data-row-key^="session:"]:has([data-state="ongoing"]) .dsh-wb-dot {
  background-color: var(--wb-control-on);
  opacity: 1;
}
html[data-dsh-wb] [data-row-key^="session:"]:has([data-state="warning"]) .dsh-wb-dot {
  background-color: var(--dsw-alias-state-warn-primary);
  opacity: 1;
}

/* ============ 30. \u5207\u6362\u6DE1\u5165\u6DE1\u51FA ============
   \u4E3B\u9898\u5F00\u5173\u4E0E\u4EA4\u4E92\u8272/\u5BC6\u5EA6\u5207\u6362\u90FD\u8D70 document.startViewTransition\uFF0C
   \u8FD9\u91CC\u628A\u9ED8\u8BA4 ~250ms \u6536\u5230 200ms\u3002\u4E0D\u652F\u6301\u7684\u5BBF\u4E3B\u76F4\u63A5\u8DF3\u8FC7\u52A8\u753B\u3001\u5373\u65F6\u5207\u6362\u3002 */
::view-transition-old(root),
::view-transition-new(root) { animation-duration: .2s; }

/* ============ 31. \u63A7\u4EF6\u9884\u89C8 ============
   \u8BBE\u7F6E\u9875\u5E95\u90E8\u7684\u63A7\u4EF6\u5168\u5BB6\u798F\uFF1A\u4E00\u683C\u4E00\u4EF6\uFF0C\u4E3B\u9898\u751F\u6548\u65F6\u6309\u4E3B\u9898\u6E32\u67D3\u3001
   \u5173\u95ED\u65F6\u56DE\u843D\u5BBF\u4E3B\u539F\u751F\uFF0C\u54EA\u683C\u4E0D\u5BF9\u5C31\u8BF4\u660E\u54EA\u5904\u574F\u4E86\u3002 */
.dsh-wb-preview {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 12px;
  padding: 12px;
  border: .5px solid var(--dsw-alias-border-l2);
  border-radius: 12px;
}
.dsh-wb-preview-item { display: flex; flex-direction: column; gap: 6px; }
.dsh-wb-preview-label { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }
.dsh-wb-preview-row { display: flex; align-items: center; gap: 10px; min-height: 24px; }
.dsh-wb-swatch {
  width: 24px;
  height: 16px;
  border-radius: 4px;
  border: .5px solid rgb(128 128 128 / 30%);
}
/* \u9875\u811A\uFF1A\u7248\u672C\u53F7 + GitHub \u4ED3\u5E93 + Star\u3002\u5916\u94FE\u4EA4\u7ED9\u5BBF\u4E3B setWindowOpenHandler \u5F39\u7CFB\u7EDF\u6D4F\u89C8\u5668\u3002 */
.dsh-wb-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px 16px;
  margin-top: 20px;
  padding-top: 16px;
  border-top: .5px solid var(--dsw-alias-border-l2);
}
.dsh-wb-footer--top {
  margin: 6px 0 14px;
  padding: 0 0 14px;
  border-top: none;
  border-bottom: .5px solid var(--dsw-alias-border-l2);
}
.dsh-wb-footer-meta { display: flex; align-items: center; gap: 8px; min-width: 0; flex-wrap: wrap; }
.dsh-wb-footer-name { font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary); }
.dsh-wb-footer-version {
  flex: none;
  padding: 0 8px;
  border-radius: 999px;
  background-color: var(--dsw-alias-interactive-bg-hover);
  font-size: 12px;
  line-height: 20px;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-secondary);
}
.dsh-wb-footer-actions { display: inline-flex; gap: 8px; flex: none; }
/* GitHub \xB7 Star \u80F6\u56CA\uFF1AGitHub \u56FE\u6807 + \u661F\u5F62\uFF0C\u60AC\u505C\u65F6\u661F\u661F\u53D8\u91D1\u8272 */
.dsh-wb-github {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 999px;
  background-color: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 20px;
  text-decoration: none;
}
.dsh-wb-github:hover { background-color: var(--dsw-alias-interactive-bg-hover); }
.dsh-wb-github > svg { flex: none; }
.dsh-wb-github-sep { color: var(--dsw-alias-label-tertiary); }
.dsh-wb-github-star { transition: color 120ms ease; }
.dsh-wb-github:hover .dsh-wb-github-star { color: #e3b341; }
/* \u4E00\u6B21\u6027\u5F15\u5BFC\u5361\uFF1A\u672A\u88C5 Buddy \u966A\u4F34\u7CBE\u7075\u65F6\u63D0\u9192 + \u4E00\u952E\u5B89\u88C5\u6309\u94AE\uFF1B\u53EF\u5173\uFF0C\u9875\u9762\u5176\u4F59\u90E8\u5206\u4FDD\u6301\u5E72\u51C0\u3002 */
.dsh-wb-guide {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin: 12px 0 4px;
  padding: 12px 14px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 12px;
  background-color: var(--dsw-alias-bg-layer-1);
}
.dsh-wb-guide-main { flex: 1; min-width: 0; }
.dsh-wb-guide-title { font-size: 14px; line-height: 22px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.dsh-wb-guide-desc { margin-top: 2px; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
.dsh-wb-guide-cmd { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
.dsh-wb-guide-cmd code {
  padding: 4px 8px;
  border-radius: 8px;
  background-color: var(--dsw-alias-interactive-bg-hover);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-primary);
}
.dsh-wb-guide-close {
  flex: none;
  padding: 0 2px;
  border: 0;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  font-size: 16px;
  line-height: 20px;
  cursor: pointer;
}
.dsh-wb-guide-close:hover { color: var(--dsw-alias-label-primary); }
.dsh-wb-guide-err { margin-top: 6px; font-size: 12px; line-height: 18px; color: #d97706; }

/* ============ 33. \u6A21\u578B\u54C1\u724C\u56FE\u6807 ============
   DSH \u6A21\u578B\u83DC\u5355\u5728\u540D\u5B57 span \u4E0A\u5E26 data-provider-id / data-model-id\uFF08ModelSelect
   \u7684 renderModelLabel\uFF09\uFF0C\u8FD9\u91CC\u6309 id \u5173\u952E\u5B57\u6302 WorkBuddy \u540C\u6B3E 16px \u54C1\u724C\u56FE\u6807\u3002
   \u7528 mask + currentColor\uFF1A\u660E\u6697\u3001hover\u3001\u9009\u4E2D\u6001\u5168\u90E8\u81EA\u52A8\u8DDF\u968F\u6587\u5B57\u8272\u3002
   \u8986\u76D6\u4E09\u5904\uFF1A\u8F93\u5165\u6846\u53F3\u4E0B\u89D2\u7684\u6A21\u578B\u89E6\u53D1\u5668\u3001\u6839\u83DC\u5355\u5F53\u524D\u503C\u3001\u6A21\u578B\u5217\u8868\u884C\u3002 */
html[data-dsh-wb] :is([role="menuitem"], [role="menuitemradio"], button[aria-haspopup="menu"]) [data-model-id][data-provider-id]::before {
  content: "";
  display: inline-block;
  width: 14px;
  height: 14px;
  margin-right: 6px;
  vertical-align: -2px;
  background-color: currentColor;
  -webkit-mask: var(--dsh-wb-brand-icon) center / 14px 14px no-repeat;
  mask: var(--dsh-wb-brand-icon) center / 14px 14px no-repeat;
}
html[data-dsh-wb] [data-model-id][data-provider-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtcnVsZT0iZXZlbm9kZCIgdHJhbnNmb3JtPSJtYXRyaXgoMSAwIDAgMSAwLjUgMC40OTg1OTYpIiBkPSJNMTIuODAzMyAyLjE5NjdDMTQuMjY3OCAzLjY2MTIgMTUgNS40Mjg5IDE1IDcuNUMxNSA5LjU3MTEgMTQuMjY3OCAxMS4zMzg4IDEyLjgwMzMgMTIuODAzM0MxMS4zMzg4IDE0LjI2NzggOS41NzExIDE1IDcuNSAxNUM1LjQyODkgMTUgMy42NjEyIDE0LjI2NzggMi4xOTY3IDEyLjgwMzNDMC43MzIyIDExLjMzODggMCA5LjU3MTEgMCA3LjVDMCA1LjQyODkgMC43MzIyIDMuNjYxMiAyLjE5NjcgMi4xOTY3QzMuNjYxMiAwLjczMjIgNS40Mjg5IDAgNy41IDBDOS41NzExIDAgMTEuMzM4OCAwLjczMjIgMTIuODAzMyAyLjE5NjdaTTEzLjU3IDUuNzUyNUMxMy4yODkgNC43NDM1IDEyLjc1MDYgMy44NDEgMTEuOTU0OCAzLjA0NTJDMTAuNzI0NiAxLjgxNTEgOS4yMzk3IDEuMiA3LjUgMS4yQzUuNzYwMyAxLjIgNC4yNzU0IDEuODE1MSAzLjA0NTIgMy4wNDUyQzEuODE1MSA0LjI3NTQgMS4yIDUuNzYwMyAxLjIgNy41QzEuMiA5LjE5OSAxLjc4NjYgMTAuNjU0OSAyLjk1OTggMTEuODY3OUwyLjk2MDEgMTEuODY3NkMzLjAzNTcgMTEuNzgxNCAzLjAzODIgMTEuNzc3OCAzLjAyMTYgMTEuNjMyOEMyLjk5NDMgMTEuMzk1NiAyLjk4MTkgMTEuMDQ0NCAyLjk5NDQgMTAuODE3OEwzLjAwNDMgMTAuNjA2MUwyLjY4NjQgMTAuMDQ0QzIuMTk0MyA5LjE2ODMgMS44ODE3IDguNDMyOSAxLjc2MTEgNy44NzEyQzEuNjk3NCA3LjU2MzEgMS43MDE0IDcuNDI2NCAxLjc3OTYgNy4zMjUzQzEuODI3MiA3LjI2NDIgMS45ODMyIDcuMjAxIDIuMTcxNCA3LjE2NjNDMi42NDUyIDcuMDgzMSAzLjY3ODIgNy4xNTgzIDQuODI3NiA3LjM2MTJMNC45NDcxIDcuMzgxOUw1LjIwOTQgNy4xNDk4QzUuNjQ0OSA2Ljc2NCA1LjkzNDMgNi41NDc3IDYuNDY3OCA2LjIxNTFDNy4wMjM4IDUuODY3MiA3LjY1MTIgNS41ODExIDguMzU3OCA1LjM1NDVMOC41ODQ2IDUuMjgxOEw4LjcwOTEgNC45NTQ3QzkuMTU1MyAzLjc3NjcgOS42MTIzIDIuOTA4MyA5LjkzODEgMi42MTk1QzEwLjA1MDMgMi41MTg5IDEwLjA1NyAyLjUxNSAxMC4xMzkyIDIuNTEwMUMxMC4yNzI0IDIuNTAwMyAxMC4zOTQ0IDIuNTY0MyAxMC42MDIxIDIuNzUzNEMxMS4wODczIDMuMTk0MiAxMS43NjI5IDQuMTAwNiAxMi4xODI5IDQuODc0N0wxMi4zNDUxIDUuMTc1MUwxMi41NzQzIDUuMjg5MUMxMi43OTU3IDUuNDAwOSAxMy4xNTg3IDUuNjMwMiAxMy4zMTAzIDUuNzUzMUMxMy4zNzg4IDUuODA5OCAxMy4zODg1IDUuODExIDEzLjQ1OTggNS43ODMyQzEzLjQ5NDkgNS43Njk1IDEzLjUzMTcgNS43NTkzIDEzLjU3IDUuNzUyNVpNMTMuNjkwNCA4LjcyNjZDMTMuNjA3IDguNTY5MSAxMy40OTU4IDguMzc2NiAxMy4zNDY0IDguMTE3OUMxMy4wNTQ5IDcuNjEyOSAxMi45MDkxIDcuMzYwNCAxMi43NDY4IDcuMTc1N0MxMi4wODg2IDYuNDI2NyAxMS4wMzY0IDYuMTQ0OCAxMC4wOTE5IDYuNDY0NEM5Ljg1OSA2LjU0MzEgOS42MDY2IDYuNjg4OSA5LjEwMTYgNi45ODA0TDYuMjAwNSA4LjY1NTNDNS42OTU1IDguOTQ2OSA1LjQ0MzEgOS4wOTI2IDUuMjU4NCA5LjI1NUM0LjUwOTQgOS45MTMyIDQuMDgzMiAxMS4wMjE3IDQuNDAyOCAxMS45NjYyQzQuNDgwOCAxMi4xOTY3IDQuNjI0NyAxMi40NDYgNC45MTA0IDEyLjk0MDhMNC45MjgyIDEyLjk3MTVDNS4wMTc5IDEzLjEyNjkgNS4wOTM2IDEzLjI1ODEgNS4xNjAzIDEzLjM3MDZDNS44ODA5IDEzLjY1NjkgNi42NjA4IDEzLjggNy41IDEzLjhDOS4yMzk3IDEzLjggMTAuNzI0NiAxMy4xODQ5IDExLjk1NDggMTEuOTU0OEMxMi44ODUxIDExLjAyNDQgMTMuNDYzNiA5Ljk0ODQgMTMuNjkwNCA4LjcyNjZaTTExLjAwMDQgOC44MzkzUTEwLjg4IDguNjMwOSAxMC42NDc1IDguNTY4NlExMC40MTQ5IDguNTA2MiAxMC4yMDY1IDguNjI2NlE5Ljk5OCA4Ljc0NyA5LjkzNTcgOC45Nzk1UTkuODczNCA5LjIxMiA5Ljk5MzcgOS40MjA1TDEwLjU3OTQgMTAuNDM0OVExMC42MzcyIDEwLjUzNSAxMC43Mjg5IDEwLjYwNTRRMTAuODIwNyAxMC42NzU4IDEwLjkzMjMgMTAuNzA1N1ExMS4wNDQgMTAuNzM1NiAxMS4xNTg2IDEwLjcyMDVRMTEuMjczMiAxMC43MDU1IDExLjM3MzMgMTAuNjQ3N1ExMS40NzM0IDEwLjU4OTkgMTEuNTQzOCAxMC40OTgxUTExLjYxNDIgMTAuNDA2NCAxMS42NDQxIDEwLjI5NDhRMTEuNjc0IDEwLjE4MzEgMTEuNjU4OSAxMC4wNjg1UTExLjY0MzggOS45NTM5IDExLjU4NiA5Ljg1MzhMMTEuMDAwNCA4LjgzOTNaTTcuNjI5NyAxMC4zMTE3UTcuNTE4IDEwLjI4MTggNy40MDM0IDEwLjI5NjlRNy4yODg4IDEwLjMxMiA3LjE4ODcgMTAuMzY5OFE3LjA4ODYgMTAuNDI3NiA3LjAxODIgMTAuNTE5M1E2Ljk0NzggMTAuNjExIDYuOTE3OSAxMC43MjI3UTYuODg4IDEwLjgzNDMgNi45MDMxIDEwLjk0ODlRNi45MTgxIDExLjA2MzYgNi45NzU5IDExLjE2MzdMNy41NjE2IDEyLjE3ODFRNy42ODIgMTIuMzg2NiA3LjkxNDUgMTIuNDQ4OVE4LjE0NyAxMi41MTEyIDguMzU1NSAxMi4zOTA4UTguNDU1NiAxMi4zMzMgOC41MjYgMTIuMjQxM1E4LjU5NjQgMTIuMTQ5NiA4LjYyNjMgMTIuMDM3OVE4LjY1NjIgMTEuOTI2MyA4LjY0MTEgMTEuODExNlE4LjYyNiAxMS42OTcgOC41NjgyIDExLjU5NjlMNy45ODI2IDEwLjU4MjVRNy45MjQ4IDEwLjQ4MjQgNy44MzMgMTAuNDEyUTcuNzQxMyAxMC4zNDE2IDcuNjI5NyAxMC4zMTE3WiIvPjwvc3ZnPg=="); }
/* deepseek */
html[data-dsh-wb] [data-model-id*="deepseek" i][data-provider-id], html[data-dsh-wb] [data-provider-id*="deepseek" i][data-model-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTciIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2xpcFBhdGggaWQ9IndiLWRlZXBzZWVrLWNsaXAiPjxyZWN0IHdpZHRoPSIxNiIgaGVpZ2h0PSIxNiIvPjwvY2xpcFBhdGg+PGcgY2xpcC1wYXRoPSJ1cmwoI3diLWRlZXBzZWVrLWNsaXApIj48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIHRyYW5zZm9ybT0ibWF0cml4KDEgMCAwIDEgMCAxLjkyNzUyKSIgZD0iTTE1LjgzMTggMS4wMDg3QzE1LjY2MjQgMC45MjQgMTUuNTg5MyAxLjA4NTUgMTUuNDkwMyAxLjE2NzZDMTUuNDU2NSAxLjE5NDEgMTUuNDI3OCAxLjIyODUgMTUuMzk5IDEuMjYwM0MxNS4xNTE0IDEuNTMwMyAxNC44NjIxIDEuNzA3NyAxNC40ODM4IDEuNjg2NUMxMy45MzExIDEuNjU0OCAxMy40NTkxIDEuODMyMiAxMy4wNDIxIDIuMjYzN0MxMi45NTM0IDEuNzMxNSAxMi42NTg5IDEuNDEzOCAxMi4yMTA0IDEuMjA5OUMxMS45NzU0IDEuMTA0IDExLjczODQgMC45OTgxIDExLjU3MzkgMC43Njc4QzExLjQ1OTQgMC42MDM2IDExLjQyODMgMC40MjA5IDExLjM3MDcgMC4yNDA5QzExLjMzNDMgMC4xMzIzIDExLjI5NzkgMC4wMjExIDExLjE3NTUgMC4wMDI2QzExLjA0MjEgLTAuMDE4NiAxMC45OTAxIDAuMDk1MiAxMC45Mzc4IDAuMTkwNkMxMC43MjkzIDAuNTc5OCAxMC42NDgyIDEuMDA4NyAxMC42NTY1IDEuNDQzQzEwLjY3NDQgMi40MiAxMS4wNzg4IDMuMTk4NCAxMS44ODE3IDMuNzUxOEMxMS45NzMxIDMuODE1MyAxMS45OTY2IDMuODc4OSAxMS45Njc4IDMuOTcxNUMxMS45MTMyIDQuMTYyMiAxMS44NDc3IDQuMzQ3NSAxMS43OTA0IDQuNTM4MkMxMS43NTQgNC42NiAxMS42OTk0IDQuNjg2NCAxMS41NzEzIDQuNjMzNUMxMS4xMzA4IDQuNDQ1NSAxMC43NTAyIDQuMTY3NSAxMC40MTM2IDMuODMxMkM5Ljg0MjcgMy4yNjcyIDkuMzI2MyAyLjY0NSA4LjY4MjYgMi4xNTc4QzguNTMzNiAyLjA0NTUgOC4zODA0IDEuOTM4NiA4LjIyMzUgMS44Mzc1QzcuNTY2NiAxLjE4NjEgOC4zMDk2IDAuNjUxMyA4LjQ4MTcgMC41ODc3QzguNjYxNCAwLjUyMTUgOC41NDQzIDAuMjkzOCA3Ljk2MjcgMC4yOTY1QzcuMzgxMiAwLjI5OTEgNi44NDk0IDAuNDk3NyA2LjE3MTUgMC43NjI1QzYuMDcyMyAwLjgwMjIgNS45NjggMC44MzEzIDUuODYxNCAwLjg1NTJDNS4yNDU4IDAuNzM2IDQuNjA3MSAwLjcwOTUgMy45Mzk1IDAuNzg2M0MyLjY4MjggMC45MjkzIDEuNjc5IDEuNTM1NiAwLjk0MDkgMi41NzA5QzAuMDU0NiAzLjgxNTMgLTAuMTU0MyA1LjIyOTIgMC4xMDE2IDYuNzA0QzAuMzY5NyA4LjI1ODMgMS4xNDcxIDkuNTQ1MSAyLjM0MTIgMTAuNTUxMkMzLjU3OTcgMTEuNTk0NCA1LjAwNTkgMTIuMTA1NCA2LjYzMjkgMTIuMDA3NUM3LjYyMTIgMTEuOTQ5MiA4LjcyMTMgMTEuODE0MiA5Ljk2MjUgMTAuNzQxOUMxMC4yNzU1IDEwLjkwMDcgMTAuNjA0MiAxMC45NjQzIDExLjE0OSAxMS4wMTE5QzExLjU2OSAxMS4wNTE2IDExLjk3MzEgMTAuOTkwNyAxMi4yODU5IDEwLjkyNDVDMTIuNzc2IDEwLjgxODYgMTIuNzQxOSAxMC4zNTUzIDEyLjU2NDkgMTAuMjcwNUMxMS4xMjgxIDkuNTg3NCAxMS40NDM1IDkuODY1NCAxMS4xNTY5IDkuNjQwNEMxMS44ODcgOC43NTg3IDEyLjk4NzIgNy44NDI1IDEzLjQxNzQgNC44NzQ0QzEzLjQ1MTUgNC42Mzg4IDEzLjQyMjcgNC40OTA1IDEzLjQxNzQgNC4yOTk5QzEzLjQxNDggNC4xODM0IDEzLjQ0MDYgNC4xMzgzIDEzLjU3MTQgNC4xMjUxQzEzLjkzMTEgNC4wODI4IDE0LjI4MDYgMy45ODIxIDE0LjYwMTMgMy44MDIxQzE1LjUzMiAzLjI4MzEgMTUuOTA3NiAyLjQzMDYgMTUuOTk2MyAxLjQwODVDMTYuMDA5NiAxLjI1MjMgMTUuOTkzNyAxLjA5MDggMTUuODMxOCAxLjAwODdaTTcuNzIwMiAxMC4yMDdDNi4zMjgxIDkuMDg5NiA1LjY1MjYgOC43MjE2IDUuMzczNiA4LjczNzVDNS4xMTI4IDguNzUzNCA1LjE1OTggOS4wNTc5IDUuMjE3IDkuMjU2NEM1LjI3NjkgOS40NTI0IDUuMzU1NCA5LjU4NzQgNS40NjQ5IDkuNzU5NUM1LjU0MDQgOS44NzM0IDUuNTkyNyAxMC4wNDI4IDUuMzg5MSAxMC4xNjk5QzQuOTQwNyAxMC40NTMyIDQuMTYxMiAxMC4wNzQ2IDQuMTI0OCAxMC4wNTYxQzMuMjE3MyA5LjUxMDYgMi40NTg0IDguNzkwNCAxLjkyMzkgNy44MDU1QzEuNDA3NiA2Ljg1NzYgMS4xMDgxIDUuODQwOSAxLjA1ODQgNC43NTUzQzEuMDQ1MiA0LjQ5MzIgMS4xMjEgNC40MDA1IDEuMzc2MiA0LjM1MjhDMS43MTIyIDQuMjg3MyAyLjA1NjggNC4yNzg0IDIuMzk1OCA0LjMyNjRDMy44MTcgNC41MzgyIDUuMDI3MSA1LjE4NjkgNi4wNDExIDYuMjE0MkM2LjYyIDYuNzk5MyA3LjA1NzkgNy40OTg0IDcuNTA5MyA4LjE4MTVDNy45ODg5IDguOTA2OSA4LjUwNTIgOS41OTggOS4xNjIyIDEwLjE2NDZDOS4zOTQyIDEwLjM2MzIgOS41NzkyIDEwLjUxNDEgOS43NTY2IDEwLjYyNTNDOS4yMjIxIDEwLjY4NjIgOC4zMzAxIDEwLjY5OTUgNy43MjAyIDEwLjIwN1pNOC4zODc3IDUuODI1QzguMzg3NyA1LjcwODUgOC40NzkxIDUuNjE1OCA4LjU5MzkgNS42MTU4QzguNjE5OSA1LjYxNjIgOC42NDMzIDUuNjIwNyA4LjY2NDEgNS42MjlDOC43MDM2IDUuNjQ0MiA4LjczNzUgNS42NzExIDguNzYxMyA1LjcwNjFDOC43ODUxIDUuNzQxMiA4Ljc5NzYgNS43ODI2IDguNzk3MSA1LjgyNUM4Ljc5NzUgNS44NTIzIDguNzkyNCA1Ljg3OTMgOC43ODIyIDUuOTA0N0M4Ljc3MjEgNS45MyA4Ljc1NyA1Ljk1MyA4LjczNzggNS45NzI1QzguNzE4NyA1Ljk5MTkgOC42OTU5IDYuMDA3NCA4LjY3MDcgNi4wMThDOC42NDU1IDYuMDI4NiA4LjYxODUgNi4wMzQxIDguNTkxMiA2LjAzNDFDOC41NjQxIDYuMDM0MSA4LjUzNzIgNi4wMjg2IDguNTEyMSA2LjAxNzlDOC40ODcxIDYuMDA3MyA4LjQ2NDUgNS45OTE4IDguNDQ1NSA1Ljk3MjRDOC40MjY1IDUuOTUyOSA4LjQxMTcgNS45Mjk4IDguNDAxNyA1LjkwNDVDOC4zOTE4IDUuODc5MiA4LjM4NyA1Ljg1MjEgOC4zODc3IDUuODI1Wk0xMC40NjA2IDYuOTEwNkMxMC4zMjc4IDYuOTY2MiAxMC4xOTQ4IDcuMDEzOCAxMC4wNjY3IDcuMDE5MUM5Ljg2ODggNy4wMjk3IDkuNjUyMyA2Ljk0NzYgOS41MzUyIDYuODQ3QzkuMzUyNSA2LjY5MDggOS4yMjIxIDYuNjAzNCA5LjE2NzQgNi4zMzA3QzkuMTQ0IDYuMjE0MiA5LjE1NjkgNi4wMzQyIDkuMTc3NyA1LjkzMDlDOS4yMjQ3IDUuNzA4NSA5LjE3MjQgNS41NjU1IDkuMDE4OSA1LjQzNThDOC44OTM4IDUuMzI5OCA4LjczNDYgNS4zMDA3IDguNTU5OCA1LjMwMDdDOC40OTQ2IDUuMzAwNyA4LjQzNDcgNS4yNzE2IDguMzkwNCA1LjI0NzhDOC4zNjg4IDUuMjM3NCA4LjM0OTUgNS4yMjI3IDguMzMzOSA1LjIwNDZDOC4zMTgyIDUuMTg2NSA4LjMwNjUgNS4xNjUzIDguMjk5NCA1LjE0MjVDOC4yOTIzIDUuMTE5NiA4LjI5IDUuMDk1NSA4LjI5MjcgNS4wNzE3QzguMjk1NCA1LjA0NzkgOC4zMDI5IDUuMDI0OSA4LjMxNDkgNS4wMDQyQzguMzMzMSA0Ljk2NzEgOC40MjE4IDQuODc3MSA4LjQ0MjcgNC44NjEyQzguNjc5OSA0LjcyMzUgOC45NTM3IDQuNzY4NSA5LjIwNjUgNC44NzE4QzkuNDQxMiA0Ljk2OTcgOS42MTgyIDUuMTQ5OCA5Ljg3NDEgNS40MDRDMTAuMTM0OSA1LjcxMTEgMTAuMTgxOSA1Ljc5NTkgMTAuMzMwMiA2LjAyNjJDMTAuNDQ3NyA2LjIwNjIgMTAuNTU0NiA2LjM5MTYgMTAuNjI3NCA2LjYwMzRDMTAuNjcyIDYuNzM1OCAxMC42MTQ1IDYuODQ0MyAxMC40NjA2IDYuOTEwNloiLz48L2c+PC9zdmc+"); }
/* openai */
html[data-dsh-wb] [data-model-id*="gpt" i][data-provider-id], html[data-dsh-wb] [data-model-id^="o1" i][data-provider-id], html[data-dsh-wb] [data-model-id^="o3" i][data-provider-id], html[data-dsh-wb] [data-model-id^="o4" i][data-provider-id], html[data-dsh-wb] [data-provider-id*="openai" i][data-model-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTQiIGhlaWdodD0iMTQiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC45IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHRyYW5zZm9ybT0ibWF0cml4KDEgMCAwIDEgMC41IDAuNTYpIiBkPSJNNS43NTMxIDUuNDExM0w1Ljc1MzEgMy45OTg3QzUuNzUzMSAzLjg4IDUuNzk4MSAzLjc5MDYgNS45MDE5IDMuNzMxM0w4Ljc0MTIgMi4wOTYzQzkuMTI4MSAxLjg3MzEgOS41ODg4IDEuNzY5NCAxMC4wNjQ0IDEuNzY5NEMxMS44NDgxIDEuNzY5NCAxMi45NzgxIDMuMTUxOSAxMi45NzgxIDQuNjIzMUMxMi45NzgxIDQuNzI3NSAxMi45NzgxIDQuODQ2MyAxMi45NjMxIDQuOTY1TDEwLjAxOTQgMy4yNDA2QzkuOTM5NCAzLjE4OTcgOS44NDY2IDMuMTYyNyA5Ljc1MTkgMy4xNjI3QzkuNjU3MSAzLjE2MjcgOS41NjQzIDMuMTg5NyA5LjQ4NDQgMy4yNDA2TDUuNzUzMSA1LjQxMTNaTTEyLjM4MzggMTAuOTExM0wxMi4zODM4IDcuNTM3NUMxMi4zODM3IDcuMzI5NCAxMi4yOTQ0IDcuMTgxMyAxMi4xMTU2IDcuMDc2OUw4LjM4NDQgNC45MDYyTDkuNjAzMSA0LjIwNzVDOS42NDczIDQuMTc4NCA5LjY5OSA0LjE2MyA5Ljc1MTkgNC4xNjNDOS44MDQ3IDQuMTYzIDkuODU2NSA0LjE3ODQgOS45MDA2IDQuMjA3NUwxMi43NCA1Ljg0MzFDMTMuNTU4MSA2LjMxODEgMTQuMTA4MSA3LjMyOTQgMTQuMTA4MSA4LjMxMDZDMTQuMTA4MSA5LjQ0MDYgMTMuNDM5NCAxMC40ODEyIDEyLjM4MzEgMTAuOTEyNUwxMi4zODM4IDEwLjkxMTNaTTQuODc2MyA3LjkzOTRMMy42NTc1IDcuMjI1NkMzLjU1MzEgNy4xNjYyIDMuNTA4MSA3LjA3NjkgMy41MDgxIDYuOTU4MUwzLjUwODEgMy42ODY5QzMuNTA4MSAyLjA5NjMgNC43MjY5IDAuODkxOSA2LjM3NzUgMC44OTE5QzcuMDAyNSAwLjg5MTkgNy41ODE5IDEuMSA4LjA3MjUgMS40NzE5TDUuMTQzNyAzLjE2NjlDNC45NjU2IDMuMjcwNiA0Ljg3NjMgMy40MTk0IDQuODc2MyAzLjYyNzVMNC44NzYzIDcuOTM4OEw0Ljg3NjMgNy45Mzk0Wk03LjUgOS40NTVMNS43NTMxIDguNDczOEw1Ljc1MzEgNi4zOTI1TDcuNSA1LjQxMTNMOS4yNDY5IDYuMzkyNUw5LjI0NjkgOC40NzM4TDcuNSA5LjQ1NVpNOC42MjI1IDEzLjk3MzhDNy45OTc1IDEzLjk3MzggNy40MTgxIDEzLjc2NjIgNi45Mjc1IDEzLjM5NDRMOS44NTYzIDExLjY5OTRDMTAuMDM0NCAxMS41OTU2IDEwLjEyMzcgMTEuNDQ2OSAxMC4xMjM3IDExLjIzODdMMTAuMTIzNyA2LjkyNzVMMTEuMzU3NSA3LjY0MTJDMTEuNDYxOSA3LjcwMDYgMTEuNTA2MyA3Ljc5IDExLjUwNjMgNy45MDg4TDExLjUwNjMgMTEuMTc5NEMxMS41MDYzIDEyLjc3IDEwLjI3MjUgMTMuOTczOCA4LjYyMjUgMTMuOTczOFpNNS4wOTk0IDEwLjY1OTRMMi4yNTk0IDkuMDIzN0MxLjQ0MTkgOC41NDgxIDAuODkxOSA3LjUzNzUgMC44OTE5IDYuNTU2MkMwLjg4OTkgNS45OTg3IDEuMDU0NCA1LjQ1MzMgMS4zNjQzIDQuOTg5N0MxLjY3NDIgNC41MjYyIDIuMTE1MyA0LjE2NTcgMi42MzEzIDMuOTU0NEwyLjYzMTMgNy4zNDM4QzIuNjMxMiA3LjU1MTkgMi43MjA2IDcuNzAwNiAyLjg5ODcgNy44MDVMNi42MTU2IDkuOTYwNkw1LjM5NjkgMTAuNjU5NEM1LjM1MjcgMTAuNjg4NSA1LjMwMSAxMC43MDQgNS4yNDgxIDEwLjcwNEM1LjE5NTIgMTAuNzA0IDUuMTQzNSAxMC42ODg1IDUuMDk5NCAxMC42NTk0Wk00LjkzNTYgMTMuMDk2OUMzLjI1NTYgMTMuMDk2OSAyLjAyMTkgMTEuODMzOCAyLjAyMTkgMTAuMjcyNUMyLjAyMTkgMTAuMTUzOCAyLjAzNjkgMTAuMDM1IDIuMDUxMiA5LjkxNjNMNC45OCAxMS42MUM1LjE1ODggMTEuNzE0NCA1LjMzNjkgMTEuNzE0NCA1LjUxNSAxMS42MUw5LjI0NjIgOS40NTVMOS4yNDYyIDEwLjg2NzVDOS4yNDYzIDEwLjk4NjIgOS4yMDI1IDExLjA3NTYgOS4wOTgxIDExLjEzNUw2LjI1ODggMTIuNzdDNS44NzE5IDEyLjk5MzEgNS40MTEzIDEzLjA5NjkgNC45MzU2IDEzLjA5NjlaTTguNjIyNSAxNC44NjU2QzkuNDc5MSAxNC44NjU3IDEwLjMwOTQgMTQuNTY5OSAxMC45NzMxIDE0LjAyODNDMTEuNjM2NyAxMy40ODY2IDEyLjA5MjggMTIuNzMyNCAxMi4yNjQ0IDExLjg5MzFDMTMuOTI5NCAxMS40NjE5IDE1IDkuOSAxNSA4LjMxQzE1IDcuMjY5NCAxNC41NTQ0IDYuMjU4NyAxMy43NTEzIDUuNTNDMTMuODI1NiA1LjIxNzUgMTMuODcgNC45MDU2IDEzLjg3IDQuNTkzOEMxMy44NyAyLjQ2ODEgMTIuMTQ1NiAwLjg3NjkgMTAuMTUzNyAwLjg3NjlDOS43NTI1IDAuODc2OSA5LjM2NjMgMC45MzYzIDguOTc4OCAxLjA3MDZDOC4yODUgMC4zODc4IDcuMzUxNiAwLjAwMzUgNi4zNzgxIDBDNS41MjE0IC0wIDQuNjkxIDAuMjk1OSA0LjAyNzQgMC44Mzc2QzMuMzYzOCAxLjM3OTQgMi45MDc3IDIuMTMzOCAyLjczNjIgMi45NzMxQzEuMDcwNiAzLjQwNDQgMCA0Ljk2NTYgMCA2LjU1NjJDMCA3LjU5NzUgMC40NDU2IDguNjA4MSAxLjI0ODcgOS4zMzYyQzEuMTc0NCA5LjY0ODggMS4xMyA5Ljk2MTMgMS4xMyAxMC4yNzMxQzEuMTMgMTIuMzk4OCAyLjg1NDQgMTMuOTg5NCA0Ljg0NjMgMTMuOTg5NEM1LjI0NzUgMTMuOTg5NCA1LjYzMzcgMTMuOTMgNi4wMjEyIDEzLjc5NjNDNi43MTUxIDE0LjQ3OTQgNy42NDg4IDE0Ljg2MzcgOC42MjI1IDE0Ljg2NjlMOC42MjI1IDE0Ljg2NTZaIi8+PC9zdmc+"); }
/* claude */
html[data-dsh-wb] [data-model-id*="claude" i][data-provider-id], html[data-dsh-wb] [data-provider-id*="anthropic" i][data-model-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTQiIGhlaWdodD0iMTQiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIHRyYW5zZm9ybT0ibWF0cml4KDEgMCAwIDEgMC41OTg0NzUgMC41OTgwMSkiIGQ9Ik0yLjkwNTIgOS44NDQ0TDUuODE3OCA4LjIwODZMNS44NjU5IDguMDY4TDUuODE3OCA3Ljk5MDNMNS42NzcyIDcuOTkwM0w1LjE4ODYgNy45NjA3TDMuNTIzMiA3LjkxNjNMMi4wNzk5IDcuODU3TDAuNjgwOSA3Ljc4MzFMMC4zMjkzIDcuNzA5TDAgNy4yNzZMMC4wMzMzIDcuMDU3NkwwLjMyOTMgNi44NTc4TDAuNzUxMyA2Ljg5NDhMMS42ODc2IDYuOTU3N0wzLjA5MzkgNy4wNTM5TDQuMTExNyA3LjExMzJMNS42MjE2IDcuMjcyM0w1Ljg2MjMgNy4yNzIzTDUuODk1NiA3LjE3Nkw1LjgxNDEgNy4xMTY5TDUuNzUxMyA3LjA1NzZMNC4yOTY4IDYuMDczMkwyLjcyMzggNS4wMjk2TDEuODk4NiA0LjQzTDEuNDUwNyA0LjEyNjVMMS4yMjQ5IDMuODQxNkwxLjEyODggMy4yMTk4TDEuNTMyMiAyLjc3MkwyLjA3NjIgMi44MDlMMi4yMTMxIDIuODQ1OUwyLjc2NDYgMy4yNjc5TDMuOTQxNSA0LjE3ODNMNS40NzczIDUuMzEwOEw1LjcwMzEgNS40OTk1TDUuNzkxOSA1LjQzNjZMNS44MDMgNS4zOTIyTDUuNzAzMSA1LjIyMkw0Ljg2NjcgMy43MTJMMy45NzQ4IDIuMTc2MUwzLjU3ODcgMS41Mzk2TDMuNDc1MiAxLjE1ODNDMy40MzU5IDEuMDExIDMuNDE0NyAwLjg1OTMgMy40MTIyIDAuNzA2OEwzLjg3NDkgMC4wODE0TDQuMTMwMiAwTDQuNzQ0NSAwLjA4MTRMNS4wMDM2IDAuMzA3Mkw1LjM4NDkgMS4xODA1TDYuMDAyOSAyLjU1NzNMNi45NjE1IDQuNDI2M0w3LjI0MjYgNC45ODE0TDcuMzk0NCA1LjQ5NTlMNy40NSA1LjY1NUw3LjU0NjIgNS42NTVMNy41NDYyIDUuNTY2MUw3LjYyMzkgNC41MTE0TDcuNzY4MiAzLjIxOThMNy45MDg4IDEuNTU0NEw3Ljk1NyAxLjA4NDRMOC4xOTAxIDAuNTIxOEw4LjY1MjcgMC4yMTgzTDkuMDExNyAwLjM5MjJMOS4zMDc4IDAuODE0MUw5LjI2NzEgMS4wODgxTDkuMDg5NCAyLjIzMTdMOC43NDUzIDQuMDIyOUw4LjUxOTUgNS4yMjJMOC42NDkxIDUuMjIyTDguODAwOCA1LjA3MDNMOS40MDc3IDQuMjYzNUwxMC40MjU1IDIuOTkwM0wxMC44NzcgMi40ODMzTDExLjQwMjYgMS45MjQ0TDExLjczOTMgMS42NThMMTIuMzc1OSAxLjY1OEwxMi44NDU5IDIuMzUzOEwxMi42MzQ5IDMuMDcxN0wxMS45Nzk5IDMuOTA0NEwxMS40MzU5IDQuNjA3N0wxMC42NTQ5IDUuNjU4N0wxMC4xNjY0IDYuNDk4OEwxMC4yMTA4IDYuNTY1NEwxMC4zMjU2IDYuNTU0M0wxMi4wODcyIDYuMTgwNUwxMy4wMzgzIDYuMDA2NkwxNC4xNzQ1IDUuODEwNEwxNC42ODkgNi4wNTFMMTQuNzQ0NSA2LjI5NTNMMTQuNTQwOSA2Ljc5NDlMMTMuMzI3IDcuMDk0N0wxMS45MDIyIDcuMzc5Nkw5Ljc4MTYgNy44ODNMOS43NTU2IDcuOTAxNUw5Ljc4NTIgNy45Mzg1TDEwLjc0IDguMDI3M0wxMS4xNDcyIDguMDQ5NUwxMi4xNDY0IDguMDQ5NUwxNC4wMDggOC4xODY0TDE0LjQ5NjUgOC41MDg0TDE0Ljc4ODkgOC45MDA3TDE0Ljc0MDggOS4yMDA1TDEzLjk4OTUgOS41ODE3TDEyLjk3OTIgOS4zNDExTDEwLjYxNzkgOC43Nzg2TDkuODA3NCA4LjU3NUw5LjY5NjQgOC41NzVMOS42OTY0IDguNjQxNkwxMC4zNyA5LjMwMDRMMTEuNjA2IDEwLjQxODFMMTMuMTUzIDExLjg1NzhMMTMuMjMwOCAxMi4yMTNMMTMuMDMwOSAxMi40OTQzTDEyLjgyIDEyLjQ2NDdMMTEuNDU4MSAxMS40NDMyTDEwLjkzMjUgMTAuOTgwN0w5Ljc0NDUgOS45ODE0TDkuNjY2OCA5Ljk4MTRMOS42NjY4IDEwLjA4NUw5Ljk0MDYgMTAuNDg0NkwxMS4zODc3IDEyLjY1NzJMMTEuNDYxNyAxMy4zMjMzTDExLjM1ODIgMTMuNTQxN0wxMC45ODQzIDEzLjY3MTJMMTAuNTczNSAxMy41OTcyTDkuNzI2IDEyLjQwOTJMOC44NTI2IDExLjA2OTVMOC4xNDk0IDkuODcwNEw4LjA2NDMgOS45MTg0TDcuNjQ5OCAxNC4zOTY2TDcuNDUzNiAxNC42MjZMNy4wMDIxIDE0LjhMNi42Mjg0IDE0LjUxNUw2LjQyODUgMTQuMDUyNEw2LjYyODQgMTMuMTQyTDYuODY4OSAxMS45NTM5TDcuMDY1IDExLjAxMDJMNy4yNDI2IDkuODM3MUw3LjM0NjMgOS40NDg1TDcuMzM4OSA5LjQyMjVMNy4yNTM4IDkuNDMzNkw2LjM2OTMgMTAuNjQ3Nkw1LjAyMjEgMTIuNDY0N0wzLjk1NjIgMTMuNjA0NkwzLjcwMDkgMTMuNzA0NUwzLjI2MDUgMTMuNDc1TDMuMzAxMiAxMy4wNjhMMy41NDkyIDEyLjcwNTJMNS4wMjIxIDEwLjgzMjZMNS45MTAzIDkuNjcwNUw2LjQ4NCA5LjAwMDZMNi40ODQgOC45MDQ0TDYuNDQ3IDguOTA0NEwyLjUzNTEgMTEuNDQ3TDEuODM5MyAxMS41MzU4TDEuNTM5NiAxMS4yNTQ1TDEuNTc2NiAxMC43OTE5TDEuNzE3MiAxMC42NDAxTDIuODk0MSA5LjgyOTZMMi44OTA0IDkuODI5NkwyLjkwNTIgOS44NDQ0WiIvPjwvc3ZnPg=="); }
/* gemini */
html[data-dsh-wb] [data-model-id*="gemini" i][data-provider-id], html[data-dsh-wb] [data-provider-id*="gemini" i][data-model-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIHRyYW5zZm9ybT0ibWF0cml4KDEgMCAwIDEgMC42NjY2NjcgMC42Njg1OTkpIiBkPSJNMTMuMDc3NSA2LjU1NDdDMTEuOTcgNi4wODMzIDEwLjk2MyA1LjQwNDIgMTAuMTEwOCA0LjU1NDFDOC45MjQxIDMuMzY0OSA4LjA3NzQgMS44Nzk3IDcuNjU4OCAwLjI1MjdDNy42NDA0IDAuMTgwNSA3LjU5ODUgMC4xMTY0IDcuNTM5NyAwLjA3MDZDNy40ODA4IDAuMDI0OCA3LjQwODQgMCA3LjMzMzggMEM3LjI1OTMgMCA3LjE4NjggMC4wMjQ4IDcuMTI4IDAuMDcwNkM3LjA2OTEgMC4xMTY0IDcuMDI3MiAwLjE4MDUgNy4wMDg4IDAuMjUyN0M2LjU4OTMgMS44Nzk1IDUuNzQyNSAzLjM2NDYgNC41NTYyIDQuNTU0MUMzLjcwMzkgNS40MDQgMi42OTY5IDYuMDgzMSAxLjU4OTUgNi41NTQ3QzEuMTU2MSA2Ljc0MTQgMC43MTA4IDYuODkxNCAwLjI1NDggNy4wMDY3QzAuMTgyMSA3LjAyNDYgMC4xMTc1IDcuMDY2MyAwLjA3MTMgNy4xMjUyQzAuMDI1MSA3LjE4NDIgMCA3LjI1NjkgMCA3LjMzMTdDMCA3LjQwNjYgMC4wMjUxIDcuNDc5MyAwLjA3MTMgNy41MzgyQzAuMTE3NSA3LjU5NzEgMC4xODIxIDcuNjM4OSAwLjI1NDggNy42NTY3QzAuNzEwOCA3Ljc3MTQgMS4xNTQ4IDcuOTIxNCAxLjU4OTUgOC4xMDgxQzIuNjk3IDguNTc5NSAzLjcwNCA5LjI1ODYgNC41NTYyIDEwLjEwODdDNS43NDMyIDExLjI5OCA2LjU5MDEgMTIuNzgzNCA3LjAwODggMTQuNDEwN0M3LjAyNjcgMTQuNDgzNCA3LjA2ODQgMTQuNTQ4IDcuMTI3MyAxNC41OTQyQzcuMTg2MiAxNC42NDA0IDcuMjU4OSAxNC42NjU1IDcuMzMzOCAxNC42NjU1QzcuNDA4NyAxNC42NjU1IDcuNDgxNCAxNC42NDA0IDcuNTQwMyAxNC41OTQyQzcuNTk5MiAxNC41NDggNy42NDA5IDE0LjQ4MzQgNy42NTg4IDE0LjQxMDdDNy43NzM1IDEzLjk1NDEgNy45MjM1IDEzLjUxMDEgOC4xMTAxIDEzLjA3NTRDOC41ODE2IDExLjk2NzkgOS4yNjA3IDEwLjk2MDkgMTAuMTEwOCAxMC4xMDg3QzExLjMwMDIgOC45MjE5IDEyLjc4NTYgOC4wNzUzIDE0LjQxMjggNy42NTY3QzE0LjQ4NTEgNy42Mzg0IDE0LjU0OTIgNy41OTY0IDE0LjU5NDkgNy41Mzc2QzE0LjY0MDcgNy40Nzg3IDE0LjY2NTUgNy40MDYzIDE0LjY2NTUgNy4zMzE3QzE0LjY2NTUgNy4yNTcyIDE0LjY0MDcgNy4xODQ3IDE0LjU5NDkgNy4xMjU5QzE0LjU0OTIgNy4wNjcgMTQuNDg1MSA3LjAyNTEgMTQuNDEyOCA3LjAwNjdDMTMuOTU2NCA2Ljg5MTkgMTMuNTA5OCA2Ljc0MDcgMTMuMDc3NSA2LjU1NDdaIi8+PC9zdmc+"); }
/* kimi */
html[data-dsh-wb] [data-model-id*="kimi" i][data-provider-id], html[data-dsh-wb] [data-model-id*="moonshot" i][data-provider-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtcnVsZT0iZXZlbm9kZCIgdHJhbnNmb3JtPSJtYXRyaXgoMSAwIDAgMSAxLjYgMi4wMDA5OSkiIGQ9Ik0xMy4zMzMxIDEuMzM1N0wxMy4zMzMxIDEuMzM1MUMxMy4zMzMgMS4xMTEyIDEzLjI3NjYgMC44OTEgMTMuMTY5MSAwLjY5NDZDMTMuMDYxNSAwLjQ5OCAxMi45MDYyIDAuMzMxNyAxMi43MTc1IDAuMjEwOEMxMi41Mjg4IDAuMDkgMTIuMzEyNyAwLjAxODYgMTIuMDg5MiAwLjAwMzJDMTEuODY1NiAtMC4wMTIzIDExLjY0MTggMC4wMjg4IDExLjQzODMgMC4xMjI1QzExLjIzNDcgMC4yMTYyIDExLjA1ODEgMC4zNTk3IDEwLjkyNDUgMC41Mzk2QzEwLjc5MDkgMC43MTk1IDEwLjcwNDcgMC45MzAxIDEwLjY3MzkgMS4xNTJDMTAuNjQzIDEuMzc0IDEwLjY2ODUgMS42MDAxIDEwLjc0NzkgMS44MDk3QzEwLjgyNzQgMi4wMTkyIDEwLjk1ODIgMi4yMDU0IDExLjEyODUgMi4zNTFDMTAuOTYyNSAyLjU3MSAxMC43NjE4IDIuODA0NCAxMC43NjE4IDIuODA0NEMxMC43NjE4IDIuODA0NCAxMS44MDI1IDIuNjcxIDExLjk5NzEgMi42NzExQzEyLjE3MjYgMi42NzExIDEyLjM0NjQgMi42MzY2IDEyLjUwODUgMi41Njk1QzEyLjY3MDYgMi41MDI0IDEyLjgxNzkgMi40MDQgMTIuOTQyIDIuMjc5OUMxMy4wNjYxIDIuMTU1OSAxMy4xNjQ1IDIuMDA4NSAxMy4yMzE2IDEuODQ2NEMxMy4yOTg2IDEuNjg0NSAxMy4zMzMxIDEuNTExIDEzLjMzMzEgMS4zMzU3Wk03LjEyNDcgMC40NjU3TDUuMTU0MiA1LjA3NEwyLjMwMzQgNS4wNzQzTDIuMzAzNCAwLjUzODRMMCAwLjUzODRMMCAxMi4wNTI0TDIuMzAzNCAxMi4wNTE3TDIuMzAzNCA3LjM0MzdMNi40NTYgNy4zNDM3QzYuODgxMSA3LjM0NDEgNy4yODkgNy4xNzU2IDcuNTg5OSA2Ljg3NTNDNy44ODAzIDYuNTg1NSA4LjA0ODIgNi4xOTU4IDguMDYgNS43ODY4TDguMDYgMTIuMjE5N0wxMC4zMyAxMi4yMTlMMTAuMzMgNy4zNDNDMTAuMzI5NSA2Ljc0MTIgMTAuMDkwMSA2LjE2NDIgOS42NjQ1IDUuNzM4N0M5LjIzODkgNS4zMTMyIDguNjYxOCA1LjA3NDEgOC4wNiA1LjA3MzdMNi4xNTE2IDUuMDczOUw2LjU0NTMgNS4wNzM3QzYuODg1NSA1LjA3MzcgNy4yMTgyIDQuOTczNyA3LjUwMjEgNC43ODYyQzcuNzg2IDQuNTk4NyA4LjAwODUgNC4zMzIgOC4xNDIgNC4wMTkxTDkuNjYyIDAuNDY1N0w3LjEyNDcgMC40NjU3WiIvPjwvc3ZnPg=="); }
/* glm */
html[data-dsh-wb] [data-model-id*="glm" i][data-provider-id], html[data-dsh-wb] [data-model-id*="zhipu" i][data-provider-id], html[data-dsh-wb] [data-provider-id*="glm" i][data-model-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC45IiB0cmFuc2Zvcm09Im1hdHJpeCgxIDAgMCAxIDEuMjUgMi4zNzUpIiBkPSJNNi44MDkyIDBMNS41ODM3IDEuNjYxM0wwLjM2NzUgMS42NjEzTDEuNTkyMiAwTDYuODEgMEw2LjgwOTIgMFpNMTMuMDggOS41ODk1TDExLjg1NiAxMS4yNUw2LjY1NzcgMTEuMjVMNy44ODAyIDkuNTg5NUwxMy4wODA3IDkuNTg5NUwxMy4wOCA5LjU4OTVaTTEzLjUgMEw1LjIxMSAxMS4yNUwwIDExLjI1TDguMjg5IDBMMTMuNSAwWiIvPjwvc3ZnPg=="); }
/* hunyuan */
html[data-dsh-wb] [data-model-id*="hunyuan" i][data-provider-id], html[data-dsh-wb] [data-provider-id*="hunyuan" i][data-model-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtcnVsZT0iZXZlbm9kZCIgdHJhbnNmb3JtPSJtYXRyaXgoMSAwIDAgMSAwLjA0OTk4NzggMCkiIGQ9Ik0yLjMyOCAyLjM0NDJDMC43NzYgMy45MDYyIDAgNS43OTE0IDAgNy45OTk5QzAgMTAuMjA4NCAwLjc3NiAxMi4wOTM2IDIuMzI4IDEzLjY1NTVDMy4wNzM2IDE0LjQwNTkgMy45MzM2IDE0Ljk4NDIgNC45MDc5IDE1LjM5MDRDNS44ODI0IDE1Ljc5NjcgNi44OTcyIDE1Ljk5OTggNy45NTIxIDE1Ljk5OThDOS4wMDcgMTUuOTk5OCAxMC4wMjE3IDE1Ljc5NjcgMTAuOTk2MiAxNS4zOTA0QzExLjk3MDUgMTQuOTg0MiAxMi44MzA1IDE0LjQwNTkgMTMuNTc2MSAxMy42NTU1QzE1LjEyODEgMTIuMDkzNiAxNS45MDQxIDEwLjIwODQgMTUuOTA0MSA3Ljk5OTlDMTUuOTA0MSA1Ljc5MTQgMTUuMTI4MSAzLjkwNjIgMTMuNTc2MSAyLjM0NDJDMTIuODMwNSAxLjU5MzggMTEuOTcwNSAxLjAxNTUgMTAuOTk2MiAwLjYwOTRDMTAuMDIxNyAwLjIwMzEgOS4wMDcgMCA3Ljk1MjEgMEM2Ljg5NzIgMCA1Ljg4MjQgMC4yMDMxIDQuOTA3OSAwLjYwOTRDMy45MzM2IDEuMDE1NSAzLjA3MzYgMS41OTM4IDIuMzI4IDIuMzQ0MlpNNC4wMTg0IDYuMDU5OEM0LjI4MzQgNS43NzAzIDQuNDMwNCA1LjM4ODcgNC40MzAzIDQuOTk2MkM0LjQzMDMgNC4xMjggMy43MzE4IDMuNDI1MSAyLjg2OTMgMy40MjUxQzIuNTgzOSAzLjQyNTcgMi4zMDQxIDMuNTA0NyAyLjA2MDQgMy42NTMzQzEuODY1MiAzLjc3MjQgMS42OTkyIDMuOTMyNiAxLjU3MzUgNC4xMjJDMS44ODIxIDMuNjA3NyAyLjI1MzUgMy4xMjg2IDIuNjgyNiAyLjY5NjdDNC4wODAyIDEuMjkwMiA1Ljk3NTcgMC41IDcuOTUyMSAwLjVDOC40NDA0IDAuNSA4LjkyMzkgMC41NDgyIDkuMzk2MSAwLjY0MjFDMTEuNzg3OSAxLjIwMzQgMTMuNTcxMSAzLjM2MzEgMTMuNTcyIDUuOTQ0MkMxMy41NzIgOC4yMjY4IDEyLjMyMDggMTAuMTc0NiAxMC4zMzc2IDEwLjk4MDRDMTAuMDMxMSAxMS4xMTcgOS41NDUzIDExLjIwMTIgOS4xODg2IDExLjIwMTJDNy44MTM0IDExLjIwMTIgNi42OTk1IDEwLjA4MDIgNi42OTk1IDguNjk2MkM2LjY5OTUgOC41MjY2IDYuNzE2MiA4LjM2MDkgNi43NDgyIDguMjAwN0M3LjEzMjggOC4wNzEgNy41MzU4IDguMDAzOCA3Ljk0MTggOC4wMDE2TDcuOTUwMSA4LjAwMTZDMTAuMDA4NCA4LjAwMiAxMS42NzUgNi4zMjMgMTEuNjc1IDQuMjUyOUwxMS42NzUgNC4yMzQ2QzExLjY3NDcgNC4xNzQzIDExLjY3MyA0LjExMzEgMTEuNjcgNC4wNTM2QzExLjY3MDIgNC4wNTg2IDExLjY3MDUgNC4wNjM3IDExLjY3MDcgNC4wNjg3QzExLjU5NzEgMi41MDYzIDEwLjU5MiAxLjIxNTYgOS4yMDg3IDAuNzIwNEM5LjIxMDggMC43MjEyIDkuMjEzIDAuNzIyIDkuMjE1MSAwLjcyMjdDOC44NDE0IDAuNTg4MiA4LjQ0IDAuNTExOCA4LjAyMTggMC41MDM3QzkuNTg5NiAwLjU0MjUgMTAuODQ3OSAxLjgzMDUgMTAuODQ3OSAzLjQxNjdDMTAuODQ3OSA0Ljc1NTEgOS45MzUgNS45MTgzIDguNjM2OSA2LjI1MjJDNy42NDg5IDYuNDgzMSA2LjkxOTIgNy4yNjY3IDYuNzQ4MiA4LjIwMDdDNi42NzI5IDguMjI2NSA2LjU5NzggOC4yNTQ0IDYuNTI0MSA4LjI4NTFDNi4wNzIxIDguNDczNSA1LjY2MTQgOC43NDk3IDUuMzE1NSA5LjA5NzlDNC45Njk1IDkuNDQ2IDQuNjk1MSA5Ljg1OTMgNC41MDc5IDEwLjMxNDJDNC4zMjA3IDEwLjc2OTEgNC4yMjQ0IDExLjI1NjcgNC4yMjQ0IDExLjc0OUM0LjIyNDQgMTIuMjQxMyA0LjMyMDcgMTIuNzI4OSA0LjUwNzkgMTMuMTgzOEM0LjY5NTEgMTMuNjM4NiA0Ljk2OTUgMTQuMDUyIDUuMzE1NSAxNC40MDAxQzUuNjYxNCAxNC43NDgzIDYuMDcyMSAxNS4wMjQ0IDYuNTI0MSAxNS4yMTI5QzYuOTc2MSAxNS40MDEzIDcuNDYwNSAxNS40OTgzIDcuOTQ5OCAxNS40OTgzQzcuODQ2IDE1LjQ5ODMgNy43NDI0IDE1LjQ5NjIgNy42MzkyIDE1LjQ5MTlDNC43NDAxIDE1LjMyOTggMi40MzU4IDEyLjkxMTYgMi40MzU4IDkuOTUwN0MyLjQzMzQgOC40OTY1IDMuMDAxNyA3LjA5OTUgNC4wMTg0IDYuMDU5OFpNNy4yNDY2IDE1LjQ2NTZDNy4zNzY5IDE1LjQ3NzggNy41MDc4IDE1LjQ4NjYgNy42MzkyIDE1LjQ5MTlDNy42NDgzIDE1LjQ5MjUgNy42NTc0IDE1LjQ5MyA3LjY2NjUgMTUuNDkzNEM3LjUyNTUgMTUuNDg4IDcuMzg1NSAxNS40Nzg3IDcuMjQ2NiAxNS40NjU2Wk03LjI0NjYgMTUuNDY1NkM3LjA4ODQgMTUuNDUwNyA2LjkzMTEgMTUuNDMwOCA2Ljc3NDggMTUuNDA1NkM2LjkzMDUgMTUuNDMwNSA3LjA4NzggMTUuNDUwNiA3LjI0NjYgMTUuNDY1NlpNOC4wMDc3IDAuNTAwM0M4LjAzNCAwLjUwMDUgOC4wNjAyIDAuNTAwOCA4LjA4NjQgMC41MDEzQzguMDgxIDAuNTAxNSA4LjA3NTYgMC41MDE2IDguMDcwMiAwLjUwMThDOC4wNDkzIDAuNTAxMSA4LjAyODUgMC41MDA2IDguMDA3NyAwLjUwMDNaIi8+PC9zdmc+"); }
/* minimax */
html[data-dsh-wb] [data-model-id*="minimax" i][data-provider-id], html[data-dsh-wb] [data-model-id*="abab" i][data-provider-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2xpcFBhdGggaWQ9IndiLW1pbmltYXgtY2xpcCI+PHJlY3Qgd2lkdGg9IjE2IiBoZWlnaHQ9IjE2Ii8+PC9jbGlwUGF0aD48ZyBjbGlwLXBhdGg9InVybCgjd2ItbWluaW1heC1jbGlwKSI+PHBhdGggZmlsbD0iY3VycmVudENvbG9yIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIHRyYW5zZm9ybT0ibWF0cml4KDEgMCAwIDEgMCAxLjAwMDA4KSIgZD0iTTYuNDkgMTEuNTk4Mkw2LjQ5IDYuNDQyMUw2LjQ5MSA2LjQ0MjFMNi40ODM5IDYuNDM4MUw2LjQ3MzkgNi40MzgxTDYuNDczOSAzLjAxNkM2LjQ4NCAyLjQ0MDYgNi40NzM5IDEuODU0MyA2LjQ5NCAxLjI3NzlDNi41NTQgMC43NzU2IDcuNTkyNiAwLjY4MDYgNy42Mjk2IDEuMzgxQzcuNjE5NyA0LjE3MTcgNy42MTk3IDYuOTc3NCA3LjYxOTcgOS43NzIxQzcuNjYxNyAxMC4xMzY0IDguNDE4MSAxMC4zMzY1IDguNDE4MiA5LjQwNDlDOC40MTQzIDguMzY1MyA4LjQxNzYgNy4zMjIyIDguNDIwOSA2LjI3ODVDOC40MjYyIDQuNjI2IDguNDMxNCAyLjk3MjQgOC40MDgxIDEuMzNDOC4zOTAxIDAuMDIyMiA2LjQyMjkgLTAuNjY3MyA1Ljc3NDUgMC45MTI3QzUuNjcwNCAxLjExMDcgNS42Nzg0IDEuNjA0MyA1LjY4MyAxLjg4OEM1LjY4MzggMS45MzY5IDUuNjg0NSAxLjk3OTUgNS42ODQ1IDIuMDEzNEM1LjY4NDUgNC4yMzA3IDUuNjk0NSA2LjQ0OTEgNS42OTQ1IDguNjY3NUM1LjY5NDUgOS41NjggNS42ODQ1IDEwLjQ1NzUgNS42ODQ1IDExLjM1ODFDNS41MzU0IDEyLjEyMjYgNC42MDY4IDEyLjEzMzYgNC42MTY4IDExLjM3MDFDNC42MjY4IDEwLjc4MjggNC42MjY4IDEwLjE4ODQgNC42MjY4IDkuNjAyQzQuNjI2OCA5LjEzOTcgNC42MTY4IDguNjcxNSA0LjYxNjggOC4xOTgyQzQuNjE2OCA3LjQ2NzcgNC42MjY4IDYuNzMzMyA0LjYyNjggNi4wMDI4QzQuNjI2OCA1LjYzMjYgNC42MTY4IDUuMjY4NCA0LjYxNjggNC45MDIyQzQuNjA2OCA0LjUwNDkgNC4zNDY3IDQuMTM5NyA0LjIzNjYgNC4wMjQ2QzMuOTQ5NCAzLjY5OTQgMy42NTAyIDMuNTExMyAzLjIgMy41NTEzQzIuMTYwMyAzLjYyNTQgMS44ODIyIDQuNDIzOSAxLjg4MjEgNS40MDQ1QzEuODgyMiA2LjE4NjkgMS44ODIyIDYuOTYyNCAxLjg3MjEgNy43Mzc5QzEuNjY1IDguNjc4NSAwLjc4NTUgOC4yOTEyIDAuNzk1NSA3LjcxNTlDMC43OTk3IDcuNTkxMyAwLjc5OTcgNy40NjQ3IDAuNzk5NiA3LjMzNzZDMC43OTk0IDcuMTM1OSAwLjc5OTMgNi45MzI3IDAuODE2NSA2LjczMzNDMC44NTg1IDYuMDc2OSAwIDYuMTc5OSAwIDYuNjE4MkwwIDcuOTU5QzAuMDU0IDkuNTYxIDIuMzk3NSA5Ljg4MjIgMi42ODQ2IDcuOTQ4QzIuNjc0NiA3LjUwODggMi42NzQ2IDcuMDgxNSAyLjY3NDYgNi42NDEyQzIuNjg1NiA2LjA4MzkgMi42NzQ2IDUuNTMwNSAyLjY5NjcgNC45NjUyQzIuNzA2NyA0LjU0MzkgMy4xNzQ5IDQuMjAwNyAzLjU2NTIgNC40OTI5QzMuNzY1MyA0LjYzNiAzLjgxNTMgNC44MTcxIDMuODE1MyA1LjA0NjJMMy44MTUzIDYuODc3NEMzLjgxNTMgNy40MDI1IDMuODE0MSA3LjkyNzkgMy44MTI5IDguNDUzOUMzLjgxMDQgOS41MDkxIDMuODA4IDEwLjU2NjUgMy44MTUzIDExLjYyODJDMy44MjUzIDEyLjg5NCA2LjE0MTggMTMuMzQ0MyA2LjQ5IDExLjU5ODJaTTkuNTMwOCAxLjI1MTlMOS41MzA4IDYuNDAyTDkuNTMzOCA2LjQwMkw5LjUzMzggMTAuOTkyOUM5LjUzMzggMTEuNTgwMiA5LjUzMzggMTIuMTU1NiA5LjUxMjggMTIuNzMxOUM5LjQ2MzggMTMuMjQ1MiA4LjQyNTEgMTMuMzMwMyA4LjM4NzEgMTIuNjI3OEw4LjM4NzEgMTEuMTUyQzguMzU1MSAxMC43OTc3IDcuNjQ3NyAxMC41OTg2IDcuNTk4NiAxMS40MzYxTDcuNTk4NiAxMi42Nzk5QzcuNjE2NiAxMy45ODY3IDkuNTkzOSAxNC42NzcxIDEwLjI0MTIgMTMuMDk4MkMxMC4zMzcgMTIuOTAwOCAxMC4zMjg3IDEyLjQxMjMgMTAuMzIzOSAxMi4xMjg2QzEwLjMyMyAxMi4wNzcyIDEwLjMyMjMgMTIuMDMyNSAxMC4zMjIzIDExLjk5NzVMMTAuMzIyMyAxLjQ5MUMxMC40ODA0IDAuNzE2NiAxMS40MDkgMC43MTY2IDExLjM5OSAxLjQ4QzExLjM4ODkgMi4wNjY0IDExLjM4ODkgMi42NDk3IDExLjM4ODkgMy4yNDcxTDExLjM4ODkgNy45NEMxMS40MjEgOC42MzA0IDExLjgxODIgOS4zMTM4IDEyLjgwNjggOS4yOTA4QzEzLjg1NTUgOS4yMDU4IDE0LjEzNDYgOC40MjAzIDE0LjEzNDYgNy40MjU3TDE0LjEzNDYgNS4xMDQzQzE0LjM0MDggNC4xNTI3IDE1LjIzMTMgNC41NTA5IDE1LjIxMTMgNS4xMTYzQzE1LjIwNjIgNS4yNTgxIDE1LjIwNzQgNi4wMjM0IDE1LjIwODcgNi44ODZDMTUuMjEwNSA4LjA2NzggMTUuMjEyNiA5LjQzMjMgMTUuMTk5MyA5LjYyNkMxNS4xNjEzIDEwLjI4NDQgMTYuMDA5OCAxMC4xODA0IDE2LjAwOTggOS43NDAxTDE2LjAwOTggNC44ODcxQzE1Ljk2MDggMy4yODUxIDEzLjYyNDMgMi45NjM5IDEzLjMzNDIgNC44OTgxTDEzLjMzNDIgNi4xOTY5QzEzLjMzNDIgNi4zNDMgMTMuMzM0OSA2LjQ4ODIgMTMuMzM1NiA2LjYzMjZDMTMuMzM3NyA3LjA1MDIgMTMuMzM5OCA3LjQ2MjEgMTMuMzI0MSA3Ljg3MzlDMTMuMzAzMSA4LjMwMjIgMTIuODM1OCA4LjYzNzQgMTIuNDU1NiA4LjM1MjJDMTIuMjU0NSA4LjE5ODEgMTIuMTk1NCA4LjAyOSAxMi4xOTU1IDcuNzg4OUMxMi4yMDU1IDcuMTgyNSAxMi4yMDU1IDYuNTc0MSAxMi4yMDU0IDUuOTY3OEMxMi4xOTk5IDUuMTc4NSAxMi4xOTk5IDQuMzg2MiAxMi4xOTk5IDMuNTkzOEMxMi4yIDIuODAxIDEyLjIgMi4wMDggMTIuMTk0NSAxLjIxNzlDMTIuMTg0NCAtMC4wNDg5IDkuODY5IC0wLjUwNjIgOS41MzA4IDEuMjUxOVoiLz48L2c+PC9zdmc+"); }
/* mistral */
html[data-dsh-wb] [data-model-id*="mistral" i][data-provider-id], html[data-dsh-wb] [data-model-id*="mixtral" i][data-provider-id], html[data-dsh-wb] [data-model-id*="codestral" i][data-provider-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB4PSIxIiB5PSIxIiB3aWR0aD0iMyIgaGVpZ2h0PSIzIiBmaWxsPSIjRjdEMDQ2Ii8+PHJlY3QgeD0iMTIiIHk9IjEiIHdpZHRoPSIzIiBoZWlnaHQ9IjMiIGZpbGw9IiNGN0QwNDYiLz48cmVjdCB4PSIxIiB5PSI0IiB3aWR0aD0iMyIgaGVpZ2h0PSIzIiBmaWxsPSIjRjdEMDQ2Ii8+PHJlY3QgeD0iNCIgeT0iNCIgd2lkdGg9IjMiIGhlaWdodD0iMyIgZmlsbD0iI0YyQTczQiIvPjxyZWN0IHg9IjkiIHk9IjQiIHdpZHRoPSIzIiBoZWlnaHQ9IjMiIGZpbGw9IiNGMkE3M0IiLz48cmVjdCB4PSIxMiIgeT0iNCIgd2lkdGg9IjMiIGhlaWdodD0iMyIgZmlsbD0iI0Y3RDA0NiIvPjxyZWN0IHg9IjEiIHk9IjciIHdpZHRoPSIzIiBoZWlnaHQ9IjMiIGZpbGw9IiMwMDAwMDAiLz48cmVjdCB4PSI0IiB5PSI3IiB3aWR0aD0iMyIgaGVpZ2h0PSIzIiBmaWxsPSIjRUU3OTJGIi8+PHJlY3QgeD0iNyIgeT0iNyIgd2lkdGg9IjMiIGhlaWdodD0iMyIgZmlsbD0iI0VFNzkyRiIvPjxyZWN0IHg9IjkiIHk9IjciIHdpZHRoPSIzIiBoZWlnaHQ9IjMiIGZpbGw9IiNFRTc5MkYiLz48cmVjdCB4PSIxMiIgeT0iNyIgd2lkdGg9IjMiIGhlaWdodD0iMyIgZmlsbD0iIzAwMDAwMCIvPjxyZWN0IHg9IjEiIHk9IjEwIiB3aWR0aD0iMyIgaGVpZ2h0PSIzIiBmaWxsPSIjMDAwMDAwIi8+PHJlY3QgeD0iNCIgeT0iMTAiIHdpZHRoPSIzIiBoZWlnaHQ9IjMiIGZpbGw9IiMwMDAwMDAiLz48cmVjdCB4PSI5IiB5PSIxMCIgd2lkdGg9IjMiIGhlaWdodD0iMyIgZmlsbD0iIzAwMDAwMCIvPjxyZWN0IHg9IjEyIiB5PSIxMCIgd2lkdGg9IjMiIGhlaWdodD0iMyIgZmlsbD0iIzAwMDAwMCIvPjxyZWN0IHg9IjEiIHk9IjEzIiB3aWR0aD0iMyIgaGVpZ2h0PSIyIiBmaWxsPSIjMDAwMDAwIi8+PHJlY3QgeD0iMTIiIHk9IjEzIiB3aWR0aD0iMyIgaGVpZ2h0PSIyIiBmaWxsPSIjMDAwMDAwIi8+PC9zdmc+"); }
/* groq */
html[data-dsh-wb] [data-model-id*="groq" i][data-provider-id], html[data-dsh-wb] [data-provider-id*="groq" i][data-model-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNOCAxQzQuMTM0IDEgMSA0LjEzNCAxIDhzMy4xMzQgNyA3IDcgNy0zLjEzNCA3LTctMy4xMzQtNy03LTd6bTAgMTEuMkE0LjIgNC4yIDAgMTExMi4yIDggNC4yMDUgNC4yMDUgMCAwMTggMTIuMnptMC02LjcyYTIuNTIgMi41MiAwIDEwMCA1LjA0IDIuNTIgMi41MiAwIDAwMC01LjA0eiIgZmlsbD0iI0Y1NTAzNiIvPjwvc3ZnPg=="); }
/* together */
html[data-dsh-wb] [data-model-id*="together" i][data-provider-id], html[data-dsh-wb] [data-provider-id*="together" i][data-model-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSI0IiBjeT0iNCIgcj0iMiIgZmlsbD0iIzBGNkZGRiIvPjxjaXJjbGUgY3g9IjEyIiBjeT0iNCIgcj0iMiIgZmlsbD0iIzBGNkZGRiIvPjxjaXJjbGUgY3g9IjQiIGN5PSIxMiIgcj0iMiIgZmlsbD0iIzBGNkZGRiIvPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjIiIGZpbGw9IiMwRjZGRkYiLz48Y2lyY2xlIGN4PSI4IiBjeT0iOCIgcj0iMi41IiBmaWxsPSIjMEY2RkZGIi8+PC9zdmc+"); }
/* fireworks */
html[data-dsh-wb] [data-model-id*="fireworks" i][data-provider-id], html[data-dsh-wb] [data-provider-id*="fireworks" i][data-model-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNOCAxbDEuNSA0LjVMMTQgOGwtNC41IDEuNUw4IDE0bC0xLjUtNC41TDIgOGw0LjUtMS41TDggMXoiIGZpbGw9IiM3QzNBRUQiLz48cGF0aCBkPSJNMTIgMmwuNzUgMi4yNUwxNSA1bC0yLjI1Ljc1TDEyIDhsLS43NS0yLjI1TDkgNWwyLjI1LS43NUwxMiAyeiIgZmlsbD0iIzdDM0FFRCIgb3BhY2l0eT0iMC42Ii8+PHBhdGggZD0iTTQgOWwuNzUgMi4yNUw3IDEybC0yLjI1Ljc1TDQgMTVsLS43NS0yLjI1TDEgMTJsMi4yNS0uNzVMNCA5eiIgZmlsbD0iIzdDM0FFRCIgb3BhY2l0eT0iMC42Ii8+PC9zdmc+"); }
/* perplexity */
html[data-dsh-wb] [data-model-id*="perplexity" i][data-provider-id], html[data-dsh-wb] [data-model-id*="sonar" i][data-provider-id] { --dsh-wb-brand-icon: url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNOCAxTDIgNXY2bDYgNCA2LTRWNUw4IDF6IiBzdHJva2U9IiMyMDgwOEQiIHN0cm9rZS13aWR0aD0iMS4yIiBmaWxsPSJub25lIi8+PHBhdGggZD0iTTggMXYxNE0yIDVsNiAzLjVMMTQgNU0yIDExbDYtMi41IDYgMi41IiBzdHJva2U9IiMyMDgwOEQiIHN0cm9rZS13aWR0aD0iMS4yIi8+PC9zdmc+"); }

/* ============ 34. WorkBuddy lucide \u56FE\u6807 ============
   \u5DE5\u5177\u884C 7 \u4E2A\u53D8\u4F53\u8D70 [data-variant]\uFF08\u5BBF\u4E3B\u627F\u8BFA\u7684\u94A9\u5B50\uFF09+ \u7F51\u9875\u5DE5\u5177\u8D70 [data-tool]\uFF1B
   \u53D1\u9001\u94AE\u3001\u65B0\u5EFA\u4F1A\u8BDD\u94AE\u8D70\u7C7B\u540D/\u7ED3\u6784\u951A\u70B9\uFF08\u5BBF\u4E3B\u5347\u7EA7\u53EF\u80FD\u5931\u6548\uFF0C\u5931\u6548=\u56DE\u9000\u539F\u56FE\u6807\uFF0C\u4E0D\u9519\u4F4D\uFF09\u3002
   \u6362\u6CD5\u4E0E\u54C1\u724C\u56FE\u6807\u76F8\u540C\uFF1A\u539F SVG \u4FDD\u7559\uFF0Cmask \u7F69\u6210 lucide \u5F62\u72B6\uFF0C\u540C\u8272\u8986\u76D6\u4E0D\u53EF\u89C1\u3002
   \u53D1\u9001\u94AE\u53EA\u7F69\u7A7A\u95F2\u6001\u7BAD\u5934\uFF08\u65E0 class \u4E14\u53EA\u542B path \u7684 svg\uFF09\uFF1B\u505C\u6B62\u65B9\u5757\uFF08primaryStops\uFF0Csvg \u542B rect\u3001
   \u6309\u94AE\u65E0\u4EFB\u4F55\u5C5E\u6027\uFF09\u3001\u8F6C\u5708\uFF08sendingSpinner\uFF0C\u6309\u94AE\u6302 data-sending\uFF09\u3001\u91CD\u8BD5\u4E09\u89D2\uFF08continueIcon\uFF09\u90FD\u8BA9\u51FA\u3002
   \u5DE5\u5177\u884C\u56FE\u6807\u53D6\u81EA WorkBuddy \u5B89\u88C5\u5305\u7684 lucide chunk\uFF1B\u53D1\u9001\u94AE\u662F WorkBuddy \u4E3B\u8F93\u5165\u6846\u7684 SendCircleIcon\uFF0832 \u89C6\u6846\u5706\u5F62
   \u9542\u7A7A\u7EB8\u98DE\u673A\uFF0Csrc-CFSfr0CS.js\uFF09\uFF0C\u53EA\u53D6\u9542\u7A7A\u7684\u98DE\u673A\u8DEF\u5F84\u3001\u88C1\u6389\u5916\u5708\u5706\u3002\u5F00\u5173\u89C1 applyIconsGate()\u3002 */
html[data-dsh-wb-icons="on"] :is([data-variant="bash"], [data-variant="read"], [data-variant="write"], [data-variant="edit"], [data-variant="search"], [data-variant="code"], [data-variant="others"], [data-tool="web_search"], [data-tool="web_fetch"]) [class*="hKdVjq_leading"] svg,
html[data-dsh-wb-icons="on"] [class*="GRgSLq_primary"] svg:not([class]):not(:has(rect)),
html[data-dsh-wb-icons="on"] [data-sidebar-opener] + button svg {
  background-color: currentColor;
  -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat;
  mask: var(--dsh-wb-tool-icon) center / contain no-repeat;
}
html[data-dsh-wb-icons="on"] [data-variant="bash"] [class*="hKdVjq_leading"] svg { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im03IDExIDItMi0yLTIiLz48cGF0aCBkPSJNMTEgMTNoNCIvPjxyZWN0IHdpZHRoPSIxOCIgaGVpZ2h0PSIxOCIgeD0iMyIgeT0iMyIgcng9IjIiIHJ5PSIyIi8+PC9zdmc+"); }
html[data-dsh-wb-icons="on"] [data-variant="read"] [class*="hKdVjq_leading"] svg { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik02IDIyYTIgMiAwIDAgMS0yLTJWNGEyIDIgMCAwIDEgMi0yaDhhMi40IDIuNCAwIDAgMSAxLjcwNC43MDZsMy41ODggMy41ODhBMi40IDIuNCAwIDAgMSAyMCA4djEyYTIgMiAwIDAgMS0yIDJ6Ii8+PHBhdGggZD0iTTE0IDJ2NWExIDEgMCAwIDAgMSAxaDUiLz48cGF0aCBkPSJNMTAgOUg4Ii8+PHBhdGggZD0iTTE2IDEzSDgiLz48cGF0aCBkPSJNMTYgMTdIOCIvPjwvc3ZnPg=="); }
html[data-dsh-wb-icons="on"] :is([data-variant="write"], [data-variant="edit"]) [class*="hKdVjq_leading"] svg { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMi42NTkgMjJIMThhMiAyIDAgMCAwIDItMlY4YTIuNCAyLjQgMCAwIDAtLjcwNi0xLjcwNmwtMy41ODgtMy41ODhBMi40IDIuNCAwIDAgMCAxNCAySDZhMiAyIDAgMCAwLTIgMnY5LjM0Ii8+PHBhdGggZD0iTTE0IDJ2NWExIDEgMCAwIDAgMSAxaDUiLz48cGF0aCBkPSJNMTAuMzc4IDEyLjYyMmExIDEgMCAwIDEgMyAzLjAwM0w4LjM2IDIwLjYzN2EyIDIgMCAwIDEtLjg1NC41MDZsLTIuODY3LjgzN2EuNS41IDAgMCAxLS42Mi0uNjJsLjgzNi0yLjg2OWEyIDIgMCAwIDEgLjUwNi0uODUzeiIvPjwvc3ZnPg=="); }
html[data-dsh-wb-icons="on"] [data-variant="search"] [class*="hKdVjq_leading"] svg { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0yMSAyMS00LjM0LTQuMzQiLz48Y2lyY2xlIGN4PSIxMSIgY3k9IjExIiByPSI4Ii8+PC9zdmc+"); }
html[data-dsh-wb-icons="on"] [data-variant="code"] [class*="hKdVjq_leading"] svg { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiAxOWg4Ii8+PHBhdGggZD0ibTQgMTcgNi02LTYtNiIvPjwvc3ZnPg=="); }
html[data-dsh-wb-icons="on"] [data-variant="others"] [class*="hKdVjq_leading"] svg { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMyA1aDgiLz48cGF0aCBkPSJNMTMgMTJoOCIvPjxwYXRoIGQ9Ik0xMyAxOWg4Ii8+PHBhdGggZD0ibTMgMTcgMiAyIDQtNCIvPjxyZWN0IHg9IjMiIHk9IjQiIHdpZHRoPSI2IiBoZWlnaHQ9IjYiIHJ4PSIxIi8+PC9zdmc+"); }
html[data-dsh-wb-icons="on"] :is([data-tool="web_search"], [data-tool="web_fetch"]) [class*="hKdVjq_leading"] svg { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjEwIi8+PHBhdGggZD0iTTEyIDJhMTQuNSAxNC41IDAgMCAwIDAgMjAgMTQuNSAxNC41IDAgMCAwIDAtMjAiLz48cGF0aCBkPSJNMiAxMmgyMCIvPjwvc3ZnPg=="); }
html[data-dsh-wb-icons="on"] [class*="GRgSLq_primary"] svg:not([class]):not(:has(rect)) { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjggNyAxNiAxNiI+PHBhdGggZmlsbD0iYmxhY2siIGQ9Ik0xNiAxOS4yMTA0QzE1LjU1MjkgMTkuMjEwNCAxNS4xMzQyIDE5LjQwNzQgMTQuMjk2OCAxOS44MDE1TDEyLjkzNjkgMjAuNDQxNUMxMi42NzY4IDIwLjU2MzkgMTIuNDI4MyAyMC42ODM1IDEyLjE5MTUgMjAuNzk3NUMxMC42Mzc1IDIxLjU0NTYgOS41ODggMjIuMDUwOCA5LjA2ODYgMjEuNTA1N0M4LjU0OTMgMjAuOTYwNSA5LjEwNDggMTkuOTM2NyA5LjkyNzMgMTguNDIwOEMxMC4wNTI3IDE4LjE4OTggMTAuMTg0MiAxNy45NDc0IDEwLjMxOTEgMTcuNjkzNUwxNC4yMzM4IDEwLjMyNDdDMTQuMzEzNyAxMC4xNzQzIDE0LjM4OTEgMTAuMDMgMTQuNDYxIDkuODkyNUMxNS4wMzE1IDguODAxOCAxNS4zODIxIDguMTMxNSAxNiA4LjEzMTVDMTYuNjE3OSA4LjEzMTUgMTYuOTY4NSA4LjgwMTggMTcuNTM5IDkuODkyNUMxNy42MTA5IDEwLjAzIDE3LjY4NjMgMTAuMTc0MyAxNy43NjYyIDEwLjMyNDdMMjEuNjgwOSAxNy42OTM1QzIxLjgxNTggMTcuOTQ3NCAyMS45NDczIDE4LjE4OTggMjIuMDcyNyAxOC40MjA4QzIyLjg5NTIgMTkuOTM2NyAyMy40NTA3IDIwLjk2MDUgMjIuOTMxNCAyMS41MDU3QzIyLjQxMiAyMi4wNTA4IDIxLjM2MjUgMjEuNTQ1NiAxOS44MDg1IDIwLjc5NzVDMTkuNTcxNyAyMC42ODM1IDE5LjMyMzIgMjAuNTYzOSAxOS4wNjMxIDIwLjQ0MTVMMTcuNzAzMiAxOS44MDE1QzE2Ljg2NTggMTkuNDA3NCAxNi40NDcxIDE5LjIxMDQgMTYgMTkuMjEwNFoiLz48L3N2Zz4="); }
html[data-dsh-wb-icons="on"] [data-sidebar-opener] + button svg { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiAzSDVhMiAyIDAgMCAwLTIgMnYxNGEyIDIgMCAwIDAgMiAyaDE0YTIgMiAwIDAgMCAyLTJ2LTciLz48cGF0aCBkPSJNMTguMzc1IDIuNjI1YTEgMSAwIDAgMSAzIDNsLTkuMDEzIDkuMDE0YTIgMiAwIDAgMS0uODUzLjUwNWwtMi44NzMuODRhLjUuNSAwIDAgMS0uNjItLjYybC44NC0yLjg3M2EyIDIgMCAwIDEgLjUwNi0uODUyeiIvPjwvc3ZnPg=="); }
/* ============ 34b. data-icon \u5168\u91CF\u56FE\u6807\u66FF\u6362 ============
   \u5BBF\u4E3B\u4EA7\u54C1\u56FE\u6807\u5168\u90E8\u7ECF ui-primitives sprite \u6E32\u67D3\uFF08<svg data-icon="dsw-icon-<\u540D>-<regular|medium>"><use href="#\u2026">\uFF09\uFF0C
   symbol id \u662F\u5BBF\u4E3B\u627F\u8BFA\u7684\u7A33\u5B9A\u951A\u70B9\uFF0C\u6BD4\u6563\u5217\u7C7B\u540D\u53EF\u9760\u3002\u8FD9\u91CC\u6309 data-icon \u9010\u4E2A\u628A\u56FE\u6807\u7F69\u6210
   WorkBuddy \u5B89\u88C5\u5305\u81EA\u5E26\u7684 lucide \u56FE\u6807\uFF08path/\u51E0\u4F55\u9010\u5B57\u63D0\u53D6\u81EA E:/WorkBuddy/resources/app.asar
   \u53CA .asar.unpacked \u7684 per-icon chunk\uFF0C24\xD724 stroke 2\uFF0C\u811A\u672C\u89C1 scripts/gen-wb-icons.mjs\uFF09\u3002
   \u5BBF\u4E3B\u539F\u751F <use> \u88AB display:none \u8BA9\u4F4D\uFF0Cmask + currentColor \u91CD\u753B\uFF0C\u660E\u6697\u81EA\u52A8\u8DDF\u6587\u5B57\u8272\uFF1B
   \u6CA1\u6709 lucide \u5BF9\u5E94\u7684\u56FE\u6807\u4E0D\u751F\u6210\u89C4\u5219\uFF0C\u4FDD\u6301\u539F\u751F\u3002\u5F00\u5173\u5173\u95ED\u65F6\u672C\u6BB5\u6574\u4F53 no-op\u3002 */
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-layers-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-layers-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMi44MyAyLjE4YTIgMiAwIDAgMC0xLjY2IDBMMi42IDYuMDhhMSAxIDAgMCAwIDAgMS44M2w4LjU4IDMuOTFhMiAyIDAgMCAwIDEuNjYgMGw4LjU4LTMuOWExIDEgMCAwIDAgMC0xLjgzeiIvPjxwYXRoIGQ9Ik0yIDEyYTEgMSAwIDAgMCAuNTguOTFsOC42IDMuOTFhMiAyIDAgMCAwIDEuNjUgMGw4LjU4LTMuOUExIDEgMCAwIDAgMjIgMTIiLz48cGF0aCBkPSJNMiAxN2ExIDEgMCAwIDAgLjU4LjkxbDguNiAzLjkxYTIgMiAwIDAgMCAxLjY1IDBsOC41OC0zLjlBMSAxIDAgMCAwIDIyIDE3Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-layers-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-layers-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-save-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-save-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xNS4yIDNhMiAyIDAgMCAxIDEuNC42bDMuOCAzLjhhMiAyIDAgMCAxIC42IDEuNFYxOWEyIDIgMCAwIDEtMiAySDVhMiAyIDAgMCAxLTItMlY1YTIgMiAwIDAgMSAyLTJ6Ii8+PHBhdGggZD0iTTE3IDIxdi03YTEgMSAwIDAgMC0xLTFIOGExIDEgMCAwIDAtMSAxdjciLz48cGF0aCBkPSJNNyAzdjRhMSAxIDAgMCAwIDEgMWg3Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-save-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-save-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-new-chat-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-new-chat-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yMiAxN2EyIDIgMCAwIDEtMiAySDYuODI4YTIgMiAwIDAgMC0xLjQxNC41ODZsLTIuMjAyIDIuMjAyQS43MS43MSAwIDAgMSAyIDIxLjI4NlY1YTIgMiAwIDAgMSAyLTJoMTZhMiAyIDAgMCAxIDIgMnoiLz48cGF0aCBkPSJNMTIgOHY2Ii8+PHBhdGggZD0iTTkgMTFoNiIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-new-chat-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-new-chat-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-search-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-search-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0yMSAyMS00LjM0LTQuMzQiLz48Y2lyY2xlIGN4PSIxMSIgY3k9IjExIiByPSI4Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-search-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-search-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-eye-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-eye-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yLjA2MiAxMi4zNDhhMSAxIDAgMCAxIDAtLjY5NiAxMC43NSAxMC43NSAwIDAgMSAxOS44NzYgMCAxIDEgMCAwIDEgMCAuNjk2IDEwLjc1IDEwLjc1IDAgMCAxLTE5Ljg3NiAwIi8+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMyIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-eye-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-eye-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-eye-off-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-eye-off-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMC43MzMgNS4wNzZhMTAuNzQ0IDEwLjc0NCAwIDAgMSAxMS4yMDUgNi41NzUgMSAxIDAgMCAxIDAgLjY5NiAxMC43NDcgMTAuNzQ3IDAgMCAxLTEuNDQ0IDIuNDkiLz48cGF0aCBkPSJNMTQuMDg0IDE0LjE1OGEzIDMgMCAwIDEtNC4yNDItNC4yNDIiLz48cGF0aCBkPSJNMTcuNDc5IDE3LjQ5OWExMC43NSAxMC43NSAwIDAgMS0xNS40MTctNS4xNTEgMSAxIDAgMCAxIDAtLjY5NiAxMC43NSAxMC43NSAwIDAgMSA0LjQ0Ni01LjE0MyIvPjxwYXRoIGQ9Im0yIDIgMjAgMjAiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-eye-off-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-eye-off-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-globe-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-globe-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjEwIi8+PHBhdGggZD0iTTEyIDJhMTQuNSAxNC41IDAgMCAwIDAgMjAgMTQuNSAxNC41IDAgMCAwIDAtMjAiLz48cGF0aCBkPSJNMiAxMmgyMCIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-globe-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-globe-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-settings-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-settings-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik05LjY3MSA0LjEzNmEyLjM0IDIuMzQgMCAwIDEgNC42NTkgMCAyLjM0IDIuMzQgMCAwIDAgMy4zMTkgMS45MTUgMi4zNCAyLjM0IDAgMCAxIDIuMzMgNC4wMzMgMi4zNCAyLjM0IDAgMCAwIDAgMy44MzEgMi4zNCAyLjM0IDAgMCAxLTIuMzMgNC4wMzMgMi4zNCAyLjM0IDAgMCAwLTMuMzE5IDEuOTE1IDIuMzQgMi4zNCAwIDAgMS00LjY1OSAwIDIuMzQgMi4zNCAwIDAgMC0zLjMyLTEuOTE1IDIuMzQgMi4zNCAwIDAgMS0yLjMzLTQuMDMzIDIuMzQgMi4zNCAwIDAgMCAwLTMuODMxQTIuMzQgMi4zNCAwIDAgMSA2LjM1IDYuMDUxYTIuMzQgMi4zNCAwIDAgMCAzLjMxOS0xLjkxNSIvPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjMiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-settings-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-settings-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-panel-left-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-panel-left-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHdpZHRoPSIxOCIgaGVpZ2h0PSIxOCIgeD0iMyIgeT0iMyIgcng9IjIiLz48cGF0aCBkPSJNOSAzdjE4Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-panel-left-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-panel-left-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-ellipsis-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-ellipsis-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjEiLz48Y2lyY2xlIGN4PSIxOSIgY3k9IjEyIiByPSIxIi8+PGNpcmNsZSBjeD0iNSIgY3k9IjEyIiByPSIxIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-ellipsis-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-ellipsis-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-plus-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-plus-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik01IDEyaDE0Ii8+PHBhdGggZD0iTTEyIDV2MTQiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-plus-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-plus-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-check-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-check-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yMCA2IDkgMTdsLTUtNSIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-check-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-check-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-branch-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-branch-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxsaW5lIHgxPSI2IiB4Mj0iNiIgeTE9IjMiIHkyPSIxNSIvPjxjaXJjbGUgY3g9IjE4IiBjeT0iNiIgcj0iMyIvPjxjaXJjbGUgY3g9IjYiIGN5PSIxOCIgcj0iMyIvPjxwYXRoIGQ9Ik0xOCA5YTkgOSAwIDAgMS05IDkiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-branch-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-branch-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-down-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-down-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im02IDkgNiA2IDYtNiIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-down-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-down-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-left-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-left-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0xNSAxOC02LTYgNi02Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-left-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-left-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-right-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-right-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im05IDE4IDYtNi02LTYiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-right-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-right-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-up-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-up-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0xOCAxNS02LTYtNiA2Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-up-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevron-up-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-triangle-right-fill-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-triangle-right-fill-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZD0iTTUgNWEyIDIgMCAwIDEgMy4wMDgtMS43MjhsMTEuOTk3IDYuOTk4YTIgMiAwIDAgMSAuMDAzIDMuNDU4bC0xMiA3QTIgMiAwIDAgMSA1IDE5eiIgZmlsbD0iYmxhY2siIHN0cm9rZT0ibm9uZSIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-triangle-right-fill-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-triangle-right-fill-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-close-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-close-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xOCA2IDYgMTgiLz48cGF0aCBkPSJtNiA2IDEyIDEyIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-close-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-close-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-close-fill-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-close-fill-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZD0iTTE4IDYgNiAxOCIgZmlsbD0iYmxhY2siIHN0cm9rZT0ibm9uZSIvPjxwYXRoIGQ9Im02IDYgMTIgMTIiIGZpbGw9ImJsYWNrIiBzdHJva2U9Im5vbmUiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-close-fill-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-close-fill-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-close-circle-fill-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-close-circle-fill-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiLz48cGF0aCBkPSJtMTUgOS02IDYiIGZpbGw9ImJsYWNrIiBzdHJva2U9Im5vbmUiLz48cGF0aCBkPSJtOSA5IDYgNiIgZmlsbD0iYmxhY2siIHN0cm9rZT0ibm9uZSIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-close-circle-fill-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-close-circle-fill-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-copy-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-copy-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHdpZHRoPSIxNCIgaGVpZ2h0PSIxNCIgeD0iOCIgeT0iOCIgcng9IjIiIHJ5PSIyIi8+PHBhdGggZD0iTTQgMTZjLTEuMSAwLTItLjktMi0yVjRjMC0xLjEuOS0yIDItMmgxMGMxLjEgMCAyIC45IDIgMiIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-copy-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-copy-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-refresh-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-refresh-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yMSAxMmE5IDkgMCAxIDEtOS05YzIuNTIgMCA0LjkzIDEgNi43NCAyLjc0TDIxIDgiLz48cGF0aCBkPSJNMjEgM3Y1aC01Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-refresh-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-refresh-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-like-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-like-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xNSA1Ljg4IDE0IDEwaDUuODNhMiAyIDAgMCAxIDEuOTIgMi41NmwtMi4zMyA4QTIgMiAwIDAgMSAxNy41IDIySDRhMiAyIDAgMCAxLTItMnYtOGEyIDIgMCAwIDEgMi0yaDIuNzZhMiAyIDAgMCAwIDEuNzktMS4xMUwxMiAyYTMuMTMgMy4xMyAwIDAgMSAzIDMuODhaIi8+PHBhdGggZD0iTTcgMTB2MTIiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-like-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-like-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-like-fill-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-like-fill-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZD0iTTE1IDUuODggMTQgMTBoNS44M2EyIDIgMCAwIDEgMS45MiAyLjU2bC0yLjMzIDhBMiAyIDAgMCAxIDE3LjUgMjJINGEyIDIgMCAwIDEtMi0ydi04YTIgMiAwIDAgMSAyLTJoMi43NmEyIDIgMCAwIDAgMS43OS0xLjExTDEyIDJhMy4xMyAzLjEzIDAgMCAxIDMgMy44OFoiIGZpbGw9ImJsYWNrIiBzdHJva2U9Im5vbmUiLz48cGF0aCBkPSJNNyAxMHYxMiIgZmlsbD0iYmxhY2siIHN0cm9rZT0ibm9uZSIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-like-fill-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-like-fill-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-dislike-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-dislike-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik05IDE4LjEyIDEwIDE0SDQuMTdhMiAyIDAgMCAxLTEuOTItMi41NmwyLjMzLThBMiAyIDAgMCAxIDYuNSAySDIwYTIgMiAwIDAgMSAyIDJ2OGEyIDIgMCAwIDEtMiAyaC0yLjc2YTIgMiAwIDAgMC0xLjc5IDEuMTFMMTIgMjJhMy4xMyAzLjEzIDAgMCAxLTMtMy44OFoiLz48cGF0aCBkPSJNMTcgMTRWMiIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-dislike-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-dislike-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-dislike-fill-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-dislike-fill-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZD0iTTkgMTguMTIgMTAgMTRINC4xN2EyIDIgMCAwIDEtMS45Mi0yLjU2bDIuMzMtOEEyIDIgMCAwIDEgNi41IDJIMjBhMiAyIDAgMCAxIDIgMnY4YTIgMiAwIDAgMS0yIDJoLTIuNzZhMiAyIDAgMCAwLTEuNzkgMS4xMUwxMiAyMmEzLjEzIDMuMTMgMCAwIDEtMy0zLjg4WiIgZmlsbD0iYmxhY2siIHN0cm9rZT0ibm9uZSIvPjxwYXRoIGQ9Ik0xNyAxNFYyIiBmaWxsPSJibGFjayIgc3Ryb2tlPSJub25lIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-dislike-fill-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-dislike-fill-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-share-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-share-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiAydjEzIi8+PHBhdGggZD0ibTE2IDYtNC00LTQgNCIvPjxwYXRoIGQ9Ik00IDEydjhhMiAyIDAgMCAwIDIgMmgxMmEyIDIgMCAwIDAgMi0ydi04Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-share-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-share-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-deliver-doc-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-deliver-doc-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik02IDIyYTIgMiAwIDAgMS0yLTJWNGEyIDIgMCAwIDEgMi0yaDhhMi40IDIuNCAwIDAgMSAxLjcwNC43MDZsMy41ODggMy41ODhBMi40IDIuNCAwIDAgMSAyMCA4djEyYTIgMiAwIDAgMS0yIDJ6Ii8+PHBhdGggZD0iTTE0IDJ2NWExIDEgMCAwIDAgMSAxaDUiLz48cGF0aCBkPSJNMTAgOUg4Ii8+PHBhdGggZD0iTTE2IDEzSDgiLz48cGF0aCBkPSJNMTYgMTdIOCIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-deliver-doc-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-deliver-doc-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-edit-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-edit-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yMS4xNzQgNi44MTJhMSAxIDAgMCAwLTMuOTg2LTMuOTg3TDMuODQyIDE2LjE3NGEyIDIgMCAwIDAtLjUuODNsLTEuMzIxIDQuMzUyYS41LjUgMCAwIDAgLjYyMy42MjJsNC4zNTMtMS4zMmEyIDIgMCAwIDAgLjgzLS40OTd6Ii8+PHBhdGggZD0ibTE1IDUgNCA0Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-edit-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-edit-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-think-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-think-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiAxOFY1Ii8+PHBhdGggZD0iTTE1IDEzYTQuMTcgNC4xNyAwIDAgMS0zLTQgNC4xNyA0LjE3IDAgMCAxLTMgNCIvPjxwYXRoIGQ9Ik0xNy41OTggNi41QTMgMyAwIDEgMCAxMiA1YTMgMyAwIDEgMC01LjU5OCAxLjUiLz48cGF0aCBkPSJNMTcuOTk3IDUuMTI1YTQgNCAwIDAgMSAyLjUyNiA1Ljc3Ii8+PHBhdGggZD0iTTE4IDE4YTQgNCAwIDAgMCAyLTcuNDY0Ii8+PHBhdGggZD0iTTE5Ljk2NyAxNy40ODNBNCA0IDAgMSAxIDEyIDE4YTQgNCAwIDEgMS03Ljk2Ny0uNTE3Ii8+PHBhdGggZD0iTTYgMThhNCA0IDAgMCAxLTItNy40NjQiLz48cGF0aCBkPSJNNi4wMDMgNS4xMjVhNCA0IDAgMCAwLTIuNTI2IDUuNzciLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-think-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-think-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-agent-preset-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-agent-preset-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiA4VjRIOCIvPjxyZWN0IHdpZHRoPSIxNiIgaGVpZ2h0PSIxMiIgeD0iNCIgeT0iOCIgcng9IjIiLz48cGF0aCBkPSJNMiAxNGgyIi8+PHBhdGggZD0iTTIwIDE0aDIiLz48cGF0aCBkPSJNMTUgMTN2MiIvPjxwYXRoIGQ9Ik05IDEzdjIiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-agent-preset-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-agent-preset-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-browse-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-browse-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHg9IjIiIHk9IjQiIHdpZHRoPSIyMCIgaGVpZ2h0PSIxNiIgcng9IjIiLz48cGF0aCBkPSJNMTAgNHY0Ii8+PHBhdGggZD0iTTIgOGgyMCIvPjxwYXRoIGQ9Ik02IDR2NCIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-browse-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-browse-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-link-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-link-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMCAxM2E1IDUgMCAwIDAgNy41NC41NGwzLTNhNSA1IDAgMCAwLTcuMDctNy4wN2wtMS43MiAxLjcxIi8+PHBhdGggZD0iTTE0IDExYTUgNSAwIDAgMC03LjU0LS41NGwtMyAzYTUgNSAwIDAgMCA3LjA3IDcuMDdsMS43MS0xLjcxIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-link-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-link-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-right-up-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-right-up-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik03IDdoMTB2MTAiLz48cGF0aCBkPSJNNyAxNyAxNyA3Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-right-up-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-right-up-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-enhance-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-enhance-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMS4wMTcgMi44MTRhMSAxIDAgMCAxIDEuOTY2IDBsMS4wNTEgNS41NThhMiAyIDAgMCAwIDEuNTk0IDEuNTk0bDUuNTU4IDEuMDUxYTEgMSAwIDAgMSAwIDEuOTY2bC01LjU1OCAxLjA1MWEyIDIgMCAwIDAtMS41OTQgMS41OTRsLTEuMDUxIDUuNTU4YTEgMSAwIDAgMS0xLjk2NiAwbC0xLjA1MS01LjU1OGEyIDIgMCAwIDAtMS41OTQtMS41OTRsLTUuNTU4LTEuMDUxYTEgMSAwIDAgMSAwLTEuOTY2bDUuNTU4LTEuMDUxYTIgMiAwIDAgMCAxLjU5NC0xLjU5NHoiLz48cGF0aCBkPSJNMjAgMnY0Ii8+PHBhdGggZD0iTTIyIDRoLTQiLz48Y2lyY2xlIGN4PSI0IiBjeT0iMjAiIHI9IjIiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-enhance-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-enhance-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-trash-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-trash-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMCAxMXY2Ii8+PHBhdGggZD0iTTE0IDExdjYiLz48cGF0aCBkPSJNMTkgNnYxNGEyIDIgMCAwIDEtMiAySDdhMiAyIDAgMCAxLTItMlY2Ii8+PHBhdGggZD0iTTMgNmgxOCIvPjxwYXRoIGQ9Ik04IDZWNGEyIDIgMCAwIDEgMi0yaDRhMiAyIDAgMCAxIDIgMnYyIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-trash-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-trash-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-warning-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-warning-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjEwIi8+PGxpbmUgeDE9IjEyIiB4Mj0iMTIiIHkxPSI4IiB5Mj0iMTIiLz48bGluZSB4MT0iMTIiIHgyPSIxMi4wMSIgeTE9IjE2IiB5Mj0iMTYiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-warning-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-warning-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-check-circle-fill-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-check-circle-fill-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiLz48cGF0aCBkPSJtOSAxMiAyIDIgNC00IiBmaWxsPSJibGFjayIgc3Ryb2tlPSJub25lIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-check-circle-fill-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-check-circle-fill-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-check-circle-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-check-circle-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjEwIi8+PHBhdGggZD0ibTkgMTIgMiAyIDQtNCIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-check-circle-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-check-circle-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-warning-triangle-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-warning-triangle-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0yMS43MyAxOC04LTE0YTIgMiAwIDAgMC0zLjQ4IDBsLTggMTRBMiAyIDAgMCAwIDQgMjFoMTZhMiAyIDAgMCAwIDEuNzMtMyIvPjxwYXRoIGQ9Ik0xMiA5djQiLz48cGF0aCBkPSJNMTIgMTdoLjAxIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-warning-triangle-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-warning-triangle-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-user-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-user-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xOSAyMXYtMmE0IDQgMCAwIDAtNC00SDlhNCA0IDAgMCAwLTQgNHYyIi8+PGNpcmNsZSBjeD0iMTIiIGN5PSI3IiByPSI0Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-user-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-user-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-users-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-users-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xNiAyMXYtMmE0IDQgMCAwIDAtNC00SDZhNCA0IDAgMCAwLTQgNHYyIi8+PHBhdGggZD0iTTE2IDMuMTI4YTQgNCAwIDAgMSAwIDcuNzQ0Ii8+PHBhdGggZD0iTTIyIDIxdi0yYTQgNCAwIDAgMC0zLTMuODciLz48Y2lyY2xlIGN4PSI5IiBjeT0iNyIgcj0iNCIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-users-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-users-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-paper-plane-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-paper-plane-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiAyIDQgMjJsOC00IDggNFoiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-paper-plane-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-paper-plane-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-stop-fill-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-stop-fill-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHJlY3Qgd2lkdGg9IjE4IiBoZWlnaHQ9IjE4IiB4PSIzIiB5PSIzIiByeD0iMiIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-stop-fill-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-stop-fill-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-paperclip-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-paperclip-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0xNiA2LTguNDE0IDguNTg2YTIgMiAwIDAgMCAyLjgyOSAyLjgyOWw4LjQxNC04LjU4NmE0IDQgMCAxIDAtNS42NTctNS42NTdsLTguMzc5IDguNTUxYTYgNiAwIDEgMCA4LjQ4NSA4LjQ4NWw4LjM3OS04LjU1MSIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-paperclip-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-paperclip-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-loading-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-loading-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yMiAxMmExIDEgMCAwIDEtMTAgMCAxIDEgMCAwIDAtMTAgMCIvPjxwYXRoIGQ9Ik03IDIwLjdhMSAxIDAgMSAxIDUtOC43IDEgMSAwIDEgMCA1LTguNiIvPjxwYXRoIGQ9Ik03IDMuM2ExIDEgMCAxIDEgNSA4LjYgMSAxIDAgMSAwIDUgOC42Ii8+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-loading-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-loading-outline-medium"] > use { display: none; }
/* \u4F1A\u8BDD\u5217\u8868\u884C\u9996\u7684\u8FD0\u884C\u4E2D\u52A0\u8F7D\uFF1A\u5BBF\u4E3B StateDot \u662F\u7EAF CSS \u5706\u73AF\uFF08span[data-state="ongoing"]\uFF0C
   \u65E0 data-icon\uFF0C\u56FE\u6807\u6620\u5C04\u591F\u4E0D\u7740\uFF09\u3002\u98CE\u8F66 mask \u7F69\u5728\u8F6C\u5B50\u4E0A\u3001\u968F\u5BBF\u4E3B 1.5s \u65CB\u8F6C\u52A8\u753B\u4E00\u8D77\u8F6C\uFF0C
   \u8F68\u9053\u4E0E\u4E24\u7AEF\u547C\u5438\u5F27\u7247\u85CF\u6389\u3002\u53EA\u653E\u884C\u4F1A\u8BDD\u884C\uFF08data-row-key="session:"\uFF09\uFF0C\u7EC8\u7AEF\u5757\u7B49\u5176\u4ED6
   StateDot \u4FDD\u6301\u539F\u6837\u3002 */
html[data-dsh-wb-icons="on"] [data-row-key^="session:"] span[data-state="ongoing"] > span:first-child,
html[data-dsh-wb-icons="on"] [data-row-key^="session:"] span[data-state="ongoing"] > span:last-child > span { display: none; }
html[data-dsh-wb-icons="on"] [data-row-key^="session:"] span[data-state="ongoing"] > span:last-child { background-color: var(--wb-control-on, var(--wb-pets-fallback-control-on)); -webkit-mask: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yMiAxMmExIDEgMCAwIDEtMTAgMCAxIDEgMCAwIDAtMTAgMCIvPjxwYXRoIGQ9Ik03IDIwLjdhMSAxIDAgMSAxIDUtOC43IDEgMSAwIDEgMCA1LTguNiIvPjxwYXRoIGQ9Ik03IDMuM2ExIDEgMCAxIDEgNSA4LjYgMSAxIDAgMSAwIDUgOC42Ii8+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiLz48L3N2Zz4=") center / contain no-repeat; mask: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yMiAxMmExIDEgMCAwIDEtMTAgMCAxIDEgMCAwIDAtMTAgMCIvPjxwYXRoIGQ9Ik03IDIwLjdhMSAxIDAgMSAxIDUtOC43IDEgMSAwIDEgMCA1LTguNiIvPjxwYXRoIGQ9Ik03IDMuM2ExIDEgMCAxIDEgNSA4LjYgMSAxIDAgMSAwIDUgOC42Ii8+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiLz48L3N2Zz4=") center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-download-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-download-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiAxNVYzIi8+PHBhdGggZD0iTTIxIDE1djRhMiAyIDAgMCAxLTIgMkg1YTIgMiAwIDAgMS0yLTJ2LTQiLz48cGF0aCBkPSJtNyAxMCA1IDUgNS01Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-download-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-download-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-upload-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-upload-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiAzdjEyIi8+PHBhdGggZD0ibTE3IDgtNS01LTUgNSIvPjxwYXRoIGQ9Ik0yMSAxNXY0YTIgMiAwIDAgMS0yIDJINWEyIDIgMCAwIDEtMi0ydi00Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-upload-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-upload-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-play-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-play-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik01IDVhMiAyIDAgMCAxIDMuMDA4LTEuNzI4bDExLjk5NyA2Ljk5OGEyIDIgMCAwIDEgLjAwMyAzLjQ1OGwtMTIgN0EyIDIgMCAwIDEgNSAxOXoiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-play-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-play-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-pause-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-pause-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHg9IjE0IiB5PSIzIiB3aWR0aD0iNSIgaGVpZ2h0PSIxOCIgcng9IjEiLz48cmVjdCB4PSI1IiB5PSIzIiB3aWR0aD0iNSIgaGVpZ2h0PSIxOCIgcng9IjEiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-pause-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-pause-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-fullscreen-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-fullscreen-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik04IDNINWEyIDIgMCAwIDAtMiAydjMiLz48cGF0aCBkPSJNMjEgOFY1YTIgMiAwIDAgMC0yLTJoLTMiLz48cGF0aCBkPSJNMyAxNnYzYTIgMiAwIDAgMCAyIDJoMyIvPjxwYXRoIGQ9Ik0xNiAyMWgzYTIgMiAwIDAgMCAyLTJ2LTMiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-fullscreen-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-fullscreen-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-code-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-code-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0xNiAxOCA2LTYtNi02Ii8+PHBhdGggZD0ibTggNi02IDYgNiA2Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-code-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-code-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-cordis-plugin-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-cordis-plugin-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xNS4zOSA0LjM5YTEgMSAwIDAgMCAxLjY4LS40NzQgMi41IDIuNSAwIDEgMSAzLjAxNCAzLjAxNSAxIDEgMCAwIDAtLjQ3NCAxLjY4bDEuNjgzIDEuNjgyYTIuNDE0IDIuNDE0IDAgMCAxIDAgMy40MTRMMTkuNjEgMTUuMzlhMSAxIDAgMCAxLTEuNjgtLjQ3NCAyLjUgMi41IDAgMSAwLTMuMDE0IDMuMDE1IDEgMSAwIDAgMSAuNDc0IDEuNjhsLTEuNjgzIDEuNjgyYTIuNDE0IDIuNDE0IDAgMCAxLTMuNDE0IDBMOC42MSAxOS42MWExIDEgMCAwIDAtMS42OC40NzQgMi41IDIuNSAwIDEgMS0zLjAxNC0zLjAxNSAxIDEgMCAwIDAgLjQ3NC0xLjY4bC0xLjY4My0xLjY4MmEyLjQxNCAyLjQxNCAwIDAgMSAwLTMuNDE0TDQuMzkgOC42MWExIDEgMCAwIDEgMS42OC40NzQgMi41IDIuNSAwIDEgMCAzLjAxNC0zLjAxNSAxIDEgMCAwIDEtLjQ3NC0xLjY4bDEuNjgzLTEuNjgyYTIuNDE0IDIuNDE0IDAgMCAxIDMuNDE0IDB6Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-cordis-plugin-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-cordis-plugin-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-api-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-api-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xOCAxNi45OGgtNS45OWMtMS4xIDAtMS45NS45NC0yLjQ4IDEuOUE0IDQgMCAwIDEgMiAxN2MuMDEtLjcuMi0xLjQuNTctMiIvPjxwYXRoIGQ9Im02IDE3IDMuMTMtNS43OGMuNTMtLjk3LjEtMi4xOC0uNS0zLjFhNCA0IDAgMSAxIDYuODktNC4wNiIvPjxwYXRoIGQ9Im0xMiA2IDMuMTMgNS43M0MxNS42NiAxMi43IDE2LjkgMTMgMTggMTNhNCA0IDAgMCAxIDAgOCIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-api-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-api-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-personalization-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-personalization-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMCA1SDMiLz48cGF0aCBkPSJNMTIgMTlIMyIvPjxwYXRoIGQ9Ik0xNCAzdjQiLz48cGF0aCBkPSJNMTYgMTd2NCIvPjxwYXRoIGQ9Ik0yMSAxMmgtOSIvPjxwYXRoIGQ9Ik0yMSAxOWgtNSIvPjxwYXRoIGQ9Ik0yMSA1aC03Ii8+PHBhdGggZD0iTTggMTB2NCIvPjxwYXRoIGQ9Ik04IDEySDMiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-personalization-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-personalization-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-project-add-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-project-add-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiAxMHY2Ii8+PHBhdGggZD0iTTkgMTNoNiIvPjxwYXRoIGQ9Ik0yMCAyMGEyIDIgMCAwIDAgMi0yVjhhMiAyIDAgMCAwLTItMmgtNy45YTIgMiAwIDAgMS0xLjY5LS45TDkuNiAzLjlBMiAyIDAgMCAwIDcuOTMgM0g0YTIgMiAwIDAgMC0yIDJ2MTNhMiAyIDAgMCAwIDIgMloiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-project-add-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-project-add-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-folder-open-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-folder-open-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im02IDE0IDEuNS0yLjlBMiAyIDAgMCAxIDkuMjQgMTBIMjBhMiAyIDAgMCAxIDEuOTQgMi41bC0xLjU0IDZhMiAyIDAgMCAxLTEuOTUgMS41SDRhMiAyIDAgMCAxLTItMlY1YTIgMiAwIDAgMSAyLTJoMy45YTIgMiAwIDAgMSAxLjY5LjlsLjgxIDEuMmEyIDIgMCAwIDAgMS42Ny45SDE4YTIgMiAwIDAgMSAyIDJ2MiIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-folder-open-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-folder-open-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-folder-open-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-folder-open-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im02IDE0IDEuNS0yLjlBMiAyIDAgMCAxIDkuMjQgMTBIMjBhMiAyIDAgMCAxIDEuOTQgMi41bC0xLjU0IDZhMiAyIDAgMCAxLTEuOTUgMS41SDRhMiAyIDAgMCAxLTItMlY1YTIgMiAwIDAgMSAyLTJoMy45YTIgMiAwIDAgMSAxLjY5LjlsLjgxIDEuMmEyIDIgMCAwIDAgMS42Ny45SDE4YTIgMiAwIDAgMSAyIDJ2MiIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-folder-open-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-folder-open-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-folder-close-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-folder-close-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yMCAyMGEyIDIgMCAwIDAgMi0yVjhhMiAyIDAgMCAwLTItMmgtNy45YTIgMiAwIDAgMS0xLjY5LS45TDkuNiAzLjlBMiAyIDAgMCAwIDcuOTMgM0g0YTIgMiAwIDAgMC0yIDJ2MTNhMiAyIDAgMCAwIDIgMloiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-folder-close-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-folder-close-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-light-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-light-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjQiLz48cGF0aCBkPSJNMTIgMnYyIi8+PHBhdGggZD0iTTEyIDIwdjIiLz48cGF0aCBkPSJtNC45MyA0LjkzIDEuNDEgMS40MSIvPjxwYXRoIGQ9Im0xNy42NiAxNy42NiAxLjQxIDEuNDEiLz48cGF0aCBkPSJNMiAxMmgyIi8+PHBhdGggZD0iTTIwIDEyaDIiLz48cGF0aCBkPSJtNi4zNCAxNy42Ni0xLjQxIDEuNDEiLz48cGF0aCBkPSJtMTkuMDcgNC45My0xLjQxIDEuNDEiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-light-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-light-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-dark-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-dark-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yMC45ODUgMTIuNDg2YTkgOSAwIDEgMS05LjQ3My05LjQ3MmMuNDA1LS4wMjIuNjE3LjQ2LjQwMi44MDNhNiA2IDAgMCAwIDguMjY4IDguMjY4Yy4zNDQtLjIxNS44MjUtLjAwNC44MDMuNDAxIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-dark-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-dark-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-followsystem-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-followsystem-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHdpZHRoPSIyMCIgaGVpZ2h0PSIxNCIgeD0iMiIgeT0iMyIgcng9IjIiLz48bGluZSB4MT0iOCIgeDI9IjE2IiB5MT0iMjEiIHkyPSIyMSIvPjxsaW5lIHgxPSIxMiIgeDI9IjEyIiB5MT0iMTciIHkyPSIyMSIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-followsystem-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-followsystem-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-data-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-data-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxsaW5lIHgxPSIyMiIgeDI9IjIiIHkxPSIxMiIgeTI9IjEyIi8+PHBhdGggZD0iTTUuNDUgNS4xMSAyIDEydjZhMiAyIDAgMCAwIDIgMmgxNmEyIDIgMCAwIDAgMi0ydi02bC0zLjQ1LTYuODlBMiAyIDAgMCAwIDE2Ljc2IDRINy4yNGEyIDIgMCAwIDAtMS43OSAxLjExeiIvPjxsaW5lIHgxPSI2IiB4Mj0iNi4wMSIgeTE9IjE2IiB5Mj0iMTYiLz48bGluZSB4MT0iMTAiIHgyPSIxMC4wMSIgeTE9IjE2IiB5Mj0iMTYiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-data-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-data-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-database-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-database-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxlbGxpcHNlIGN4PSIxMiIgY3k9IjUiIHJ4PSI5IiByeT0iMyIvPjxwYXRoIGQ9Ik0zIDVWMTlBOSAzIDAgMCAwIDIxIDE5VjUiLz48cGF0aCBkPSJNMyAxMkE5IDMgMCAwIDAgMjEgMTIiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-database-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-database-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-clock-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-clock-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiA2djZsNCAyIi8+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-clock-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-clock-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-alarm-clock-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-alarm-clock-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTMiIHI9IjgiLz48cGF0aCBkPSJNMTIgOXY0bDIgMiIvPjxwYXRoIGQ9Ik01IDMgMiA2Ii8+PHBhdGggZD0ibTIyIDYtMy0zIi8+PHBhdGggZD0iTTYuMzggMTguNyA0IDIxIi8+PHBhdGggZD0iTTE3LjY0IDE4LjY3IDIwIDIxIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-alarm-clock-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-alarm-clock-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-gauge-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-gauge-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0xMiAxNCA0LTQiLz48cGF0aCBkPSJNMy4zNCAxOWExMCAxMCAwIDEgMSAxNy4zMiAwIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-gauge-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-gauge-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-send-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-send-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiAyIDQgMjJsOC00IDggNFoiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-send-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-send-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-queue-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-queue-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMSA1aDEwIi8+PHBhdGggZD0iTTExIDEyaDEwIi8+PHBhdGggZD0iTTExIDE5aDEwIi8+PHBhdGggZD0iTTQgNGgxdjUiLz48cGF0aCBkPSJNNCA5aDIiLz48cGF0aCBkPSJNNi41IDIwSDMuNGMwLTEgMi42LTEuOTI1IDIuNi0zLjVhMS41IDEuNSAwIDAgMC0yLjYtMS4wMiIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-queue-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-queue-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-checklist-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-checklist-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMyA1aDgiLz48cGF0aCBkPSJNMTMgMTJoOCIvPjxwYXRoIGQ9Ik0xMyAxOWg4Ii8+PHBhdGggZD0ibTMgMTcgMiAyIDQtNCIvPjxwYXRoIGQ9Im0zIDcgMiAyIDQtNCIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-checklist-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-checklist-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-list-pen-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-list-pen-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMy40IDJINmEyIDIgMCAwIDAtMiAydjE2YTIgMiAwIDAgMCAyIDJoMTJhMiAyIDAgMCAwIDItMnYtNy40Ii8+PHBhdGggZD0iTTIgNmg0Ii8+PHBhdGggZD0iTTIgMTBoNCIvPjxwYXRoIGQ9Ik0yIDE0aDQiLz48cGF0aCBkPSJNMiAxOGg0Ii8+PHBhdGggZD0iTTIxLjM3OCA1LjYyNmExIDEgMCAxIDAtMy4wMDQtMy4wMDRsLTUuMDEgNS4wMTJhMiAyIDAgMCAwLS41MDYuODU0bC0uODM3IDIuODdhLjUuNSAwIDAgMCAuNjIuNjJsMi44Ny0uODM3YTIgMiAwIDAgMCAuODU0LS41MDZ6Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-list-pen-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-list-pen-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-goal-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-goal-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjEwIi8+PGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iNiIvPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjIiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-goal-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-goal-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-inspect-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-inspect-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0zIDdWNWEyIDIgMCAwIDEgMi0yaDIiLz48cGF0aCBkPSJNMTcgM2gyYTIgMiAwIDAgMSAyIDJ2MiIvPjxwYXRoIGQ9Ik0yMSAxN3YyYTIgMiAwIDAgMS0yIDJoLTIiLz48cGF0aCBkPSJNNyAyMUg1YTIgMiAwIDAgMS0yLTJ2LTIiLz48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSIzIi8+PHBhdGggZD0ibTE2IDE2LTEuOS0xLjkiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-inspect-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-inspect-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-skill-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-skill-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik04LjMgMTBhLjcuNyAwIDAgMS0uNjI2LTEuMDc5TDExLjQgM2EuNy43IDAgMCAxIDEuMTk4LS4wNDNMMTYuMyA4LjlhLjcuNyAwIDAgMS0uNTcyIDEuMVoiLz48cmVjdCB4PSIzIiB5PSIxNCIgd2lkdGg9IjciIGhlaWdodD0iNyIgcng9IjEiLz48Y2lyY2xlIGN4PSIxNy41IiBjeT0iMTcuNSIgcj0iMy41Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-skill-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-skill-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-question-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-question-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjEwIi8+PHBhdGggZD0iTTkuMDkgOWEzIDMgMCAwIDEgNS44MyAxYzAgMi0zIDMtMyAzIi8+PHBhdGggZD0iTTEyIDE3aC4wMSIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-question-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-question-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-info-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-info-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjEwIi8+PHBhdGggZD0iTTEyIDE2di00Ii8+PHBhdGggZD0iTTEyIDhoLjAxIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-info-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-info-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-plugin-pinwheel-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-plugin-pinwheel-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xNS4zOSA0LjM5YTEgMSAwIDAgMCAxLjY4LS40NzQgMi41IDIuNSAwIDEgMSAzLjAxNCAzLjAxNSAxIDEgMCAwIDAtLjQ3NCAxLjY4bDEuNjgzIDEuNjgyYTIuNDE0IDIuNDE0IDAgMCAxIDAgMy40MTRMMTkuNjEgMTUuMzlhMSAxIDAgMCAxLTEuNjgtLjQ3NCAyLjUgMi41IDAgMSAwLTMuMDE0IDMuMDE1IDEgMSAwIDAgMSAuNDc0IDEuNjhsLTEuNjgzIDEuNjgyYTIuNDE0IDIuNDE0IDAgMCAxLTMuNDE0IDBMOC42MSAxOS42MWExIDEgMCAwIDAtMS42OC40NzQgMi41IDIuNSAwIDEgMS0zLjAxNC0zLjAxNSAxIDEgMCAwIDAgLjQ3NC0xLjY4bC0xLjY4My0xLjY4MmEyLjQxNCAyLjQxNCAwIDAgMSAwLTMuNDE0TDQuMzkgOC42MWExIDEgMCAwIDEgMS42OC40NzQgMi41IDIuNSAwIDEgMCAzLjAxNC0zLjAxNSAxIDEgMCAwIDEtLjQ3NC0xLjY4bDEuNjgzLTEuNjgyYTIuNDE0IDIuNDE0IDAgMCAxIDMuNDE0IDB6Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-plugin-pinwheel-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-plugin-pinwheel-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-archive-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-archive-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHdpZHRoPSIyMCIgaGVpZ2h0PSI1IiB4PSIyIiB5PSIzIiByeD0iMSIvPjxwYXRoIGQ9Ik00IDh2MTFhMiAyIDAgMCAwIDIgMmgxMmEyIDIgMCAwIDAgMi0yVjgiLz48cGF0aCBkPSJNMTAgMTJoNCIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-archive-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-archive-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-unarchive-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-unarchive-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHdpZHRoPSIyMCIgaGVpZ2h0PSI1IiB4PSIyIiB5PSIzIiByeD0iMSIvPjxwYXRoIGQ9Ik00IDh2MTFhMiAyIDAgMCAwIDIgMmgyIi8+PHBhdGggZD0iTTIwIDh2MTFhMiAyIDAgMCAxLTIgMmgtMiIvPjxwYXRoIGQ9Im05IDE1IDMtMyAzIDMiLz48cGF0aCBkPSJNMTIgMTJ2OSIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-unarchive-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-unarchive-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-archive-off-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-archive-off-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHdpZHRoPSIyMCIgaGVpZ2h0PSI1IiB4PSIyIiB5PSIzIiByeD0iMSIvPjxwYXRoIGQ9Ik00IDh2MTFhMiAyIDAgMCAwIDIgMmgxMmEyIDIgMCAwIDAgMi0yVjgiLz48cGF0aCBkPSJtOS41IDE3IDUtNSIvPjxwYXRoIGQ9Im05LjUgMTIgNSA1Ii8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-archive-off-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-archive-off-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-archive-check-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-archive-check-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHdpZHRoPSIyMCIgaGVpZ2h0PSI1IiB4PSIyIiB5PSIzIiByeD0iMSIvPjxwYXRoIGQ9Ik00IDh2MTFhMiAyIDAgMCAwIDIgMmgxMmEyIDIgMCAwIDAgMi0yVjgiLz48cGF0aCBkPSJNMTAgMTJoNCIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-archive-check-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-archive-check-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-wrap-lines-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-wrap-lines-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0xNiAxNi0zIDMgMyAzIi8+PHBhdGggZD0iTTMgMTJoMTQuNWExIDEgMCAwIDEgMCA3SDEzIi8+PHBhdGggZD0iTTMgMTloNiIvPjxwYXRoIGQ9Ik0zIDVoMTgiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-wrap-lines-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-wrap-lines-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-nowrap-fill-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-nowrap-fill-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0xNiAxNi0zIDMgMyAzIi8+PHBhdGggZD0iTTMgMTJoMTQuNWExIDEgMCAwIDEgMCA3SDEzIi8+PHBhdGggZD0iTTMgMTloNiIvPjxwYXRoIGQ9Ik0zIDVoMTgiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-nowrap-fill-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-nowrap-fill-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-wrap-fill-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-wrap-fill-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0xNiAxNi0zIDMgMyAzIi8+PHBhdGggZD0iTTMgMTJoMTQuNWExIDEgMCAwIDEgMCA3SDEzIi8+PHBhdGggZD0iTTMgMTloNiIvPjxwYXRoIGQ9Ik0zIDVoMTgiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-wrap-fill-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-wrap-fill-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-compare-split-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-compare-split-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHdpZHRoPSIxOCIgaGVpZ2h0PSIxOCIgeD0iMyIgeT0iMyIgcng9IjIiLz48cGF0aCBkPSJNMTIgM3YxOCIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-compare-split-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-compare-split-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-plan-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-plan-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMCA2aDgiLz48cGF0aCBkPSJNMTIgMTZoNiIvPjxwYXRoIGQ9Ik0zIDN2MTZhMiAyIDAgMCAwIDIgMmgxNiIvPjxwYXRoIGQ9Ik04IDExaDciLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-plan-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-plan-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-compact-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-compact-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0xNSAxNSA2IDZtLTYtNnY0LjhtMC00LjhoNC44Ii8+PHBhdGggZD0iTTkgMTkuOFYxNW0wIDBINC4yTTkgMTVsLTYgNiIvPjxwYXRoIGQ9Ik0xNSA0LjJWOW0wIDBoNC44TTE1IDlsNi02Ii8+PHBhdGggZD0iTTkgNC4yVjltMCAwSDQuMk05IDkgMyAzIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-compact-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-compact-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-shield-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-shield-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yMCAxM2MwIDUtMy41IDcuNS03LjY2IDguOTVhMSAxIDAgMCAxLS42Ny0uMDFDNy41IDIwLjUgNCAxOCA0IDEzVjZhMSAxIDAgMCAxIDEtMWMyIDAgNC41LTEuMiA2LjI0LTIuNzJhMS4xNyAxLjE3IDAgMCAxIDEuNTIgMEMxNC41MSAzLjgxIDE3IDUgMTkgNWExIDEgMCAwIDEgMSAxeiIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-shield-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-shield-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-pin-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-pin-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiAxN3Y1Ii8+PHBhdGggZD0iTTkgMTAuNzZhMiAyIDAgMCAxLTEuMTEgMS43OWwtMS43OC45QTIgMiAwIDAgMCA1IDE1LjI0VjE2YTEgMSAwIDAgMCAxIDFoMTJhMSAxIDAgMCAwIDEtMXYtLjc2YTIgMiAwIDAgMC0xLjExLTEuNzlsLTEuNzgtLjlBMiAyIDAgMCAxIDE1IDEwLjc2VjdhMSAxIDAgMCAxIDEtMSAyIDIgMCAwIDAgMC00SDhhMiAyIDAgMCAwIDAgNCAxIDEgMCAwIDEgMSAxeiIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-pin-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-pin-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-pin-fill-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-pin-fill-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZD0iTTEyIDE3djUiIGZpbGw9ImJsYWNrIiBzdHJva2U9Im5vbmUiLz48cGF0aCBkPSJNOSAxMC43NmEyIDIgMCAwIDEtMS4xMSAxLjc5bC0xLjc4LjlBMiAyIDAgMCAwIDUgMTUuMjRWMTZhMSAxIDAgMCAwIDEgMWgxMmExIDEgMCAwIDAgMS0xdi0uNzZhMiAyIDAgMCAwLTEuMTEtMS43OWwtMS43OC0uOUEyIDIgMCAwIDEgMTUgMTAuNzZWN2ExIDEgMCAwIDEgMS0xIDIgMiAwIDAgMCAwLTRIOGEyIDIgMCAwIDAgMCA0IDEgMSAwIDAgMSAxIDF6IiBmaWxsPSJibGFjayIgc3Ryb2tlPSJub25lIi8+PC9zdmc+"); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-pin-fill-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-pin-fill-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-flat-list-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-flat-list-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0zIDVoLjAxIi8+PHBhdGggZD0iTTMgMTJoLjAxIi8+PHBhdGggZD0iTTMgMTloLjAxIi8+PHBhdGggZD0iTTggNWgxMyIvPjxwYXRoIGQ9Ik04IDEyaDEzIi8+PHBhdGggZD0iTTggMTloMTMiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-flat-list-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-flat-list-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-workspace-tree-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-workspace-tree-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik04IDVoMTMiLz48cGF0aCBkPSJNMTMgMTJoOCIvPjxwYXRoIGQ9Ik0xMyAxOWg4Ii8+PHBhdGggZD0iTTMgMTBhMiAyIDAgMCAwIDIgMmgzIi8+PHBhdGggZD0iTTMgNXYxMmEyIDIgMCAwIDAgMiAyaDMiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-workspace-tree-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-workspace-tree-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevrons-up-down-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevrons-up-down-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im03IDE1IDUgNSA1LTUiLz48cGF0aCBkPSJtNyA5IDUtNSA1IDUiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevrons-up-down-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-chevrons-up-down-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-drag-handle-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-drag-handle-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjkiIGN5PSIxMiIgcj0iMSIvPjxjaXJjbGUgY3g9IjkiIGN5PSI1IiByPSIxIi8+PGNpcmNsZSBjeD0iOSIgY3k9IjE5IiByPSIxIi8+PGNpcmNsZSBjeD0iMTUiIGN5PSIxMiIgcj0iMSIvPjxjaXJjbGUgY3g9IjE1IiBjeT0iNSIgcj0iMSIvPjxjaXJjbGUgY3g9IjE1IiBjeT0iMTkiIHI9IjEiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-drag-handle-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-drag-handle-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-sliders-two-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-sliders-two-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMCA1SDMiLz48cGF0aCBkPSJNMTIgMTlIMyIvPjxwYXRoIGQ9Ik0xNCAzdjQiLz48cGF0aCBkPSJNMTYgMTd2NCIvPjxwYXRoIGQ9Ik0yMSAxMmgtOSIvPjxwYXRoIGQ9Ik0yMSAxOWgtNSIvPjxwYXRoIGQ9Ik0yMSA1aC03Ii8+PHBhdGggZD0iTTggMTB2NCIvPjxwYXRoIGQ9Ik04IDEySDMiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-sliders-two-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-sliders-two-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-microphone-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-microphone-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiAxOXYzIi8+PHBhdGggZD0iTTE5IDEwdjJhNyA3IDAgMCAxLTE0IDB2LTIiLz48cmVjdCB4PSI5IiB5PSIyIiB3aWR0aD0iNiIgaGVpZ2h0PSIxMyIgcng9IjMiLz48L3N2Zz4="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-microphone-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-microphone-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-apps-add-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-apps-add-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHdpZHRoPSI3IiBoZWlnaHQ9IjciIHg9IjMiIHk9IjMiIHJ4PSIxIi8+PHJlY3Qgd2lkdGg9IjciIGhlaWdodD0iNyIgeD0iMTQiIHk9IjMiIHJ4PSIxIi8+PHJlY3Qgd2lkdGg9IjciIGhlaWdodD0iNyIgeD0iMTQiIHk9IjE0IiByeD0iMSIvPjxyZWN0IHdpZHRoPSI3IiBoZWlnaHQ9IjciIHg9IjMiIHk9IjE0IiByeD0iMSIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-apps-add-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-apps-add-outline-medium"] > use { display: none; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-apps-add-compact-outline-regular"],
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-apps-add-compact-outline-medium"] { --dsh-wb-tool-icon: url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHdpZHRoPSI3IiBoZWlnaHQ9IjciIHg9IjMiIHk9IjMiIHJ4PSIxIi8+PHJlY3Qgd2lkdGg9IjciIGhlaWdodD0iNyIgeD0iMTQiIHk9IjMiIHJ4PSIxIi8+PHJlY3Qgd2lkdGg9IjciIGhlaWdodD0iNyIgeD0iMTQiIHk9IjE0IiByeD0iMSIvPjxyZWN0IHdpZHRoPSI3IiBoZWlnaHQ9IjciIHg9IjMiIHk9IjE0IiByeD0iMSIvPjwvc3ZnPg=="); background-color: currentColor; -webkit-mask: var(--dsh-wb-tool-icon) center / contain no-repeat; mask: var(--dsh-wb-tool-icon) center / contain no-repeat; }
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-apps-add-compact-outline-regular"] > use,
html[data-dsh-wb-icons="on"] svg[data-icon="dsw-icon-apps-add-compact-outline-medium"] > use { display: none; }

/* ============ 35. \u5F39\u5C42\u83DC\u5355 / \u6D88\u606F\u64CD\u4F5C\u6761 / \u4EE3\u7801\u5757\u5DE5\u5177\u6761 ============
   \u83DC\u5355\u58F3\uFF08\u5171\u4EAB Menu \u6A21\u5757\uFF09\u4E0E\u6D88\u606F\u64CD\u4F5C\u6761\u90FD\u5DF2\u5403 --dsw-alias-* \u4EE4\u724C\uFF0C
   \u8FD9\u91CC\u53EA\u8865 WorkBuddy \u7684\u5F62\u72B6\uFF1A12px \u5706\u89D2\u6D6E\u5C42\u30018px \u5706\u89D2\u884C\u3001\u5706\u5F62\u64CD\u4F5C\u94AE\u3001
   \u6241\u5E73\u4EE3\u7801\u5934\u3002\u6563\u5217\u7C7B\u540D\u6F02\u79FB\u65F6\u672C\u6BB5\u662F no-op\uFF0C\u4E0D\u4F1A\u9519\u4F4D\u3002 */
html[data-dsh-wb] :is([class*="_list_70kcw_"], [class*="_submenu_70kcw_"]) {
  border-radius: 12px;
  padding: 6px;
}
html[data-dsh-wb] :is([class*="_item_70kcw_"], [class*="_denseList_70kcw_"] > *) {
  border-radius: 8px;
}
/* \u6D88\u606F\u64CD\u4F5C\u6761\uFF1AWB ghost \u5706\u94AE\uFF0824px \u2192 26px \u5706\uFF0C\u60AC\u505C\u6DE1\u7070\u5E95\u7531\u4EE4\u724C\u63A5\u7BA1\uFF09 */
html[data-dsh-wb] [class*="_actions_"] > button {
  width: 26px;
  height: 26px;
  border-radius: 50%;
}
/* \u4EE3\u7801\u5757\u5DE5\u5177\u6761\uFF1A\u6241\u5E73\u5934\uFF08\u4E0E\u4EE3\u7801\u5757\u540C\u5E95\uFF09\u3001\u5C0F\u53F7\u7070\u5B57\u3001\u60AC\u505C\u6D45\u7070\u5706\u89D2 */
html[data-dsh-wb] [data-code-block-banner] {
  background-color: var(--dsw-alias-markdown-code-block);
  border-bottom: .5px solid var(--dsw-alias-border-l1);
  font-size: 12px;
  color: var(--dsw-alias-label-tertiary);
}
html[data-dsh-wb] [data-code-block-banner] button {
  border-radius: 6px;
  padding: 2px 6px;
  color: var(--dsw-alias-label-secondary);
}
html[data-dsh-wb] [data-code-block-banner] button:hover {
  background-color: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}

/* ============ 37. \u8BBE\u7F6E\u9875\u5206\u7C7B\u9875\u7B7E ============ */
.dsh-wb-settings-tabs {
  display: flex;
  flex: none;
  gap: 20px;
  margin-top: 14px;
  overflow-x: auto;
  border-bottom: .5px solid var(--dsw-alias-border-l2);
  scrollbar-width: none;
}
.dsh-wb-settings-tabs::-webkit-scrollbar { display: none; }
.dsh-wb-settings-tabs > button {
  flex: none;
  margin: 0;
  padding: 8px 2px 10px;
  border: 0;
  border-bottom: 2px solid transparent;
  border-radius: 0;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
}
.dsh-wb-settings-tabs > button:hover { color: var(--dsw-alias-label-primary); }
.dsh-wb-settings-tabs > button[aria-selected="true"] {
  border-bottom-color: var(--wb-control-on);
  color: var(--dsw-alias-label-primary);
}
.dsh-wb-settings-tabs > button:focus-visible {
  outline: 2px solid var(--wb-control-on);
  outline-offset: -2px;
}
.dsh-wb-settings-page {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  padding-top: 4px;
}
.dsh-wb-settings-page[hidden] { display: none; }

/* ============ 38. \u62D6\u62FD\u5206\u9694\u7EBF\u4E3B\u9898\u5316 ============
   \u5BBF\u4E3B\u4E24\u5904\u62D6\u62FD\u628A\u624B\uFF1A
   - \u4FA7\u680F/\u53F3\u680F\u628A\u624B .mP3x-q_handle[data-side]\uFF1A8px \u9690\u5F62 grip\uFF0C\u672C\u65E0\u53EF\u89C6\u7EBF\u3002
     \u8FD9\u91CC hover/\u62D6\u62FD\u65F6\u8865\u4E00\u6761 2px \u4E3B\u9898\u8272\u7EC6\u7EBF\uFF0C\u4E2D\u95F4\u4EAE\u3001\u5411\u4E0A\u4E0B\u4E24\u7AEF\u6E10\u9690\u3002
     \u7C7B\u540D\u662F\u5BBF\u4E3B CSS module \u54C8\u5E0C\uFF0C\u5BBF\u4E3B\u66F4\u65B0\u540E\u6F02\u79FB\u4F1A\u9759\u9ED8\u56DE\u843D\u539F\u6837\uFF08\u65E0\u5BB3\uFF09\u3002
   - \u4F1A\u8BDD\u533A\u5DE6\u53F3\u628A\u624B [data-width-handle]\uFF1A\u5BBF\u4E3B\u81EA\u5E26 2px \u7EBF\uFF08\u8DDF\u968F\u6307\u9488 Y \u6E10\u663E\uFF09\uFF0C
     \u53EA\u628A\u7070\u8272\u6362\u6210\u4EA4\u4E92\u8272\uFF0C\u4E2D\u5FC3\u4EAE\u3001\u4E24\u4FA7\u6E10\u9690\u3002
   \u5C5E\u6027\u53EA\u8DDF\u4E3B\u9898\u603B\u5F00\u5173\uFF0C\u89C1 applyDividerGate\u3002 */
html[data-dsh-wb-divider="on"] .mP3x-q_handle::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: 3px;
  width: 2px;
  border-radius: 2px;
  background: linear-gradient(to bottom,
    transparent 0%,
    color-mix(in srgb, var(--wb-control-on, #00c29a) 75%, transparent) 42%,
    var(--wb-control-on, #00c29a) 50%,
    color-mix(in srgb, var(--wb-control-on, #00c29a) 75%, transparent) 58%,
    transparent 100%);
  opacity: 0;
  transition: opacity .15s ease;
  pointer-events: none;
}
html[data-dsh-wb-divider="on"] .mP3x-q_handle[data-dragging]::after { opacity: 1; }
@media (hover: hover) {
  html[data-dsh-wb-divider="on"] .mP3x-q_handle:hover::after { opacity: 1; }
}
html[data-dsh-wb-divider="on"] [data-width-handle]::after {
  background: linear-gradient(to bottom,
    transparent calc(var(--dsh-width-handle-pointer-y, 50%) - 44px),
    color-mix(in srgb, var(--wb-control-on, #00c29a) 55%, transparent) calc(var(--dsh-width-handle-pointer-y, 50%) - 14px),
    var(--wb-control-on, #00c29a) var(--dsh-width-handle-pointer-y, 50%),
    color-mix(in srgb, var(--wb-control-on, #00c29a) 55%, transparent) calc(var(--dsh-width-handle-pointer-y, 50%) + 14px),
    transparent calc(var(--dsh-width-handle-pointer-y, 50%) + 44px));
}

/* ============ 39. \u601D\u8003\u6587\u6848\u63A5\u7BA1 ============
   \u601D\u8003\u4E2D\u72B6\u6001\u884C div[data-chat-running] \u7684 TextShimmer\uFF08span[data-shimmer]\uFF09\u662F
   \u5E95\u5C42+\u6D41\u5149\u88C5\u9970\u5C42\u53CC\u5C42\u6587\u5B57\uFF0CReact \u6BCF\u79D2\u91CD\u6E32\u67D3\uFF0C\u76F4\u63A5\u6539\u6587\u5B57\u4F1A\u4E92\u76F8\u62C9\u626F\u51FA\u91CD\u5F71\u3002
   \u8FD9\u91CC\u628A\u5BBF\u4E3B\u6587\u5B57\u6574\u4F53\u85CF\u6389\uFF08font-size:0\uFF09\uFF0C::after \u7528 --wb-think-line\uFF08JS 1s \u5199\u5165\uFF0C
   \u503C\u5E26\u5F15\u53F7\uFF0Ccontent \u53EF\u76F4\u63A5\u6D88\u8D39\uFF09\u6E32\u67D3\u6C60\u5B50\u6587\u6848+\u8017\u65F6\uFF0C\u5E76\u81EA\u7ED8\u4E00\u6761\u6D41\u5149\u626B\u8FC7\u3002
   \u989C\u8272\u590D\u7528\u5BBF\u4E3B deep-diving \u4EE4\u724C\uFF1B\u9CB8\u9C7C\u5C3E\u4E0D\u53D7\u5F71\u54CD\uFF1B\u8BFB\u5C4F span\uFF08role=status\uFF09\u4FDD\u7559\u5BBF\u4E3B\u539F\u6587\u3002 */
html[data-dsh-wb] [data-chat-running] span[data-shimmer] {
  font-size: 0;
  /* \u85CF\u6389\u5BBF\u4E3B\u6587\u5B57\u540E\u76D2\u5B50\u9AD8\u5EA6\u584C 0\uFF0C::after \u7684\u57FA\u7EBF\u4F1A\u548C\u9CB8\u9C7C\u5C3E\u9519\u4F4D\u2014\u2014
     \u6491\u6210 inline-flex \u5C45\u4E2D\uFF0C\u8BA9 ::after \u548C\u9CB8\u9C7C\u5728\u540C\u4E00\u4E2D\u8F74\u7EBF\u4E0A\u3002 */
  display: inline-flex;
  align-items: center;
}
html[data-dsh-wb] [data-chat-running] span[data-shimmer]::after {
  content: var(--wb-think-line, ' ');
  display: inline-block;
  font-size: var(--dsh-content-font-size-secondary, 13px);
  line-height: calc(20px + var(--dsh-content-font-delta-secondary, 0px));
  white-space: nowrap;
  color: var(--dsw-alias-label-deep-diving, var(--dsw-alias-label-secondary, #666));
  background: linear-gradient(90deg,
    currentColor 0%,
    currentColor 42%,
    var(--dsw-alias-label-shimmer, currentColor) 50%,
    currentColor 58%,
    currentColor 100%);
  background-size: 200% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  animation: dshWbThinkSweep 2.6s ease-in-out infinite;
}
@keyframes dshWbThinkSweep {
  0% { background-position: 100% 0; }
  100% { background-position: -100% 0; }
}
@media (prefers-reduced-motion: reduce) {
  html[data-dsh-wb] [data-chat-running] span[data-shimmer]::after {
    animation: none;
  }
}

/* ============ 40. \u8D26\u53F7\u83DC\u5355\u300C\u5916\u89C2\u300D\u8BBE\u7F6E\u5F39\u7A97 ============
   \u72EC\u7ACB\u5F39\u7A97\uFF1A\u5916\u89C2\u76AE\u80A4\u9884\u89C8\u5361 + \u4E3B\u9898\u8272\uFF0C\u63A7\u4EF6\u590D\u7528 .dsh-wb-skins/.dsh-wb-skin-card/
   .dsh-wb-segmented\uFF08\u6837\u5F0F\u5728\u524D\u9762\u516C\u5171\u6BB5\uFF09\uFF0C\u8FD9\u91CC\u53EA\u5E26\u5F39\u7A97\u58F3\u81EA\u5DF1\u7684\u6837\u5F0F\u3002 */
.dsh-wb-appear-overlay {
  position: fixed;
  inset: 0;
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0,0,0,.32);
}
.dsh-wb-appear {
  width: 540px;
  max-width: calc(100vw - 48px);
  max-height: min(560px, calc(100vh - 64px));
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  border-radius: 16px;
  background: var(--dsw-alias-bg-layer-1, #fff);
  box-shadow: 0 24px 64px rgba(0,0,0,.24), 0 0 0 1px var(--dsw-alias-border-l1, rgba(0,0,0,.06));
  color: var(--dsw-alias-label-primary);
  font-family: inherit;
  overflow: hidden;
}
/* \u76AE\u80A4 + \u4E3B\u9898\u8272\u8981\u4E00\u5C4F\u653E\u4E0B\u4E0D\u6EDA\u52A8\uFF1A\u5F39\u7A97\u91CC\u76AE\u80A4\u5361\u6539\u4E09\u5217\u3001\u7F29\u7565\u56FE\u538B\u6241\uFF08\u8BBE\u7F6E\u9875\u4ECD\u662F\u4E24\u5217\u5927\u5361\uFF09\u3002 */
.dsh-wb-appear .dsh-wb-skins { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.dsh-wb-appear .dsh-wb-skin-thumb { height: 88px; padding: 7px; }
.dsh-wb-appear-head {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px 8px;
  font-size: 15px;
  line-height: 22px;
  font-weight: 600;
}
.dsh-wb-appear-close {
  border: 0;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  padding: 0;
  background: transparent;
  cursor: pointer;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 16px;
  line-height: 1;
}
.dsh-wb-appear-close:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, transparent);
  color: var(--dsw-alias-label-primary);
}
.dsh-wb-appear-body {
  padding: 4px 20px 20px;
  overflow-y: auto;
  min-height: 0;
}
.dsh-wb-appear-label {
  margin: 14px 0 10px;
  font-size: 12px;
  line-height: 18px;
  font-weight: 600;
  letter-spacing: .05em;
  color: var(--dsw-alias-label-secondary);
}
.dsh-wb-appear-label:first-child { margin-top: 4px; }
.dsh-wb-appear-note {
  margin-top: 8px;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}

/* ============ 42. \u5764\u5764\u8FD0\u7403\uFF08\u62A0\u56FE\u900F\u660E\u5E95\uFF0C\u72EC\u7ACB\u5F00\u5173\uFF09============
   \u4E09\u5904\u5171\u7528 22-kun-gif.js \u91CC\u7684 KUN_GIF_SRC\uFF1A
   \u2460 \u56DE\u590D\u52A8\u4F5C\u884C\u65F6\u95F4\u540E\uFF08React img \u76F4\u63A5\u5F15\u7528\uFF09
   \u2461 \u6D41\u5F0F\u8F93\u51FA\u6587\u5B57\u672B\u5C3E\u7684\u5149\u6807
   \u2462 \u601D\u8003\u884C\uFF08\u9CB8\u9C7C\u5C3E\u884C\uFF09\u8017\u65F6\u540E\uFF1A\u6302 shimmer \u6587\u6848\u7236\u5BB9\u5668\u7684 ::after\uFF0C
      \u7ED3\u6784\u9009\u62E9\u5668 span:has(> span[data-shimmer]) \u907F\u5F00\u6784\u5EFA\u54C8\u5E0C\u7C7B\u540D\u3002
   \u2461\u2462 \u7528\u5185\u8054\u53D8\u91CF --wb-kun-gif \u53D6\u56FE\uFF08\u89C1 applyKunGifGate\uFF09\uFF0C\u4E0D\u628A data URI
   \u5199\u8FDB\u672C\u8868\uFF0C\u907F\u514D\u5355\u6761\u8D85\u957F\u89C4\u5219\u88AB\u89E3\u6790\u5668\u6574\u6761\u4E22\u5F03\u3002 */

/* ============ 43. \u4F1A\u8BDD\u5386\u53F2\u5BFC\u822A\u589E\u5F3A\uFF08WorkBuddy 5.13.1 \u540C\u6B3E\uFF0C\u955C\u50CF\u5230\u5BBF\u4E3B\u5DE6\u4FA7\u8F6E\u6B21\u8F68\uFF09============
   \u6570\u503C\u7167 WorkBuddy app.asar \u7684 .conversation-history-navigation\uFF1A
   \u6536\u8D77\u5BBD 40 / \u9762\u677F 96\u2013320 / \u6700\u9AD8 400 / \u6761\u76EE 26 / \u7D27\u51D1\u6B65\u8FDB 14 / \u5C55\u5F00\u6B65\u8FDB 28 /
   \u9996\u6761 21 / \u5C55\u5F00 .543s cubic-bezier(.16,1,.3,1) / \u6536\u8D77 .343s cubic-bezier(.45,0,.3,1) /
   \u60AC\u505C\u5F00 60ms\u3001\u5173 180ms / 543ms \u843D\u5B9A\u540E\u5207 .18s standard / \u6EDA\u52A8\u63D0\u4EA4\u671F\u7981\u7528\u8FC7\u6E21\u3002
   \u955C\u50CF\uFF1AWorkBuddy \u9760\u53F3\uFF08indicator \u5728\u53F3\u3001\u9762\u677F\u5411\u5DE6\u4F38\uFF09\uFF0C\u8FD9\u91CC\u9760\u5DE6\uFF08indicator \u5728\u5DE6\u3001
   \u9762\u677F\u5411\u53F3\u4F38\uFF09\uFF0C\u6587\u5B57\u5BF9\u9F50\u4E0E\u4F4D\u79FB\u65B9\u5411\u4E00\u5E76\u7FFB\u8F6C\u3002\u5BBF\u4E3B\u6A2A\u7EBF\u7531\u672C\u7EC4\u4EF6\u5728\u76F8\u540C\u4F4D\u7F6E\u91CD\u7ED8\u3002 */
html[data-dsh-wb-history-nav="on"] [data-conversation-scroll] nav[aria-label] [role="tooltip"],
html[data-dsh-wb-history-nav="on"] [data-conversation-scroll] nav[aria-label] [class*="_preview"] {
  display: none !important;
}
html[data-dsh-wb-history-nav="on"][data-dsh-wb-hn="on"] [data-conversation-scroll] nav[aria-label] button[data-index]::before {
  opacity: 0 !important;
}

.dsh-wb-hn {
  --hn-expand-dur: .543s;
  --hn-collapse-dur: .343s;
  --hn-expand-ease: cubic-bezier(.16, 1, .3, 1);
  --hn-collapse-ease: cubic-bezier(.45, 0, .3, 1);
  --hn-ease-standard: cubic-bezier(.4, 0, .2, 1);
  position: fixed;
  visibility: hidden;
  width: var(--dsh-hn-panel-w, 300px);
  height: var(--dsh-hn-outer-h, 0px);
  transform: translateY(-50%);
  pointer-events: none;
  z-index: 30;
  font-family: inherit;
}
/* 1px \u5916\u9634\u5F71\u753B\u5728\u672A\u88C1\u5207\u7684 frame \u4E0A\uFF1A__panel \u81EA\u5DF1\u6709 clip-path/overflow:hidden\uFF0C
   box-shadow \u548C filter \u4F1A\u4E00\u8D77\u88AB\u88C1\u6389\uFF1Bdrop-shadow \u6302\u5728\u7236\u5C42\u624D\u80FD\u6CBF clip \u8F6E\u5ED3\u900F\u51FA\u53BB\u3002
   frame \u5FC5\u987B pointer-events:none\uFF0C\u5426\u5219\u6536\u8D77\u6001\u4F1A\u6321\u4F4F\u6574\u5757\u4F1A\u8BDD\u533A\u3002
   \u53EA\u5728\u5C55\u5F00\u843D\u5B9A\uFF08--open \u4E14 --settled\uFF09\u540E\u6302 filter\uFF1A\u5C55\u5F00/\u6536\u8D77\u8FC7\u7A0B\u4E2D\u7ED9\u6574\u5757 __panel \u505A
   drop-shadow \u4F1A\u8BA9\u6BCF\u4E00\u5E27 clip-path \u90FD\u8981\u91CD\u6805\u683C\u5316\u6574\u5757 300\xD7400 \u533A\u57DF\uFF0C\u4E3B\u7EBF\u7A0B\u88AB\u62D6\u4F4F\u540E
   \u6A2A\u5411\u88C1\u526A\u660E\u663E\u6EDE\u540E\u4E8E\u5408\u6210\u7EBF\u7A0B\u4E0A\u7684\u6A2A\u7EBF/\u6587\u5B57\u4F4D\u79FB\uFF0C\u770B\u8D77\u6765\u53C8\u53D8\u6210\u300C\u5148\u7AD6\u5411\u6563\u5F00\u3001\u518D\u5411\u53F3\u5C55\u5F00\u300D\u3002
   \u52A8\u753B\u671F\u95F4\u7528 __surface \u81EA\u5DF1\u7684 1px \u8FB9\u6846\u63CF\u8F6E\u5ED3\uFF0C\u843D\u5B9A\u540E\u518D\u8865\u8FD9\u5C42 1px \u5916\u9634\u5F71\u3002 */
.dsh-wb-hn__frame {
  position: absolute;
  inset: 0;
  pointer-events: none;
  filter: none;
}
.dsh-wb-hn--open.dsh-wb-hn--settled .dsh-wb-hn__frame {
  filter: drop-shadow(0 0 1px rgba(0, 0, 0, .28));
}
html:has(body[data-ds-dark-theme]) .dsh-wb-hn--open.dsh-wb-hn--settled .dsh-wb-hn__frame {
  filter: drop-shadow(0 0 1px rgba(0, 0, 0, .55));
}
.dsh-wb-hn__panel {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  border-radius: 16px;
  position: relative;
  overflow: hidden;
  contain: layout paint;
  clip-path: inset(var(--dsh-hn-closed-inset, 0px) calc(100% - 40px) 0 0 round 16px);
  pointer-events: none;
  will-change: clip-path;
  transition: clip-path var(--hn-collapse-dur) var(--hn-collapse-ease);
}
.dsh-wb-hn__surface {
  position: absolute;
  inset: 0;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: 16px;
  opacity: 0;
  /* \u5E95\u8272\u7528\u4E0D\u900F\u660E\u5C42\u8272\uFF1AWorkBuddy \u539F\u7248\u662F 90% + \u80CC\u666F\u6A21\u7CCA\uFF0CDSH \u91CC\u900F\u51FA\u4F1A\u8BDD\u5185\u5BB9\u663E\u5F97\u810F\uFF0C
     \u7528\u6237\u8981\u6C42\u5B9E\u5E95\uFF0C\u8FD9\u91CC\u5C31\u4E0D\u518D\u7528 color-mix \u4E0E backdrop-filter\u3002
     \u5916\u9634\u5F71\u5728 __panel \u7684 clip-path \u4E0B\u4F1A\u88AB\u6574\u5757\u88C1\u6389\u3001\u767D\u753B\u8FD8\u591A\u4E00\u904D\u6805\u683C\u5316\uFF0C\u8FD9\u91CC\u4E0D\u653E\uFF1B
     \u8F6E\u5ED3\u6539\u7531 1px \u8FB9\u6846\u4FDD\u8BC1\uFF0C\u5916\u9634\u5F71\u4EA4\u7ED9 frame \u843D\u5B9A\u540E\u7684 drop-shadow\u3002 */
  background: var(--dsw-alias-bg-layer-1);
  /* \u4E0D\u518D\u5355\u72EC\u8FC7\u6E21 top/bottom/right\uFF1A\u90A3\u4E9B\u662F\u5E03\u5C40\u5C5E\u6027\uFF0C\u4E3B\u7EBF\u7A0B\u665A\u4E00\u5E27\u5C31\u4F1A\u53D8\u6210
     \u300C\u5148\u7AD6\u7740\u5C55\u5F00\u3001\u518D\u6A2A\u5411\u5C55\u5F00\u300D\u3002\u73B0\u5728\u53EA\u8BA9 __panel \u7684 clip-path \u4E00\u4E2A\u5C5E\u6027\u540C\u65F6\u9A71\u52A8\u6A2A\u7AD6\u3002
     \u6536\u8D77\u6001 __surface \u5FC5\u987B\u900F\u660E\uFF1A__panel \u7684 40px clip \u533A\u57DF\u53EA\u662F\u4EA4\u4E92\u70ED\u533A\uFF0C
     \u4E0D\u80FD\u753B\u6210\u5E38\u9A7B\u767D\u5757\u76D6\u4F4F\u5BBF\u4E3B\u8F6E\u6B21\u8F68\u3002 */
}
.dsh-wb-hn__list {
  position: absolute;
  top: var(--dsh-hn-expanded-inset, 0px);
  left: 0;
  width: 100%;
  height: var(--dsh-hn-list-h, 0px);
  overflow: hidden auto;
  scrollbar-width: none;
}
.dsh-wb-hn__list::-webkit-scrollbar { display: none; }
.dsh-wb-hn__rows {
  position: relative;
  width: 100%;
  height: var(--dsh-hn-rows-h, 0px);
}
.dsh-wb-hn__item {
  position: absolute;
  left: 0;
  right: 0;
  top: calc(-3px - 10px);
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 12px;
  width: auto;
  height: 26px;
  padding: 3px 24px 3px 8px;
  border: 0;
  background: none;
  color: var(--dsw-alias-label-tertiary);
  font-family: inherit;
  font-size: 12px;
  line-height: 20px;
  font-weight: 400;
  text-align: left;
  cursor: default;
  pointer-events: none;
  transform: translateY(calc(var(--dsh-hn-compact-y, 0px) + var(--dsh-hn-compact-offset, 0px)));
  transition:
    transform var(--hn-collapse-dur) var(--hn-collapse-ease),
    color var(--hn-collapse-dur) var(--hn-collapse-ease);
}
.dsh-wb-hn__item:focus-visible {
  outline: 1px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: -1px;
}
.dsh-wb-hn__text {
  flex: 1 0 0;
  min-width: 0;
  max-width: 252px;
  margin-left: 36px;
  align-self: stretch;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  opacity: 0;
  transform: translateX(-16px);
  transition:
    opacity var(--hn-collapse-dur) var(--hn-collapse-ease),
    transform var(--hn-collapse-dur) var(--hn-collapse-ease);
}
.dsh-wb-hn__mark {
  position: absolute;
  top: 50%;
  left: 16px;
  width: 8px;
  height: 0;
  border-top: 1px solid color-mix(in srgb, var(--dsw-alias-label-primary) 20%, transparent);
  transform: translateY(-50%);
  transition:
    left var(--hn-collapse-dur) var(--hn-collapse-ease),
    width var(--hn-collapse-dur) var(--hn-collapse-ease),
    border-color var(--hn-collapse-dur) var(--hn-collapse-ease),
    opacity var(--hn-collapse-dur) var(--hn-collapse-ease);
}
.dsh-wb-hn__item--active .dsh-wb-hn__mark { border-top-color: var(--dsw-alias-label-primary); opacity: 1; }
.dsh-wb-hn--open .dsh-wb-hn__panel {
  clip-path: inset(var(--dsh-hn-expanded-inset, 0px) 0 0 0 round 16px);
  pointer-events: auto;
  transition-duration: var(--hn-expand-dur);
  transition-timing-function: var(--hn-expand-ease);
}
/* __surface \u94FA\u6EE1 __panel\uFF0C\u6A2A\u7AD6\u663E\u9690\u4ECD\u5B8C\u5168\u4EA4\u7ED9 __panel \u7684 clip-path\uFF1B
   \u5E95\u8272\u4E0D\u80FD\u518D\u505A\u6DE1\u5165\uFF1Aclip \u7528 easeOut \u524D\u6BB5\u51E0\u4E4E\u8D70\u5B8C\uFF0C\u82E5 opacity \u8FD9\u65F6\u5019\u624D\u6162\u6162\u5347\uFF0C
   \u7528\u6237\u53EA\u4F1A\u5148\u770B\u5230\u5185\u90E8\u7EBF\u6761\u7AD6\u5411\u6491\u5F00\uFF0C\u767D\u5E95\u50CF\u7B2C\u4E8C\u8F6E\u624D\u6A2A\u5411\u51FA\u73B0\u3002\u5C55\u5F00\u77AC\u95F4\u76F4\u63A5\u7F6E 1\uFF0C
   \u6536\u56DE\u65F6\u7B49 clip \u6536\u5B8C\uFF08.343s\uFF09\u518D\u77AC\u95F4\u9690\u85CF\u3002 */
.dsh-wb-hn--open .dsh-wb-hn__surface {
  opacity: 1;
  transition: none;
}
.dsh-wb-hn--closing .dsh-wb-hn__surface {
  opacity: 0;
  transition: opacity 0s linear var(--hn-collapse-dur);
}
.dsh-wb-hn--open .dsh-wb-hn__list {
  scrollbar-width: thin;
  scrollbar-color: var(--dsw-alias-scrollbar-bg-l1) transparent;
}
.dsh-wb-hn--open .dsh-wb-hn__list::-webkit-scrollbar { width: 4px; display: block; }
.dsh-wb-hn--open .dsh-wb-hn__list::-webkit-scrollbar-track { background: transparent; }
.dsh-wb-hn--open .dsh-wb-hn__list::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: var(--dsw-alias-scrollbar-bg-l1);
}
.dsh-wb-hn--open .dsh-wb-hn__item {
  cursor: pointer;
  pointer-events: auto;
  transform: translateY(calc(var(--dsh-hn-expanded-y, 0px) + var(--dsh-hn-expanded-offset, 0px)));
  transition-duration: var(--hn-expand-dur);
  transition-timing-function: var(--hn-expand-ease);
}
.dsh-wb-hn--open .dsh-wb-hn__text {
  opacity: 1;
  transition:
    opacity var(--hn-expand-dur) var(--hn-expand-ease),
    transform var(--hn-expand-dur) var(--hn-expand-ease);
}
.dsh-wb-hn--open .dsh-wb-hn__mark {
  left: 8px;
  opacity: 1;
  transition-duration: var(--hn-expand-dur);
  transition-timing-function: var(--hn-expand-ease);
}
.dsh-wb-hn--open .dsh-wb-hn__item--hovered { color: var(--dsw-alias-label-primary); }
.dsh-wb-hn--open .dsh-wb-hn__item--hovered .dsh-wb-hn__text { transform: translateX(-12px); }
.dsh-wb-hn--open .dsh-wb-hn__item--hovered .dsh-wb-hn__mark {
  width: 16px;
  border-top-color: currentColor;
}
.dsh-wb-hn--open .dsh-wb-hn__item--active {
  color: var(--dsw-alias-label-primary);
  font-weight: 500;
}
.dsh-wb-hn--open .dsh-wb-hn__item--active .dsh-wb-hn__text { transform: translate(0); }
.dsh-wb-hn--open .dsh-wb-hn__item--active .dsh-wb-hn__mark {
  width: 24px;
  border-top-color: currentColor;
}
.dsh-wb-hn--open.dsh-wb-hn--settled .dsh-wb-hn__item,
.dsh-wb-hn--open.dsh-wb-hn--settled .dsh-wb-hn__text,
.dsh-wb-hn--open.dsh-wb-hn--settled .dsh-wb-hn__mark {
  transition-duration: .18s;
  transition-delay: 0s;
  transition-timing-function: var(--hn-ease-standard);
}
.dsh-wb-hn--closing .dsh-wb-hn__item {
  transform: translateY(calc(var(--dsh-hn-expanded-y, 0px) + var(--dsh-hn-expanded-offset, 0px))) !important;
  transition: none !important;
}
.dsh-wb-hn--scroll-commit .dsh-wb-hn__item,
.dsh-wb-hn--scroll-commit .dsh-wb-hn__text,
.dsh-wb-hn--scroll-commit .dsh-wb-hn__mark { transition: none !important; }
.dsh-wb-hn__list--fade-top {
  mask-image: linear-gradient(to bottom, transparent 0, #000 16px, #000 100%);
}
/* \u5E95\u90E8\u4E0D\u518D\u505A\u6E10\u9690\uFF1A\u8FD9\u6761 mask \u4F1A\u628A\u5217\u8868\u6700\u540E\u4E00\u884C\u6587\u5B57\u62B9\u6210\u534A\u900F\u660E\uFF0C
   \u7528\u6237\u53CD\u9988"\u5E95\u90E8\u900F\u660E"\u770B\u7740\u810F\u3001\u4E0D\u50CF WorkBuddy\u3002\u53EA\u4FDD\u7559\u9876\u90E8\u6E10\u9690\u3002
   \u4FDD\u7559\u7C7B\u540D\u62FC\u6CD5\uFF08-webkit- \u524D\u7F00\u4E00\u5E76\u6E05\u6389\uFF09\uFF0C\u907F\u514D\u65E7\u6837\u5F0F\u6B8B\u7559\u3002 */
.dsh-wb-hn__list--fade-bottom,
.dsh-wb-hn__list--fade-top.dsh-wb-hn__list--fade-bottom {
  -webkit-mask-image: none;
  mask-image: none;
}
.dsh-wb-hn__list--fade-top.dsh-wb-hn__list--fade-bottom {
  mask-image: linear-gradient(to bottom, transparent 0, #000 16px, #000 100%);
}
@media (prefers-reduced-motion: reduce) {
  .dsh-wb-hn__panel,
  .dsh-wb-hn__surface,
  .dsh-wb-hn__list,
  .dsh-wb-hn__mark,
  .dsh-wb-hn__item,
  .dsh-wb-hn__text { transition: none; }
}

/* 18x28 \u8FD0\u7403\u7D20\u6750\u4E0D\u518D\u5199\u8FDB CSS\uFF1A\u6B64\u5904\u539F\u6709\u7684 data URI \u5728\u7F16\u8F91\u4E2D\u88AB\u622A\u65AD
   \uFF08\u7F3A\u7ED3\u5C3E\u5F15\u53F7\u3001base64 \u4E0D\u5B8C\u6574\uFF09\uFF0CChrome \u628A\u8FD9\u6761\u89C4\u5219\u8FDE\u540C\u8868\u5C3E\u89C4\u5219\u5168\u90E8\u4E22\u5F03\uFF0C
   \u5BFC\u81F4\u300C\u5764\u5764\u8FD0\u7403\u300D\u5F00\u5173\u5173\u4E0D\u6389\u3001\u601D\u8003\u884C\u4E0E\u6D41\u5F0F\u672B\u5C3E\u4E24\u5904\u4E5F\u4E0D\u751F\u6548\u3002\u7D20\u6750\u6539\u7531
   applyKunGifGate() \u7528 22-kun-gif.js \u91CC\u5B8C\u6574\u7684 KUN_GIF_SRC \u5199\u6210\u5185\u8054\u53D8\u91CF\u3002 */

html[data-dsh-wb-kun-gif="on"] [data-chat-running] span:has(> span[data-shimmer])::after {
  content: '';
  display: inline-flex;
  width: 10px;
  height: 15px;
  background: var(--wb-kun-gif) center / contain no-repeat;
  margin-left: 5px;
}
/* \u2460 \u56DE\u590D\u52A8\u4F5C\u884C\u65F6\u95F4\u540E\uFF1A\u5BBF\u4E3B\u52A8\u4F5C\u884C\u662F flex\uFF0Corder 100 \u628A\u5C0F\u4EBA\u6392\u5230 endInfo\uFF08\u65F6\u95F4\uFF09\u4E4B\u540E\u3002
   \u7D20\u6750=\u539F\u56FE 89 \u5E27\u4E2D\u503C\u80CC\u666F\u5DEE\u5206\u62A0\u4EBA\u5F62\uFF0C26x40 \u900F\u660E\u5E95\uFF0C\u6D45\u6DF1\u80CC\u666F\u90FD\u878D\u5F97\u8FDB\u53BB\u3002 */
.dsh-wb-kun {
  order: 100;
  display: inline-block;
  width: auto;
  height: 20px;
  margin-left: 6px;
  vertical-align: -6px;
  pointer-events: none;
}
html:not([data-dsh-wb-kun-gif="on"]) .dsh-wb-kun { display: none; }

/* \u6D41\u5F0F\u672B\u5C3E\u7684\u8FD0\u7403\u5149\u6807\uFF1A\u6302\u5230\u6700\u540E\u4E00\u5757\u5185\u5BB9\u7684 ::after \u4E0A\uFF0C\u8DDF\u5728\u65B0\u6587\u5B57\u540E\u9762\u3002
   \u900F\u660E\u5E95\u4EBA\u5F62\uFF0889 \u5E27\uFF09\uFF0C\u6D45\u6DF1\u80CC\u666F\u90FD\u878D\u5F97\u8FDB\u53BB\uFF1B\u5C3A\u5BF8\u7531\u8FD9\u91CC\u7684\u5BBD\u9AD8\u63A7\u5236\u3002 */
html[data-dsh-wb-kun-gif="on"] [data-streaming] > div > *:last-child::after {
  content: '';
  display: inline-block;
  width: 13px;
  height: 20px;
  background: var(--wb-kun-gif) center / contain no-repeat;
  margin-left: 3px;
  vertical-align: -4px;
}

/* ---------------- 35. \u4E0A\u4E0B\u6587\u5361\u7247\uFF08WorkBuddy \u98CE\uFF09 ---------------- */
/* \u5BBF\u4E3B\u539F\u751F ContextMeter \u786C\u7F16\u7801\u4E0D\u5360\u69FD\uFF0C\u5F00\u5173\u6253\u5F00\u65F6\u7528 CSS \u85CF\u6389\uFF1A
   \u951A\u70B9 = dock \u91CC\u7684 span \u5BB9\u5668\u91CC\u6709 _trigger \u7C7B\u4E14\u5185\u542B circle._fill\uFF08\u54C8\u5E0C\u7C7B\u540D\u968F\u5BBF\u4E3B\u7248\u672C\u53D8\uFF0C\u7528\u540E\u7F00\u5339\u914D\uFF09\u3002 */
html[data-dsh-wb-context-card="on"] [data-composer-dock] > span[class$="_root"]:has([class$="_trigger"] circle[class$="_fill"]) {
  display: none;
}

.dsh-wb-ctxcard-trigger {
  height: 32px;
  padding: 0 8px;
  border-radius: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  flex-shrink: 0;
  cursor: pointer;
  user-select: none;
  transition: background-color .2s;
  outline: none;
}
.dsh-wb-ctxcard-trigger:hover {
  background: var(--dsw-alias-bg-hover, rgba(128,128,128,.08));
}
.dsh-wb-ctxcard-trigger.is-open {
  background: var(--dsw-alias-bg-active, rgba(128,128,128,.12));
}
.dsh-wb-ctxcard-trigger:focus-visible {
  box-shadow: 0 0 0 2px var(--dsw-alias-focus-ring, rgba(0,194,154,.45));
}
.dsh-wb-ctxcard-track {
  fill: none;
  stroke: rgba(128, 128, 128, .2);
}
.dsh-wb-ctxcard-progress {
  fill: none;
  stroke: var(--wb-control-on, #9ca3af);
  transition: stroke-dasharray .3s;
}
.dsh-wb-ctxcard-reading {
  font-size: 12px;
  line-height: 20px;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-tertiary, #9ca3af);
}

.dsh-wb-ctxcard-pop {
  position: fixed;
  z-index: 9999;
  width: 280px;
  padding: 16px;
  border-radius: 16px;
  background: var(--dsw-specific-menu, var(--dsw-alias-bg-layer-1, #fff));
  border: 1px solid var(--dsw-alias-line, rgba(128,128,128,.16));
  box-shadow: var(--dsw-elevation-prominent, 0 8px 28px rgba(0,0,0,.14));
  font-size: 12px;
  color: var(--dsw-alias-label-primary, #333);
}
.dsh-wb-ctxcard-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}
.dsh-wb-ctxcard-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary, #333);
}
.dsh-wb-ctxcard-close {
  width: 24px;
  height: 24px;
  border: none;
  border-radius: 6px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  color: var(--dsw-alias-label-tertiary, #9ca3af);
  cursor: pointer;
  transition: background-color .2s;
}
.dsh-wb-ctxcard-close:hover {
  background: var(--dsw-alias-bg-hover, rgba(128,128,128,.08));
  color: var(--dsw-alias-label-primary, #333);
}
.dsh-wb-ctxcard-stats {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 10px;
}
.dsh-wb-ctxcard-pc {
  font-size: 20px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-primary, #333);
}
.dsh-wb-ctxcard-used {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  line-height: 20px;
  color: var(--dsw-alias-label-tertiary, #9ca3af);
}
.dsh-wb-ctxcard-used > span:last-child {
  font-variant-numeric: tabular-nums;
}
.dsh-wb-ctxcard-bartrack {
  height: 8px;
  border-radius: 4px;
  overflow: hidden;
  background: rgba(128,128,128,.12);
  margin-bottom: 12px;
}
.dsh-wb-ctxcard-barfill {
  height: 100%;
  display: flex;
  border-radius: 4px;
  overflow: hidden;
  transition: width .3s;
}
.dsh-wb-ctxcard-barfill .seg-sp { background: var(--wb-control-on, #00c29a); }
.dsh-wb-ctxcard-barfill .seg-tools { background: #e7b86d; }
.dsh-wb-ctxcard-barfill .seg-conv { background: #835cff; }
.dsh-wb-ctxcard-barfill .seg-rest { background: rgba(128,128,128,.25); }
.dsh-wb-ctxcard-legend {
  display: flex;
  flex-direction: column;
}
.dsh-wb-ctxcard-lrow {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 0;
  font-variant-numeric: tabular-nums;
}
.dsh-wb-ctxcard-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}
.dsh-wb-ctxcard-dot.seg-sp { background: var(--wb-control-on, #00c29a); }
.dsh-wb-ctxcard-dot.seg-tools { background: #e7b86d; }
.dsh-wb-ctxcard-dot.seg-conv { background: #835cff; }
.dsh-wb-ctxcard-ico {
  width: 12px;
  height: 12px;
  flex-shrink: 0;
  display: inline-flex;
  color: var(--dsw-alias-label-tertiary, #9ca3af);
}
.dsh-wb-ctxcard-lname {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--dsw-alias-label-secondary, #666);
}
.dsh-wb-ctxcard-lval {
  color: var(--dsw-alias-label-tertiary, #9ca3af);
  flex-shrink: 0;
}

/* ============ 36. \u6A21\u578B\u5207\u6362\u63D0\u793A ============
   \u5206\u9694\u7EBF\u63D2\u5728 [data-chat-flow] \u672B\u5C3E\uFF1Btoast \u6302 body \u9876\u90E8\u5C45\u4E2D\u3002
   \u6587\u5B57\u8272\u5BF9\u9F50 WorkBuddy \u7684 cb-text-tertiary\uFF08\u4EAE #a0a0a0 / \u6697 #ffffff73\uFF09\u3002
   \u90FD\u5957\u95E8\u63A7\u5C5E\u6027\uFF1A\u5F00\u5173\u5173\u6389\u65F6\u5DF2\u6709\u5206\u9694\u7EBF\u4E5F\u4E00\u5E76\u9690\u85CF\u3002 */
html[data-dsh-wb-model-switch="on"] .dsh-wb-model-switch {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 16px 24px calc(var(--dsh-composer-height, 152px) + 16px);
  font-size: 12px;
  line-height: 20px;
  color: #a0a0a0;
  user-select: none;
}
html[data-dsh-wb-model-switch="on"] body[data-ds-dark-theme] .dsh-wb-model-switch {
  color: rgba(255, 255, 255, .45);
}
html[data-dsh-wb-model-switch="on"] .dsh-wb-model-switch::before,
html[data-dsh-wb-model-switch="on"] .dsh-wb-model-switch::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--dsw-alias-line, rgba(128,128,128,.16));
}
html[data-dsh-wb-model-switch="off"] .dsh-wb-model-switch {
  display: none;
}
.dsh-wb-model-switch-toast {
  position: fixed;
  top: 16px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 9999;
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: min(420px, calc(100vw - 48px));
  padding: 10px 14px;
  border-radius: 12px;
  font-size: 13px;
  line-height: 18px;
  color: var(--dsw-alias-label-primary, #333);
  background: var(--dsw-specific-menu, var(--dsw-alias-bg-layer-1, #fff));
  border: 1px solid var(--dsw-alias-line, rgba(128,128,128,.16));
  box-shadow: var(--dsw-elevation-prominent, 0 8px 28px rgba(0,0,0,.14));
  animation: dsh-wb-model-switch-toast-in .2s ease-out;
  transition: opacity .3s, transform .3s;
}
.dsh-wb-model-switch-toast.is-hide {
  opacity: 0;
  transform: translateX(-50%) translateY(-6px);
}
.dsh-wb-model-switch-toast-ico {
  display: inline-flex;
  flex-shrink: 0;
  color: #d97706;
}
@keyframes dsh-wb-model-switch-toast-in {
  from { opacity: 0; transform: translateX(-50%) translateY(-6px); }
  to { opacity: 1; transform: translateX(-50%) translateY(0); }
}

html[data-dsh-wb-live-reasoning="on"] [data-variant="think"][data-expanded] [data-open] > div[class*="_thinkBody"] {
  max-height: 224px;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  transform-origin: top;
  animation: dsh-wb-live-reasoning-in 220ms cubic-bezier(.22,1,.36,1);
}
html[data-dsh-wb-live-reasoning="on"] [data-variant="think"][data-wb-reasoning-closing] {
  overflow: hidden;
  pointer-events: none;
}
html[data-dsh-wb-live-reasoning="on"] [data-variant="think"][data-wb-reasoning-closing] [data-open] > div[class*="_thinkBody"] {
  opacity: 0;
  transform: translateY(-4px);
  transition: opacity 240ms ease, transform 280ms cubic-bezier(.4,0,.2,1);
}
@keyframes dsh-wb-live-reasoning-in {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
@media (prefers-reduced-motion: reduce) {
  html[data-dsh-wb-live-reasoning="on"] [data-variant="think"][data-expanded] [data-open] > div[class*="_thinkBody"] {
    animation: none;
    scroll-behavior: auto;
  }
  html[data-dsh-wb-live-reasoning="on"] [data-variant="think"][data-wb-reasoning-closing] [data-open] > div[class*="_thinkBody"] {
    transition: none;
  }
}

`;
function installWidgetStyle() {
  const existing = document.getElementById(WIDGET_STYLE_ID);
  if (existing !== null) existing.remove();
  const tag = document.createElement("style");
  tag.id = WIDGET_STYLE_ID;
  tag.textContent = WIDGET_CSS;
  document.head.appendChild(tag);
  return () => {
    const node = document.getElementById(WIDGET_STYLE_ID);
    if (node !== null) node.remove();
  };
}
function installStyle() {
  const existing = document.getElementById(STYLE_ID);
  if (existing !== null) existing.remove();
  const tag = document.createElement("style");
  tag.id = STYLE_ID;
  tag.textContent = CSS;
  document.head.appendChild(tag);
  return () => {
    const node = document.getElementById(STYLE_ID);
    if (node !== null) node.remove();
  };
}
var DRIFT = { active: false, listeners: /* @__PURE__ */ new Set() };
function setDrift(active) {
  if (DRIFT.active === active) return;
  DRIFT.active = active;
  for (const fn of DRIFT.listeners) {
    try {
      fn(active);
    } catch {
    }
  }
}
function probe() {
  const root = document.documentElement;
  let observer = null;
  const stop = () => {
    if (observer !== null) {
      observer.disconnect();
      observer = null;
    }
  };
  const check = () => {
    if (document.querySelector(".wtg9ga_panelRow, .wtg9ga_root") === null) return false;
    root.setAttribute("data-dsh-wb", "");
    setDrift(false);
    stop();
    return true;
  };
  if (check()) return stop;
  if (typeof MutationObserver === "function") {
    const current = new MutationObserver(() => {
      check();
    });
    observer = current;
    current.observe(root, { childList: true, subtree: true });
    setTimeout(() => {
      stop();
      if (root.hasAttribute("data-dsh-wb")) return;
      setDrift(true);
      console.warn(
        "[dsh-workbuddy-theme] \u4FA7\u680F\u8282\u70B9 10 \u79D2\u672A\u51FA\u73B0\uFF1A\u5BBF\u4E3B\u7C7B\u540D\u7591\u4F3C\u6F02\u79FB\uFF0C\u7ED3\u6784\u5C42\u5DF2\u505C\u7528\uFF0C\u914D\u8272\u4E0E\u5B57\u4F53\u4E0D\u53D7\u5F71\u54CD\u3002\u8BF7\u66F4\u65B0 dsh-workbuddy-theme \u5230\u6700\u65B0\u7248\u3002"
      );
    }, 1e4);
  }
  console.info(
    "[dsh-workbuddy-theme] \u5C1A\u672A\u627E\u5230 DSH \u4FA7\u680F\u8282\u70B9\uFF08.wtg9ga_*\uFF09\u3002\u914D\u8272\u4E0E\u5B57\u4F53\u4F1A\u7ACB\u5373\u751F\u6548\uFF0C\u4FA7\u680F\u4E0E\u8F93\u5165\u5361\u7684\u7ED3\u6784\u7EC6\u8282\u7B49\u4FA7\u680F\u6302\u8F7D\u540E\u518D\u542F\u7528\uFF1B\u82E5\u957F\u65F6\u95F4\u65E0\u6548\uFF0C\u8BF4\u660E DSH \u5DF2\u5347\u7EA7\uFF0C\u8BF7\u67E5\u770B\u63D2\u4EF6\u662F\u5426\u6709\u65B0\u7248\u672C\u3002"
  );
  return stop;
}

// src/client/appearance.ts
var ACCENT_KEY = "dsh-workbuddy-theme:accent";
function accentChoice() {
  try {
    const v = localStorage.getItem(ACCENT_KEY);
    return v === "indigo" || v === "amber" ? v : "mint";
  } catch {
    return "mint";
  }
}
function writeAccent(id) {
  try {
    if (id === "mint") localStorage.removeItem(ACCENT_KEY);
    else localStorage.setItem(ACCENT_KEY, id);
  } catch {
  }
}
var DENSITY_KEY = "dsh-workbuddy-theme:density";
function densityChoice() {
  try {
    const v = localStorage.getItem(DENSITY_KEY);
    return v === "compact" || v === "roomy" ? v : "standard";
  } catch {
    return "standard";
  }
}
function writeDensity(id) {
  try {
    if (id === "standard") localStorage.removeItem(DENSITY_KEY);
    else localStorage.setItem(DENSITY_KEY, id);
  } catch {
  }
}
var SESSION_DENSITY_KEY = "dsh-workbuddy-theme:session-density";
function sessionListDensityChoice() {
  try {
    const value = localStorage.getItem(SESSION_DENSITY_KEY);
    return value === "compact" || value === "roomy" ? value : "standard";
  } catch {
    return "standard";
  }
}
function writeSessionListDensity(id) {
  try {
    if (id === "standard") localStorage.removeItem(SESSION_DENSITY_KEY);
    else localStorage.setItem(SESSION_DENSITY_KEY, id);
  } catch {
  }
  applySessionListDensity();
}
function applySessionListDensity() {
  const value = sessionListDensityChoice();
  if (value === "standard") document.documentElement.removeAttribute("data-dsh-wb-session-density");
  else document.documentElement.setAttribute("data-dsh-wb-session-density", value);
}
var SKIN_KEY = "dsh-workbuddy-theme:skin";
function skinChoice() {
  try {
    const v = localStorage.getItem(SKIN_KEY);
    if (v === null || v === "") return "";
    return SKIN_PRESETS.some((p) => p.id === v) ? v : "";
  } catch {
    return "";
  }
}
var skinPreviewId = null;
var skinPreviewTimer = 0;
function clearSkinPreview() {
  if (skinPreviewTimer !== 0) {
    clearTimeout(skinPreviewTimer);
    skinPreviewTimer = 0;
  }
  skinPreviewId = null;
}
function previewSkin(id) {
  if (skinPreviewTimer !== 0) {
    clearTimeout(skinPreviewTimer);
    skinPreviewTimer = 0;
  }
  if (skinPreviewId === id) return;
  skinPreviewId = id;
  try {
    REAPPLY.call({ fade: false });
  } catch {
  }
}
function endSkinPreview() {
  if (skinPreviewId === null || skinPreviewTimer !== 0) return;
  skinPreviewTimer = setTimeout(() => {
    skinPreviewTimer = 0;
    if (skinPreviewId === null) return;
    skinPreviewId = null;
    try {
      REAPPLY.call({ fade: false });
    } catch {
    }
  }, 150);
}
function currentSkin() {
  const id = skinPreviewId !== null ? skinPreviewId : skinChoice();
  return id === "" ? null : SKIN_PRESETS.find((p) => p.id === id) ?? null;
}
function writeSkin(id) {
  try {
    if (id === "" || id === null || id === void 0) localStorage.removeItem(SKIN_KEY);
    else localStorage.setItem(SKIN_KEY, id);
  } catch {
  }
}
function skinPreviewVars(preset) {
  const surface = preset.surface ?? {};
  return {
    "--bk-bg": surface["--dsw-alias-bg-base"] ?? "#ffffff",
    "--bk-side": surface["--dsw-specific-sidebar-fill"] ?? "#f7f7f7",
    "--bk-card": surface["--dsw-alias-bg-layer-1"] ?? "#ffffff",
    "--bk-bubble": preset.bubble?.light ?? "#f2f2f2",
    "--bk-line": preset.border?.light ?? "#e6e6e6",
    "--bk-accent": preset.accent?.["--wb-control-on"]?.light ?? "#00c29a"
  };
}

// src/client/structure.ts
function installStructure() {
  const removeStyle = installStyle();
  const stopProbe = probe();
  applySessionListDensity();
  return () => {
    stopProbe();
    removeStyle();
    document.documentElement.removeAttribute("data-dsh-wb");
    document.documentElement.removeAttribute("data-dsh-wb-density");
    document.documentElement.removeAttribute("data-dsh-wb-session-density");
  };
}

// src/client/font.ts
var FONT_KEY = "dsh-workbuddy-theme:bundled-font";
var FONT_FAMILY = "WorkBuddy Sans";
var FONT_STYLE_ID = "dsh-workbuddy-theme-font-face";
var FONT_BASE = "/dsh-workbuddy-theme/font";
var FONT_DESC = "\u5F00\u542F\u540E\u754C\u9762\u4E2D\u6587\u6574\u7AD9\u6362\u6210 HarmonyOS Sans SC\uFF1A\u672C\u673A\u5DF2\u88C5\u76F4\u63A5\u7528\uFF1B\u672A\u88C5\u65F6\u8BE2\u95EE\u540E\u4E0B\u8F7D\uFF08\u7EA6 3 MB\uFF0C\u4EC5\u4E00\u6B21\uFF09\uFF0C\u4E0D\u968F\u63D2\u4EF6\u66F4\u65B0\u91CD\u590D\u4E0B\u8F7D\u3002\u4EE3\u7801\u4ECD\u7528\u7B49\u5BBD\u6808\uFF0C\u9075\u5FAA HarmonyOS Sans \u5B57\u4F53\u8BB8\u53EF\u534F\u8BAE\u3002";
var FONT_OFF_DESC = "\u5173\u95ED\u65F6\u754C\u9762\u7528\u7CFB\u7EDF\u4E2D\u6587\u6808\uFF08PingFang SC \u2192 \u5FAE\u8F6F\u96C5\u9ED1\uFF09\uFF0C\u4EE3\u7801\u7528\u7B49\u5BBD\u6808\u3002";
var FONT = { listeners: /* @__PURE__ */ new Set() };
function bundledFontEnabled() {
  try {
    return localStorage.getItem(FONT_KEY) === "1";
  } catch {
    return false;
  }
}
function writeBundledFont(next, message) {
  try {
    if (next) localStorage.setItem(FONT_KEY, "1");
    else localStorage.removeItem(FONT_KEY);
  } catch {
  }
  for (const fn of FONT.listeners) {
    try {
      fn(next, message);
    } catch {
    }
  }
}
function fontFailureText(reason) {
  if (reason === "declined") return "\u5DF2\u53D6\u6D88\uFF0C\u5B57\u4F53\u672A\u4E0B\u8F7D";
  if (reason === "unavailable") return "\u5B57\u4F53\u670D\u52A1\u4E0D\u53EF\u7528\uFF0C\u91CD\u542F DSH \u540E\u518D\u8BD5";
  if (reason === "download_failed") return "\u5B57\u4F53\u4E0B\u8F7D\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u540E\u91CD\u8BD5";
  if (reason === "not_loaded") return "\u5B57\u4F53\u5DF2\u4E0B\u8F7D\u4F46\u9875\u9762\u52A0\u8F7D\u5931\u8D25\uFF0C\u5DF2\u56DE\u9000\u9ED8\u8BA4\u5B57\u4F53";
  return "\u5B57\u4F53\u4E0B\u8F7D\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5";
}
function hasSystemFont() {
  try {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (ctx === null) return false;
    const probe2 = "WorkBuddy \u5B57\u4F53\u68C0\u6D4B FontCheck 1234";
    ctx.font = '64px "HarmonyOS Sans SC", monospace';
    const withFont = ctx.measureText(probe2).width;
    ctx.font = "64px monospace";
    const fallback = ctx.measureText(probe2).width;
    return Math.abs(withFont - fallback) > 0.5;
  } catch {
    return false;
  }
}
var fontFaceDisposer = null;
function installFontFace() {
  if (fontFaceDisposer !== null) return;
  let el = document.getElementById(FONT_STYLE_ID);
  if (el === null) {
    el = document.createElement("style");
    el.id = FONT_STYLE_ID;
    document.head.appendChild(el);
  }
  el.textContent = '@font-face{font-family:"' + FONT_FAMILY + '";src:local("HarmonyOS Sans SC"),url("' + FONT_BASE + '/file") format("woff2");font-style:normal;font-weight:400 900;font-display:swap}';
  const disposer = () => {
    el.remove();
    if (fontFaceDisposer === disposer) fontFaceDisposer = null;
  };
  fontFaceDisposer = disposer;
  track(disposer);
}
function removeFontFace() {
  if (fontFaceDisposer !== null) fontFaceDisposer();
  else document.getElementById(FONT_STYLE_ID)?.remove();
}
async function ensureFont() {
  if (hasSystemFont()) return { ok: true };
  let state;
  try {
    state = await fetch(FONT_BASE + "/state", { headers: { "x-dsh-workbuddy": "dsh" }, signal: AbortSignal.timeout(8e3) }).then((r) => r.json());
  } catch {
    return { ok: false, reason: "unavailable" };
  }
  if (typeof state?.present !== "boolean") return { ok: false, reason: "unavailable" };
  if (state.present === false) {
    const ok = window.confirm(
      "WorkBuddy \u4E3B\u9898\u9700\u8981 HarmonyOS Sans SC\uFF08\u7EA6 3 MB\uFF09\uFF0C\u672C\u673A\u672A\u68C0\u6D4B\u5230\u3002\n\u5C06\u4ECE\u7F51\u7EDC\u4E0B\u8F7D\u5230\u672C\u673A\uFF08\u4EC5\u4E00\u6B21\uFF09\uFF0C\u786E\u8BA4\u5417\uFF1F"
    );
    if (!ok) return { ok: false, reason: "declined" };
    let result;
    try {
      result = await fetch(FONT_BASE + "/download", {
        method: "POST",
        headers: { "content-type": "application/json", "x-dsh-workbuddy": "dsh" },
        body: "{}",
        signal: AbortSignal.timeout(3e4)
      }).then((r) => r.json());
    } catch {
      return { ok: false, reason: "unavailable" };
    }
    if (result?.ok !== true) return { ok: false, reason: result?.error?.code ?? "copy_failed" };
  }
  return { ok: true };
}
async function verifyFontFace() {
  if (typeof document.fonts?.load !== "function" || typeof document.fonts?.check !== "function") {
    return { ok: true };
  }
  try {
    await Promise.race([
      document.fonts.load('16px "' + FONT_FAMILY + '"'),
      new Promise((resolve) => setTimeout(resolve, 8e3))
    ]);
    return document.fonts.check('16px "' + FONT_FAMILY + '"') ? { ok: true } : { ok: false, reason: "not_loaded" };
  } catch {
    return { ok: false, reason: "not_loaded" };
  }
}

// src/client/skin.ts
var SKIN_STYLE_ID = "dsh-workbuddy-skin-css";
function installSkinStyle() {
  const existing = document.getElementById(SKIN_STYLE_ID);
  if (existing !== null) existing.remove();
  const skin = currentSkin();
  if (skin === null) return () => {
  };
  const body = Object.entries(skin.surface).map(([name, value]) => `  ${name}: ${value};`).join("\n");
  let css = `body:not([data-ds-dark-theme]) {
${body}
}
`;
  if (skin.shadow) {
    const elev = ["--dsw-elevation-panel", "--dsw-elevation-prominent", "--dsw-elevation-soft"].map((name) => `  ${name}: var(--dsw-elevation-stroke), ${skin.shadow.popover};`).join("\n");
    const stroke = skin.shadow.stroke ? `  --dsw-elevation-stroke-color: ${skin.shadow.stroke};
` : "";
    css += `body:not([data-ds-dark-theme]),
body:not([data-ds-dark-theme]) * {
${stroke}${elev}
}
`;
  }
  const tag = document.createElement("style");
  tag.id = SKIN_STYLE_ID;
  tag.textContent = css;
  document.head.appendChild(tag);
  return () => {
    const node = document.getElementById(SKIN_STYLE_ID);
    if (node !== null) node.remove();
  };
}
function buildTokens() {
  const tokens = {};
  for (const [name, pair] of Object.entries(STATIC_TOKENS)) tokens[name] = { light: pair.light, dark: pair.dark };
  for (const [name, pair] of Object.entries(FONT_TOKENS)) tokens[name] = { light: pair.light, dark: pair.dark };
  for (const [name, pair] of Object.entries(SEMANTIC_TOKENS)) tokens[name] = { light: pair.light, dark: pair.dark };
  for (const [name, pair] of Object.entries(ACCENTS[accentChoice()])) tokens[name] = { light: pair.light, dark: pair.dark };
  const skin = currentSkin();
  if (skin !== null) {
    for (const [name, pair] of Object.entries(skin.accent)) tokens[name] = { light: pair.light, dark: pair.dark };
    tokens["--wb-bubble-fill"] = { light: skin.bubble.light, dark: skin.bubble.dark };
    tokens["--wb-border"] = { light: skin.border.light, dark: skin.border.dark };
  }
  if (bundledFontEnabled()) {
    const stack = '"' + FONT_FAMILY + '", ' + UI_FONT;
    tokens["--dsw-font-family"] = { light: stack, dark: stack };
  }
  return tokens;
}

// src/client/kun-gif.ts
var KUN_GIF_SRC = "data:image/gif;base64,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";
function makeKunAction(React2) {
  return function WorkBuddyKun() {
    return React2.createElement("img", {
      className: "dsh-wb-kun",
      src: KUN_GIF_SRC,
      alt: "",
      draggable: false,
      "aria-hidden": "true",
      title: "\u4F60\u5E72\u561B\uFF5E\u54CE\u54DF"
    });
  };
}

// src/client/gates.ts
function applyCodehlGate() {
  document.documentElement.setAttribute("data-dsh-wb-codehl", isEnabled() && codehlEnabled() ? "on" : "off");
}
var SURFACE_KEY = "dsh-workbuddy-theme:surface";
function surfaceEnabled() {
  try {
    return localStorage.getItem(SURFACE_KEY) !== "0";
  } catch {
    return true;
  }
}
function writeSurface(on) {
  try {
    localStorage.setItem(SURFACE_KEY, on ? "1" : "0");
  } catch {
  }
  applySurfaceGate();
}
function applySurfaceGate() {
  document.documentElement.setAttribute("data-dsh-wb-surface", isEnabled() && surfaceEnabled() ? "on" : "off");
}
var MOTION_KEY = "dsh-workbuddy-theme:motion";
function motionEnabled() {
  try {
    return localStorage.getItem(MOTION_KEY) !== "0";
  } catch {
    return true;
  }
}
function writeMotion(on) {
  try {
    localStorage.setItem(MOTION_KEY, on ? "1" : "0");
  } catch {
  }
  applyMotionGate();
}
function applyMotionGate() {
  document.documentElement.setAttribute("data-dsh-wb-motion", isEnabled() && motionEnabled() ? "on" : "off");
}
var ICONS_KEY = "dsh-workbuddy-theme:icons";
function iconsEnabled() {
  try {
    return localStorage.getItem(ICONS_KEY) !== "0";
  } catch {
    return true;
  }
}
function writeIcons(on) {
  try {
    localStorage.setItem(ICONS_KEY, on ? "1" : "0");
  } catch {
  }
  applyIconsGate();
}
function applyIconsGate() {
  document.documentElement.setAttribute("data-dsh-wb-icons", isEnabled() && iconsEnabled() ? "on" : "off");
}
var KUNGIF_KEY = "dsh-workbuddy-theme:kun-gif";
function kunGifEnabled() {
  try {
    return localStorage.getItem(KUNGIF_KEY) !== "0";
  } catch {
    return true;
  }
}
function writeKunGif(on) {
  try {
    localStorage.setItem(KUNGIF_KEY, on ? "1" : "0");
  } catch {
  }
  applyKunGifGate();
}
function applyKunGifGate() {
  const on = isEnabled() && kunGifEnabled();
  document.documentElement.setAttribute("data-dsh-wb-kun-gif", on ? "on" : "off");
  if (on) document.documentElement.style.setProperty("--wb-kun-gif", 'url("' + KUN_GIF_SRC + '")');
  else document.documentElement.style.removeProperty("--wb-kun-gif");
}
var HISTORY_NAV_KEY = "dsh-workbuddy-theme:history-nav";
function historyNavEnabled() {
  try {
    return localStorage.getItem(HISTORY_NAV_KEY) === "1";
  } catch {
    return false;
  }
}
function writeHistoryNav(on) {
  try {
    localStorage.setItem(HISTORY_NAV_KEY, on ? "1" : "0");
  } catch {
  }
  applyHistoryNavGate();
}
function applyHistoryNavGate() {
  document.documentElement.setAttribute("data-dsh-wb-history-nav", isEnabled() && historyNavEnabled() ? "on" : "off");
  notifyGate();
}
var LIVE_REASONING_KEY = "dsh-workbuddy-theme:live-reasoning";
function liveReasoningEnabled() {
  try {
    return localStorage.getItem(LIVE_REASONING_KEY) === "1";
  } catch {
    return false;
  }
}
function writeLiveReasoning(on) {
  try {
    localStorage.setItem(LIVE_REASONING_KEY, on ? "1" : "0");
  } catch {
  }
  applyLiveReasoningGate();
}
function applyLiveReasoningGate() {
  document.documentElement.setAttribute("data-dsh-wb-live-reasoning", isEnabled() && liveReasoningEnabled() ? "on" : "off");
  notifyGate();
}
var NO_WORKSPACE_KEY = "dsh-workbuddy-theme:no-workspace";
function noWorkspaceEnabled() {
  try {
    return localStorage.getItem(NO_WORKSPACE_KEY) !== "0";
  } catch {
    return true;
  }
}
function writeNoWorkspace(on) {
  try {
    localStorage.setItem(NO_WORKSPACE_KEY, on ? "1" : "0");
  } catch {
  }
  applyNoWorkspaceGate();
}
function applyNoWorkspaceGate() {
  document.documentElement.setAttribute("data-dsh-wb-no-workspace", isEnabled() && noWorkspaceEnabled() ? "on" : "off");
  notifyGate();
}
var CONTEXT_CARD_KEY = "dsh-workbuddy-theme:context-card";
function contextCardEnabled() {
  try {
    return localStorage.getItem(CONTEXT_CARD_KEY) !== "0";
  } catch {
    return true;
  }
}
function writeContextCard(on) {
  try {
    if (on) localStorage.removeItem(CONTEXT_CARD_KEY);
    else localStorage.setItem(CONTEXT_CARD_KEY, "0");
  } catch {
  }
  applyContextCardGate();
}
function applyContextCardGate() {
  document.documentElement.setAttribute("data-dsh-wb-context-card", isEnabled() && contextCardEnabled() ? "on" : "off");
  notifyGate();
}
var MODEL_SWITCH_KEY = "dsh-workbuddy-theme:model-switch";
function modelSwitchEnabled() {
  try {
    return localStorage.getItem(MODEL_SWITCH_KEY) !== "0";
  } catch {
    return true;
  }
}
function writeModelSwitch(on) {
  try {
    if (on) localStorage.removeItem(MODEL_SWITCH_KEY);
    else localStorage.setItem(MODEL_SWITCH_KEY, "0");
  } catch {
  }
  applyModelSwitchGate();
}
function applyModelSwitchGate() {
  document.documentElement.setAttribute("data-dsh-wb-model-switch", isEnabled() && modelSwitchEnabled() ? "on" : "off");
}
var AUTOMATION_CARDS_KEY = "dsh-workbuddy-theme:automation-cards";
function automationCardsEnabled() {
  try {
    return localStorage.getItem(AUTOMATION_CARDS_KEY) !== "0";
  } catch {
    return true;
  }
}
function writeAutomationCards(on) {
  try {
    if (on) localStorage.removeItem(AUTOMATION_CARDS_KEY);
    else localStorage.setItem(AUTOMATION_CARDS_KEY, "0");
  } catch {
  }
  applyAutomationCardsGate();
}
function applyAutomationCardsGate() {
  document.documentElement.setAttribute("data-dsh-wb-automation-cards", isEnabled() && automationCardsEnabled() ? "on" : "off");
  notifyGate();
}
var PLACEHOLDER_KEY = "dsh-workbuddy-theme:placeholder";
function placeholderEnabled() {
  try {
    return localStorage.getItem(PLACEHOLDER_KEY) !== "0";
  } catch {
    return true;
  }
}
function writePlaceholder(on) {
  try {
    if (on) localStorage.removeItem(PLACEHOLDER_KEY);
    else localStorage.setItem(PLACEHOLDER_KEY, "0");
  } catch {
  }
}
var PLACEHOLDER_POOL = [
  "\u8BF4\u8BF4\u4F60\u60F3\u5B8C\u6210\u4EC0\u4E48\uFF0CEnter \u53D1\u9001",
  "\u53EF\u4EE5 @ \u6587\u4EF6\uFF0C/ \u8C03\u7528\u547D\u4EE4",
  "Shift+Enter \u6362\u884C\uFF0CCtrl+F \u641C\u7D22\u4F1A\u8BDD",
  "\u628A\u60F3\u6CD5\u4E22\u8FC7\u6765\uFF0C\u6211\u6765\u6574\u7406\u6210\u4EFB\u52A1",
  "\u9700\u8981\u6211\u5148\u770B\u770B\u9879\u76EE\u7ED3\u6784\u5417",
  "\u63CF\u8FF0\u5F97\u8D8A\u5177\u4F53\uFF0C\u7ED3\u679C\u8D8A\u63A5\u8FD1\u9884\u671F"
];
function applyDividerGate() {
  document.documentElement.setAttribute("data-dsh-wb-divider", isEnabled() ? "on" : "off");
}
var CODEHL_KEY = "dsh-workbuddy-theme:codehl";
function codehlEnabled() {
  try {
    return localStorage.getItem(CODEHL_KEY) !== "0";
  } catch {
    return true;
  }
}
function writeCodehl(on) {
  try {
    localStorage.setItem(CODEHL_KEY, on ? "1" : "0");
  } catch {
  }
  applyCodehlGate();
}

// src/client/live-reasoning.ts
var SLOT = "conversation.chat.node";
var REASONING_BODY = "conversation.chat.reasoning.body";
var MESSAGE_IMAGES = "conversation.chat.message.images";
var REASONING_ALIAS = "dsh-workbuddy-theme.live-reasoning.body";
var IMAGES_ALIAS = "dsh-workbuddy-theme.live-reasoning.images";
var CHILD_ALIASES = {
  [REASONING_BODY]: REASONING_ALIAS,
  [MESSAGE_IMAGES]: IMAGES_ALIAS
};
var COLLAPSE_MS = 280;
function reasoningRoots(nodeKey, expandedOnly = false) {
  const selector = expandedOnly ? '[data-variant="think"][data-expanded]' : '[data-variant="think"]';
  const roots = [];
  for (const seat of document.querySelectorAll("[data-chat-node-key]")) {
    if (seat.getAttribute("data-chat-node-key") !== nodeKey || seat.closest("[hidden], [inert]") !== null) continue;
    for (const root of seat.querySelectorAll(selector)) roots.push(root);
  }
  return roots;
}
function reducedMotion() {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}
function createReasoningStore(nodeKey, initiallyRunning) {
  let running = initiallyRunning;
  let targetRunning = initiallyRunning;
  let revision = 0;
  const choices = /* @__PURE__ */ new Map();
  const listeners = /* @__PURE__ */ new Set();
  const collapses = /* @__PURE__ */ new Set();
  const bodyCleanups = [];
  const managedBodies = /* @__PURE__ */ new WeakSet();
  const autoScrollTargets = /* @__PURE__ */ new WeakMap();
  const emit = () => {
    revision += 1;
    for (const listener of listeners) listener();
  };
  const cancelCollapses = () => {
    for (const cancel of [...collapses]) cancel();
  };
  const setRunning = (next) => {
    if (running === next) return;
    running = next;
    choices.clear();
    emit();
  };
  const setChoice = (id, open) => {
    choices.set(id, open);
    emit();
  };
  const collapse = (roots, done) => {
    const visible = roots.filter((root) => root.isConnected);
    if (visible.length === 0 || reducedMotion()) {
      done();
      return;
    }
    let settled = false;
    const animations = [];
    let timer = 0;
    const cleanup = () => {
      clearTimeout(timer);
      for (const animation of animations) {
        try {
          animation.cancel();
        } catch {
        }
      }
      for (const root of visible) root.removeAttribute("data-wb-reasoning-closing");
      collapses.delete(cancel);
    };
    const finish = () => {
      if (settled) return;
      settled = true;
      cleanup();
      done();
    };
    const cancel = () => {
      if (settled) return;
      settled = true;
      cleanup();
    };
    collapses.add(cancel);
    for (const root of visible) {
      const from = root.getBoundingClientRect().height;
      const header = root.querySelector("[data-disclosure-header]");
      const to = header?.getBoundingClientRect().height || 24;
      if (from <= to + 1 || typeof root.animate !== "function") continue;
      root.setAttribute("data-wb-reasoning-closing", "");
      animations.push(root.animate([
        { height: from + "px", opacity: 1 },
        { height: to + "px", opacity: 0.72 }
      ], { duration: COLLAPSE_MS, easing: "cubic-bezier(.4,0,.2,1)", fill: "both" }));
    }
    if (animations.length === 0) {
      finish();
      return;
    }
    Promise.all(animations.map((animation) => animation.finished.catch(() => void 0))).then(finish);
    timer = window.setTimeout(finish, COLLAPSE_MS + 100);
  };
  const manageBody = (body) => {
    if (managedBodies.has(body)) return;
    managedBodies.add(body);
    body.dataset.wbReasoningFollow = "1";
    const pause = () => {
      autoScrollTargets.delete(body);
      body.dataset.wbReasoningFollow = "0";
    };
    const onScroll = () => {
      const target = autoScrollTargets.get(body);
      if (target !== void 0) {
        if (Math.abs(body.scrollTop - target) > 2) return;
        autoScrollTargets.delete(body);
      }
      const nearBottom = body.scrollHeight - body.scrollTop - body.clientHeight < 5;
      body.dataset.wbReasoningFollow = nearBottom ? "1" : "0";
    };
    body.addEventListener("wheel", pause, { passive: true });
    body.addEventListener("pointerdown", pause, { passive: true });
    body.addEventListener("scroll", onScroll, { passive: true });
    bodyCleanups.push(() => {
      body.removeEventListener("wheel", pause);
      body.removeEventListener("pointerdown", pause);
      body.removeEventListener("scroll", onScroll);
      delete body.dataset.wbReasoningFollow;
    });
  };
  return {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => revision,
    expanded: (id) => choices.get(id) ?? running,
    setChoice,
    toggle: (id, expanded) => {
      if (!expanded) {
        setChoice(id, true);
        return;
      }
      const roots = reasoningRoots(nodeKey, true);
      if (roots.length === 1) collapse(roots, () => setChoice(id, false));
      else setChoice(id, false);
    },
    syncRunning: (next) => {
      if (next) {
        if (!targetRunning) cancelCollapses();
        targetRunning = true;
        setRunning(true);
      } else {
        const shouldCollapse = targetRunning;
        targetRunning = false;
        if (shouldCollapse && running) {
          const roots = reasoningRoots(nodeKey, true);
          if (roots.length === 0) setRunning(false);
          else collapse(roots, () => setRunning(false));
        }
      }
    },
    reset: () => {
      targetRunning = false;
      cancelCollapses();
      setRunning(false);
    },
    follow: (active) => {
      if (!active) return;
      for (const root of reasoningRoots(nodeKey, true)) {
        const body = root.querySelector('[data-open] > div[class*="_thinkBody"]');
        if (body === null) continue;
        manageBody(body);
        if (body.dataset.wbReasoningFollow !== "1") continue;
        const top = body.scrollHeight;
        if (Math.abs(body.scrollHeight - body.scrollTop - body.clientHeight) <= 1) continue;
        autoScrollTargets.set(body, Math.max(0, body.scrollHeight - body.clientHeight));
        body.scrollTo({ top, behavior: reducedMotion() ? "auto" : "smooth" });
      }
    },
    dispose: () => {
      cancelCollapses();
      for (const cleanup of bodyCleanups.splice(0)) cleanup();
      listeners.clear();
      choices.clear();
    }
  };
}
function mirrorSingleSlot(slots, source, target) {
  let current = null;
  let dispose2 = () => {
  };
  const reconcile = () => {
    const next = slots.entriesOfSlot(source)[0];
    if (next === current) return;
    dispose2();
    current = next;
    if (next === null || next === void 0) {
      dispose2 = () => {
      };
      return;
    }
    const { component, options, children: _children, ...metadata } = next;
    dispose2 = slots.register({ ...options, ...metadata, name: target }, component);
  };
  const unsubscribe = slots.subscribe(source, reconcile);
  reconcile();
  return () => {
    unsubscribe();
    dispose2();
    current = null;
  };
}
function installLiveReasoning(slots, React2) {
  let officialEntry = null;
  let Native = null;
  let teardownReplacement = () => {
  };
  const reconcile = () => {
    const nextEntry = (slots.entries(SLOT) || []).find((entry) => entry.options?.key === "assistant-step" && (entry.options?.priority ?? 0) === 0);
    const nextNative = nextEntry?.component;
    if (nextEntry === officialEntry && nextNative === Native) return;
    teardownReplacement();
    officialEntry = nextEntry ?? null;
    Native = nextNative ?? null;
    const renderable = typeof Native === "function" || Native !== null && typeof Native === "object" && Native.$$typeof !== void 0;
    if (officialEntry === null || !renderable) {
      teardownReplacement = () => {
      };
      return;
    }
    function LiveReasoningAssistant(props) {
      const [gate, setGate] = React2.useState(() => isEnabled() && liveReasoningEnabled());
      React2.useEffect(() => {
        const update = () => setGate(isEnabled() && liveReasoningEnabled());
        gateListeners.add(update);
        return () => {
          gateListeners.delete(update);
        };
      }, []);
      const node = props?.node;
      const nodeKey = String(node?.key ?? "");
      const running = node?.data?.status === "running";
      const hasReasoning = Array.isArray(node?.data?.blocks) && node.data.blocks.some((block) => block?.kind === "reasoning" && String(block.text || "").trim() !== "");
      const active = gate && hasReasoning && props?.groupPart !== "response";
      const store = React2.useMemo(() => createReasoningStore(nodeKey, running), [nodeKey]);
      const nativeRenderSlot = props?.renderSlot;
      const renderSlot = React2.useCallback((key, owner, options) => nativeRenderSlot(CHILD_ALIASES[key] ?? key, owner, options), [nativeRenderSlot]);
      const useDisclosure = React2.useMemo(() => function useLiveReasoningDisclosure() {
        const id = React2.useId();
        React2.useSyncExternalStore(store.subscribe, store.getSnapshot);
        const expanded = store.expanded(id);
        return {
          expanded,
          setExpanded: (open) => store.setChoice(id, open),
          toggle: () => store.toggle(id, expanded)
        };
      }, [store]);
      React2.useLayoutEffect(() => {
        if (!active) {
          store.reset();
          return;
        }
        store.syncRunning(running);
      }, [active, running, store]);
      React2.useLayoutEffect(() => {
        store.follow(active && running);
      });
      React2.useEffect(() => () => store.dispose(), [store]);
      return React2.createElement(Native, {
        ...props,
        renderSlot,
        ...active ? { useDisclosure } : {}
      });
    }
    const disposers = [];
    try {
      disposers.push(slots.register({
        name: SLOT,
        key: "assistant-step",
        priority: -10,
        locale: officialEntry.locale,
        inject: officialEntry.inject,
        store: officialEntry.store,
        module: officialEntry.module,
        registrant: "dsh-workbuddy-theme",
        children: {
          [REASONING_ALIAS]: officialEntry.children?.[REASONING_BODY] ?? { kind: "single", scope: "session" },
          [IMAGES_ALIAS]: officialEntry.children?.[MESSAGE_IMAGES] ?? { kind: "single", scope: "session" }
        }
      }, LiveReasoningAssistant));
      disposers.push(mirrorSingleSlot(slots, REASONING_BODY, REASONING_ALIAS));
      disposers.push(mirrorSingleSlot(slots, MESSAGE_IMAGES, IMAGES_ALIAS));
      teardownReplacement = () => {
        for (const dispose2 of disposers.splice(0).reverse()) dispose2();
      };
    } catch (error) {
      for (const dispose2 of disposers.splice(0).reverse()) dispose2();
      teardownReplacement = () => {
      };
      console.warn("[dsh-workbuddy-theme] \u601D\u8003\u8FC7\u7A0B\u69FD\u4F4D\u63A5\u7BA1\u5931\u8D25\uFF0C\u5DF2\u56DE\u843D\u5BBF\u4E3B\uFF1A", error);
    }
  };
  const off = slots.inject(SLOT, () => {
    reconcile();
    const unsubscribe = slots.subscribe(SLOT, reconcile);
    return () => {
      unsubscribe();
      teardownReplacement();
    };
  });
  return () => {
    off();
    teardownReplacement();
  };
}

// src/client/nav-dock.ts
var NAV_DOCK_KEY = "dsh-workbuddy-theme:nav-dock";
var NAV_DOCK_ORDER_KEY = "dsh-workbuddy-theme:nav-dock-order";
var NAV_DOCK_LIGHT_KEY = "dsh-workbuddy-theme:nav-dock-light";
var NAV_DOCK_JOIN_KEY = "dsh-workbuddy-theme:nav-dock-join";
var NAV_DOCK_DENSITY_KEY = "dsh-workbuddy-theme:nav-dock-density";
function navDockDensity() {
  try {
    const value = localStorage.getItem(NAV_DOCK_DENSITY_KEY);
    return value === "compact" || value === "roomy" ? value : "standard";
  } catch {
    return "standard";
  }
}
function syncNavDockDensity() {
  const root = document.documentElement;
  const value = navDockDensity();
  if (value === "standard") root.removeAttribute("data-dsh-wb-nav-density");
  else root.setAttribute("data-dsh-wb-nav-density", value);
}
function applyNavDockDensityGate() {
  syncNavDockDensity();
  notifyGate();
}
function writeNavDockDensity(id) {
  try {
    if (id === "compact" || id === "roomy") localStorage.setItem(NAV_DOCK_DENSITY_KEY, id);
    else localStorage.removeItem(NAV_DOCK_DENSITY_KEY);
  } catch {
  }
  applyNavDockDensityGate();
}
function navDockEnabled() {
  try {
    return localStorage.getItem(NAV_DOCK_KEY) !== "0";
  } catch {
    return true;
  }
}
function writeNavDock(on) {
  try {
    if (on) localStorage.removeItem(NAV_DOCK_KEY);
    else localStorage.setItem(NAV_DOCK_KEY, "0");
  } catch {
  }
  applyNavDockGate();
}
function navDockLightEnabled() {
  try {
    return localStorage.getItem(NAV_DOCK_LIGHT_KEY) === "1";
  } catch {
    return false;
  }
}
function writeNavDockLight(on) {
  try {
    if (on) localStorage.setItem(NAV_DOCK_LIGHT_KEY, "1");
    else localStorage.removeItem(NAV_DOCK_LIGHT_KEY);
  } catch {
  }
  applyNavDockLightGate();
}
function navDockJoined() {
  try {
    return localStorage.getItem(NAV_DOCK_JOIN_KEY) === "1";
  } catch {
    return false;
  }
}
function writeNavDockJoin(joined) {
  try {
    if (joined) localStorage.setItem(NAV_DOCK_JOIN_KEY, "1");
    else localStorage.removeItem(NAV_DOCK_JOIN_KEY);
  } catch {
  }
  applyNavDockJoinGate();
}
function navDockJoinEligible() {
  return isEnabled() && navDockEnabled() && document.querySelector('.wtg9ga_root:not([role="dialog"]) .wtg9ga_panelList') !== null;
}
function syncNavDockJoinGate() {
  const on = navDockJoinEligible() && navDockJoined();
  const root = document.documentElement;
  const was = root.getAttribute("data-dsh-wb-nav-join");
  if (was !== null && was !== (on ? "on" : "off") && isEnabled() && navDockEnabled()) pulseNavAnim();
  root.setAttribute("data-dsh-wb-nav-join", on ? "on" : "off");
}
function applyNavDockJoinGate() {
  syncNavDockJoinGate();
  notifyGate();
}
var navAnimTimer = null;
var navExitTimer = null;
function pulseNavAnim() {
  const root = document.documentElement;
  root.classList.add("dsh-wb-nav-anim");
  void root.offsetWidth;
  if (navAnimTimer !== null) clearTimeout(navAnimTimer);
  navAnimTimer = setTimeout(() => {
    navAnimTimer = null;
    root.classList.remove("dsh-wb-nav-anim");
  }, 340);
}
function applyNavDockGate() {
  const on = isEnabled() && navDockEnabled();
  const root = document.documentElement;
  syncNavDockDensity();
  const was = root.getAttribute("data-dsh-wb-nav");
  if (navExitTimer !== null) {
    clearTimeout(navExitTimer);
    navExitTimer = null;
    root.classList.remove("dsh-wb-nav-leaving");
  }
  if (was === "on" && !on && motionEnabled() && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    root.setAttribute("data-dsh-wb-nav-light", "off");
    root.classList.add("dsh-wb-nav-leaving");
    navExitTimer = setTimeout(() => {
      navExitTimer = null;
      root.classList.remove("dsh-wb-nav-leaving");
      root.setAttribute("data-dsh-wb-nav", "off");
      root.setAttribute("data-dsh-wb-nav-light", "off");
      notifyGate();
    }, 320);
    return;
  }
  if (was !== null && was !== (on ? "on" : "off")) pulseNavAnim();
  root.setAttribute("data-dsh-wb-nav", on ? "on" : "off");
  root.setAttribute("data-dsh-wb-nav-light", on && navDockLightEnabled() ? "on" : "off");
  syncNavDockJoinGate();
  notifyGate();
}
function applyNavDockLightGate() {
  const on = isEnabled() && navDockEnabled() && navDockLightEnabled();
  document.documentElement.setAttribute("data-dsh-wb-nav-light", on ? "on" : "off");
  notifyGate();
}
function readNavDockOrder() {
  try {
    const value = JSON.parse(localStorage.getItem(NAV_DOCK_ORDER_KEY) || "[]");
    if (!Array.isArray(value)) return [];
    return value.filter((id, index) => typeof id === "string" && /^[\w.-]{1,80}$/.test(id) && value.indexOf(id) === index).slice(0, 40);
  } catch {
    return [];
  }
}
function writeNavDockOrder(ids) {
  try {
    if (ids.length === 0) localStorage.removeItem(NAV_DOCK_ORDER_KEY);
    else localStorage.setItem(NAV_DOCK_ORDER_KEY, JSON.stringify(ids));
  } catch {
  }
}
function navDockPanelId(entry) {
  let fiber = null;
  for (const key of Object.getOwnPropertyNames(entry)) {
    if (key.startsWith("__reactFiber$")) {
      fiber = entry[key];
      break;
    }
  }
  let node = fiber;
  for (let depth = 0; node !== null && depth < 6; depth += 1) {
    const props = node.memoizedProps;
    if (props !== null && typeof props === "object" && typeof props.id === "string" && typeof props.selectPanel === "function") return props.id;
    node = node.return;
  }
  return "";
}
function installNavDock() {
  try {
    const previous = window.__dshWorkbuddyNavDock;
    if (typeof previous === "function") previous();
  } catch {
  }
  let draggedId = "";
  let observer = null;
  let resizeObserver = null;
  let joinResizeObserver = null;
  const joins = /* @__PURE__ */ new Map();
  let tip = null;
  let tipRow = null;
  let pendingTipRow = null;
  let tipTimer = null;
  const frameLayouts = /* @__PURE__ */ new Map();
  function entriesOf(list) {
    return [...list.querySelectorAll(":scope > .wtg9ga_panelEntry")].map((element) => ({ element, id: navDockPanelId(element) })).filter((entry) => entry.id !== "");
  }
  function orderedIds(list) {
    return entriesOf(list).sort((a, b) => {
      const delta = Number(getComputedStyle(a.element).order) - Number(getComputedStyle(b.element).order);
      return delta;
    }).map((entry) => entry.id);
  }
  function navDockTipLabel(row) {
    const root = row.closest(".wtg9ga_root");
    if (!isEnabled() || !navDockEnabled() || root === null || root.classList.contains("wtg9ga_collapsed") || root.getAttribute("role") === "dialog") return "";
    return row.getAttribute("aria-label") || "";
  }
  function hideTip() {
    if (tipTimer !== null) clearTimeout(tipTimer);
    tipTimer = null;
    pendingTipRow = null;
    tipRow = null;
    tip?.remove();
    tip = null;
  }
  function showTip(row) {
    tipTimer = null;
    pendingTipRow = null;
    const label = navDockTipLabel(row);
    if (label === "" || !row.isConnected) return;
    hideTip();
    tipRow = row;
    tip = document.createElement("div");
    tip.className = "eHXGia_bubble";
    tip.setAttribute("data-portal", "");
    tip.setAttribute("role", "tooltip");
    tip.textContent = label;
    document.body.appendChild(tip);
    const anchor = row.getBoundingClientRect();
    const width = tip.offsetWidth;
    const height = tip.offsetHeight;
    const left = Math.max(12, Math.min(anchor.right + 8, window.innerWidth - width - 12));
    const top = Math.max(12, Math.min(anchor.top + (anchor.height - height) / 2, window.innerHeight - height - 12));
    tip.style.left = Math.round(left) + "px";
    tip.style.top = Math.round(top) + "px";
  }
  function scheduleTip(row) {
    if (navDockTipLabel(row) === "") return;
    hideTip();
    pendingTipRow = row;
    tipTimer = setTimeout(() => showTip(row), 500);
  }
  function onTipOver(event) {
    const row = event.target.closest(".wtg9ga_panelRow");
    if (row === null || event.relatedTarget instanceof Node && row.contains(event.relatedTarget)) return;
    scheduleTip(row);
  }
  function onTipOut(event) {
    const row = event.target.closest(".wtg9ga_panelRow");
    if (row === null || event.relatedTarget instanceof Node && row.contains(event.relatedTarget)) return;
    if (row === tipRow || row === pendingTipRow) hideTip();
  }
  function syncFrameLayout(root, split) {
    const frame = root.closest(".mP3x-q_frame");
    if (frame === null) return false;
    const collapsed = root.classList.contains("wtg9ga_collapsed");
    const current = frame.style.gridTemplateColumns;
    const previous = frameLayouts.get(frame);
    const source = previous !== void 0 && current === previous.applied ? previous.source : current;
    const match = source.match(/^(\d+(?:\.\d+)?)px\s+(.+)$/);
    const handle = frame.querySelector(':scope > .mP3x-q_handle[data-side="sidebar"]');
    if (!split || match === null) {
      if (previous !== void 0 && current === previous.applied) frame.style.gridTemplateColumns = previous.source;
      frameLayouts.delete(frame);
      handle?.style.removeProperty("transform");
      return false;
    }
    const collapsedRail = 60;
    const rail = collapsed ? collapsedRail : 52;
    const applied = (collapsed ? rail : Number(match[1]) + rail) + "px " + match[2];
    if (previous !== void 0 && previous.rail !== rail) pulseNavAnim();
    frameLayouts.set(frame, { source, applied, rail });
    if (current !== applied) frame.style.gridTemplateColumns = applied;
    if (handle !== null && handle.style.transform !== "translateX(var(--wb-nav-rail))") {
      handle.style.transform = "translateX(var(--wb-nav-rail))";
    }
    return true;
  }
  function syncRootWidth(root, split) {
    if (!split) {
      root.style.removeProperty("--wb-nav-panel-w");
      resizeObserver?.unobserve(root);
      return;
    }
    const hostWidth = root.style.width;
    if (/^\d+(?:\.\d+)?px$/.test(hostWidth) && root.style.getPropertyValue("--wb-nav-panel-w") !== hostWidth) {
      root.style.setProperty("--wb-nav-panel-w", hostWidth);
    }
    resizeObserver?.observe(root);
  }
  function lineLabel(joined) {
    return joined ? "\u5206\u79BB\u5BFC\u822A\u575E\u4E0A\u4E0B\u90E8\u5206" : "\u5408\u5E76\u5BFC\u822A\u575E\u4E0A\u4E0B\u90E8\u5206";
  }
  function joinIcon(joined) {
    return joined ? '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11.9995 0.499512L16.9492 5.44926L15.535 6.86347L12.9995 4.32794V9.99951H10.9995L10.9995 4.32794L8.46643 6.86099L7.05222 5.44678L11.9995 0.499512ZM10.9995 13.9995L10.9995 19.6704L8.46448 17.1353L7.05026 18.5496L12 23.4995L16.9497 18.5498L15.5355 17.1356L12.9995 19.6716V13.9995H10.9995Z"/></svg>' : '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11.9995 13.4995 16.9492 18.4493 15.535 19.8635 12.9995 17.3279 12.9995 22.9995H10.9995L10.9995 17.3279 8.46643 19.861 7.05222 18.4468 11.9995 13.4995ZM10.9995.999512 10.9995 6.67035 8.46448 4.13535 7.05026 5.54956 12 10.4995 16.9497 5.54977 15.5355 4.13555 12.9995 6.67157V.999512L10.9995.999512Z"/></svg>';
  }
  function syncJoin(root, eligible) {
    const list = root.querySelector(":scope .wtg9ga_panelList");
    const foot = root.querySelector(":scope > .wtg9ga_footArea");
    const existing = joins.get(root);
    const shouldShow = eligible && list !== null && foot !== null;
    if (!shouldShow) {
      existing?.line.remove();
      joins.delete(root);
      joinResizeObserver?.unobserve(root);
      return;
    }
    let line = existing?.line;
    let button = existing?.button;
    if (!line || !button) {
      line = document.createElement("div");
      line.className = "dsh-wb-nav-join";
      button = document.createElement("button");
      button.type = "button";
      button.className = "dsh-wb-nav-join-btn";
      line.appendChild(button);
      root.appendChild(line);
      line.addEventListener("click", onJoinClick);
      joins.set(root, { line, button });
      joinResizeObserver?.observe(root);
    }
    const joined = navDockJoined();
    const label = lineLabel(joined);
    if (button.getAttribute("aria-label") !== label) {
      button.setAttribute("aria-label", label);
      button.title = label;
      button.innerHTML = joinIcon(joined);
    }
    line.classList.toggle("is-joined", joined);
    line.classList.toggle("is-tight", !joined);
    const rootRect = root.getBoundingClientRect();
    const listRect = list.getBoundingClientRect();
    const footRect = foot.getBoundingClientRect();
    const listBottom = listRect.bottom - rootRect.top;
    const splitFootTop = rootRect.height - 8 - footRect.height;
    const joinedFootTop = listBottom;
    const footTop = Math.round(joined ? joinedFootTop : splitFootTop) + "px";
    if (root.style.getPropertyValue("--wb-nav-foot-top") !== footTop) {
      root.style.setProperty("--wb-nav-foot-top", footTop);
    }
    if (joined) {
      line.style.top = Math.round(listBottom - 8) + "px";
      line.style.height = "16px";
    } else {
      const gap = Math.max(0, splitFootTop - listBottom - 12);
      line.style.top = Math.round(listBottom + 6) + "px";
      line.style.height = Math.round(gap) + "px";
    }
  }
  function onJoinClick(event) {
    event.preventDefault();
    event.stopPropagation();
    pulseNavAnim();
    writeNavDockJoin(!navDockJoined());
  }
  function sync() {
    const on = isEnabled() && navDockEnabled();
    const saved = readNavDockOrder();
    if (!on || tipRow !== null && !tipRow.isConnected) hideTip();
    for (const root of document.querySelectorAll(".wtg9ga_root")) {
      const eligible = on && root.getAttribute("role") !== "dialog";
      const split = syncFrameLayout(root, eligible);
      syncRootWidth(root, split);
      syncNavDockJoinGate();
      syncJoin(root, eligible);
      for (const list of root.querySelectorAll(":scope .wtg9ga_panelList")) {
        list.removeAttribute("title");
        const entries = entriesOf(list);
        for (let index = 0; index < entries.length; index += 1) {
          const { element, id } = entries[index];
          element.draggable = eligible;
          element.dataset.dshWbPanelId = eligible ? id : "";
          const rank = eligible ? saved.indexOf(id) : -1;
          if (eligible) element.style.order = String(rank >= 0 ? rank + 1 : saved.length + index + 1);
          else element.style.removeProperty("order");
          element.querySelector(".wtg9ga_panelRow")?.removeAttribute("title");
        }
        const more = list.querySelector(":scope > .wtg9ga_moreAnchor");
        if (more !== null) {
          if (eligible) more.style.order = "10000";
          else more.style.removeProperty("order");
          more.querySelector(".wtg9ga_panelRow")?.removeAttribute("title");
        }
      }
    }
  }
  function move(list, id, targetId) {
    const ids = orderedIds(list);
    const from = ids.indexOf(id);
    const to = ids.indexOf(targetId);
    if (from < 0 || to < 0 || from === to) return;
    const [moved] = ids.splice(from, 1);
    ids.splice(to, 0, moved);
    writeNavDockOrder(ids);
    sync();
  }
  function onDragStart(event) {
    hideTip();
    const entry = event.target.closest('.wtg9ga_panelEntry[draggable="true"]');
    if (entry === null) return;
    draggedId = navDockPanelId(entry);
    if (draggedId === "") return;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", draggedId);
  }
  function onDragOver(event) {
    const entry = event.target.closest('.wtg9ga_panelEntry[draggable="true"]');
    if (entry === null || draggedId === "") return;
    event.preventDefault();
    entry.classList.add("is-drag-over");
  }
  function onDragLeave(event) {
    event.target.closest(".wtg9ga_panelEntry")?.classList.remove("is-drag-over");
  }
  function onDrop(event) {
    const entry = event.target.closest('.wtg9ga_panelEntry[draggable="true"]');
    if (entry === null || draggedId === "") return;
    event.preventDefault();
    const list = entry.closest(".wtg9ga_panelList");
    move(list, draggedId, navDockPanelId(entry));
    draggedId = "";
    for (const el of document.querySelectorAll(".wtg9ga_panelEntry.is-drag-over")) el.classList.remove("is-drag-over");
  }
  function onKeyDown(event) {
    if (!event.altKey || event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    const button = event.target.closest(".wtg9ga_panelRow");
    const entry = button?.closest('.wtg9ga_panelEntry[draggable="true"]');
    if (entry === null || entry === void 0) return;
    const list = entry.closest(".wtg9ga_panelList");
    const ids = orderedIds(list);
    const id = navDockPanelId(entry);
    const index = ids.indexOf(id);
    const target = event.key === "ArrowUp" ? index - 1 : index + 1;
    if (index < 0 || target < 0 || target >= ids.length) return;
    event.preventDefault();
    move(list, id, ids[target]);
    list.querySelector('[data-dsh-wb-panel-id="' + id + '"] .wtg9ga_panelRow')?.focus();
  }
  resizeObserver = new ResizeObserver((records) => {
    for (const record of records) {
      const root = record.target;
      const eligible = isEnabled() && navDockEnabled() && root.getAttribute("role") !== "dialog";
      const split = syncFrameLayout(root, eligible);
      syncRootWidth(root, split);
      syncJoin(root, eligible);
    }
  });
  joinResizeObserver = new ResizeObserver((records) => {
    for (const record of records) {
      const root = record.target;
      syncJoin(root, isEnabled() && navDockEnabled() && root.getAttribute("role") !== "dialog");
    }
  });
  observer = new MutationObserver((records) => {
    const relevant = records.some((record) => {
      if (record.attributeName === "style") {
        return record.target instanceof Element && record.target.matches('.mP3x-q_frame, .mP3x-q_handle[data-side="sidebar"], .wtg9ga_root');
      }
      if (record.target instanceof Element && record.target.closest(".wtg9ga_root") !== null) return true;
      return [...record.addedNodes].some((node) => node instanceof Element && (node.matches(".wtg9ga_root") || node.querySelector(".wtg9ga_root") !== null));
    });
    if (relevant) sync();
  });
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "role", "aria-label", "style"] });
  gateListeners.add(sync);
  document.addEventListener("dragstart", onDragStart);
  document.addEventListener("dragover", onDragOver);
  document.addEventListener("dragleave", onDragLeave);
  document.addEventListener("drop", onDrop);
  document.addEventListener("keydown", onKeyDown);
  document.addEventListener("pointerover", onTipOver);
  document.addEventListener("pointerout", onTipOut);
  document.addEventListener("focusin", onTipOver);
  document.addEventListener("focusout", onTipOut);
  document.addEventListener("pointerdown", hideTip);
  document.addEventListener("scroll", hideTip, true);
  window.addEventListener("resize", hideTip);
  window.addEventListener("blur", hideTip);
  const dispose2 = () => {
    if (window.__dshWorkbuddyNavDock === dispose2) {
      try {
        delete window.__dshWorkbuddyNavDock;
      } catch {
        window.__dshWorkbuddyNavDock = null;
      }
    }
    observer.disconnect();
    resizeObserver.disconnect();
    joinResizeObserver.disconnect();
    hideTip();
    document.documentElement.removeAttribute("data-dsh-wb-nav");
    document.documentElement.removeAttribute("data-dsh-wb-nav-join");
    for (const { line } of joins.values()) {
      line.removeEventListener("click", onJoinClick);
      line.remove();
    }
    joins.clear();
    gateListeners.delete(sync);
    document.removeEventListener("dragstart", onDragStart);
    document.removeEventListener("dragover", onDragOver);
    document.removeEventListener("dragleave", onDragLeave);
    document.removeEventListener("drop", onDrop);
    document.removeEventListener("keydown", onKeyDown);
    document.removeEventListener("pointerover", onTipOver);
    document.removeEventListener("pointerout", onTipOut);
    document.removeEventListener("focusin", onTipOver);
    document.removeEventListener("focusout", onTipOut);
    document.removeEventListener("pointerdown", hideTip);
    document.removeEventListener("scroll", hideTip, true);
    window.removeEventListener("resize", hideTip);
    window.removeEventListener("blur", hideTip);
    for (const [frame, layout] of frameLayouts) {
      if (frame.style.gridTemplateColumns === layout.applied) frame.style.gridTemplateColumns = layout.source;
      frame.querySelector(':scope > .mP3x-q_handle[data-side="sidebar"]')?.style.removeProperty("transform");
    }
    frameLayouts.clear();
    document.documentElement.removeAttribute("data-dsh-wb-nav-density");
    for (const root of document.querySelectorAll(".wtg9ga_root")) {
      root.style.removeProperty("--wb-nav-panel-w");
      root.style.removeProperty("--wb-nav-foot-top");
      for (const entry of root.querySelectorAll(".wtg9ga_panelEntry")) {
        entry.draggable = false;
        entry.style.removeProperty("order");
        delete entry.dataset.dshWbPanelId;
        entry.querySelector(".wtg9ga_panelRow")?.removeAttribute("title");
      }
      for (const list of root.querySelectorAll(".wtg9ga_panelList")) list.removeAttribute("title");
      for (const more of root.querySelectorAll(".wtg9ga_moreAnchor")) {
        more.style.removeProperty("order");
        more.querySelector(".wtg9ga_panelRow")?.removeAttribute("title");
      }
    }
  };
  window.__dshWorkbuddyNavDock = dispose2;
  applyNavDockGate();
  sync();
  return dispose2;
}
function installNavDockLight() {
  const surfaces = /* @__PURE__ */ new Map();
  const reducedMotion2 = window.matchMedia("(prefers-reduced-motion: reduce)");
  const lightColors = ["214,234,255", "232,224,255", "220,245,237", "255,255,255"];
  const resizeObserver = new ResizeObserver((records) => {
    for (const record of records) surfaces.get(record.target)?.resize();
  });
  function createSurface(list) {
    if (getComputedStyle(list).position === "static") list.style.position = "relative";
    const layer = document.createElement("div");
    layer.className = "dsh-wb-nav-light-layer";
    layer.setAttribute("aria-hidden", "true");
    const canvas = document.createElement("canvas");
    canvas.className = "dsh-wb-nav-light-canvas";
    layer.appendChild(canvas);
    list.prepend(layer);
    const context = canvas.getContext("2d");
    const particles = [];
    const points = [];
    const glow = { x: 0, y: 0, targetX: 0, targetY: 0, life: 0 };
    let frame = 0;
    let width = 0;
    let height = 0;
    let lastTime = 0;
    let inside = false;
    function clear() {
      inside = false;
      particles.length = 0;
      points.length = 0;
      glow.life = 0;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      context.clearRect(0, 0, width, height);
      layer.style.setProperty("--wb-nav-light-alpha", "0");
      for (const row of list.querySelectorAll(".wtg9ga_panelRow")) row.style.setProperty("--wb-nav-icon-light", "0");
    }
    function resize() {
      const rect = list.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      clear();
    }
    function requestFrame() {
      if (!frame && !reducedMotion2.matches && surfaces.get(list) !== void 0) frame = requestAnimationFrame(draw);
    }
    function spawnDust(x, y, dx, dy, amount) {
      for (let index = 0; index < amount; index += 1) {
        particles.push({
          x: x + (Math.random() - 0.5) * 6 - dx * 0.12,
          y: y + (Math.random() - 0.5) * 9 - dy * 0.12,
          vx: -dx * 0.035 + (Math.random() - 0.5) * 0.42,
          vy: -dy * 0.035 + (Math.random() - 0.5) * 0.42,
          life: 0.65 + Math.random() * 0.35,
          size: 0.35 + Math.random() * 0.85,
          color: lightColors[Math.floor(Math.random() * lightColors.length)],
          glint: Math.random() > 0.82
        });
      }
      if (particles.length > 140) particles.splice(0, particles.length - 140);
    }
    function addPoint(x, y, amount) {
      if (reducedMotion2.matches || width <= 0) return;
      const time = performance.now();
      const previous = points[points.length - 1];
      const dx = previous ? x - previous.x : 0;
      const dy = previous ? y - previous.y : 0;
      const distance = Math.hypot(dx, dy);
      if (previous && distance < 0.7 && amount === 0) {
        glow.targetX = x;
        glow.targetY = y;
        return;
      }
      if (glow.life === 0) {
        glow.x = x;
        glow.y = y;
      }
      points.push({ x, y, born: time, speed: distance, hue: 205 + Math.sin(time / 530) * 65 });
      if (points.length > 44) points.splice(0, points.length - 44);
      glow.targetX = x;
      glow.targetY = y;
      glow.life = 1;
      if (amount > 0) spawnDust(x, y, dx, dy, amount);
      requestFrame();
    }
    function syncSurface() {
      const alpha = Math.min(1, glow.life);
      layer.style.setProperty("--wb-nav-light-x", glow.x + "px");
      layer.style.setProperty("--wb-nav-light-y", glow.y + "px");
      layer.style.setProperty("--wb-nav-light-alpha", String(alpha));
      const listRect = list.getBoundingClientRect();
      for (const row of list.querySelectorAll(".wtg9ga_panelRow")) {
        const rect = row.getBoundingClientRect();
        const x = rect.left - listRect.left + rect.width / 2;
        const y = rect.top - listRect.top + rect.height / 2;
        const intensity = Math.max(0, 1 - Math.hypot(x - glow.x, y - glow.y) / 64) * alpha;
        row.style.setProperty("--wb-nav-icon-light", (intensity * 0.8).toFixed(3));
      }
    }
    function drawGlow(delta) {
      glow.x += (glow.targetX - glow.x) * Math.min(1, 0.22 * delta);
      glow.y += (glow.targetY - glow.y) * Math.min(1, 0.22 * delta);
      if (!inside) glow.life = Math.max(0, glow.life - 0.018 * delta);
      if (glow.life > 0) {
        const alpha = Math.min(1, glow.life);
        const radius = Math.max(38, width * 0.95);
        const gradient = context.createRadialGradient(glow.x, glow.y, 0, glow.x, glow.y, radius);
        gradient.addColorStop(0, `rgba(255,255,255,${alpha * 0.46})`);
        gradient.addColorStop(0.2, `rgba(214,234,255,${alpha * 0.17})`);
        gradient.addColorStop(0.5, `rgba(232,224,255,${alpha * 0.09})`);
        gradient.addColorStop(0.78, `rgba(220,245,237,${alpha * 0.04})`);
        gradient.addColorStop(1, "rgba(220,245,237,0)");
        context.fillStyle = gradient;
        context.fillRect(0, 0, width, height);
        const floorAlpha = Math.max(0, 1 - Math.abs(glow.y - height) / 90) * alpha;
        if (floorAlpha > 0) {
          context.save();
          context.translate(glow.x, height - 2);
          context.scale(1, 0.24);
          const floor = context.createRadialGradient(0, 0, 0, 0, 0, 42);
          floor.addColorStop(0, `rgba(232,240,255,${floorAlpha * 0.28})`);
          floor.addColorStop(0.48, `rgba(237,231,255,${floorAlpha * 0.1})`);
          floor.addColorStop(1, "rgba(220,245,237,0)");
          context.fillStyle = floor;
          context.fillRect(-42, -42, 84, 84);
          context.restore();
        }
      }
      syncSurface();
    }
    function drawTrail(time) {
      for (let index = points.length - 1; index >= 0; index -= 1) {
        if (time - points[index].born > 760) points.splice(index, 1);
      }
      if (points.length < 2) return;
      const passes = [{ width: 22, alpha: 0.05, blur: 18 }, { width: 8, alpha: 0.13, blur: 10 }, { width: 1.6, alpha: 0.68, blur: 5 }];
      context.lineCap = "round";
      context.lineJoin = "round";
      for (const pass of passes) {
        for (let index = 1; index < points.length; index += 1) {
          const point = points[index];
          const previous = points[index - 1];
          const age = Math.max(0, (time - point.born) / 760);
          const alpha = Math.pow(1 - age, 2);
          if (alpha <= 0) continue;
          context.beginPath();
          context.strokeStyle = `hsla(${point.hue},52%,91%,${alpha * pass.alpha})`;
          context.lineWidth = pass.width * (0.82 + Math.min(1, point.speed / 24) * 0.18);
          context.shadowColor = `hsla(${point.hue},58%,87%,${alpha * 0.25})`;
          context.shadowBlur = pass.blur;
          context.moveTo(previous.x, previous.y);
          context.lineTo(point.x, point.y);
          context.stroke();
        }
      }
      context.shadowBlur = 0;
    }
    function drawDust(delta) {
      for (let index = particles.length - 1; index >= 0; index -= 1) {
        const particle = particles[index];
        const drag = Math.pow(0.965, delta);
        particle.vx *= drag;
        particle.vy *= drag;
        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;
        particle.life -= 0.015 * delta;
        if (particle.life <= 0) {
          particles.splice(index, 1);
          continue;
        }
        const alpha = Math.min(1, particle.life) * 0.58;
        context.beginPath();
        context.fillStyle = `rgba(${particle.color},${alpha})`;
        context.shadowColor = `rgba(${particle.color},${alpha * 0.45})`;
        context.shadowBlur = 6;
        context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        context.fill();
        if (particle.glint) {
          context.strokeStyle = `rgba(${particle.color},${alpha * 0.38})`;
          context.lineWidth = 0.55;
          context.beginPath();
          context.moveTo(particle.x - 2.5, particle.y);
          context.lineTo(particle.x + 2.5, particle.y);
          context.moveTo(particle.x, particle.y - 2.5);
          context.lineTo(particle.x, particle.y + 2.5);
          context.stroke();
        }
      }
      context.shadowBlur = 0;
    }
    function draw(time) {
      const delta = Math.min(2, (time - lastTime) / 16.67 || 1);
      lastTime = time;
      context.clearRect(0, 0, width, height);
      drawGlow(delta);
      drawTrail(time);
      drawDust(delta);
      if (particles.length || points.length || glow.life > 0.01) frame = requestAnimationFrame(draw);
      else {
        frame = 0;
        context.clearRect(0, 0, width, height);
        clear();
      }
    }
    function pointFromEvent(event, amount) {
      inside = true;
      const rect = list.getBoundingClientRect();
      addPoint(event.clientX - rect.left, event.clientY - rect.top, amount);
    }
    function onEnter(event) {
      pointFromEvent(event, 8);
    }
    function onMove(event) {
      pointFromEvent(event, 3);
    }
    function onDown(event) {
      pointFromEvent(event, 14);
    }
    function onLeave() {
      inside = false;
      for (const point of points.slice(-10)) spawnDust(point.x, point.y, 0, 0, 2);
      glow.life = Math.min(glow.life, 0.8);
      requestFrame();
    }
    function onScroll() {
      layer.style.transform = `translateY(${list.scrollTop}px)`;
    }
    list.addEventListener("pointerenter", onEnter);
    list.addEventListener("pointermove", onMove);
    list.addEventListener("pointerdown", onDown);
    list.addEventListener("pointerleave", onLeave);
    list.addEventListener("scroll", onScroll, { passive: true });
    resizeObserver.observe(list);
    resize();
    return {
      resize,
      clear,
      destroy() {
        clear();
        resizeObserver.unobserve(list);
        list.removeEventListener("pointerenter", onEnter);
        list.removeEventListener("pointermove", onMove);
        list.removeEventListener("pointerdown", onDown);
        list.removeEventListener("pointerleave", onLeave);
        list.removeEventListener("scroll", onScroll);
        layer.remove();
        for (const row of list.querySelectorAll(".wtg9ga_panelRow")) row.style.removeProperty("--wb-nav-icon-light");
      }
    };
  }
  function eligible(list) {
    const root = list.closest(".wtg9ga_root");
    return isEnabled() && navDockEnabled() && navDockLightEnabled() && root !== null && !root.classList.contains("wtg9ga_collapsed") && root.getAttribute("role") !== "dialog";
  }
  function lightContainers() {
    const containers = [];
    for (const root of document.querySelectorAll(".wtg9ga_root")) {
      if (!eligible(root)) continue;
      const list = root.querySelector(":scope .wtg9ga_panelList");
      const foot = root.querySelector(":scope > .wtg9ga_footArea");
      if (list !== null) containers.push(list);
      if (foot !== null) containers.push(foot);
    }
    return containers;
  }
  function sync() {
    const current = /* @__PURE__ */ new Set();
    for (const container of lightContainers()) {
      current.add(container);
      if (!surfaces.has(container)) surfaces.set(container, createSurface(container));
    }
    for (const [list, surface] of surfaces) {
      if (current.has(list) && list.isConnected) continue;
      surface.destroy();
      surfaces.delete(list);
    }
  }
  function onMotionChange() {
    for (const surface of surfaces.values()) surface.clear();
  }
  const observer = new MutationObserver((records) => {
    const relevant = records.some((record) => {
      if (record.target instanceof Element && record.target.closest(".wtg9ga_root") !== null) return true;
      return [...record.addedNodes, ...record.removedNodes].some((node) => node instanceof Element && (node.matches(".wtg9ga_root, .wtg9ga_panelList, .wtg9ga_footArea") || node.querySelector(".wtg9ga_root, .wtg9ga_panelList, .wtg9ga_footArea") !== null));
    });
    if (relevant) sync();
  });
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "role"] });
  gateListeners.add(sync);
  reducedMotion2.addEventListener("change", onMotionChange);
  sync();
  return () => {
    observer.disconnect();
    resizeObserver.disconnect();
    gateListeners.delete(sync);
    reducedMotion2.removeEventListener("change", onMotionChange);
    for (const surface of surfaces.values()) surface.destroy();
    surfaces.clear();
    document.documentElement.removeAttribute("data-dsh-wb-nav-light");
  };
}

// src/client/workspace-appearance.ts
var WORKSPACE_APPEARANCE_KEY = "dsh-workbuddy-theme:workspace-appearance";
var WORKSPACE_APPEARANCE_STORE_KEY = "dsh-workbuddy-theme:workspace-appearance-store";
var DEFAULT_ICON = "folder";
var DEFAULT_COLOR = "#4b6f5a";
var ICON_LABELS = {
  "folder": "\u6587\u4EF6\u5939",
  "cup": "\u676F\u5B50",
  "goblet": "\u9AD8\u811A\u676F",
  "cake-3": "\u86CB\u7CD5",
  "game": "\u6E38\u620F",
  "chess": "\u56FD\u9645\u8C61\u68CB",
  "game-2": "\u6E38\u620F\u624B\u67C4",
  "painting": "\u7ED8\u753B",
  "bug-2": "\u6606\u866B",
  "radar": "\u96F7\u8FBE",
  "bear-smile": "\u5C0F\u718A",
  "ghost-4": "\u5E7D\u7075",
  "aliens": "\u5916\u661F\u4EBA",
  "rocket-2": "\u706B\u7BAD",
  "flask": "\u70E7\u74F6"
};
var ICON_PATHS = {
  "folder": '<path d="M12.4142 5H21C21.5523 5 22 5.44772 22 6V20C22 20.5523 21.5523 21 21 21H3C2.44772 21 2 20.5523 2 20V4C2 3.44772 2.44772 3 3 3H10.4142L12.4142 5ZM20 11H4V19H20V11ZM20 9V7H11.5858L9.58579 5H4V9H20Z"/>',
  "cup": '<path d="M16 13V5H6V13C6 14.1046 6.89543 15 8 15H14C15.1046 15 16 14.1046 16 13ZM5 3H20C21.1046 3 22 3.89543 22 5V8C22 9.10457 21.1046 10 20 10H18V13C18 15.2091 16.2091 17 14 17H8C5.79086 17 4 15.2091 4 13V4C4 3.44772 4.44772 3 5 3ZM18 5V8H20V5H18ZM2 19H20V21H2V19Z"/>',
  "goblet": '<path d="M11 19V13.8889L3 5V3H21V5L13 13.8889V19H18V21H6V19H11ZM7.49073 7H16.5093L18.3093 5H5.69072L7.49073 7ZM9.29072 9L12 12.0103L14.7093 9H9.29072Z"/>',
  "cake-3": '<path d="M15.5 2C17.433 2 19 3.567 19 5.5C19 5.72679 18.9784 5.94854 18.9372 6.16332L18.9223 6.22941C20.7106 6.82471 22 8.51178 22 10.5C22 12.3741 20.8544 13.9806 19.2253 14.6574L18.1393 21.1644C18.0589 21.6466 17.6417 22 17.1529 22H6.84713C6.35829 22 5.9411 21.6466 5.86073 21.1644L4.832 14.994C3.24892 14.9037 2 13.5977 2 12C2 10.6926 2.83627 9.5806 4.00306 9.16963L4 9C4 5.68629 6.68629 3 10 3C10.9212 3 11.794 3.20761 12.574 3.5786C13.1984 2.62849 14.2758 2 15.5 2ZM9 15H6.86L7.694 20H9V15ZM13 15H11V20H13V15ZM17.139 15H15V20H16.305L17.139 15ZM10 5C7.8578 5 6.10892 6.68397 6.0046 8.76748L5.99967 8.96394L6.00273 9.13357C6.0173 9.94127 5.54534 10.6726 4.8166 10.9967L4.6675 11.056C4.27121 11.1956 4 11.5722 4 12C4 12.5523 4.44772 13 5 13H17.5C18.8807 13 20 11.8807 20 10.5C20 9.11929 18.8807 8 17.5 8C17.1643 8 16.8417 8.06519 16.5442 8.18959L16.3688 8.27129C15.4021 8.76932 14.2253 8.40165 13.7059 7.46716L13.6362 7.32984C12.9876 5.92108 11.5778 5 10 5ZM15.5 4C14.9536 4 14.4755 4.29211 14.2132 4.72868C14.7264 5.2345 15.1481 5.83144 15.4529 6.49336C15.8966 6.26481 16.3838 6.10867 16.8988 6.03984C16.9645 5.87263 17 5.69046 17 5.5C17 4.67157 16.3284 4 15.5 4Z"/>',
  "game": '<path d="M12 2C15.1215 2 17.9089 3.43021 19.7428 5.67108L13.4142 12L19.7428 18.3289C17.9089 20.5698 15.1215 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2ZM12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20C13.7232 20 15.3548 19.4531 16.6974 18.4774L16.905 18.32L10.5859 12L16.905 5.679L16.6974 5.52261C15.4338 4.60431 13.9142 4.06583 12.3031 4.00565L12 4ZM12 5C12.8284 5 13.5 5.67157 13.5 6.5C13.5 7.32843 12.8284 8 12 8C11.1716 8 10.5 7.32843 10.5 6.5C10.5 5.67157 11.1716 5 12 5Z"/>',
  "chess": '<path d="M15.5 0.287109C14.8092 0.573189 14.1414 0.903497 13.5 1.2745C8.41874 4.21385 5.00007 9.70768 5 16H4V20H3V22H20V20H19V16H17.8079C17.6579 15.3163 17.4132 14.7012 17.0489 14.1496C16.4823 13.2917 15.6268 12.5877 14.3897 12.019C14.2591 11.959 14.1273 11.902 13.9945 11.8473C13.8804 11.8004 13.8483 11.6519 13.9355 11.5647C13.9898 11.5104 14.0574 11.5117 14.1267 11.5255L15.8799 11.8762L18.2932 12.3589C18.7153 12.4433 19.144 12.2481 19.3576 11.8744L20.6527 9.60794C20.8612 9.24304 20.8193 8.7867 20.5479 8.46586L15.5 2.5V0.287109ZM17 20H6V18.0002H17V20ZM7 16C7.00007 10.7793 9.66759 6.17842 13.7185 3.49105L18.569 9.2234L17.9787 10.2563L14.4816 9.55692C13.7702 9.41464 13.0347 9.63724 12.5216 10.1502C11.3888 11.2825 11.8463 13.127 13.2345 13.6972C14.4814 14.2095 15.094 14.7791 15.4356 15.3394C15.5531 15.532 15.6544 15.7496 15.7375 16H7ZM14 8C14.5523 8 15 7.55228 15 7C15 6.44772 14.5523 6 14 6C13.4477 6 13 6.44772 13 7C13 7.55228 13.4477 8 14 8Z"/>',
  "game-2": '<path d="M7 4H9V6H15V4H17V2H19V6H17V8H19V10H23V16H21V12H20V18H17V20H19V22H15V18H9V22H5V20H7V18H4V12H3V16H1V10H5V8H7V6H5V2H7V4ZM9 10H7V12H6V16H18V12H17V10H15V8H9V10ZM11 14H9V11H11V14ZM15 14H13V11H15V14Z"/>',
  "painting": '<path d="M15.5257 3.52562C16.8925 2.15878 19.1081 2.15878 20.475 3.52562C21.8415 4.89249 21.8417 7.10812 20.475 8.47487L20.3041 8.64675C20.1088 8.84201 20.1088 9.15852 20.3041 9.35379L20.475 9.52566C21.8415 10.8925 21.8417 13.1082 20.475 14.4749L20.3041 14.6468C20.1088 14.8421 20.1088 15.1586 20.3041 15.3538L20.475 15.5257C21.8415 16.8926 21.8417 19.1082 20.475 20.475C19.1082 21.8417 16.8926 21.8415 15.5257 20.475L15.3538 20.3041C15.1586 20.1088 14.8421 20.1088 14.6468 20.3041L14.4749 20.475C13.1082 21.8417 10.8925 21.8415 9.52566 20.475L9.35379 20.3041C9.15852 20.1088 8.84201 20.1088 8.64675 20.3041L8.47487 20.475C7.10812 21.8417 4.89249 21.8415 3.52562 20.475C2.15878 19.1081 2.15878 16.8925 3.52562 15.5257L3.69652 15.3538C3.8917 15.1587 3.89152 14.8421 3.69652 14.6468L3.52562 14.4749C2.15878 13.1081 2.15878 10.8925 3.52562 9.52566L3.69652 9.35379C3.8917 9.15861 3.89152 8.84204 3.69652 8.64675L3.52562 8.47487C2.15878 7.10803 2.15878 4.89247 3.52562 3.52562C4.89247 2.15878 7.10803 2.15878 8.47487 3.52562L8.64675 3.69652C8.84204 3.89152 9.15861 3.8917 9.35379 3.69652L9.52566 3.52562C10.8925 2.15878 13.1081 2.15878 14.4749 3.52562L14.6468 3.69652C14.8421 3.89152 15.1587 3.8917 15.3538 3.69652L15.5257 3.52562ZM19.0609 4.93969C18.4751 4.3539 17.5256 4.3539 16.9398 4.93969L16.7679 5.11157C15.7917 6.0874 14.209 6.08722 13.2327 5.11157L13.0608 4.93969C12.4751 4.3539 11.5255 4.3539 10.9397 4.93969L10.7679 5.11157C9.79171 6.0874 8.20894 6.08722 7.23268 5.11157L7.0608 4.93969C6.47501 4.3539 5.52548 4.3539 4.93969 4.93969C4.3539 5.52548 4.3539 6.47501 4.93969 7.0608L5.11157 7.23268C6.08722 8.20894 6.0874 9.79171 5.11157 10.7679L4.93969 10.9397C4.3539 11.5255 4.3539 12.4751 4.93969 13.0608L5.11157 13.2327C6.08722 14.209 6.0874 15.7917 5.11157 16.7679L4.93969 16.9398C4.3539 17.5256 4.3539 18.4751 4.93969 19.0609C5.52551 19.6464 6.4751 19.6466 7.0608 19.0609L7.23268 18.889C8.20892 17.9131 9.79162 17.9131 10.7679 18.889L10.9397 19.0609C11.5255 19.6464 12.4751 19.6466 13.0608 19.0609L13.2327 18.889C14.209 17.9131 15.7917 17.9131 16.7679 18.889L16.9398 19.0609C17.5256 19.6464 18.4752 19.6466 19.0609 19.0609C19.6466 18.4752 19.6464 17.5256 19.0609 16.9398L18.889 16.7679C17.9131 15.7917 17.9131 14.209 18.889 13.2327L19.0609 13.0608C19.6466 12.4751 19.6464 11.5255 19.0609 10.9397L18.889 10.7679C17.9131 9.79162 17.9131 8.20892 18.889 7.23268L19.0609 7.0608C19.6466 6.4751 19.6464 5.52551 19.0609 4.93969ZM14.5003 7.50026C15.6048 7.5004 16.5003 8.39578 16.5003 9.50027V14.5003C16.5002 15.6047 15.6047 16.5002 14.5003 16.5003H9.50027C8.39578 16.5003 7.5004 15.6048 7.50026 14.5003V9.50027C7.50026 8.3957 8.3957 7.50026 9.50027 7.50026H14.5003ZM9.50027 14.5003H14.5003V9.50027H9.50027V14.5003Z"/>',
  "bug-2": '<path d="M10.5621 4.14785C11.0262 4.05095 11.5071 4.00001 12 4.00001C12.4929 4.00001 12.9738 4.05095 13.4379 4.14785L15.1213 2.46448L16.5355 3.87869L15.4859 4.92834C16.7177 5.6371 17.7135 6.70996 18.3264 8.00001H21V10H18.9291C18.9758 10.3266 19 10.6605 19 11V12H21V14H19V15C19 15.3395 18.9758 15.6734 18.9291 16H21V18H18.3264C17.2029 20.365 14.7924 22 12 22C9.2076 22 6.7971 20.365 5.67363 18H3V16H5.07089C5.02417 15.6734 5 15.3395 5 15V14H3V12H5V11C5 10.6605 5.02417 10.3266 5.07089 10H3V8.00001H5.67363C6.28647 6.70996 7.28227 5.6371 8.51412 4.92834L7.46447 3.87869L8.87868 2.46448L10.5621 4.14785ZM12 6.00001C9.23858 6.00001 7 8.23859 7 11V15C7 17.7614 9.23858 20 12 20C14.7614 20 17 17.7614 17 15V11C17 8.23859 14.7614 6.00001 12 6.00001ZM9 14H15V16H9V14ZM9 10H15V12H9V10Z"/>',
  "radar": '<path d="M12.5065 3.62326L11.4835 5.39501C8.57378 4.51629 5.96968 4.94531 5.07207 6.50001C3.89477 8.53915 5.86239 12.1524 9.75027 14.3971C13.6382 16.6418 17.7512 16.5392 18.9285 14.5C19.8261 12.9453 18.8956 10.4756 16.6797 8.39501L17.7026 6.62326C20.7847 9.33196 22.1654 12.8934 20.6605 15.5C18.8003 18.7221 13.4717 18.8551 8.75027 16.1292C4.0289 13.4033 1.47976 8.72208 3.34002 5.50001C4.84492 2.89344 8.61964 2.30849 12.5065 3.62326ZM15.8842 1.77277L17.6163 2.77277L12.6163 11.433L10.8842 10.433L15.8842 1.77277ZM6.73233 20H17.0003V22H5.01761C4.94008 22.0014 4.86194 21.9938 4.78481 21.9768C4.77025 21.9735 4.7558 21.97 4.74147 21.9662C4.6589 21.944 4.57784 21.9108 4.50028 21.866C4.47106 21.8492 4.44301 21.831 4.41616 21.8118C4.30161 21.7292 4.20524 21.623 4.1342 21.5003C4.06328 21.3772 4.01939 21.2404 4.00518 21.0997C4.00446 21.0924 4.00381 21.085 4.00325 21.0777C3.98786 20.883 4.02924 20.6819 4.13425 20.5L6.38425 16.6029L8.1163 17.6029L6.73233 20Z"/>',
  "bear-smile": '<path d="M12 17C14.2091 17 16 15.2091 16 13H14C14 14.1046 13.1046 15 12 15 10.8954 15 10 14.1046 10 13H8C8 15.2091 9.79086 17 12 17ZM6.5 2C4.01472 2 2 4.01472 2 6.5 2 7.85729 2.60121 9.07332 3.54934 9.89751 3.19384 10.8656 3 11.911 3 13 3 17.9706 7.02944 22 12 22 16.9706 22 21 17.9706 21 13 21 11.911 20.8062 10.8656 20.4507 9.89751 21.3988 9.07332 22 7.85729 22 6.5 22 4.01472 19.9853 2 17.5 2 15.8737 2 14.4505 2.8624 13.6601 4.15297 13.1215 4.05246 12.5665 4 12 4 11.4335 4 10.8785 4.05246 10.3399 4.15297 9.5495 2.8624 8.12635 2 6.5 2ZM4 6.5C4 5.11929 5.11929 4 6.5 4 7.58033 4 8.50304 4.68577 8.8517 5.64896L9.1696 6.52718 10.0675 6.26991C10.6801 6.09435 11.3282 6 12 6 12.6718 6 13.3199 6.09435 13.9325 6.26991L14.8304 6.52718 15.1483 5.64896C15.497 4.68577 16.4197 4 17.5 4 18.8807 4 20 5.11929 20 6.5 20 7.43301 19.4894 8.24804 18.7275 8.67859L17.9141 9.13832 18.3176 9.98107C18.7547 10.8939 19 11.9169 19 13 19 16.866 15.866 20 12 20 8.13401 20 5 16.866 5 13 5 11.9169 5.24529 10.8939 5.6824 9.98107L6.08595 9.13832 5.27248 8.6786C4.51064 8.24805 4 7.43301 4 6.5Z"/>',
  "ghost-4": '<path d="M12 2.5C14.4444 2.5 16.1339 3.18785 17.2529 4.4668C18.3245 5.69165 18.7323 7.31149 18.9863 8.83594C19.0865 9.43687 19.2716 9.7571 19.4355 9.94629C19.6048 10.1416 19.816 10.2726 20.1016 10.4023C20.2731 10.4803 20.3756 10.5183 20.5811 10.6074C20.7484 10.6801 20.9611 10.778 21.1621 10.9141C21.3716 11.056 21.5954 11.257 21.7607 11.5479C21.9285 11.8433 22 12.1676 22 12.5C22 13.0858 21.8286 13.5641 21.5479 13.959C21.2923 14.3183 20.9624 14.579 20.7422 14.7539C20.2589 15.1379 20.0589 15.3106 19.9795 15.7002C19.9323 15.9326 19.9737 16.3479 20.1533 16.9238C20.3234 17.469 20.5779 18.0357 20.8164 18.5078C21.3648 19.5941 20.4441 21.0119 19.1201 20.7178L16.8232 20.207C16.3748 20.1074 15.905 20.1657 15.4941 20.3711L13.7891 21.2236C12.663 21.7867 11.337 21.7867 10.2109 21.2236L8.50586 20.3711C8.09501 20.1657 7.62516 20.1074 7.17676 20.207L4.85547 20.7236C3.54334 21.0152 2.61697 19.6182 3.1582 18.5293C3.39795 18.047 3.65817 17.4641 3.83398 16.9082C4.02156 16.3149 4.06235 15.9064 4.02051 15.7002C3.94973 15.353 3.76082 15.1872 3.25488 14.7764C2.78037 14.391 2.00001 13.7517 2 12.5C2 12.1676 2.07146 11.8433 2.23926 11.5479C2.40457 11.257 2.62841 11.056 2.83789 10.9141C3.03885 10.778 3.25157 10.6801 3.41895 10.6074C3.62436 10.5183 3.72694 10.4803 3.89844 10.4023C4.18397 10.2726 4.39518 10.1416 4.56445 9.94629C4.72838 9.7571 4.91347 9.43687 5.01367 8.83594C5.26775 7.31149 5.67551 5.69165 6.74707 4.4668C7.86615 3.18785 9.55563 2.5 12 2.5ZM12 4.5C9.9447 4.5 8.88389 5.06231 8.25293 5.7832C7.57476 6.55825 7.23223 7.6888 6.98633 9.16406C6.83654 10.0628 6.52157 10.7429 6.07617 11.2568C5.6362 11.7645 5.12845 12.04 4.72656 12.2227C4.55471 12.3008 4.32104 12.3958 4.21582 12.4414C4.11256 12.4862 4.04628 12.5198 4.00195 12.5449C4.01091 12.763 4.09472 12.8818 4.51562 13.2236C4.93315 13.5627 5.74432 14.1473 5.97949 15.2998C6.12879 16.0321 5.9477 16.8557 5.74023 17.5117C5.62618 17.8723 5.48709 18.2303 5.34375 18.5654L6.74316 18.2549C7.63985 18.0556 8.5778 18.1713 9.39941 18.582L11.1055 19.4346C11.6685 19.7161 12.3315 19.7161 12.8945 19.4346L14.6006 18.582C15.4222 18.1713 16.3601 18.0556 17.2568 18.2549L18.6338 18.5605C18.492 18.2304 18.3557 17.8772 18.2441 17.5195C18.0381 16.8592 17.8691 16.0424 18.0205 15.2998C18.2628 14.1121 19.063 13.5339 19.499 13.1875C19.7383 12.9974 19.8488 12.897 19.918 12.7998C19.9575 12.7441 19.9907 12.6779 19.9971 12.5449C19.9527 12.5199 19.8869 12.486 19.7842 12.4414C19.679 12.3958 19.4453 12.3008 19.2734 12.2227C18.8715 12.04 18.3638 11.7645 17.9238 11.2568C17.4784 10.7429 17.1635 10.0628 17.0137 9.16406C16.7678 7.6888 16.4252 6.55825 15.7471 5.7832C15.1161 5.06231 14.0553 4.5 12 4.5ZM10 8.5C10.6904 8.5 11.25 9.2835 11.25 10.25C11.25 11.2165 10.6904 12 10 12C9.30964 12 8.75 11.2165 8.75 10.25C8.75 9.2835 9.30964 8.5 10 8.5ZM14 8.5C14.6904 8.5 15.25 9.2835 15.25 10.25C15.25 11.2165 14.6904 12 14 12C13.3096 12 12.75 11.2165 12.75 10.25C12.75 9.2835 13.3096 8.5 14 8.5Z"/>',
  "aliens": '<path d="M12 2C16.6944 2 20.5 5.80558 20.5 10.5C20.5 17 15 22.5 12 22.5C9 22.5 3.5 17 3.5 10.5C3.5 5.80558 7.30558 2 12 2ZM12 4C8.41015 4 5.5 6.91015 5.5 10.5C5.5 15.2938 9.665 20.5 12 20.5C14.335 20.5 18.5 15.2938 18.5 10.5C18.5 6.91015 15.5899 4 12 4ZM17.5 11C17.6603 11 17.8186 11.0084 17.9746 11.0247C17.9916 11.1812 18 11.3396 18 11.5C18 13.9853 15.9853 16 13.5 16C13.3396 16 13.1812 15.9916 13.0252 15.9752C13.0084 15.8186 13 15.6603 13 15.5C13 13.0147 15.0147 11 17.5 11ZM6.5 11C8.98528 11 11 13.0147 11 15.5C11 15.6603 10.9916 15.8186 10.9753 15.9746C10.8186 15.9916 10.6603 16 10.5 16C8.01472 16 6 13.9853 6 11.5C6 11.3396 6.00839 11.1812 6.02475 11.0252C6.18121 11.0084 6.33963 11 6.5 11Z"/>',
  "rocket-2": '<path d="M15.5018 20.0048C14.8432 21.5841 13.5794 22.848 12 23.5066C10.4206 22.848 9.15679 21.5841 8.49816 20.0048H10.7575C11.0838 20.4934 11.5051 20.9171 12 21.248C12.4949 20.9171 12.9162 20.4934 13.2425 20.0048H15.5018ZM18 14.8095L20 17.0777V19.0048H4V17.0777L6 14.8095V9.00478C6 5.52153 8.50442 2.55822 12 1.45999C15.4956 2.55822 18 5.52153 18 9.00478V14.8095ZM17.2692 17.0048L16 15.5653V9.00478C16 6.68694 14.4292 4.57431 12 3.58384C9.57078 4.57431 8 6.68694 8 9.00478V15.5653L6.73076 17.0048H17.2692ZM12 11.0048C10.8954 11.0048 10 10.1093 10 9.00478C10 7.90021 10.8954 7.00478 12 7.00478C13.1046 7.00478 14 7.90021 14 9.00478C14 10.1093 13.1046 11.0048 12 11.0048Z"/>',
  "flask": '<path d="M15.9994 2V4H14.9994V7.24291C14.9994 8.40051 15.2506 9.54432 15.7357 10.5954L20.017 19.8714C20.3641 20.6236 20.0358 21.5148 19.2836 21.8619C19.0865 21.9529 18.8721 22 18.655 22H5.34375C4.51532 22 3.84375 21.3284 3.84375 20.5C3.84375 20.2829 3.89085 20.0685 3.98181 19.8714L8.26306 10.5954C8.74816 9.54432 8.99939 8.40051 8.99939 7.24291V4H7.99939V2H15.9994ZM13.3873 10.0012H10.6115C10.5072 10.3644 10.3823 10.7221 10.2371 11.0724L10.079 11.4335L6.12439 20H17.8734L13.9198 11.4335C13.7054 10.9691 13.5276 10.4902 13.3873 10.0012ZM10.9994 7.24291C10.9994 7.49626 10.9898 7.7491 10.9706 8.00087H13.0282C13.0189 7.87982 13.0119 7.75852 13.0072 7.63704L12.9994 7.24291V4H10.9994V7.24291Z"/>'
};
var COLOR_LABELS = [
  ["#4b6f5a", "\u4E3B\u8272"],
  ["#579b6e", "\u6210\u529F\u7EFF"],
  ["#3b81e9", "\u4FE1\u606F\u84DD"],
  ["#efb041", "\u8B66\u544A\u9EC4"],
  ["#ec5b56", "\u9519\u8BEF\u7EA2"],
  ["#da5597", "\u7C89\u8272"],
  ["#605ce5", "\u7D2B\u8272"],
  ["#f2c647", "\u660E\u9EC4"],
  ["#ea873f", "\u6A59\u8272"],
  ["#55b5a6", "\u9752\u7EFF"],
  ["#3f8ef7", "\u84DD\u8272"],
  ["#8e8c98", "\u7070\u7D2B"],
  ["#20293a", "\u77F3\u677F\u8272"],
  ["#b49ef9", "\u85B0\u8863\u8349\u7D2B"],
  ["#7cb196", "\u9F20\u5C3E\u8349\u7EFF"]
];
function svg(icon) {
  return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + (ICON_PATHS[icon] ?? ICON_PATHS[DEFAULT_ICON]) + "</svg>";
}
function readAppearance() {
  try {
    const value = JSON.parse(localStorage.getItem(WORKSPACE_APPEARANCE_STORE_KEY) || "{}");
    if (value === null || typeof value !== "object" || Array.isArray(value)) return {};
    const result = {};
    for (const [id, entry] of Object.entries(value)) {
      if (typeof entry !== "object" || entry === null) continue;
      const icon = entry.icon;
      const color = entry.color;
      if (typeof icon !== "string" || !(icon in ICON_PATHS)) continue;
      if (typeof color !== "string" || !COLOR_LABELS.some(([value2]) => value2 === color)) continue;
      result[id] = { icon, color };
    }
    return result;
  } catch {
    return {};
  }
}
function writeAppearance(workspaceId, appearance) {
  const all = readAppearance();
  all[workspaceId] = appearance;
  try {
    localStorage.setItem(WORKSPACE_APPEARANCE_STORE_KEY, JSON.stringify(all));
  } catch {
  }
}
function workspaceAppearanceEnabled() {
  try {
    return localStorage.getItem(WORKSPACE_APPEARANCE_KEY) !== "0";
  } catch {
    return true;
  }
}
function writeWorkspaceAppearance(on) {
  try {
    if (on) localStorage.removeItem(WORKSPACE_APPEARANCE_KEY);
    else localStorage.setItem(WORKSPACE_APPEARANCE_KEY, "0");
  } catch {
  }
  applyWorkspaceAppearanceGate();
}
function applyWorkspaceAppearanceGate() {
  const on = isEnabled() && workspaceAppearanceEnabled();
  document.documentElement.setAttribute("data-dsh-wb-ws-appearance", on ? "on" : "off");
  notifyGate();
}
function fiberOf(element) {
  for (const key of Object.getOwnPropertyNames(element)) {
    if (key.startsWith("__reactFiber$")) return element[key];
  }
  return null;
}
function workspaceIdOf(element, row) {
  let node = fiberOf(element);
  for (let depth = 0; node !== null && node !== void 0 && depth < 24; depth += 1) {
    const props = node.memoizedProps;
    const value = row ? props?.group?.workspaceId : props?.project?.workspaceId;
    if (typeof value === "string" && value !== "") return value;
    node = node.return;
  }
  return "";
}
function nativeFolderSlot(row) {
  for (const child of Array.from(row.children)) {
    if (!(child instanceof HTMLElement) || child.classList.contains("dsh-wb-ws-row-icon")) continue;
    if (child.tagName === "SPAN" && child.querySelector("svg") !== null) return child;
  }
  return null;
}
function installWorkspaceAppearance() {
  try {
    const previous = window.__dshWorkbuddyWorkspaceAppearance;
    if (typeof previous === "function") previous();
  } catch {
  }
  for (const stale of document.querySelectorAll(".dsh-wb-ws-editor")) stale.remove();
  const editors = /* @__PURE__ */ new Map();
  function restoreRows() {
    for (const icon of document.querySelectorAll(".dsh-wb-ws-row-icon")) icon.remove();
    for (const slot of document.querySelectorAll("[data-dsh-wb-ws-native-icon]")) {
      slot.removeAttribute("data-dsh-wb-ws-native-icon");
    }
  }
  function syncRows() {
    const enabled = isEnabled() && workspaceAppearanceEnabled();
    const appearances = enabled ? readAppearance() : {};
    const keptIcons = /* @__PURE__ */ new Set();
    const keptNative = /* @__PURE__ */ new Set();
    for (const row of document.querySelectorAll('[data-row-key^="workspace:"]')) {
      const workspaceId = workspaceIdOf(row, true);
      const appearance = appearances[workspaceId];
      const native = nativeFolderSlot(row);
      let icon = row.querySelector(":scope > .dsh-wb-ws-row-icon");
      if (!enabled || appearance === void 0 || native === null) {
        icon?.remove();
        native?.removeAttribute("data-dsh-wb-ws-native-icon");
        continue;
      }
      if (icon === null) {
        icon = document.createElement("span");
        icon.setAttribute("aria-hidden", "true");
        native.before(icon);
      }
      const className = "dsh-wb-ws-row-icon " + native.className;
      if (icon.className !== className) icon.className = className;
      if (icon.dataset.icon !== appearance.icon) {
        icon.dataset.icon = appearance.icon;
        icon.innerHTML = svg(appearance.icon);
      }
      if (icon.dataset.color !== appearance.color) {
        icon.dataset.color = appearance.color;
        icon.style.color = appearance.color;
      }
      if (!native.hasAttribute("data-dsh-wb-ws-native-icon")) native.setAttribute("data-dsh-wb-ws-native-icon", "");
      keptIcons.add(icon);
      keptNative.add(native);
    }
    for (const icon of document.querySelectorAll(".dsh-wb-ws-row-icon")) {
      if (!keptIcons.has(icon)) icon.remove();
    }
    for (const slot of document.querySelectorAll("[data-dsh-wb-ws-native-icon]")) {
      if (!keptNative.has(slot)) slot.removeAttribute("data-dsh-wb-ws-native-icon");
    }
  }
  function closeEditor(dialog) {
    const editor = editors.get(dialog);
    if (editor === void 0) return;
    editor.saveButton.removeEventListener("click", editor.onSave, true);
    editor.nameInput.removeEventListener("keydown", editor.onEnter);
    editor.element.remove();
    editors.delete(dialog);
  }
  function openEditor(dialog) {
    const workspaceId = workspaceIdOf(dialog, false);
    const nameInput = dialog.querySelector(".A9_Roa_nameInput");
    const buttons = Array.from(dialog.querySelectorAll("button"));
    const saveButton = buttons[buttons.length - 1];
    if (workspaceId === "" || nameInput === null || saveButton === void 0) return;
    for (const stale of dialog.querySelectorAll(".dsh-wb-ws-editor")) stale.remove();
    const saved = readAppearance()[workspaceId];
    let draftIcon = saved?.icon ?? DEFAULT_ICON;
    let draftColor = saved?.color ?? DEFAULT_COLOR;
    const element = document.createElement("div");
    element.className = "dsh-wb-ws-editor";
    const iconLabel = document.createElement("div");
    iconLabel.className = "dsh-wb-ws-editor-label";
    iconLabel.textContent = "\u56FE\u6807";
    const iconGrid = document.createElement("div");
    iconGrid.className = "dsh-wb-ws-icon-grid";
    iconGrid.setAttribute("role", "group");
    iconGrid.setAttribute("aria-label", "\u5DE5\u4F5C\u533A\u56FE\u6807");
    const colorLabel = document.createElement("div");
    colorLabel.className = "dsh-wb-ws-editor-label";
    colorLabel.textContent = "\u989C\u8272";
    const colorGrid = document.createElement("div");
    colorGrid.className = "dsh-wb-ws-color-grid";
    colorGrid.setAttribute("role", "group");
    colorGrid.setAttribute("aria-label", "\u5DE5\u4F5C\u533A\u989C\u8272");
    function syncDraft() {
      element.style.setProperty("--dsh-wb-ws-draft", draftColor);
      for (const button of iconGrid.querySelectorAll("button")) {
        const on = button.dataset.icon === draftIcon;
        button.classList.toggle("is-on", on);
        button.setAttribute("aria-pressed", on ? "true" : "false");
      }
      for (const button of colorGrid.querySelectorAll("button")) {
        const on = button.dataset.color === draftColor;
        button.classList.toggle("is-on", on);
        button.setAttribute("aria-pressed", on ? "true" : "false");
      }
    }
    for (const [icon, label] of Object.entries(ICON_LABELS)) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "dsh-wb-ws-icon-choice";
      button.dataset.icon = icon;
      button.setAttribute("aria-label", label);
      button.title = label;
      button.innerHTML = svg(icon);
      button.addEventListener("click", () => {
        draftIcon = icon;
        syncDraft();
      });
      iconGrid.appendChild(button);
    }
    for (const [color, label] of COLOR_LABELS) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "dsh-wb-ws-color-choice";
      button.dataset.color = color;
      button.style.setProperty("--dsh-wb-ws-color", color);
      button.setAttribute("aria-label", label);
      button.title = label;
      button.addEventListener("click", () => {
        draftColor = color;
        syncDraft();
      });
      colorGrid.appendChild(button);
    }
    element.append(iconLabel, iconGrid, colorLabel, colorGrid);
    nameInput.insertAdjacentElement("afterend", element);
    syncDraft();
    const commit = () => {
      if (saveButton.disabled || nameInput.value.trim() === "") return;
      writeAppearance(workspaceId, { icon: draftIcon, color: draftColor });
      syncRows();
    };
    const onEnter = (event) => {
      if (event.key === "Enter" && !event.isComposing) commit();
    };
    saveButton.addEventListener("click", commit, true);
    nameInput.addEventListener("keydown", onEnter);
    editors.set(dialog, { element, workspaceId, saveButton, nameInput, onSave: commit, onEnter });
  }
  function syncEditors() {
    const dialogs = new Set(document.querySelectorAll(".A9_Roa_dialog"));
    for (const dialog of editors.keys()) {
      if (!dialog.isConnected || !dialogs.has(dialog)) closeEditor(dialog);
    }
    if (!isEnabled() || !workspaceAppearanceEnabled()) {
      for (const dialog of editors.keys()) closeEditor(dialog);
      return;
    }
    for (const dialog of dialogs) {
      if (!editors.has(dialog)) openEditor(dialog);
    }
  }
  function sync() {
    syncRows();
    syncEditors();
  }
  let queued = false;
  const observer = new MutationObserver(() => {
    if (queued) return;
    queued = true;
    queueMicrotask(() => {
      queued = false;
      sync();
    });
  });
  observer.observe(document.body, { childList: true, subtree: true });
  gateListeners.add(sync);
  applyWorkspaceAppearanceGate();
  sync();
  const dispose2 = () => {
    if (window.__dshWorkbuddyWorkspaceAppearance === dispose2) {
      try {
        delete window.__dshWorkbuddyWorkspaceAppearance;
      } catch {
        window.__dshWorkbuddyWorkspaceAppearance = null;
      }
    }
    observer.disconnect();
    gateListeners.delete(sync);
    for (const dialog of editors.keys()) closeEditor(dialog);
    restoreRows();
    document.documentElement.removeAttribute("data-dsh-wb-ws-appearance");
  };
  window.__dshWorkbuddyWorkspaceAppearance = dispose2;
  return dispose2;
}

// src/client/terminal-copy.ts
function installTerminalCopyHooks() {
  const timers = /* @__PURE__ */ new WeakMap();
  const onClick = (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const btn = target?.closest('[class*="_copyButton_15hvo"], [data-terminal] [data-terminal-banner] [class*="_copyButton"]');
    if (!btn) return;
    setTimeout(() => {
      btn.classList.add("dsh-wb-copied");
      const prev = timers.get(btn);
      if (prev) clearTimeout(prev);
      timers.set(btn, setTimeout(() => {
        btn.classList.remove("dsh-wb-copied");
        timers.delete(btn);
      }, 1600));
    }, 0);
  };
  document.addEventListener("click", onClick, true);
  return () => document.removeEventListener("click", onClick, true);
}

// src/client/boot.ts
var BOOT_SPLASH_KEY = "dsh-workbuddy-theme:boot-splash";
function bootSplashEnabled() {
  try {
    return localStorage.getItem(BOOT_SPLASH_KEY) !== "0";
  } catch {
    return true;
  }
}
function writeBootSplash(on) {
  try {
    localStorage.setItem(BOOT_SPLASH_KEY, on ? "1" : "0");
  } catch {
  }
}
var BOOT_SVG_KEY = "dsh-workbuddy-theme:boot-svg";
var BOOT_SVG_LIMIT = 300 * 1024;
function customBootSvg() {
  try {
    return localStorage.getItem(BOOT_SVG_KEY) || "";
  } catch {
    return "";
  }
}
function writeCustomBootSvg(text) {
  try {
    if (text === "") localStorage.removeItem(BOOT_SVG_KEY);
    else localStorage.setItem(BOOT_SVG_KEY, text);
    return true;
  } catch {
    return false;
  }
}
function validateBootSvg(text) {
  if (text.trim() === "") return { ok: false, message: "\u5185\u5BB9\u4E3A\u7A7A" };
  if (text.length > BOOT_SVG_LIMIT) return { ok: false, message: "\u8D85\u8FC7 300KB" };
  let doc;
  try {
    doc = new DOMParser().parseFromString(text, "image/svg+xml");
  } catch {
    return { ok: false, message: "\u4E0D\u662F\u6709\u6548 XML" };
  }
  if (doc.getElementsByTagName("parsererror").length > 0) return { ok: false, message: "\u4E0D\u662F\u6709\u6548 SVG" };
  const root = doc.documentElement;
  if (!root || String(root.nodeName).toLowerCase() !== "svg") return { ok: false, message: "\u6839\u5143\u7D20\u5FC5\u987B\u662F <svg>" };
  return { ok: true, message: "" };
}
var BOOT_TEXT_POOL = [
  "\u{1F680} \u5C0F\u706B\u7BAD\u6B63\u5728\u52A0\u71C3\u6599",
  "\u{1F4E1} \u6B63\u5728\u8FDE\u63A5\u4FE1\u53F7",
  "\u{1F687} \u6B63\u5728\u7A7F\u8FC7\u96A7\u9053",
  "\u{1F9FA} \u6B63\u5728\u628A\u597D\u4E1C\u897F\u635E\u51FA\u6765",
  "\u26FD \u71C3\u6599\u52A0\u6CE8\u4E2D\uFF0C\u9A6C\u4E0A\u51FA\u53D1",
  "\u{1F6F0}\uFE0F \u6B63\u5728\u8FFD\u8E2A\u536B\u661F\u4FE1\u53F7",
  "\u{1F30A} \u6B63\u5728\u6253\u635E\u7F51\u4E0A\u7684\u597D\u4E1C\u897F",
  "\u2728 \u661F\u661F\u90FD\u5DF2\u5C31\u4F4D"
];
function pickBootText() {
  return BOOT_TEXT_POOL[Math.floor(Math.random() * BOOT_TEXT_POOL.length)];
}

// src/client/thinking.ts
var THINK_ROTATE_MS = 6e3;
function formatThinkElapsed(ms) {
  return formatThinkSeconds(Math.max(1, Math.floor(ms / 1e3)));
}
function formatThinkSeconds(total) {
  if (total < 60) return total + "s";
  const m = Math.floor(total / 60);
  const s = total % 60;
  if (m < 60) return m + "m " + s + "s";
  return Math.floor(m / 60) + "h " + m % 60 + "m";
}
function parseThinkSeconds(text) {
  if (!text) return null;
  const re = /(\d+(?:\.\d+)?)\s*(ms|s|秒|m|min|分|h|hr|小时|时)?/g;
  let total = 0;
  let matched = false;
  let m;
  while ((m = re.exec(text)) !== null) {
    const unit = m[2] || "s";
    const mul = unit === "ms" ? 1e-3 : unit === "m" || unit === "min" || unit === "\u5206" ? 60 : unit === "h" || unit === "hr" || unit === "\u5C0F\u65F6" || unit === "\u65F6" ? 3600 : 1;
    total += parseFloat(m[1]) * mul;
    matched = true;
  }
  return matched ? Math.max(1, Math.round(total)) : null;
}
function installThinkingHooks() {
  let start = 0;
  let lastSeen = 0;
  let rowSig = "";
  const RESUME_GAP_MS = 12e3;
  const timer = setInterval(() => {
    const html = document.documentElement;
    const row = document.querySelector("[data-chat-running]:not([data-holding])");
    if (row === null || !isEnabled()) {
      html.style.removeProperty("--wb-think-line");
      return;
    }
    const now = Date.now();
    const parent = row.parentElement;
    const sig = parent ? String(parent.className) + "#" + Array.prototype.indexOf.call(parent.children, row) : "";
    const sameTurn = start !== 0 && sig === rowSig && now - lastSeen <= RESUME_GAP_MS;
    const a11y = row.querySelector('[role="status"]');
    const seconds = parseThinkSeconds(a11y === null ? "" : a11y.textContent);
    let shown;
    if (seconds === null) {
      if (!sameTurn) start = now;
      shown = formatThinkElapsed(now - start);
    } else {
      const ours = Math.max(1, Math.round((now - start) / 1e3));
      if (sameTurn && seconds < ours - 3) {
        shown = formatThinkSeconds(ours);
      } else {
        shown = formatThinkSeconds(seconds);
        start = now - seconds * 1e3;
      }
    }
    rowSig = sig;
    lastSeen = now;
    const line = BOOT_TEXT_POOL[Math.floor(now / THINK_ROTATE_MS) % BOOT_TEXT_POOL.length];
    html.style.setProperty("--wb-think-line", JSON.stringify(line + " \xB7 " + shown));
  }, 1e3);
  return () => clearInterval(timer);
}

// src/client/model-switch.ts
function installModelSwitchHooks() {
  let from = null;
  const dropOnNewMessage = () => {
    for (const divider of document.querySelectorAll(".dsh-wb-model-switch")) {
      const flow = divider.closest("[data-chat-flow]");
      if (flow === null) continue;
      const baseline = Number(divider.dataset.bubbleCount);
      if (!Number.isFinite(baseline)) continue;
      if (flow.querySelectorAll("[data-message-bubble]").length > baseline) divider.remove();
    }
  };
  const observer = new MutationObserver(dropOnNewMessage);
  observer.observe(document.body, { childList: true, subtree: true });
  const readModel = (root) => {
    const span = root.querySelector("[data-model-id][data-provider-id]");
    if (span === null) return null;
    const label = (span.textContent || "").trim();
    if (label === "") return null;
    return {
      id: span.getAttribute("data-provider-id") + "/" + span.getAttribute("data-model-id"),
      label
    };
  };
  const onClick = (e) => {
    if (!isEnabled() || !modelSwitchEnabled()) return;
    const t = e.target;
    if (!(t instanceof Element)) return;
    const trigger = t.closest('button[aria-haspopup="menu"]');
    if (trigger !== null) {
      const model = readModel(trigger);
      if (model !== null) from = model;
      return;
    }
    const item = t.closest('[role="menuitemradio"], [role="menuitem"]');
    if (item === null) return;
    const to = readModel(item);
    if (to === null || from === null || from.id === to.id) return;
    const old = from;
    from = to;
    setTimeout(() => applyModelSwitch(old, to), 50);
  };
  document.addEventListener("click", onClick, true);
  return () => {
    document.removeEventListener("click", onClick, true);
    observer.disconnect();
  };
}
function applyModelSwitch(from, to) {
  if (!isEnabled() || !modelSwitchEnabled()) return;
  const running = Array.from(document.querySelectorAll("[data-chat-running], [data-streaming]")).some((el) => el.getClientRects().length > 0);
  if (running) return;
  const flows = Array.from(document.querySelectorAll("[data-chat-flow]")).filter((el) => el.closest("[hidden], [inert]") === null);
  const flow = flows.find((el) => el.querySelector("[data-message-bubble]") !== null);
  if (flow === void 0) return;
  for (const stale of flow.querySelectorAll(".dsh-wb-model-switch")) stale.remove();
  const divider = document.createElement("div");
  divider.className = "dsh-wb-model-switch";
  divider.setAttribute("role", "separator");
  divider.textContent = "\u6A21\u578B\u5DF2\u4ECE " + from.label + " \u66F4\u6362\u4E3A " + to.label;
  divider.dataset.bubbleCount = String(flow.querySelectorAll("[data-message-bubble]").length);
  let scroller = flow.parentElement;
  while (scroller !== null) {
    const oy = getComputedStyle(scroller).overflowY;
    if ((oy === "auto" || oy === "scroll") && scroller.scrollHeight > scroller.clientHeight + 4) break;
    scroller = scroller.parentElement;
  }
  const nearBottom = scroller !== null && scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 120;
  flow.appendChild(divider);
  if (nearBottom && scroller !== null) {
    scroller.scrollTop = scroller.scrollHeight;
  }
  showModelSwitchToast("\u5728\u5BF9\u8BDD\u4E2D\u9014\u66F4\u6539\u6A21\u578B\u4F1A\u964D\u4F4E\u6027\u80FD\uFF0C\u4E14\u53EF\u80FD\u5BFC\u81F4\u79EF\u5206\u6D88\u8017\u589E\u52A0\u3002");
}
function showModelSwitchToast(text) {
  const stale = document.querySelector(".dsh-wb-model-switch-toast");
  if (stale !== null) stale.remove();
  const toast = document.createElement("div");
  toast.className = "dsh-wb-model-switch-toast";
  toast.setAttribute("role", "alert");
  const icon = document.createElement("span");
  icon.className = "dsh-wb-model-switch-toast-ico";
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>';
  const body = document.createElement("span");
  body.textContent = text;
  toast.appendChild(icon);
  toast.appendChild(body);
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.classList.add("is-hide");
  }, 3600);
  setTimeout(() => {
    toast.remove();
  }, 4e3);
}

// src/client/automation-cards.ts
function installAutomationCards() {
  const ROW_SELECTOR = "button.olCj9W_row";
  const PAGE_SELECTOR = 'section[data-testid="task-manager-page"]';
  const selectedIds = /* @__PURE__ */ new Set();
  let observer = null;
  let scanTimer = null;
  let pollTimer = null;
  let disposed = false;
  let bulkMode = false;
  let deleting = false;
  let pageRoot = null;
  let listPane = null;
  let toolbar = null;
  let manageButton = null;
  let allCheckbox = null;
  let countLabel = null;
  let deleteButton = null;
  function gateOn() {
    return isEnabled() && automationCardsEnabled();
  }
  function readRecord(el) {
    let fiber = null;
    for (const key of Object.getOwnPropertyNames(el)) {
      if (key.startsWith("__reactFiber$")) {
        fiber = el[key];
        break;
      }
    }
    let node = fiber;
    for (let depth = 0; node !== null && depth < 16; depth += 1) {
      const props = node.memoizedProps;
      const record = props !== null && typeof props === "object" ? props.record : null;
      if (record !== null && typeof record === "object" && typeof record.id === "string" && typeof record.status === "string") return record;
      node = node.return;
    }
    return null;
  }
  function readTaskActions(el) {
    let fiber = null;
    for (const key of Object.getOwnPropertyNames(el)) {
      if (key.startsWith("__reactFiber$")) {
        fiber = el[key];
        break;
      }
    }
    let node = fiber;
    for (let depth = 0; node !== null && depth < 20; depth += 1) {
      const props = node.memoizedProps;
      if (props !== null && typeof props === "object" && props.hostActions !== null && typeof props.hostActions === "object" && typeof props.hostActions.edit === "function" && typeof props.onDelete === "function") return props;
      node = node.return;
    }
    return null;
  }
  function ensureRowCheckbox(row, record) {
    const listItem = row.parentElement;
    let checkbox = listItem.querySelector(":scope > .dsh-wb-auto-checkbox");
    if (checkbox === null) {
      checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "dsh-wb-auto-checkbox";
      checkbox.addEventListener("click", (event) => event.stopPropagation());
      checkbox.addEventListener("change", () => {
        const current = readRecord(row);
        if (current === null) return;
        if (checkbox.checked) selectedIds.add(current.id);
        else selectedIds.delete(current.id);
        syncToolbar();
      });
      listItem.appendChild(checkbox);
    }
    checkbox.setAttribute("aria-label", "\u9009\u62E9\u4EFB\u52A1\uFF1A" + (record.name || record.prompt || record.id));
    checkbox.checked = selectedIds.has(record.id);
  }
  function enhance(row) {
    const record = readRecord(row);
    if (record === null) return;
    const title = row.querySelector(".olCj9W_rowTitle");
    const summary = row.querySelector(".olCj9W_rowSummary");
    if (title === null || summary === null) return;
    row.classList.add("dsh-wb-auto-card");
    let desc = row.querySelector(".dsh-wb-auto-desc");
    if (desc === null) {
      desc = document.createElement("span");
      desc.className = "dsh-wb-auto-desc";
      title.insertAdjacentElement("afterend", desc);
    }
    const prompt = typeof record.prompt === "string" ? record.prompt.trim() : "";
    if (desc.textContent !== prompt) desc.textContent = prompt;
    const listItem = row.parentElement;
    let sw = listItem.querySelector(":scope > .dsh-wb-auto-switch");
    if (sw === null) {
      sw = document.createElement("button");
      sw.type = "button";
      sw.className = "dsh-wb-auto-switch";
      sw.setAttribute("role", "switch");
      sw.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        onToggle(sw, row);
      });
      listItem.appendChild(sw);
    }
    const active = record.status === "active";
    if (!sw.classList.contains("is-pending")) {
      sw.setAttribute("aria-checked", active ? "true" : "false");
      sw.setAttribute("aria-label", active ? "\u6682\u505C\u4EFB\u52A1" : "\u542F\u7528\u4EFB\u52A1");
      sw.disabled = record.status === "ended";
    }
    let runButton = listItem.querySelector(":scope > .dsh-wb-auto-run");
    if (runButton === null) {
      runButton = document.createElement("button");
      runButton.type = "button";
      runButton.className = "dsh-wb-auto-run";
      runButton.setAttribute("aria-label", "\u7ACB\u5373\u6267\u884C");
      runButton.title = "\u7ACB\u5373\u6267\u884C";
      runButton.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 5.5v13l10-6.5-10-6.5Z"/></svg>';
      runButton.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        onRun(runButton, row);
      });
      listItem.appendChild(runButton);
    }
    ensureRowCheckbox(row, record);
  }
  async function onToggle(sw, row) {
    if (sw.disabled || sw.classList.contains("is-pending")) return;
    const record = readRecord(row);
    if (record === null) return;
    const actions = readTaskActions(row);
    if (actions === null) {
      showModelSwitchToast("\u4EFB\u52A1\u5F00\u5173\u4E0D\u53EF\u7528\uFF1A\u5BBF\u4E3B\u4EFB\u52A1\u64CD\u4F5C\u5C1A\u672A\u5C31\u7EEA\u3002");
      return;
    }
    const next = record.status !== "active";
    sw.classList.add("is-pending");
    sw.setAttribute("aria-checked", next ? "true" : "false");
    sw.setAttribute("aria-label", next ? "\u6682\u505C\u4EFB\u52A1" : "\u542F\u7528\u4EFB\u52A1");
    try {
      const result = await actions.hostActions.edit({
        id: record.id,
        action: "update",
        patch: { active: next },
        expectedUpdatedAt: record.updatedAt ?? null
      });
      if (result !== "saved") {
        sw.setAttribute("aria-checked", next ? "false" : "true");
        sw.setAttribute("aria-label", next ? "\u542F\u7528\u4EFB\u52A1" : "\u6682\u505C\u4EFB\u52A1");
        showModelSwitchToast(result?.failed === "host.conflict" ? "\u4EFB\u52A1\u521A\u5728\u5176\u4ED6\u5730\u65B9\u6539\u8FC7\uFF0C\u72B6\u6001\u5DF2\u5237\u65B0\uFF0C\u8BF7\u518D\u8BD5\u4E00\u6B21\u3002" : "\u4EFB\u52A1\u72B6\u6001\u5207\u6362\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
      }
    } catch {
      sw.setAttribute("aria-checked", next ? "false" : "true");
      sw.setAttribute("aria-label", next ? "\u542F\u7528\u4EFB\u52A1" : "\u6682\u505C\u4EFB\u52A1");
      showModelSwitchToast("\u4EFB\u52A1\u72B6\u6001\u5207\u6362\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
    }
    sw.classList.remove("is-pending");
    setTimeout(scan, 800);
  }
  async function onRun(button, row) {
    if (button.disabled || button.classList.contains("is-pending")) return;
    const record = readRecord(row);
    const actions = readTaskActions(row);
    if (record === null || actions === null) {
      showModelSwitchToast("\u7ACB\u5373\u6267\u884C\u4E0D\u53EF\u7528\uFF1A\u5BBF\u4E3B\u4EFB\u52A1\u64CD\u4F5C\u5C1A\u672A\u5C31\u7EEA\u3002");
      return;
    }
    button.classList.add("is-pending");
    button.disabled = true;
    try {
      const result = await actions.hostActions.run(record.id);
      if (result !== "queued") {
        showModelSwitchToast(result?.failed === "host.executionPending" ? "\u8BE5\u4EFB\u52A1\u5DF2\u6709\u6267\u884C\u6B63\u5728\u8FDB\u884C\u3002" : "\u4EFB\u52A1\u672A\u80FD\u7ACB\u5373\u6267\u884C\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
      }
    } catch {
      showModelSwitchToast("\u4EFB\u52A1\u672A\u80FD\u7ACB\u5373\u6267\u884C\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
    }
    button.classList.remove("is-pending");
    button.disabled = false;
  }
  function ensureToolbar() {
    const root = document.querySelector(PAGE_SELECTOR);
    if (root === null) return false;
    if (pageRoot !== root) {
      pageRoot = root;
      listPane = root.querySelector(".olCj9W_listPane");
    }
    if (listPane === null) return false;
    const heading = root.querySelector("h1")?.parentElement;
    const actions = heading?.querySelector(":scope > div");
    if (actions !== null && actions !== void 0) {
      manageButton = actions.querySelector(".dsh-wb-auto-manage");
      if (manageButton === null) {
        manageButton = document.createElement("button");
        manageButton.type = "button";
        manageButton.className = "dsh-wb-auto-manage";
        manageButton.addEventListener("click", toggleBulkMode);
        actions.insertBefore(manageButton, actions.firstChild);
      }
      manageButton.textContent = bulkMode ? "\u5B8C\u6210\u7BA1\u7406" : "\u6279\u91CF\u7BA1\u7406";
      manageButton.classList.toggle("is-active", bulkMode);
      manageButton.disabled = deleting;
    }
    toolbar = listPane.querySelector(":scope > .dsh-wb-auto-toolbar");
    if (toolbar === null) {
      toolbar = document.createElement("div");
      toolbar.className = "dsh-wb-auto-toolbar";
      toolbar.innerHTML = '<label class="dsh-wb-auto-select-all"><input type="checkbox"><span>\u5168\u9009</span></label><span class="dsh-wb-auto-count">\u5DF2\u9009\u4E2D <b>0</b> \u9879</span><button type="button" class="dsh-wb-auto-delete" disabled>\u5220\u9664</button>';
      toolbar.querySelector("input").addEventListener("change", onSelectAll);
      toolbar.querySelector("button").addEventListener("click", deleteSelected);
      listPane.appendChild(toolbar);
    }
    allCheckbox = toolbar.querySelector("input");
    countLabel = toolbar.querySelector(".dsh-wb-auto-count b");
    deleteButton = toolbar.querySelector("button");
    listPane.classList.toggle("dsh-wb-auto-bulk-mode", bulkMode);
    toolbar.hidden = !bulkMode;
    return true;
  }
  function visibleRecords() {
    const records = /* @__PURE__ */ new Map();
    for (const row of document.querySelectorAll(ROW_SELECTOR)) {
      if (pageRoot === null || !pageRoot.contains(row)) continue;
      const record = readRecord(row);
      if (record !== null) records.set(record.id, record);
    }
    return records;
  }
  function syncToolbar() {
    if (toolbar === null || allCheckbox === null || countLabel === null || deleteButton === null) return;
    const visible = visibleRecords();
    for (const id of selectedIds) if (!visible.has(id)) selectedIds.delete(id);
    const n = selectedIds.size;
    countLabel.textContent = String(n);
    deleteButton.disabled = n === 0 || deleting;
    allCheckbox.disabled = visible.size === 0 || deleting;
    allCheckbox.checked = visible.size > 0 && n === visible.size;
    allCheckbox.indeterminate = n > 0 && n < visible.size;
    for (const row of document.querySelectorAll(ROW_SELECTOR)) {
      if (pageRoot === null || !pageRoot.contains(row)) continue;
      const record = readRecord(row);
      const checkbox = row.parentElement.querySelector(":scope > .dsh-wb-auto-checkbox");
      if (record !== null && checkbox !== null) checkbox.checked = selectedIds.has(record.id);
    }
  }
  function onSelectAll() {
    if (allCheckbox === null || deleting) return;
    const visible = visibleRecords();
    if (allCheckbox.checked) for (const id of visible.keys()) selectedIds.add(id);
    else for (const id of visible.keys()) selectedIds.delete(id);
    syncToolbar();
  }
  function toggleBulkMode() {
    if (deleting) return;
    bulkMode = !bulkMode;
    selectedIds.clear();
    if (listPane !== null) listPane.classList.toggle("dsh-wb-auto-bulk-mode", bulkMode);
    if (toolbar !== null) toolbar.hidden = !bulkMode;
    if (manageButton !== null) manageButton.textContent = bulkMode ? "\u5B8C\u6210\u7BA1\u7406" : "\u6279\u91CF\u7BA1\u7406";
    syncToolbar();
  }
  function onRowClick(event) {
    if (!bulkMode || deleting || !(event.target instanceof Element)) return;
    const row = event.target.closest(ROW_SELECTOR);
    if (row === null || pageRoot === null || !pageRoot.contains(row)) return;
    event.preventDefault();
    event.stopPropagation();
    const record = readRecord(row);
    if (record === null) return;
    if (selectedIds.has(record.id)) selectedIds.delete(record.id);
    else selectedIds.add(record.id);
    syncToolbar();
  }
  async function deleteSelected() {
    if (deleting || selectedIds.size === 0) return;
    const ids = Array.from(selectedIds);
    if (!window.confirm("\u786E\u5B9A\u5220\u9664\u9009\u4E2D\u7684 " + ids.length + " \u9879\u81EA\u52A8\u5316\u4EFB\u52A1\uFF1F\u6B64\u64CD\u4F5C\u4E0D\u53EF\u64A4\u9500\u3002")) return;
    const firstRow = pageRoot?.querySelector(ROW_SELECTOR);
    const actions = firstRow !== null && firstRow !== void 0 ? readTaskActions(firstRow) : null;
    if (actions === null) {
      showModelSwitchToast("\u6279\u91CF\u5220\u9664\u4E0D\u53EF\u7528\uFF1A\u5BBF\u4E3B\u4EFB\u52A1\u64CD\u4F5C\u5C1A\u672A\u5C31\u7EEA\u3002");
      return;
    }
    deleting = true;
    if (deleteButton !== null) deleteButton.disabled = true;
    if (manageButton !== null) manageButton.disabled = true;
    let deleted = 0;
    const failed = [];
    for (const id of ids) {
      try {
        const result = await actions.onDelete(id);
        if (result === "deleted") {
          deleted += 1;
          selectedIds.delete(id);
        } else failed.push(id);
      } catch {
        failed.push(id);
      }
    }
    deleting = false;
    if (manageButton !== null) manageButton.disabled = false;
    syncToolbar();
    showModelSwitchToast(failed.length === 0 ? "\u5DF2\u5220\u9664 " + deleted + " \u9879\u81EA\u52A8\u5316\u4EFB\u52A1\u3002" : "\u5DF2\u5220\u9664 " + deleted + " \u9879\uFF0C" + failed.length + " \u9879\u5220\u9664\u5931\u8D25\u3002");
    setTimeout(scan, 800);
  }
  function unenhanceAll() {
    const root = pageRoot ?? document;
    for (const row of root.querySelectorAll(ROW_SELECTOR)) {
      row.classList.remove("dsh-wb-auto-card");
      row.querySelectorAll(".dsh-wb-auto-desc").forEach((node) => node.remove());
      row.parentElement.querySelector(":scope > .dsh-wb-auto-switch")?.remove();
      row.parentElement.querySelector(":scope > .dsh-wb-auto-run")?.remove();
      row.parentElement.querySelector(":scope > .dsh-wb-auto-checkbox")?.remove();
    }
    listPane?.classList.remove("dsh-wb-auto-bulk-mode");
    manageButton?.remove();
    toolbar?.remove();
    selectedIds.clear();
    pageRoot = null;
    listPane = null;
    toolbar = null;
    manageButton = null;
    allCheckbox = null;
    countLabel = null;
    deleteButton = null;
    bulkMode = false;
  }
  function scan() {
    if (disposed) return;
    if (!gateOn()) return;
    ensureToolbar();
    for (const row of document.querySelectorAll(ROW_SELECTOR)) {
      if (pageRoot !== null && pageRoot.contains(row)) enhance(row);
    }
    syncToolbar();
  }
  function scheduleScan() {
    if (scanTimer !== null) return;
    scanTimer = requestAnimationFrame(() => {
      scanTimer = null;
      scan();
    });
  }
  function onGateChange() {
    if (gateOn()) scan();
    else unenhanceAll();
  }
  document.addEventListener("click", onRowClick, true);
  observer = new MutationObserver(() => {
    if (gateOn()) scheduleScan();
  });
  observer.observe(document.body, { subtree: true, childList: true });
  pollTimer = setInterval(() => {
    if (gateOn()) scan();
  }, 2e3);
  gateListeners.add(onGateChange);
  scan();
  return () => {
    disposed = true;
    document.removeEventListener("click", onRowClick, true);
    if (observer !== null) {
      observer.disconnect();
      observer = null;
    }
    if (scanTimer !== null) {
      cancelAnimationFrame(scanTimer);
      scanTimer = null;
    }
    if (pollTimer !== null) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
    gateListeners.delete(onGateChange);
    unenhanceAll();
  };
}

// src/client/schedule-pin.ts
function installScheduleSessionPins() {
  const STORE_KEY = "dsh-workbuddy-theme:schedule-pinned-ids";
  const TITLE_RE = / · \d{4}-\d{2}-\d{2} \d{2}:\d{2}$/;
  const ROW_SELECTOR = '[data-row-key^="session:"]';
  const POLL_MS = 8e3;
  let disposed = false;
  let busy = false;
  let pollTimer = null;
  let scanTimer = null;
  let handled = /* @__PURE__ */ new Set();
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || "[]");
    if (Array.isArray(raw)) handled = new Set(raw.filter((id) => typeof id === "string" && id !== ""));
  } catch {
  }
  const pending = /* @__PURE__ */ new Set();
  const retryIds = /* @__PURE__ */ new Set();
  const failedLogged = /* @__PURE__ */ new Set();
  const fullScanned = /* @__PURE__ */ new Set();
  const lastSeen = /* @__PURE__ */ new Map();
  const gateOn = () => isEnabled();
  const persist = () => {
    try {
      const ids = Array.from(handled);
      if (ids.length > 800) for (const id of ids.slice(0, ids.length - 800)) handled.delete(id);
      localStorage.setItem(STORE_KEY, JSON.stringify(Array.from(handled)));
    } catch {
    }
  };
  const workspaceApi = () => {
    const remote = hostRemote();
    if (remote === null || remote === void 0) return null;
    try {
      const workspace = remote.workspace;
      return workspace !== null && workspace !== void 0 && typeof workspace.pinSession === "function" ? workspace : null;
    } catch {
      return null;
    }
  };
  const scheduleApi = () => {
    const remote = hostRemote();
    if (remote === null || remote === void 0) return null;
    try {
      const schedule = remote.schedule;
      return schedule !== null && schedule !== void 0 && typeof schedule.catalog === "function" && typeof schedule.history === "function" ? schedule : null;
    } catch {
      return null;
    }
  };
  const pinSession = async (id) => {
    if (typeof id !== "string" || id === "" || handled.has(id) || pending.has(id)) return;
    const workspace = workspaceApi();
    if (workspace === null) return;
    pending.add(id);
    try {
      await workspace.pinSession({ sessionId: id });
      handled.add(id);
      retryIds.delete(id);
      persist();
    } catch (error) {
      const text = String(error && error.message || error || "");
      if (/archiv|not.?found|unknown.?session/i.test(text)) {
        handled.add(id);
        retryIds.delete(id);
        persist();
      } else {
        retryIds.add(id);
        if (!failedLogged.has(id)) {
          failedLogged.add(id);
          console.info("[dsh-workbuddy-theme] \u5B9A\u65F6\u4EFB\u52A1\u4F1A\u8BDD\u7F6E\u9876\u5931\u8D25\uFF1A", id, text);
        }
      }
    } finally {
      pending.delete(id);
    }
  };
  const syncSchedule = async () => {
    if (workspaceApi() === null) return;
    const schedule = scheduleApi();
    if (schedule === null) return;
    const entries = await schedule.catalog();
    if (!Array.isArray(entries)) return;
    for (const entry of entries) {
      if (entry === null || typeof entry !== "object" || typeof entry.id !== "string") continue;
      const kind = entry.target === null || entry.target === void 0 ? "" : entry.target.kind;
      if (kind !== "new" && kind !== "new_once") continue;
      const lastId = entry.lastDelivery && typeof entry.lastDelivery.messageId === "string" ? entry.lastDelivery.messageId : "";
      const seen = lastSeen.get(entry.id);
      const firstTime = !fullScanned.has(entry.id);
      if (!firstTime && seen === lastId) continue;
      const maxPages = firstTime ? 20 : 1;
      let before;
      for (let page = 0; page < maxPages; page += 1) {
        const request = { id: entry.id, limit: 100 };
        if (before !== void 0) request.before = before;
        const result = await schedule.history(request);
        if (result === null || typeof result !== "object" || !Array.isArray(result.records)) break;
        for (const record of result.records) {
          if (record !== null && typeof record === "object" && typeof record.targetSessionId === "string") {
            await pinSession(record.targetSessionId);
          }
        }
        if (!firstTime) break;
        if (typeof result.nextBefore !== "string" || result.records.length === 0) break;
        before = result.nextBefore;
      }
      fullScanned.add(entry.id);
      lastSeen.set(entry.id, lastId);
    }
  };
  const readRowNode = (row) => {
    let fiber = null;
    for (const key of Object.getOwnPropertyNames(row)) {
      if (key.startsWith("__reactFiber$")) {
        fiber = row[key];
        break;
      }
    }
    let node = fiber;
    for (let depth = 0; node !== null && node !== void 0 && depth < 16; depth += 1) {
      const props = node.memoizedProps;
      const data = props !== null && typeof props === "object" ? props.node : null;
      if (data !== null && data !== void 0 && typeof data === "object" && typeof data.id === "string" && typeof data.title === "string" && typeof data.pinned === "boolean") return data;
      node = node.return;
    }
    return null;
  };
  const scanRows = () => {
    for (const row of document.querySelectorAll(ROW_SELECTOR)) {
      const data = readRowNode(row);
      if (data === null || data.pinned || data.blank || data.archived) continue;
      if (TITLE_RE.test(data.title)) void pinSession(data.id);
    }
  };
  const tick = () => {
    if (disposed || !gateOn() || busy) return;
    busy = true;
    try {
      scanRows();
    } catch {
    }
    for (const id of Array.from(retryIds)) void pinSession(id);
    syncSchedule().catch((error) => {
      if (!failedLogged.has("__schedule__")) {
        failedLogged.add("__schedule__");
        console.info("[dsh-workbuddy-theme] \u8BFB\u53D6\u5B9A\u65F6\u4EFB\u52A1\u5931\u8D25\uFF1A", String(error && error.message || error));
      }
    }).finally(() => {
      busy = false;
    });
  };
  const onGateChange = () => {
    if (gateOn()) tick();
  };
  const observer = new MutationObserver(() => {
    if (disposed || !gateOn() || scanTimer !== null) return;
    scanTimer = setTimeout(() => {
      scanTimer = null;
      tick();
    }, 250);
  });
  observer.observe(document.body, { childList: true, subtree: true });
  gateListeners.add(onGateChange);
  pollTimer = setInterval(tick, POLL_MS);
  tick();
  return () => {
    disposed = true;
    observer.disconnect();
    if (pollTimer !== null) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
    if (scanTimer !== null) {
      clearTimeout(scanTimer);
      scanTimer = null;
    }
    gateListeners.delete(onGateChange);
  };
}

// src/client/menu-entry.ts
var MENU_ENTRY_KEY = "dsh-workbuddy-theme:menu-entry";
var PALETTE_ICON_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/><circle cx="13.5" cy="6.5" r=".5" fill="currentColor" stroke="none"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor" stroke="none"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor" stroke="none"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor" stroke="none"/></svg>';
function menuEntryEnabled() {
  try {
    return localStorage.getItem(MENU_ENTRY_KEY) !== "0";
  } catch {
    return true;
  }
}
function writeMenuEntryEnabled(on) {
  try {
    if (on) localStorage.removeItem(MENU_ENTRY_KEY);
    else localStorage.setItem(MENU_ENTRY_KEY, "0");
  } catch {
  }
}
var SETTINGS_MENU_LABELS = ["\u8BBE\u7F6E", "Settings", "\u8A2D\u5B9A", "Configuraci\xF3n", "Param\xE8tres", "Einstellungen", "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438", "Configura\xE7\xF5es"];
function findSettingsMenuEntry(scope) {
  for (const item of (scope ?? document).querySelectorAll('[role="menuitem"]')) {
    const text = item.textContent.trim();
    if (SETTINGS_MENU_LABELS.some((label) => text.startsWith(label))) return item;
  }
  return null;
}
function seedMenuEntry(menu) {
  if (menu.querySelector("[data-dsh-wb-menu-entry]") !== null) return;
  const settingsItem = findSettingsMenuEntry(menu);
  if (settingsItem === null) return;
  const wrap = settingsItem.parentElement;
  if (wrap === null) return;
  const anchor = wrap.getAttribute("role") === "menu" ? settingsItem : wrap;
  const clone = anchor.cloneNode(true);
  clone.setAttribute("data-dsh-wb-menu-entry", "");
  for (const el of clone.querySelectorAll('[class*="shortcut"], kbd')) el.remove();
  for (const el of clone.querySelectorAll("[aria-keyshortcuts]")) el.removeAttribute("aria-keyshortcuts");
  for (const el of clone.querySelectorAll("[id]")) el.removeAttribute("id");
  let labeled = false;
  for (const el of clone.querySelectorAll('[class*="itemLabel"]')) {
    el.textContent = "\u5916\u89C2";
    labeled = true;
  }
  if (!labeled) {
    const walker = document.createTreeWalker(clone, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
      const text = node.textContent.trim();
      if (SETTINGS_MENU_LABELS.some((label) => text.startsWith(label))) {
        node.textContent = "\u5916\u89C2";
        labeled = true;
        break;
      }
    }
  }
  if (!labeled) return;
  for (const iconWrap of clone.querySelectorAll('[class*="itemIcon"]')) iconWrap.innerHTML = PALETTE_ICON_SVG;
  clone.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    openAppearanceDialog();
  });
  anchor.after(clone);
}
function installMenuEntryHooks() {
  const observer = new MutationObserver((records) => {
    if (!isEnabled() || !menuEntryEnabled()) return;
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (!(node instanceof Element)) continue;
        const targets = /* @__PURE__ */ new Set();
        const own = node.closest('[role="menu"]');
        if (own !== null) targets.add(own);
        for (const el of node.querySelectorAll('[role="menu"]')) targets.add(el);
        for (const menu of targets) seedMenuEntry(menu);
      }
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
  return () => observer.disconnect();
}
var ACCENT_LABELS = { mint: "\u8584\u8377\u7EFF", indigo: "\u975B\u84DD", amber: "\u7425\u73C0" };
var appearDialog = null;
var appearDialogCleanup = null;
function closeAppearanceDialog() {
  if (skinPreviewId !== null) {
    clearSkinPreview();
    try {
      REAPPLY.call();
    } catch {
    }
  }
  if (appearDialogCleanup !== null) {
    appearDialogCleanup();
    appearDialogCleanup = null;
  }
  if (appearDialog !== null) {
    appearDialog.remove();
    appearDialog = null;
  }
}
function buildSkinCard(id, name, sub, vars) {
  const card = document.createElement("button");
  card.type = "button";
  card.dataset.skinId = id;
  card.className = "dsh-wb-skin-card";
  card.setAttribute("role", "radio");
  for (const [key, value] of Object.entries(vars)) card.style.setProperty(key, value);
  const thumb = document.createElement("div");
  thumb.className = "dsh-wb-skin-thumb";
  const win = document.createElement("div");
  win.className = "dsh-wb-skin-win";
  const bar = document.createElement("div");
  bar.className = "dsh-wb-skin-bar";
  for (let i = 0; i < 3; i++) bar.append(document.createElement("i"));
  const body = document.createElement("div");
  body.className = "dsh-wb-skin-body";
  const side = document.createElement("div");
  side.className = "dsh-wb-skin-side";
  side.append(document.createElement("span"));
  for (let i = 0; i < 3; i++) side.append(document.createElement("i"));
  side.firstElementChild.className = "dsh-wb-skin-ava";
  const main = document.createElement("div");
  main.className = "dsh-wb-skin-main";
  const bub = document.createElement("div");
  bub.className = "dsh-wb-skin-bub";
  const l1 = document.createElement("i");
  l1.className = "l1";
  const l2 = document.createElement("i");
  l2.className = "l2";
  const composer = document.createElement("div");
  composer.className = "dsh-wb-skin-composer";
  composer.append(document.createElement("span"));
  main.append(bub, l1, l2, composer);
  body.append(side, main);
  win.append(bar, body);
  thumb.append(win);
  const cap = document.createElement("div");
  cap.className = "dsh-wb-skin-cap";
  const nameEl = document.createElement("span");
  nameEl.className = "dsh-wb-skin-name";
  nameEl.textContent = name;
  cap.append(nameEl);
  if (sub !== "") {
    const subEl = document.createElement("span");
    subEl.className = "dsh-wb-skin-sub";
    subEl.textContent = sub;
    cap.append(subEl);
  }
  const check = document.createElement("span");
  check.className = "dsh-wb-skin-check";
  check.textContent = "\u2713";
  card.append(thumb, cap, check);
  return card;
}
function openAppearanceDialog() {
  closeAppearanceDialog();
  const current = () => {
    const id = skinPreviewId !== null ? skinPreviewId : skinChoice();
    return id === "" ? "" : id;
  };
  const overlay = document.createElement("div");
  overlay.className = "dsh-wb-appear-overlay";
  const panel = document.createElement("div");
  panel.className = "dsh-wb-appear";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "\u5916\u89C2");
  const head = document.createElement("div");
  head.className = "dsh-wb-appear-head";
  const title = document.createElement("span");
  title.textContent = "\u5916\u89C2";
  const close = document.createElement("button");
  close.type = "button";
  close.className = "dsh-wb-appear-close";
  close.setAttribute("aria-label", "\u5173\u95ED");
  close.textContent = "\xD7";
  head.append(title, close);
  const body = document.createElement("div");
  body.className = "dsh-wb-appear-body";
  const skinLabel = document.createElement("div");
  skinLabel.className = "dsh-wb-appear-label";
  skinLabel.textContent = "\u5916\u89C2\u76AE\u80A4";
  const skins = document.createElement("div");
  skins.className = "dsh-wb-skins";
  skins.setAttribute("role", "radiogroup");
  skins.setAttribute("aria-label", "\u5916\u89C2\u76AE\u80A4");
  const accentLabel = document.createElement("div");
  accentLabel.className = "dsh-wb-appear-label";
  accentLabel.textContent = "\u4E3B\u9898\u8272";
  const segmented = document.createElement("div");
  segmented.className = "dsh-wb-segmented";
  const note = document.createElement("div");
  note.className = "dsh-wb-appear-note";
  note.textContent = "\u5F53\u524D\u76AE\u80A4\u63A5\u7BA1\u4E86\u4E3B\u9898\u8272\uFF0C\u5207\u56DE\u300C\u7CFB\u7EDF\u300D\u76AE\u80A4\u540E\u53EF\u5728\u6B64\u5207\u6362\u3002";
  note.hidden = true;
  for (const preset of [{ id: "", name: "\u7CFB\u7EDF\uFF08\u9ED8\u8BA4\uFF09", sub: "\u8584\u8377\u7EFF" }, ...SKIN_PRESETS]) {
    const vars = preset.id === "" ? {
      "--bk-bg": "var(--dsw-alias-bg-base)",
      "--bk-side": "var(--dsw-specific-sidebar-fill)",
      "--bk-card": "var(--dsw-alias-bg-layer-1)",
      "--bk-bubble": "var(--wb-bubble-fill)",
      "--bk-line": "var(--wb-border)",
      "--bk-accent": (ACCENTS[accentChoice()] ?? ACCENTS.mint)["--wb-control-on"].light
    } : skinPreviewVars(preset);
    const card = buildSkinCard(preset.id, preset.name, preset.sub ?? "", vars);
    card.addEventListener("mouseenter", () => previewSkin(preset.id));
    card.addEventListener("mouseleave", () => endSkinPreview());
    card.addEventListener("click", () => {
      clearSkinPreview();
      writeSkin(preset.id);
      try {
        REAPPLY.call();
      } catch (error) {
        console.warn("[dsh-workbuddy-theme] \u5207\u6362\u76AE\u80A4\u5931\u8D25\uFF1A", error);
      }
      refresh();
    });
    skins.append(card);
  }
  for (const id of Object.keys(ACCENTS)) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.accentId = id;
    btn.textContent = ACCENT_LABELS[id] ?? id;
    btn.addEventListener("click", () => {
      writeAccent(id);
      try {
        REAPPLY.call();
      } catch (error) {
        console.warn("[dsh-workbuddy-theme] \u5207\u6362\u4E3B\u9898\u8272\u5931\u8D25\uFF1A", error);
      }
      refresh();
    });
    segmented.append(btn);
  }
  function refresh() {
    const selected = current();
    const locked = skinChoice() !== "";
    for (const card of skins.children) {
      const on = card.dataset.skinId === selected;
      card.classList.toggle("is-on", on);
      card.setAttribute("aria-checked", on ? "true" : "false");
    }
    const systemCard = skins.querySelector('[data-skin-id=""]');
    if (systemCard !== null) {
      systemCard.style.setProperty("--bk-accent", (ACCENTS[accentChoice()] ?? ACCENTS.mint)["--wb-control-on"].light);
    }
    for (const btn of segmented.children) {
      const id = btn.dataset.accentId;
      btn.setAttribute("aria-pressed", id === accentChoice() ? "true" : "false");
      btn.disabled = locked;
    }
    note.hidden = !locked;
  }
  refresh();
  body.append(skinLabel, skins, accentLabel, segmented, note);
  panel.append(head, body);
  overlay.append(panel);
  overlay.addEventListener("pointerdown", (event) => {
    if (event.target === overlay) closeAppearanceDialog();
  });
  const onKey = (event) => {
    if (event.key === "Escape") closeAppearanceDialog();
  };
  document.addEventListener("keydown", onKey, true);
  appearDialogCleanup = () => document.removeEventListener("keydown", onKey, true);
  close.addEventListener("click", closeAppearanceDialog);
  document.body.append(overlay);
  appearDialog = overlay;
}

// src/client/shade.ts
function installScrollShade() {
  const clear = () => {
    for (const stray of document.querySelectorAll(".dsh-wb-shade")) stray.remove();
  };
  clear();
  return clear;
}

// src/client/history-nav.ts
var HN_COMPACT_STEP = 14;
var HN_EXPANDED_STEP = 28;
var HN_ITEM_H = 26;
var HN_ITEM_GAP = 2;
var HN_MAX_LIST = 400;
var HN_COMPACT_CAP = 28;
var HN_EXPAND_MS = 543;
var HN_COLLAPSE_MS = 343;
function normalizeHistoryNavText(text) {
  return String(text === void 0 || text === null ? "" : text).replace(/\s+/g, " ").trim();
}
function truncateHistoryNavText(text, limit) {
  return text.length > limit ? text.slice(0, limit) + "\u2026" : text;
}
function installHistoryNav() {
  try {
    const prev = window.__dshWorkbuddyHistoryNav;
    if (typeof prev === "function") prev();
  } catch {
  }
  let root = null;
  let nav = null;
  let scroller = null;
  let column = null;
  let layer = null;
  let list = null;
  let rows = null;
  let items = [];
  let itemTops = [];
  let appliedFromNative = false;
  let harvestDone = false;
  let harvesting = false;
  let harvestTimer = 0;
  let lastActive = -2;
  let lastHovered = -2;
  let observer = null;
  let resizeObserver = null;
  let raf = 0;
  let forceSync = false;
  let open = false;
  let settled = false;
  let active = -1;
  let hovered = -1;
  let visible = false;
  let panelWidth = 300;
  let listHeight = 0;
  let rowsHeight = 0;
  let outerHeight = 0;
  let compactHeight = 0;
  let closedInset = 0;
  let expandedInset = 0;
  let compactOffset = 0;
  let compactScrollTop = 0;
  let compactReturn = 0;
  let openTime = 0;
  let pendingRebuild = false;
  let suppressNavClickUntil = 0;
  let closeSafetyTimer = 0;
  let openTimer = 0;
  let closeTimer = 0;
  let settleTimer = 0;
  let closeCleanupTimer = 0;
  let scrollCommitTimer = 0;
  let retryTimer = 0;
  let navBound = null;
  let rootBound = false;
  let pointerX = 0;
  let pointerY = 0;
  let pointerSeen = false;
  let hiddenSince = 0;
  let lostCount = 0;
  let debugEl = null;
  let debugTimer = 0;
  let debugLines = [];
  let lastShownKey = "";
  const HN_LOG_KEY = "dsh-workbuddy-theme:hn-log";
  const HN_LOG_DEBUG = (() => {
    try {
      return localStorage.getItem("dsh-workbuddy-theme:hn-debug") === "1";
    } catch {
      return false;
    }
  })();
  let hnLogCache = null;
  function hnLog(text) {
    if (!HN_LOG_DEBUG) return;
    try {
      const now = Date.now();
      if (hnLogCache === null) {
        try {
          hnLogCache = JSON.parse(localStorage.getItem(HN_LOG_KEY) || "[]");
        } catch {
          hnLogCache = [];
        }
      }
      if (!Array.isArray(hnLogCache)) hnLogCache = [];
      hnLogCache.push(String(now) + " " + text);
      if (hnLogCache.length > 160) hnLogCache.splice(0, hnLogCache.length - 160);
      localStorage.setItem(HN_LOG_KEY, JSON.stringify(hnLogCache));
    } catch {
    }
  }
  function hnLogReset(text) {
    if (!HN_LOG_DEBUG) {
      try {
        localStorage.removeItem(HN_LOG_KEY);
      } catch {
      }
      return;
    }
    hnLogCache = [String(Date.now()) + " " + text];
    try {
      localStorage.setItem(HN_LOG_KEY, JSON.stringify(hnLogCache));
    } catch {
    }
  }
  const HN_DEBUG = false;
  function debugEvent(text) {
    hnLog(text);
    if (!HN_DEBUG) return;
    try {
      if (debugEl === null) {
        debugEl = document.createElement("div");
        debugEl.id = "dsh-wb-hn-debug";
        debugEl.style.cssText = "position:fixed;left:8px;bottom:8px;z-index:2147483647;padding:4px 10px;border-radius:10px;background:rgba(0,0,0,.82);color:#fff;font:12px/18px sans-serif;pointer-events:none;max-width:70vw;white-space:normal;word-break:break-all;display:none";
        document.body.appendChild(debugEl);
      }
      debugLines.push(text);
      while (debugLines.length > 4) debugLines.shift();
      debugEl.textContent = debugLines.join(" \uFF5C ");
      debugEl.style.display = "block";
      if (debugTimer !== 0) clearTimeout(debugTimer);
      debugTimer = setTimeout(() => {
        debugTimer = 0;
        if (debugEl !== null) debugEl.style.display = "none";
      }, 2e4);
    } catch {
    }
  }
  function reduceMotion() {
    try {
      return window.matchMedia !== void 0 && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return false;
    }
  }
  function clearTimers() {
    if (openTimer !== 0) {
      clearTimeout(openTimer);
      openTimer = 0;
    }
    if (closeTimer !== 0) {
      clearTimeout(closeTimer);
      closeTimer = 0;
    }
    if (settleTimer !== 0) {
      clearTimeout(settleTimer);
      settleTimer = 0;
    }
    if (closeCleanupTimer !== 0) {
      clearTimeout(closeCleanupTimer);
      closeCleanupTimer = 0;
    }
    if (scrollCommitTimer !== 0) {
      clearTimeout(scrollCommitTimer);
      scrollCommitTimer = 0;
    }
  }
  function isScrollable(node, host) {
    let cursor = node;
    while (cursor instanceof HTMLElement) {
      const style = getComputedStyle(cursor);
      if ((style.overflowY === "auto" || style.overflowY === "scroll") && cursor.clientHeight > 0) return cursor;
      if (cursor === host) break;
      cursor = cursor.parentElement;
    }
    return host;
  }
  function findContext() {
    const hosts = document.querySelectorAll("[data-conversation-scroll]");
    for (const host of hosts) {
      if (!(host instanceof HTMLElement)) continue;
      if (host.getClientRects().length === 0) continue;
      const col = host.querySelector("[data-chat-flow]");
      if (!(col instanceof HTMLElement)) continue;
      let rail = null;
      const navs = host.querySelectorAll("nav");
      for (const candidate of navs) {
        if (candidate.querySelector("button[data-index]") !== null) {
          rail = candidate;
          break;
        }
      }
      if (rail === null) continue;
      const sc = isScrollable(col, host);
      if (!(sc instanceof HTMLElement)) continue;
      const layer2 = sc.parentElement;
      if (!(layer2 instanceof HTMLElement)) continue;
      return { scroller: sc, column: col, layer: layer2, nav: rail };
    }
    return null;
  }
  function schedule(force) {
    if (force === true) forceSync = true;
    if (raf !== 0) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const runForce = forceSync;
      forceSync = false;
      try {
        sync(runForce);
      } catch (err) {
        debugEvent("ERR sync " + String(err && err.message ? err.message : err).slice(0, 70));
      }
    });
  }
  function buildPanel() {
    clearTimers();
    open = false;
    settled = false;
    rootBound = false;
    compactScrollTop = 0;
    root = document.createElement("div");
    root.className = "dsh-wb-hn";
    root.setAttribute("aria-hidden", "true");
    root.innerHTML = '<div class="dsh-wb-hn__frame"><div class="dsh-wb-hn__panel"><div class="dsh-wb-hn__surface"></div><div class="dsh-wb-hn__list"><div class="dsh-wb-hn__rows"></div></div></div></div>';
    list = root.querySelector(".dsh-wb-hn__list");
    rows = root.querySelector(".dsh-wb-hn__rows");
    for (const stray of document.querySelectorAll(".dsh-wb-hn")) stray.remove();
    document.body.appendChild(root);
    bindRoot();
  }
  function bindRoot() {
    if (rootBound || root === null) return;
    rootBound = true;
    root.addEventListener("mouseover", onRootOver);
    root.addEventListener("mouseout", onRootOut);
    root.addEventListener("focusin", onRootFocusIn);
    root.addEventListener("focusout", onRootFocusOut);
    root.addEventListener("keydown", onKeyDown);
    if (list !== null) list.addEventListener("scroll", onListScroll, { passive: true });
    document.addEventListener("keydown", onDocKeyDown);
    document.addEventListener("click", onDocClickCapture, true);
    document.addEventListener("pointermove", onDocPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onDocPointerLeave, { passive: true });
    window.addEventListener("blur", onWindowBlur);
  }
  function onListScroll() {
    updateFades();
    if (!open || root === null) return;
    root.classList.add("dsh-wb-hn--scroll-commit");
    if (scrollCommitTimer !== 0) clearTimeout(scrollCommitTimer);
    scrollCommitTimer = setTimeout(() => {
      scrollCommitTimer = 0;
      if (root !== null) root.classList.remove("dsh-wb-hn--scroll-commit");
    }, 120);
  }
  function bindNav(target) {
    if (navBound === target) return;
    unbindNav();
    if (target === null) return;
    navBound = target;
    target.addEventListener("mouseover", onNavOver);
    target.addEventListener("mouseout", onNavOut);
    target.addEventListener("focusin", onNavFocusIn);
    target.addEventListener("focusout", onNavFocusOut);
  }
  function unbindNav() {
    if (navBound === null) return;
    navBound.removeEventListener("mouseover", onNavOver);
    navBound.removeEventListener("mouseout", onNavOut);
    navBound.removeEventListener("focusin", onNavFocusIn);
    navBound.removeEventListener("focusout", onNavFocusOut);
    navBound = null;
  }
  function inside(node, event) {
    const to = event.relatedTarget;
    return to instanceof Node && node !== null && node.contains(to);
  }
  function trackPointer(event) {
    if (typeof event.clientX !== "number") return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    pointerSeen = true;
  }
  function pointIn(node) {
    if (!pointerSeen || node === null) return false;
    const rect = node.getBoundingClientRect();
    return pointerX >= rect.left && pointerX <= rect.right && pointerY >= rect.top && pointerY <= rect.bottom;
  }
  function pointerOverPanel(margin) {
    if (!pointerSeen || root === null) return false;
    const rect = root.getBoundingClientRect();
    if (rect.height <= 0) return false;
    const m = margin === void 0 ? 6 : margin;
    return pointerX >= rect.left - m && pointerX <= rect.right + m && pointerY >= rect.top - m && pointerY <= rect.bottom + m;
  }
  function onNavOver(event) {
    trackPointer(event);
    if (inside(nav, event)) return;
    scheduleOpen();
  }
  function onNavOut(event) {
    trackPointer(event);
  }
  function onNavFocusIn() {
    scheduleOpen();
  }
  function onNavFocusOut() {
  }
  function onRootOver(event) {
    trackPointer(event);
    if (inside(root, event)) return;
    scheduleOpen();
  }
  function onDocPointerMove(event) {
    trackPointer(event);
    if (!open) return;
    if (pointerOverPanel(6)) {
      if (closeTimer !== 0) {
        clearTimeout(closeTimer);
        closeTimer = 0;
      }
      return;
    }
    scheduleClose("move");
  }
  function onDocPointerLeave() {
    if (open) scheduleClose("window-out");
  }
  function onWindowBlur() {
    if (open) closeNow("blur");
  }
  function onRootOut(event) {
    trackPointer(event);
    if (inside(root, event)) return;
    const to = event.relatedTarget;
    debugEvent("leave " + Math.round(pointerX) + "," + Math.round(pointerY) + " keep=" + (pointerOverPanel(6) ? 1 : 0) + " to=" + (to instanceof Element ? String(to.className || to.nodeName).slice(0, 30) : "null"));
    scheduleClose("leave");
  }
  function onRootFocusIn() {
    scheduleOpen();
  }
  function onRootFocusOut() {
  }
  function onKeyDown(event) {
    if (event.key !== "Escape" || !open) return;
    event.preventDefault();
    event.stopPropagation();
    closeNow("esc");
    if (nav !== null) nav.focus();
  }
  function onDocClickCapture(event) {
    if (Date.now() >= suppressNavClickUntil) return;
    const target = event.target;
    if (target instanceof Element && target.closest("nav[aria-label]") !== null) {
      event.preventDefault();
      event.stopPropagation();
    }
  }
  function onDocKeyDown(event) {
    if (event.key !== "Escape" || !open) return;
    closeNow("esc-doc");
  }
  function scheduleOpen() {
    if (!visible) return;
    if (closeTimer !== 0) {
      clearTimeout(closeTimer);
      closeTimer = 0;
    }
    if (open || openTimer !== 0) return;
    debugEvent("open-timer");
    openTimer = setTimeout(() => {
      openTimer = 0;
      try {
        openNow();
      } catch (err) {
        debugEvent("ERR open " + String(err && err.message ? err.message : err).slice(0, 70));
      }
    }, 60);
  }
  function scheduleClose(reason) {
    if (!open) return;
    if (openTimer !== 0) {
      clearTimeout(openTimer);
      openTimer = 0;
    }
    if (closeTimer !== 0) return;
    const age = Date.now() - openTime;
    const delay = Math.max(180, 300 - age);
    debugEvent("close-timer " + String(reason || "") + " d=" + delay + " age=" + Math.round(age));
    closeTimer = setTimeout(() => {
      closeTimer = 0;
      if (pointerOverPanel(6)) {
        debugEvent("close-cancel keep=1");
        return;
      }
      closeNow("out");
    }, delay);
  }
  function collectItems() {
    const out = [];
    if (scroller === null) return out;
    for (const node of scroller.querySelectorAll("[data-message-bubble]")) {
      if (!(node instanceof HTMLElement)) continue;
      if (node.closest("[hidden], [inert]") !== null) continue;
      const rect = node.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      const text = normalizeHistoryNavText(node.innerText || node.textContent);
      if (text === "") continue;
      out.push({ el: node, text });
    }
    return out;
  }
  function measurePanelWidth() {
    let max = 0;
    try {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const style = root === null ? null : getComputedStyle(root);
      if (ctx !== null && style !== null) {
        ctx.font = "12px " + style.fontFamily;
        for (const item of items) max = Math.max(max, ctx.measureText(truncateHistoryNavText(item.text, 160)).width);
      }
    } catch {
    }
    return Math.max(96, Math.min(320, Math.ceil(max) + 68));
  }
  function computeMetrics() {
    const count = items.length;
    const compactCount = Math.min(count, HN_COMPACT_CAP);
    compactHeight = compactCount * HN_COMPACT_STEP + 20;
    const fullCompact = count * HN_COMPACT_STEP + 20;
    const expandedFull = count * HN_ITEM_H + Math.max(0, count - 1) * HN_ITEM_GAP + 16;
    listHeight = Math.min(HN_MAX_LIST, expandedFull);
    outerHeight = Math.max(compactHeight, listHeight);
    compactOffset = listHeight - compactHeight;
    rowsHeight = Math.max(fullCompact, expandedFull);
    closedInset = outerHeight - compactHeight;
    expandedInset = outerHeight - listHeight;
  }
  function compactY(index) {
    return compactOffset + 17 + index * HN_COMPACT_STEP;
  }
  function expandedY(index) {
    return 21 + index * HN_EXPANDED_STEP;
  }
  function compactWindowScroll(index, current) {
    if (index < 0 || index >= items.length) return 0;
    const contentH = items.length * HN_COMPACT_STEP + 20;
    const max = Math.max(0, contentH - listHeight);
    const center = compactY(index);
    if (center >= current - 1 && center <= current + listHeight + 1) return Math.max(0, Math.min(max, current));
    return Math.max(0, Math.min(max, center - listHeight / 2));
  }
  function desiredScroll(index) {
    if (index < 0 || index >= items.length) return 0;
    return Math.max(0, Math.min(Math.max(0, rowsHeight - listHeight), expandedY(index) - listHeight / 2));
  }
  function waitFrame() {
    return new Promise((resolve) => {
      if (typeof requestAnimationFrame !== "function") {
        setTimeout(resolve, 16);
        return;
      }
      requestAnimationFrame(() => requestAnimationFrame(resolve));
    });
  }
  function navScrollerEl() {
    if (nav === null) return null;
    let node = nav.querySelector("button[data-index]");
    node = node === null ? null : node.parentElement;
    while (node !== null && node !== nav) {
      const style = getComputedStyle(node);
      if (style.overflowY === "auto" || style.overflowY === "scroll") return node;
      node = node.parentElement;
    }
    return null;
  }
  function nativeActiveTurn() {
    if (nav === null) return -1;
    const button = nav.querySelector('button[data-index][aria-current="true"]');
    if (button === null) return -1;
    const turn = Number(button.getAttribute("data-index"));
    return Number.isFinite(turn) ? turn : -1;
  }
  function readNativeItems() {
    if (nav === null) return null;
    let fiber = null;
    for (const key of Object.getOwnPropertyNames(nav)) {
      if (key.startsWith("__reactFiber$")) {
        fiber = nav[key];
        break;
      }
    }
    let node = fiber;
    for (let depth = 0; node !== null && depth < 12; depth += 1) {
      const props = node.memoizedProps;
      if (props !== null && typeof props === "object" && Array.isArray(props.items) && props.items.length > 0) {
        const first = props.items[0];
        if (first !== null && typeof first === "object" && typeof first.turn === "number" && first.anchor !== void 0) return props.items;
      }
      node = node.return;
    }
    return null;
  }
  function adoptNativeItems(native) {
    const next = [];
    for (let slot = 0; slot < native.length; slot += 1) {
      const raw = native[slot];
      if (raw === null || typeof raw !== "object") continue;
      const turn = Number(raw.turn);
      if (!Number.isFinite(turn)) continue;
      const prompt = normalizeHistoryNavText(raw.prompt);
      next.push({ slot, turn, text: prompt === "" ? "\u7B2C " + String(turn + 1) + " \u8F6E" : prompt });
    }
    if (next.length === 0) return false;
    let changed = next.length !== items.length;
    if (!changed) {
      for (let index = 0; index < next.length; index += 1) {
        if (next[index].turn !== items[index].turn || next[index].text !== items[index].text) {
          changed = true;
          break;
        }
      }
    }
    if (!changed) return false;
    if (open) {
      pendingRebuild = true;
      return false;
    }
    items = next;
    appliedFromNative = true;
    harvestDone = true;
    pendingRebuild = false;
    rebuild();
    return true;
  }
  async function harvestTurns() {
    if (harvesting || harvestDone || nav === null || !nav.isConnected) return;
    const marks = nav.querySelector("button[data-index]");
    if (marks === null) return;
    harvesting = true;
    const sc = navScrollerEl();
    const originalTop = sc === null ? 0 : sc.scrollTop;
    const found = /* @__PURE__ */ new Map();
    try {
      const maxTop = sc === null ? 0 : Math.max(0, sc.scrollHeight - sc.clientHeight);
      let position = 0;
      for (let step = 0; step < 60; step += 1) {
        if (nav === null || !nav.isConnected) break;
        if (sc !== null) sc.scrollTop = Math.min(position, maxTop);
        await waitFrame();
        const buttons = Array.from(nav.querySelectorAll("button[data-index]"));
        if (buttons.length === 0) break;
        for (const button of buttons) {
          const index = Number(button.getAttribute("data-index"));
          if (!Number.isFinite(index) || found.has(index)) continue;
          try {
            button.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, pointerType: "mouse" }));
          } catch {
            button.dispatchEvent(new MouseEvent("mousemove", { bubbles: true }));
          }
          await waitFrame();
          const tip = nav.querySelector('[role="tooltip"]');
          let text = "";
          if (tip !== null) {
            const first = tip.firstElementChild;
            text = normalizeHistoryNavText(first !== null ? first.textContent : tip.textContent);
          }
          found.set(index, text);
        }
        if (position >= maxTop) break;
        position = Math.min(maxTop, position + Math.max(80, (sc === null ? 200 : sc.clientHeight) * 0.6));
      }
    } finally {
      if (sc !== null) sc.scrollTop = originalTop;
      try {
        nav.dispatchEvent(new PointerEvent("pointerleave", { pointerType: "mouse" }));
      } catch {
      }
      harvesting = false;
    }
    if (found.size === 0 || nav === null || !nav.isConnected) return;
    harvestDone = true;
    appliedFromNative = true;
    const list2 = [];
    for (const [index, text] of found) list2.push({ slot: index, turn: index, text: text === "" ? "\u7B2C " + String(index + 1) + " \u8F6E" : text });
    list2.sort((left, right) => left.slot - right.slot);
    items = list2;
    rebuild();
    active = computeActive();
    paintItemStates();
    if (open) {
      applyLayout();
      scrollActiveIntoView();
    }
  }
  function scheduleHarvest(delay) {
    if (harvestDone || harvesting) return;
    if (harvestTimer !== 0) clearTimeout(harvestTimer);
    harvestTimer = setTimeout(() => {
      harvestTimer = 0;
      harvestTurns().catch(() => {
      });
    }, delay);
  }
  function scrollActiveIntoView() {
    if (list === null || active < 0) return;
    list.scrollTop = desiredScroll(active);
  }
  function clickNativeTurn(turn) {
    if (nav === null) return false;
    const selector = 'button[data-index="' + String(turn) + '"]';
    const button = nav.querySelector(selector);
    if (button !== null) {
      button.click();
      return true;
    }
    const sc = navScrollerEl();
    if (sc === null) return false;
    const saved = sc.scrollTop;
    sc.scrollTop = Math.max(0, turn * 10 - sc.clientHeight / 2);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const late = nav === null ? null : nav.querySelector(selector);
      if (late !== null) late.click();
      if (sc !== null) sc.scrollTop = saved;
    }));
    return true;
  }
  function rebuild() {
    active = -1;
    hovered = -1;
    lastActive = -2;
    lastHovered = -2;
    if (rows === null) return;
    computeMetrics();
    panelWidth = Math.max(96, Math.min(320, measurePanelWidth()));
    rows.textContent = "";
    for (let index = 0; index < items.length; index += 1) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "dsh-wb-hn__item";
      button.tabIndex = -1;
      button.setAttribute("data-index", String(index));
      button.style.setProperty("--dsh-hn-compact-y", compactY(index) + "px");
      button.style.setProperty("--dsh-hn-expanded-y", expandedY(index) + "px");
      const mark = document.createElement("span");
      mark.className = "dsh-wb-hn__mark";
      mark.setAttribute("aria-hidden", "true");
      const text = document.createElement("span");
      text.className = "dsh-wb-hn__text";
      text.textContent = truncateHistoryNavText(items[index].text, 160);
      button.appendChild(mark);
      button.appendChild(text);
      button.setAttribute("aria-label", "\u8DF3\u8F6C\u5230\u7B2C " + String(index + 1) + " \u6761\u7528\u6237\u6D88\u606F");
      button.addEventListener("mouseenter", () => {
        hovered = index;
        paintItemStates();
      });
      button.addEventListener("mouseleave", () => {
        if (hovered === index) {
          hovered = -1;
          paintItemStates();
        }
      });
      button.addEventListener("focus", () => {
        hovered = index;
        paintItemStates();
      });
      button.addEventListener("blur", () => {
        if (hovered === index) {
          hovered = -1;
          paintItemStates();
        }
      });
      button.addEventListener("click", () => jumpTo(index));
      rows.appendChild(button);
    }
    if (root !== null) {
      root.style.setProperty("--dsh-hn-panel-w", panelWidth + "px");
      root.style.setProperty("--dsh-hn-outer-h", outerHeight + "px");
      root.style.setProperty("--dsh-hn-compact-h", compactHeight + "px");
      root.style.setProperty("--dsh-hn-closed-inset", closedInset + "px");
      root.style.setProperty("--dsh-hn-expanded-inset", expandedInset + "px");
      root.style.setProperty("--dsh-hn-list-h", listHeight + "px");
      root.style.setProperty("--dsh-hn-rows-h", rowsHeight + "px");
    }
    paintItemStates();
  }
  function paintItemStates() {
    if (rows === null) return;
    if (active === lastActive && hovered === lastHovered) return;
    lastActive = active;
    lastHovered = hovered;
    const buttons = rows.children;
    for (let index = 0; index < buttons.length; index += 1) {
      buttons[index].classList.toggle("dsh-wb-hn__item--active", index === active);
      buttons[index].classList.toggle("dsh-wb-hn__item--hovered", index === hovered);
    }
  }
  function refreshItemTops() {
    itemTops = [];
    if (scroller === null || appliedFromNative) return;
    const base = scroller.getBoundingClientRect().top - scroller.scrollTop;
    for (const item of items) itemTops.push(item.el.getBoundingClientRect().top - base);
  }
  function computeActive() {
    if (items.length === 0 || scroller === null) return -1;
    if (appliedFromNative) {
      const current = nativeActiveTurn();
      if (current >= 0 && current < items.length) return current;
      return items.length - 1;
    }
    const remain = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
    if (remain <= 2) return items.length - 1;
    const y = scroller.scrollTop + 8;
    let lo = 0;
    let hi = itemTops.length - 1;
    let found = -1;
    while (lo <= hi) {
      const mid = lo + hi >> 1;
      if (itemTops[mid] <= y) {
        found = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return found < 0 ? 0 : found;
  }
  function setPx(prop, value) {
    if (root === null) return;
    const text = value + "px";
    if (root.style[prop] !== text) root.style[prop] = text;
  }
  function syncMetricVars() {
    if (root === null) return;
    root.style.setProperty("--dsh-hn-panel-w", panelWidth + "px");
    root.style.setProperty("--dsh-hn-outer-h", outerHeight + "px");
    root.style.setProperty("--dsh-hn-compact-h", compactHeight + "px");
    root.style.setProperty("--dsh-hn-closed-inset", closedInset + "px");
    root.style.setProperty("--dsh-hn-expanded-inset", expandedInset + "px");
    root.style.setProperty("--dsh-hn-list-h", listHeight + "px");
    root.style.setProperty("--dsh-hn-rows-h", rowsHeight + "px");
  }
  function applyLayout() {
    if (root === null || nav === null) return;
    const navRect = nav.getBoundingClientRect();
    if (navRect.height <= 0) return;
    const left = Math.max(8, navRect.left);
    const maxLeft = Math.max(8, window.innerWidth - panelWidth - 8);
    const half = outerHeight / 2;
    const anchor = navRect.top + navRect.height / 2 + (compactHeight - outerHeight) / 2;
    const top = Math.max(half + 8, Math.min(window.innerHeight - half - 8, anchor));
    setPx("width", panelWidth);
    setPx("height", outerHeight);
    setPx("left", Math.round(Math.min(left, maxLeft)));
    setPx("top", Math.round(top));
    if (root.style.visibility !== "visible") root.style.visibility = "visible";
    syncMetricVars();
    return true;
  }
  function anchorFromPointer() {
    const fallback = computeActive();
    if (!pointerSeen || list === null) return fallback;
    const listRect = list.getBoundingClientRect();
    if (listRect.height <= 0) return fallback;
    const y = pointerY - listRect.top + list.scrollTop;
    let best = fallback;
    let bestDist = 20;
    for (let index = 0; index < items.length; index += 1) {
      const dist = Math.abs(compactY(index) - y);
      if (dist < bestDist) {
        bestDist = dist;
        best = index;
      }
    }
    return best;
  }
  function openNow() {
    if (root === null || list === null || open || !visible) return;
    clearTimers();
    if (rows === null || rows.children.length !== items.length) rebuild();
    if (items.length === 0 || rows === null || rows.children.length === 0) {
      debugEvent("\u7A7A n=" + items.length + " r=" + (rows === null ? -1 : rows.children.length));
      return;
    }
    computeMetrics();
    syncMetricVars();
    compactReturn = compactScrollTop;
    active = anchorFromPointer();
    const maxScroll = Math.max(0, rowsHeight - listHeight);
    let target = Math.max(0, Math.min(maxScroll, listHeight / 2));
    if (active >= 0 && active < items.length) {
      let screenOffset = compactY(active) - (list === null ? 0 : list.scrollTop);
      const node = rows === null ? null : rows.children[active];
      if (node instanceof HTMLElement && list !== null) {
        const listRect = list.getBoundingClientRect();
        const nodeRect = node.getBoundingClientRect();
        if (listRect.height > 0) screenOffset = (nodeRect.top + nodeRect.bottom) / 2 - listRect.top;
      }
      target = Math.max(0, Math.min(maxScroll, expandedY(active) - screenOffset));
    }
    const scrollNow = list.scrollTop;
    root.style.setProperty("--dsh-hn-compact-offset", "0px");
    root.style.setProperty("--dsh-hn-expanded-offset", scrollNow - target + "px");
    paintItemStates();
    if (applyLayout() !== true) return;
    open = true;
    settled = false;
    openTime = Date.now();
    root.classList.remove("dsh-wb-hn--settled");
    root.classList.remove("dsh-wb-hn--closing");
    root.classList.remove("dsh-wb-hn--scroll-commit");
    root.classList.add("dsh-wb-hn--open");
    root.setAttribute("aria-hidden", "false");
    if (closeSafetyTimer !== 0) clearInterval(closeSafetyTimer);
    closeSafetyTimer = setInterval(() => {
      if (!open) {
        clearInterval(closeSafetyTimer);
        closeSafetyTimer = 0;
        return;
      }
      if (pointerSeen && !pointerOverPanel(6)) scheduleClose("poll");
    }, 400);
    debugEvent("\u5F00 a=" + active + " n=" + items.length + " t=" + Math.round(target) + " w=" + Math.round(panelWidth) + " h=" + Math.round(outerHeight));
    for (const button of rows === null ? [] : rows.children) button.tabIndex = 0;
    for (const delay of [80, 200, 420]) {
      setTimeout(() => {
        if (open) applyLayout();
      }, reduceMotion() ? 0 : delay);
    }
    settleTimer = setTimeout(() => {
      settleTimer = 0;
      if (root !== null) root.classList.add("dsh-wb-hn--scroll-commit");
      if (list !== null) list.scrollTop = target;
      if (root !== null) {
        root.style.setProperty("--dsh-hn-expanded-offset", "0px");
        root.classList.add("dsh-wb-hn--settled");
      }
      settled = true;
      updateFades();
      setTimeout(() => {
        if (!open || root === null) return;
        try {
          const panel = root.querySelector(".dsh-wb-hn__panel");
          const surface = root.querySelector(".dsh-wb-hn__surface");
          const rect = root.getBoundingClientRect();
          debugEvent("\u843D clip=" + String(getComputedStyle(panel).clipPath).replace(/\s+/g, " ").slice(0, 44) + " op=" + getComputedStyle(surface).opacity + " x=" + Math.round(rect.left) + " y=" + Math.round(rect.top) + " h=" + Math.round(rect.height) + " rows=" + (rows === null ? -1 : rows.children.length));
        } catch {
        }
      }, 650);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (root !== null) root.classList.remove("dsh-wb-hn--scroll-commit");
      }));
    }, reduceMotion() ? 0 : HN_EXPAND_MS + 20);
    if (!harvestDone) scheduleHarvest(0);
  }
  function closeNow(reason) {
    if (root === null || !open) return;
    if (closeSafetyTimer !== 0) {
      clearInterval(closeSafetyTimer);
      closeSafetyTimer = 0;
    }
    suppressNavClickUntil = Date.now() + 400;
    debugEvent("close " + String(reason || "") + " age=" + Math.round(Date.now() - openTime) + " n=" + items.length + " r=" + (rows === null ? -1 : rows.children.length));
    clearTimers();
    root.classList.add("dsh-wb-hn--closing");
    root.classList.remove("dsh-wb-hn--open");
    root.classList.remove("dsh-wb-hn--settled");
    root.classList.remove("dsh-wb-hn--scroll-commit");
    root.setAttribute("aria-hidden", "true");
    open = false;
    settled = false;
    for (const button of rows === null ? [] : rows.children) button.tabIndex = -1;
    hovered = -1;
    paintItemStates();
    closeCleanupTimer = setTimeout(() => {
      closeCleanupTimer = 0;
      if (root !== null) root.classList.add("dsh-wb-hn--scroll-commit");
      if (list !== null) list.scrollTop = compactReturn;
      if (root !== null) {
        root.style.setProperty("--dsh-hn-compact-offset", "0px");
        root.style.setProperty("--dsh-hn-expanded-offset", "0px");
        root.classList.remove("dsh-wb-hn--closing");
      }
      debugEvent("cleanup top=" + (list === null ? -1 : Math.round(list.scrollTop)) + " back=" + Math.round(compactReturn));
      updateFades();
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (root !== null) root.classList.remove("dsh-wb-hn--scroll-commit");
      }));
      if (pendingRebuild) {
        pendingRebuild = false;
        schedule(true);
      }
    }, reduceMotion() ? 0 : HN_COLLAPSE_MS + 60);
  }
  function jumpTo(index) {
    const item = items[index];
    if (item === void 0 || scroller === null) return;
    if (appliedFromNative) {
      clickNativeTurn(item.slot);
      return;
    }
    const rect = item.el.getBoundingClientRect();
    const scrollRect = scroller.getBoundingClientRect();
    const max = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
    const target = Math.max(0, Math.min(max, scroller.scrollTop + rect.top - scrollRect.top - 16));
    try {
      scroller.scrollTo({ top: target, behavior: reduceMotion() ? "auto" : "smooth" });
    } catch {
      scroller.scrollTop = target;
    }
  }
  function updateFades() {
    if (list === null) return;
    const atTop = list.scrollTop > 1;
    const atBottom = list.scrollTop < list.scrollHeight - list.clientHeight - 1;
    list.classList.toggle("dsh-wb-hn__list--fade-top", open && atTop);
    list.classList.toggle("dsh-wb-hn__list--fade-bottom", open && atBottom);
  }
  function unmount() {
    clearTimers();
    document.documentElement.removeAttribute("data-dsh-wb-hn");
    if (raf !== 0) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    if (retryTimer !== 0) {
      clearTimeout(retryTimer);
      retryTimer = 0;
    }
    if (harvestTimer !== 0) {
      clearTimeout(harvestTimer);
      harvestTimer = 0;
    }
    if (observer !== null) {
      observer.disconnect();
      observer = null;
    }
    if (resizeObserver !== null) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }
    document.removeEventListener("keydown", onDocKeyDown);
    document.removeEventListener("click", onDocClickCapture, true);
    document.removeEventListener("pointermove", onDocPointerMove);
    document.documentElement.removeEventListener("pointerleave", onDocPointerLeave);
    window.removeEventListener("blur", onWindowBlur);
    if (closeSafetyTimer !== 0) {
      clearInterval(closeSafetyTimer);
      closeSafetyTimer = 0;
    }
    unbindNav();
    if (root !== null && root.parentElement !== null) root.parentElement.removeChild(root);
    if (scroller !== null) scroller.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    root = null;
    nav = null;
    scroller = null;
    column = null;
    layer = null;
    list = null;
    rows = null;
    items = [];
    itemTops = [];
    appliedFromNative = false;
    harvestDone = false;
    harvesting = false;
    compactScrollTop = 0;
    pendingRebuild = false;
    open = false;
    settled = false;
    active = -1;
    hovered = -1;
    visible = false;
    rootBound = false;
    navBound = null;
  }
  function onScroll() {
    schedule(false);
  }
  function onResize() {
    schedule(true);
  }
  function detachContext() {
    if (observer !== null) {
      observer.disconnect();
      observer = null;
    }
    if (resizeObserver !== null) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }
    if (scroller !== null) scroller.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
  }
  function mount() {
    if (root !== null && root.isConnected && nav !== null && nav.isConnected && scroller !== null && scroller.isConnected) {
      bindNav(nav);
      schedule(true);
      return true;
    }
    const found = findContext();
    if (found === null) {
      lostCount += 1;
      if (lostCount === 1) debugEvent("\u627E\u4E0D\u5230\u4F1A\u8BDD x" + lostCount);
      if (lostCount >= 5 && root !== null) {
        root.style.display = "none";
        document.documentElement.removeAttribute("data-dsh-wb-hn");
        if (open) closeNow("lost");
      }
      return false;
    }
    lostCount = 0;
    detachContext();
    scroller = found.scroller;
    column = found.column;
    layer = found.layer;
    nav = found.nav;
    if (root === null || !root.isConnected) {
      buildPanel();
    }
    if (typeof MutationObserver === "function") {
      observer = new MutationObserver((records) => {
        for (const record of records) {
          if (record.target instanceof Element && record.target.closest("nav[aria-label]") !== null) {
            schedule(true);
            return;
          }
          for (const node of record.addedNodes) {
            if (node instanceof Element && (node.matches("[data-message-bubble]") || node.querySelector("[data-message-bubble]") !== null)) {
              schedule(true);
              return;
            }
          }
          for (const node of record.removedNodes) {
            if (node instanceof Element && (node.matches("[data-message-bubble]") || node.querySelector("[data-message-bubble]") !== null)) {
              schedule(true);
              return;
            }
          }
        }
      });
      observer.observe(scroller, { childList: true, subtree: true });
    }
    if (typeof ResizeObserver === "function") {
      resizeObserver = new ResizeObserver(() => {
        schedule(true);
      });
      resizeObserver.observe(scroller);
      if (scroller.parentElement instanceof HTMLElement) resizeObserver.observe(scroller.parentElement);
    }
    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    bindNav(nav);
    schedule(true);
    return true;
  }
  function sync(force) {
    if (!isEnabled() || !historyNavEnabled()) {
      unmount();
      return;
    }
    if (root === null || nav === null || !nav.isConnected || scroller === null || !scroller.isConnected) {
      if (!mount()) scheduleRetry();
      return;
    }
    bindNav(nav);
    let changed = false;
    const native = readNativeItems();
    if (native !== null) {
      changed = adoptNativeItems(native);
    } else if (items.length === 0) {
      const next = collectItems();
      changed = next.length !== items.length;
      if (!changed) {
        for (let index = 0; index < next.length; index += 1) {
          if (next[index].el !== items[index].el || next[index].text !== items[index].text) {
            changed = true;
            break;
          }
        }
      }
      if (changed) {
        if (open) {
          pendingRebuild = true;
        } else {
          items = next;
          pendingRebuild = false;
          rebuild();
        }
      }
      refreshItemTops();
      if (!harvestDone) scheduleHarvest(900);
    }
    if (rows !== null && rows.children.length !== items.length) rebuild();
    if (open && (items.length === 0 || rows === null || rows.children.length === 0)) closeNow("empty");
    const style = getComputedStyle(nav);
    const navRect = nav.getBoundingClientRect();
    const visibleBase = items.length > 0 && navRect.height > 0 && style.display !== "none" && style.visibility !== "hidden";
    visible = visibleBase || open && items.length > 0;
    if (visible) hiddenSince = 0;
    else if (hiddenSince === 0) hiddenSince = Date.now();
    const hiddenLong = hiddenSince !== 0 && Date.now() - hiddenSince > 300;
    const shown = visible || !hiddenLong;
    const previousActive = lastActive;
    if (open) {
    } else if (shown) active = computeActive();
    else active = -1;
    paintItemStates();
    if (!open && list !== null) {
      const nextTop = compactWindowScroll(active, compactScrollTop);
      compactScrollTop = nextTop;
      if (Math.abs(list.scrollTop - nextTop) > 0.5) list.scrollTop = nextTop;
    }
    if (visible) {
      applyLayout();
      if (open && settled && (changed || active !== previousActive)) scrollActiveIntoView();
    }
    root.style.display = shown ? "" : "none";
    if (shown && items.length > 0 && rows !== null && rows.children.length > 0) {
      document.documentElement.setAttribute("data-dsh-wb-hn", "on");
    } else {
      document.documentElement.removeAttribute("data-dsh-wb-hn");
    }
    const rowsCount = rows === null ? -1 : rows.children.length;
    const stateKey = (shown ? "S" : "H") + (visible ? "v" : "x") + "|" + String(items.length) + "|" + String(rowsCount) + "|" + String(active);
    if (stateKey !== lastShownKey) {
      lastShownKey = stateKey;
      debugEvent((shown ? "show" : "hide") + " v=" + (visible ? 1 : 0) + " n=" + items.length + " r=" + rowsCount + " a=" + active + " nh=" + Math.round(navRect.height));
    }
    if (!shown && open) closeNow("hidden");
    updateFades();
  }
  function scheduleRetry() {
    if (retryTimer !== 0) return;
    retryTimer = setTimeout(() => {
      retryTimer = 0;
      if (!isEnabled() || !historyNavEnabled()) {
        unmount();
        return;
      }
      if (!mount()) scheduleRetry();
      else schedule(true);
    }, 1200);
  }
  function ensure() {
    if (!isEnabled() || !historyNavEnabled()) {
      unmount();
      return;
    }
    if (root !== null && root.isConnected && nav !== null && nav.isConnected) {
      schedule(true);
      return;
    }
    if (!mount()) scheduleRetry();
  }
  const onGateChange = () => {
    ensure();
  };
  gateListeners.add(onGateChange);
  hnLogReset("install v11 enabled=" + (historyNavEnabled() ? 1 : 0));
  ensure();
  const watchdog = setInterval(() => {
    if (!isEnabled() || !historyNavEnabled()) {
      unmount();
      return;
    }
    if (root === null || !root.isConnected || nav === null || !nav.isConnected) ensure();
  }, 1500);
  const dispose2 = () => {
    clearInterval(watchdog);
    gateListeners.delete(onGateChange);
    unmount();
    if (window.__dshWorkbuddyHistoryNav === dispose2) {
      try {
        delete window.__dshWorkbuddyHistoryNav;
      } catch {
        window.__dshWorkbuddyHistoryNav = null;
      }
    }
  };
  window.__dshWorkbuddyHistoryNav = dispose2;
  return dispose2;
}

// src/client/recent-sessions.ts
var RECENT_LIMIT = 8;
var NONE = Object.freeze({ ids: Object.freeze([]) });
function dockOn() {
  try {
    return isEnabled() && navDockEnabled() && document.documentElement.getAttribute("data-dsh-wb-nav") === "on";
  } catch {
    return false;
  }
}
function currentRowId(list) {
  const byId = list?.byId;
  if (!byId) return void 0;
  for (const row of Object.values(byId)) {
    if ((row?.retainedBy?.mainView ?? 0) > 0) return String(row.id);
  }
  return void 0;
}
function pickRecentIds(list, archivedSessionIds, archivedFilter, limit = RECENT_LIMIT) {
  if (!list || typeof list !== "object" || !list.byId) return [];
  if (archivedFilter === "only") return [];
  const archived = new Set(Array.isArray(archivedSessionIds) ? archivedSessionIds : []);
  const current = currentRowId(list);
  const ids = Array.isArray(list.ids) ? list.ids : Object.keys(list.byId);
  const rows = [];
  for (const id of ids) {
    const row = list.byId[id];
    if (!row) continue;
    if (row.origin === "subagent" || row.origin === "side") continue;
    if (row.blank === true) continue;
    if (archivedFilter !== "show" && archived.has(id)) continue;
    if (typeof row.updatedAt !== "number" || !Number.isFinite(row.updatedAt)) continue;
    rows.push({ id, updatedAt: row.updatedAt });
  }
  rows.sort((a, b) => a.updatedAt !== b.updatedAt ? b.updatedAt - a.updatedAt : a.id < b.id ? -1 : 1);
  return rows.slice(0, limit).map((row) => row.id);
}
function makeSyncStore() {
  const listeners = /* @__PURE__ */ new Set();
  const store = {
    version: 0,
    listeners,
    subscribe(fn) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    getSnapshot() {
      return store.version;
    },
    bump() {
      store.version += 1;
      for (const fn of listeners) {
        try {
          fn();
        } catch {
        }
      }
    }
  };
  return store;
}
function installRecentSessions(ctx, React2) {
  void ctx;
  void React2;
  const store = makeSyncStore();
  let subscriptions = [];
  let queued = false;
  const hook = (_workspaces, list, archivedSessionIds, archivedFilter) => {
    if (!dockOn()) return NONE;
    const ids = pickRecentIds(list, archivedSessionIds, archivedFilter);
    return ids.length === 0 ? NONE : { ids };
  };
  const scheduleBump = () => {
    if (queued) return;
    queued = true;
    queueMicrotask(() => {
      queued = false;
      store.bump();
    });
  };
  const publish = () => {
    try {
      const host = window;
      const previous = host.__DSH_WORKSPACE_THEME__;
      const next = previous !== null && typeof previous === "object" ? previous : {};
      next.recentSessions = hook;
      host.__DSH_WORKSPACE_THEME__ = next;
      host.__DSH_RECENT_SYNC__ = store;
    } catch {
    }
  };
  const unsubscribe = (svc, path) => {
    try {
      if (svc === null || svc === void 0) return;
      let cur = svc;
      for (const seg of path) cur = cur?.[seg];
      if (cur && typeof cur.subscribe === "function") {
        const off = cur.subscribe(scheduleBump);
        if (typeof off === "function") subscriptions.push(off);
      }
    } catch {
    }
  };
  const onGate = () => {
    if (isEnabled() && navDockEnabled()) publish();
    scheduleBump();
  };
  gateListeners.add(onGate);
  publish();
  unsubscribe(ctx.get("sessions"), ["list"]);
  unsubscribe(ctx.get("workspaces"), ["list"]);
  unsubscribe(ctx.get("uiSession:sessionStatus"), []);
  unsubscribe(ctx.get("uiSession"), ["sessionStatus"]);
  return () => {
    gateListeners.delete(onGate);
    for (const off of subscriptions.splice(0)) {
      try {
        off();
      } catch {
      }
    }
    try {
      const host = window;
      const obj = host.__DSH_WORKSPACE_THEME__;
      if (obj !== null && typeof obj === "object" && obj.recentSessions === hook) {
        delete obj.recentSessions;
        if (Object.keys(obj).length === 0) delete host.__DSH_WORKSPACE_THEME__;
      }
      if (host.__DSH_RECENT_SYNC__ === store) delete host.__DSH_RECENT_SYNC__;
    } catch {
    }
  };
}

// src/client/no-workspace.ts
var NO_WORKSPACE_ID = "__dsh_workbuddy_no_workspace__";
var API_BASE = "/dsh-workbuddy-theme/standalone";
var PICKER_SLOT = "conversation.hero.workspace";
var COMPOSER_SLOT = "conversation.composer.bar";
var WRAPPED = /* @__PURE__ */ Symbol.for("dsh-workbuddy-theme:no-workspace-wrapped");
function localized(zh, en) {
  try {
    return (document.documentElement.lang || navigator.language).toLowerCase().startsWith("zh") ? zh : en;
  } catch {
    return en;
  }
}
async function post(path, body = {}) {
  const response = await fetch(API_BASE + path, {
    method: "POST",
    headers: { "content-type": "application/json", "x-dsh-workbuddy": "dsh" },
    body: JSON.stringify(body)
  });
  const result = await response.json();
  if (!response.ok || result?.ok !== true) throw new Error(result?.error?.message || `HTTP ${response.status}`);
  return result;
}
function installNoWorkspacePicker(ctx, React2) {
  const navigation = ctx.get("uiWorkspace");
  const sessions = ctx.get("sessions");
  const workspaces = ctx.get("workspaces");
  const slots = ctx.get("slots");
  const restorers = /* @__PURE__ */ new Map();
  const subscriptions = [];
  const optionCreations = /* @__PURE__ */ new Map();
  const snapshots = /* @__PURE__ */ new WeakMap();
  let active = false;
  let standaloneCreation = null;
  let expandPending = false;
  let expandLastAt = 0;
  let restoreNavigation;
  let workspaceSelection = null;
  let chipObserver;
  let chipSyncQueued = false;
  const STANDALONE_KEY = "dsh.workbuddy.standalone.sessions";
  const CHIP_PLACEHOLDER = () => localized("\u9009\u62E9\u5DE5\u4F5C\u533A", "Select workspace");
  const CHIP_LABEL = () => localized("\u65E0\u5DE5\u4F5C\u533A", "No Workspace");
  function rememberStandalone(sessionId) {
    if (typeof sessionId !== "string" || sessionId === "") return;
    try {
      const list = JSON.parse(window.localStorage.getItem(STANDALONE_KEY) ?? "[]");
      if (list.includes(sessionId)) return;
      list.push(sessionId);
      window.localStorage.setItem(STANDALONE_KEY, JSON.stringify(list.slice(-200)));
    } catch {
    }
  }
  function isStandalone(sessionId) {
    if (typeof sessionId !== "string" || sessionId === "") return false;
    try {
      const list = JSON.parse(window.localStorage.getItem(STANDALONE_KEY) ?? "[]");
      if (list.includes(sessionId)) return true;
    } catch {
    }
    const items = workspaces.list.getSnapshot()?.items;
    if (!Array.isArray(items)) return false;
    return !items.some((item) => item?.workspaceId !== NO_WORKSPACE_ID && Array.isArray(item?.sessionIds) && item.sessionIds.includes(sessionId));
  }
  function syncChipLabel() {
    const sessionId = currentSessionId();
    const standalone = isStandalone(sessionId);
    if (standalone) document.documentElement.setAttribute("data-dsh-wb-standalone", "on");
    else document.documentElement.removeAttribute("data-dsh-wb-standalone");
    if (!standalone) return;
    const placeholder = CHIP_PLACEHOLDER();
    const label = CHIP_LABEL();
    for (const element of Array.from(document.querySelectorAll("button"))) {
      const className = typeof element.className === "string" ? element.className : "";
      if (!/(^|[^a-zA-Z0-9_-])[A-Za-z0-9]*_workspace([^a-zA-Z0-9_-]|$)/.test(className)) continue;
      const text = (element.textContent ?? "").trim();
      if (text !== placeholder && element.getAttribute("aria-label") !== placeholder) continue;
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode();
      while (node !== null) {
        if ((node.nodeValue ?? "").trim() === placeholder) node.nodeValue = label;
        node = walker.nextNode();
      }
      if (element.getAttribute("aria-label") === placeholder) element.setAttribute("aria-label", label);
    }
  }
  function queueChipSync() {
    if (chipSyncQueued) return;
    chipSyncQueued = true;
    requestAnimationFrame(() => {
      chipSyncQueued = false;
      syncChipLabel();
    });
  }
  function currentSessionId() {
    const snapshot = sessions.list.getSnapshot();
    return Object.keys(snapshot.byId || {}).find((id) => (snapshot.byId[id]?.retainedBy?.mainView || 0) > 0);
  }
  function notifyError(error) {
    const message = localized("\u65E0\u5DE5\u4F5C\u533A\u4F1A\u8BDD\u64CD\u4F5C\u5931\u8D25\uFF1A", "No-workspace operation failed: ") + (error instanceof Error ? error.message : String(error));
    if (typeof navigation?.notify === "function") navigation.notify({ kind: "createFailed", message });
    console.error("[dsh-workbuddy-theme] no-workspace operation failed", error);
  }
  function reusableBlank(currentOnly, preset) {
    const sessionSnapshot = sessions.list.getSnapshot();
    const workspaceSnapshot = workspaces.list.getSnapshot();
    const attached = new Set((workspaceSnapshot.items || []).flatMap((item) => item.sessionIds || []));
    const archived = new Set(workspaceSnapshot.archivedSessionIds || []);
    const current = currentSessionId();
    const candidates = currentOnly ? [current] : [current, ...(sessionSnapshot.ids || []).filter((id) => id !== current)];
    return candidates.find((id) => {
      const summary = id ? sessionSnapshot.byId[id] : null;
      const listedPreset = summary?.projectionValues?.agentPreset;
      return Boolean(summary?.blank && !summary.origin && !attached.has(id) && !archived.has(id) && (preset === void 0 || typeof listedPreset !== "string" || listedPreset === preset));
    });
  }
  async function waitForWorkspaceSelection() {
    while (active && workspaceSelection) await workspaceSelection.promise;
  }
  function expandUngrouped() {
    const apply2 = () => {
      try {
        const view = ctx.get("uiWorkspace")?.view;
        if (typeof view?.setGroupExpanded === "function") view.setGroupExpanded("", true);
      } catch {
      }
    };
    setTimeout(apply2, 250);
    setTimeout(apply2, 900);
  }
  function openPrepared(sessionId, options) {
    expandUngrouped();
    const initialize = options && (options.prompt !== void 0 || (options.whenDraftExists ?? (options.clearPreviousDraft === true ? "replace" : "keep")) === "replace");
    if (!initialize) {
      navigation.openSession(sessionId);
      return;
    }
    const reference = sessions.retain(sessionId, { source: "controllerOperation" });
    try {
      const input = ctx.get("conversation");
      if (typeof input?.input?.requestDraftInitialization !== "function" || input.input.requestDraftInitialization(reference.binding, {
        prompt: options.prompt,
        clearPreviousDraft: options.clearPreviousDraft,
        ...options.whenDraftExists === void 0 ? {} : { whenDraftExists: options.whenDraftExists }
      }) === "blocked") {
        throw new Error(localized("\u6682\u65F6\u65E0\u6CD5\u586B\u5165\u8349\u7A3F\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5", "Could not fill the draft right now."));
      }
      navigation.openSession(sessionId);
    } finally {
      reference.release();
    }
  }
  function openStandalone(options) {
    const task = (async () => {
      await waitForWorkspaceSelection();
      if (!active) return;
      const preset = options?.agentPreset;
      const reusable = options !== void 0 && reusableBlank(preset !== void 0, preset);
      if (reusable) {
        openPrepared(reusable, options);
        return;
      }
      const body = preset === void 0 ? {} : { agentPreset: preset };
      const result = await post("/create", body);
      if (!active) return;
      rememberStandalone(result.sessionId);
      openPrepared(result.sessionId, options);
    })().catch(notifyError);
    return task;
  }
  function startStandalone(options) {
    if (options !== void 0) {
      const key = JSON.stringify([options.agentPreset, options.prompt, options.clearPreviousDraft, options.whenDraftExists]);
      const existing = optionCreations.get(key);
      if (existing) return existing;
      const task = openStandalone(options).finally(() => {
        optionCreations.delete(key);
      });
      optionCreations.set(key, task);
      return task;
    }
    if (!standaloneCreation) {
      standaloneCreation = openStandalone().finally(() => {
        standaloneCreation = null;
      });
    }
    return standaloneCreation;
  }
  async function selectNoWorkspace(props) {
    try {
      props.onClose?.();
      await waitForWorkspaceSelection();
      if (!active) return;
      const current = currentSessionId();
      if (!current) {
        await startStandalone();
        return;
      }
      await post("/detach", { sessionId: current });
      rememberStandalone(current);
      if (active) {
        expandUngrouped();
        navigation.openSession(current);
      }
    } catch (error) {
      notifyError(error);
    }
  }
  function trackWorkspaceSelection(workspaceId) {
    if (!active) return () => {
    };
    workspaceSelection?.finish();
    const disposers = [];
    let resolve = () => {
    };
    let reject = () => {
    };
    let timer;
    const transition = {
      promise: new Promise((yes, no) => {
        resolve = yes;
        reject = no;
      }),
      finish: () => {
      }
    };
    workspaceSelection = transition;
    const finish = (error) => {
      if (workspaceSelection !== transition) return;
      workspaceSelection = null;
      clearTimeout(timer);
      for (const dispose2 of disposers.splice(0)) dispose2();
      if (error) reject(error);
      else resolve();
    };
    transition.finish = finish;
    transition.promise.catch(() => {
    });
    const check = () => {
      const current = currentSessionId();
      const destination = workspaces.list.getSnapshot().items.find((item) => item.workspaceId === workspaceId);
      if (current && destination?.sessionIds?.includes(current)) finish();
    };
    timer = setTimeout(() => finish(new Error("\u5DE5\u4F5C\u533A\u5207\u6362\u672A\u5B8C\u6210\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9")), 15e3);
    disposers.push(sessions.list.subscribe(check), workspaces.list.subscribe(check));
    check();
    return finish;
  }
  function withNoWorkspace(snapshot) {
    if (!snapshot || typeof snapshot !== "object") return snapshot;
    const title = localized("\u65E0\u5DE5\u4F5C\u533A", "No Workspace");
    const cached = snapshots.get(snapshot);
    if (cached && cached.items[0]?.title === title) return cached;
    const next = {
      ...snapshot,
      items: [
        { workspaceId: NO_WORKSPACE_ID, title, path: "", sessionIds: [] },
        ...(snapshot.items || []).filter((item) => item?.workspaceId !== NO_WORKSPACE_ID)
      ]
    };
    snapshots.set(snapshot, next);
    return next;
  }
  function wrapPicker(entry) {
    const NativePicker = entry.component;
    if (entry[WRAPPED] === "picker") return () => {
    };
    function NoWorkspacePicker(props) {
      const nativeUseWorkspaces = props.useWorkspaces;
      const nativeOnPick = props.onPick;
      function useWorkspaces(selector, equality) {
        return nativeUseWorkspaces((snapshot) => selector(withNoWorkspace(snapshot)), equality);
      }
      const current = currentSessionId();
      const bound = current !== void 0 && (workspaces.list.getSnapshot()?.items ?? []).some((item) => item?.workspaceId !== NO_WORKSPACE_ID && Array.isArray(item?.sessionIds) && item.sessionIds.includes(current));
      return React2.createElement(NativePicker, {
        ...props,
        useWorkspaces,
        selectedId: props.selectedId ?? (bound ? void 0 : NO_WORKSPACE_ID),
        onPick: (workspaceId) => {
          if (workspaceId === NO_WORKSPACE_ID) return selectNoWorkspace(props);
          const finish = trackWorkspaceSelection(workspaceId);
          try {
            return nativeOnPick(workspaceId);
          } catch (error) {
            finish(error);
            throw error;
          }
        }
      });
    }
    NoWorkspacePicker.displayName = `NoWorkspacePicker(${NativePicker.displayName || NativePicker.name || "Native"})`;
    entry.component = NoWorkspacePicker;
    entry[WRAPPED] = "picker";
    return () => {
      if (entry.component === NoWorkspacePicker) entry.component = NativePicker;
      delete entry[WRAPPED];
    };
  }
  function wrapComposer(entry) {
    const NativeComposer = entry.component;
    if (entry[WRAPPED] === "composer") return () => {
    };
    let priming = null;
    function primeStandalone() {
      if (priming !== null) return;
      priming = startStandalone();
      priming.catch(() => {
      }).then(() => {
        priming = null;
      });
    }
    function NoWorkspaceComposer(props) {
      if (props.disabled !== true || props.occurrence === "embedded" || props.workspacePickerOpen === void 0) {
        return React2.createElement(NativeComposer, props);
      }
      if (props.sessionId !== void 0) {
        return React2.createElement(NativeComposer, {
          ...props,
          disabled: false,
          workspacePickerOpen: false,
          onRequestWorkspace: void 0
        });
      }
      return React2.createElement("div", {
        style: { display: "contents" },
        onPointerDownCapture: (event) => {
          event?.preventDefault?.();
          event?.stopPropagation?.();
          primeStandalone();
        },
        onKeyDownCapture: (event) => {
          event?.preventDefault?.();
          event?.stopPropagation?.();
          primeStandalone();
        }
      }, React2.createElement(NativeComposer, {
        ...props,
        disabled: false,
        workspacePickerOpen: false,
        onRequestWorkspace: void 0,
        placeholder: localized("\u63CF\u8FF0\u4F60\u60F3\u5B8C\u6210\u4EC0\u4E48", "Send a message to start chatting...")
      }));
    }
    NoWorkspaceComposer.displayName = `NoWorkspaceComposer(${NativeComposer.displayName || NativeComposer.name || "Native"})`;
    entry.component = NoWorkspaceComposer;
    entry[WRAPPED] = "composer";
    return () => {
      if (entry.component === NoWorkspaceComposer) entry.component = NativeComposer;
      delete entry[WRAPPED];
    };
  }
  function wrapEntry(entry, slot) {
    const component = entry.component;
    const renderable = typeof component === "function" || component !== null && typeof component === "object" && component.$$typeof !== void 0;
    if (restorers.has(entry) || (entry.options?.priority || 0) !== 0 || !renderable) return;
    restorers.set(entry, slot === PICKER_SLOT ? wrapPicker(entry) : wrapComposer(entry));
  }
  function reconcile() {
    if (!active) return;
    for (const entry of slots.entries(PICKER_SLOT) || []) wrapEntry(entry, PICKER_SLOT);
    for (const entry of slots.entries(COMPOSER_SLOT) || []) wrapEntry(entry, COMPOSER_SLOT);
  }
  function start() {
    if (active) return;
    active = true;
    const original = navigation.startSession;
    const descriptor = Object.getOwnPropertyDescriptor(navigation, "startSession");
    if (typeof original === "function") {
      const wrapped = function(workspaceId, options) {
        if (workspaceId !== void 0) return original.call(this, workspaceId, options);
        return startStandalone(options);
      };
      navigation.startSession = wrapped;
      restoreNavigation = () => {
        if (Object.getOwnPropertyDescriptor(navigation, "startSession")?.value !== wrapped) return;
        if (descriptor) Object.defineProperty(navigation, "startSession", descriptor);
        else delete navigation.startSession;
      };
    }
    reconcile();
    subscriptions.push(slots.subscribe(PICKER_SLOT, reconcile), slots.subscribe(COMPOSER_SLOT, reconcile));
    let scheduled = false;
    const schedule = () => {
      if (scheduled || !active) return;
      scheduled = true;
      setTimeout(() => {
        scheduled = false;
        reconcile();
      }, 0);
    };
    const observer = new MutationObserver(schedule);
    observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true });
    subscriptions.push(() => observer.disconnect());
    let expandScheduled = false;
    const expandIfUngrouped = () => {
      if (expandScheduled || !active) return;
      expandScheduled = true;
      setTimeout(() => {
        expandScheduled = false;
        if (!active) return;
        const id = currentSessionId();
        if (id === void 0) return;
        const items = workspaces.list.getSnapshot()?.items;
        const grouped = Array.isArray(items) && items.some((item) => item?.workspaceId !== NO_WORKSPACE_ID && Array.isArray(item?.sessionIds) && item.sessionIds.includes(id));
        if (!grouped) expandUngrouped();
      }, 0);
    };
    subscriptions.push(sessions.list.subscribe(expandIfUngrouped), workspaces.list.subscribe(expandIfUngrouped));
    chipObserver = new MutationObserver(queueChipSync);
    chipObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
    subscriptions.push(() => {
      chipObserver?.disconnect();
      chipObserver = void 0;
    });
    subscriptions.push(sessions.list.subscribe(queueChipSync));
    queueChipSync();
  }
  function stop() {
    active = false;
    restoreNavigation?.();
    restoreNavigation = void 0;
    workspaceSelection?.finish();
    for (const unsubscribe of subscriptions.splice(0)) unsubscribe();
    for (const restore of restorers.values()) restore();
    restorers.clear();
  }
  const sync = () => {
    if (isEnabled() && noWorkspaceEnabled()) start();
    else stop();
  };
  gateListeners.add(sync);
  sync();
  return () => {
    gateListeners.delete(sync);
    stop();
  };
}

// src/client/settings-entry.ts
var ROW_ID = "workbuddy-theme";
var LABEL = "WorkBuddy \u4E3B\u9898";
var CUBE_ICON = '<svg data-icon="dsh-wb-sparkle" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 1.5 9.4 6 14 7.4 9.4 8.9 8 13.4 6.6 8.9 2 7.4 6.6 6z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><path d="M12.8 11.2l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5-1.5-.5 1.5-.5z" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/></svg>';
function makeRow(React2) {
  const h = React2.createElement;
  const cubeStyle = (selected) => ({
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    padding: "20px 32px",
    minWidth: 180,
    font: "inherit",
    fontSize: 14,
    lineHeight: "22px",
    color: "var(--dsw-alias-label-primary)",
    cursor: "pointer",
    background: selected ? "var(--dsw-alias-bg-module-platform)" : "transparent",
    border: ".5px solid " + (selected ? "var(--dsw-alias-state-business-primary)" : "var(--dsw-alias-border-l4)"),
    borderRadius: "var(--dsw-radius-xl)"
  });
  return function WorkBuddyRow() {
    const [active, setActive] = React2.useState(isEnabled);
    const toggle = () => {
      const next = !isEnabled();
      try {
        ON_SWITCH.call(next);
      } catch (error) {
        console.warn("[dsh-workbuddy-theme] \u5207\u6362\u4E3B\u9898\u5931\u8D25\uFF1A", error);
      }
      setActive(next);
    };
    return h(
      "div",
      {
        style: {
          display: "flex",
          flexDirection: "column",
          gap: 8,
          padding: "16px 0",
          borderBottom: ".5px solid var(--dsw-alias-border-l2)"
        }
      },
      h("div", { style: { fontSize: 14, lineHeight: "22px", color: "var(--dsw-alias-label-primary)" } }, LABEL),
      h(
        "div",
        { style: { display: "flex", flexWrap: "wrap", gap: 8 } },
        h(
          "button",
          {
            type: "button",
            className: "dsh-wb-cube",
            "aria-pressed": active ? "true" : "false",
            style: cubeStyle(active),
            onClick: toggle
          },
          h("span", { style: { display: "flex" }, dangerouslySetInnerHTML: { __html: CUBE_ICON } }),
          h("span", null, "WorkBuddy")
        )
      ),
      h(
        "div",
        { style: { fontSize: 12, lineHeight: "20px", color: "var(--dsw-alias-label-tertiary)" } },
        active ? "\u5F53\u524D\u751F\u6548\uFF1A\u914D\u8272\u3001\u5B57\u4F53\u4E0E\u5BF9\u8BDD\u533A\u6392\u7248\u5747\u6765\u81EA WorkBuddy \u7684\u8BBE\u8BA1\u4EE4\u724C\u3002" : "\u542F\u7528\u540E\u4F7F\u7528 WorkBuddy \u7684\u914D\u8272\u4E0E\u5B57\u4F53\uFF1B\u968F\u65F6\u53EF\u5207\u56DE\u6D45\u8272 / \u6DF1\u8272 / \u8DDF\u968F\u7CFB\u7EDF\u3002"
      )
    );
  };
}

// src/client/slot-static.ts
function makePlaceholder(React2) {
  return function WorkBuddyPlaceholder(props) {
    const [index, setIndex] = React2.useState(() => Math.floor(Math.random() * PLACEHOLDER_POOL.length));
    React2.useEffect(() => {
      const timer = setInterval(() => {
        setIndex((value) => (value + 1) % PLACEHOLDER_POOL.length);
      }, 6e3);
      return () => clearInterval(timer);
    }, []);
    if (!props || props.matched === null || props.matched === void 0) return null;
    if (!placeholderEnabled()) return null;
    return React2.createElement("span", { className: "dsh-wb-placeholder" }, PLACEHOLDER_POOL[index]);
  };
}
function makeTrailing(React2) {
  return function WorkBuddyTrailing() {
    return React2.createElement("span", { className: "dsh-wb-dot", "aria-hidden": "true" });
  };
}

// src/client/context-card.ts
function wbCompact(n) {
  if (n < 1e3) return String(n);
  if (n < 1e6) return (n / 1e3).toFixed(1) + "K";
  return (n / 1e6).toFixed(1) + "M";
}
function wbContextOccupancy(pressure) {
  if (pressure === null || pressure === void 0) return null;
  const projected = typeof pressure.projectedTokens === "number" ? pressure.projectedTokens : 0;
  const used = projected > 0 ? projected : typeof pressure.pressureTokens === "number" ? pressure.pressureTokens : null;
  const win = typeof pressure.contextWindow === "number" ? pressure.contextWindow : null;
  if (used === null || win === null || win <= 0) return null;
  return { used, window: win, percent: Math.min(100, Math.max(0, Math.round(used / win * 100))) };
}
function makeContextCard(React2) {
  const CIRC = 2 * Math.PI * 7;
  class CtxCardBoundary extends React2.Component {
    constructor(p) {
      super(p);
      this.state = { err: null };
    }
    static getDerivedStateFromError(err) {
      return { err: String(err && err.message || err) };
    }
    componentDidCatch(err) {
      try {
        console.error("[dsh-workbuddy-theme] \u4E0A\u4E0B\u6587\u5361\u7247\u6E32\u67D3\u5931\u8D25", err);
      } catch {
      }
    }
    render() {
      return this.state.err === null ? this.props.children : null;
    }
  }
  function ringSvg(percent) {
    return React2.createElement(
      "svg",
      { width: 16, height: 16, viewBox: "0 0 16 16", "aria-hidden": "true" },
      React2.createElement("circle", { cx: 8, cy: 8, r: 7, fill: "none", className: "dsh-wb-ctxcard-track", strokeWidth: 2 }),
      React2.createElement("circle", {
        cx: 8,
        cy: 8,
        r: 7,
        fill: "none",
        className: "dsh-wb-ctxcard-progress",
        strokeWidth: 2,
        strokeLinecap: "round",
        strokeDasharray: (CIRC * percent / 100).toFixed(2) + " " + CIRC.toFixed(2),
        transform: "rotate(-90 8 8)"
      })
    );
  }
  function WorkBuddyContextCardInner(props) {
    const useProjection = props && props.useProjection;
    const sessionId = props && props.sessionId;
    const useDocumentPortal = props && props.useDocumentPortal;
    const remote = hostRemote();
    const pressure = typeof useProjection === "function" ? useProjection("contextPressure") : void 0;
    const breakdown = typeof useProjection === "function" ? useProjection("contextBreakdown") : void 0;
    const occ = wbContextOccupancy(pressure);
    const Portal = typeof useDocumentPortal === "function" ? useDocumentPortal() : null;
    const [gate, setGate] = React2.useState(() => isEnabled() && contextCardEnabled());
    const [open, setOpen] = React2.useState(false);
    const [pos, setPos] = React2.useState(null);
    const [mcpRows, setMcpRows] = React2.useState(null);
    const [skillList, setSkillList] = React2.useState(null);
    const triggerRef = React2.useRef(null);
    const panelRef = React2.useRef(null);
    React2.useEffect(() => {
      const fn = () => setGate(isEnabled() && contextCardEnabled());
      gateListeners.add(fn);
      return () => {
        gateListeners.delete(fn);
      };
    }, []);
    React2.useEffect(() => {
      if (!open) return void 0;
      const update = () => {
        const el = triggerRef.current;
        if (el === null) return;
        const rect = el.getBoundingClientRect();
        setPos({
          left: Math.max(12, Math.min(rect.right - 280, window.innerWidth - 292)),
          bottom: Math.max(8, window.innerHeight - rect.top + 8)
        });
      };
      const onPointer = (e) => {
        const t = e.target;
        if (panelRef.current !== null && panelRef.current.contains(t)) return;
        if (triggerRef.current !== null && triggerRef.current.contains(t)) return;
        setOpen(false);
      };
      const onKey = (e) => {
        if (e.key === "Escape") setOpen(false);
      };
      update();
      window.addEventListener("resize", update);
      document.addEventListener("pointerdown", onPointer, true);
      document.addEventListener("keydown", onKey);
      const ac = new AbortController();
      let disposed = false;
      let stream = null;
      if (remote !== null) {
        ;
        (async () => {
          try {
            const res = await remote.skills.list({ sessionId }, ac.signal);
            if (disposed || !res) return;
            if (res.ok) setSkillList(res.value && Array.isArray(res.value.skills) ? res.value.skills : []);
            else setSkillList([]);
          } catch {
            if (!disposed) setSkillList([]);
          }
        })();
        (async () => {
          try {
            stream = remote.$stream({
              name: "WorkBuddyContextCard MCP",
              open: (signal) => remote.mcpManager.watch(signal),
              ended: () => new Error("MCP watch stream ended")
            });
            for await (const item of stream) {
              if (disposed) break;
              if (item && item.value) {
                setMcpRows(Array.isArray(item.value) ? item.value : []);
                if (item.accept) item.accept();
              }
            }
          } catch {
          }
        })();
      }
      return () => {
        disposed = true;
        window.removeEventListener("resize", update);
        document.removeEventListener("pointerdown", onPointer, true);
        document.removeEventListener("keydown", onKey);
        try {
          if (stream && stream.dispose) stream.dispose();
        } catch {
        }
        try {
          ac.abort();
        } catch {
        }
      };
    }, [open, remote, sessionId]);
    if (!gate || occ === null || Portal === null) return null;
    const sys = breakdown && typeof breakdown.systemTokens === "number" ? breakdown.systemTokens : null;
    const tools = breakdown && typeof breakdown.toolsTokens === "number" ? breakdown.toolsTokens : null;
    const msg = breakdown && typeof breakdown.messageTokens === "number" ? breakdown.messageTokens : null;
    const rows = [
      { key: "sp", label: "\u7CFB\u7EDF\u63D0\u793A\u8BCD", val: sys },
      { key: "tools", label: "\u5DE5\u5177\u53CA\u5B50\u667A\u80FD\u4F53\uFF08\u542B MCP\uFF09", val: tools },
      { key: "conv", label: "\u5BF9\u8BDD\u6D88\u606F", val: msg }
    ];
    const total = rows.reduce((a, r) => a + (r.val !== null && r.val > 0 ? r.val : 0), 0);
    const segs = total > 0 ? rows.filter((r) => r.val !== null && r.val > 0).map((r) => ({ key: r.key, pct: r.val / total * 100 })) : [{ key: "rest", pct: 100 }];
    return React2.createElement(
      React2.Fragment,
      null,
      React2.createElement(
        "div",
        {
          ref: triggerRef,
          className: "dsh-wb-ctxcard-trigger" + (open ? " is-open" : ""),
          role: "button",
          tabIndex: 0,
          "aria-expanded": open ? "true" : "false",
          "aria-label": "\u4E0A\u4E0B\u6587\u5DF2\u7528 " + occ.percent + "%",
          title: occ.percent + "% \xB7 " + wbCompact(occ.used) + " / " + wbCompact(occ.window) + " \u4E0A\u4E0B\u6587\u5DF2\u7528",
          onClick: () => setOpen(!open),
          onKeyDown: (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setOpen(!open);
            }
          }
        },
        ringSvg(occ.percent),
        React2.createElement("span", { className: "dsh-wb-ctxcard-reading" }, occ.percent + "%")
      ),
      open && pos !== null && React2.createElement(
        Portal,
        null,
        React2.createElement(
          "div",
          {
            ref: panelRef,
            className: "dsh-wb-ctxcard-pop",
            role: "dialog",
            "aria-label": "\u4E0A\u4E0B\u6587\u7528\u91CF",
            style: { left: pos.left + "px", bottom: pos.bottom + "px" }
          },
          React2.createElement(
            "div",
            { className: "dsh-wb-ctxcard-head" },
            React2.createElement("span", { className: "dsh-wb-ctxcard-title" }, "\u4E0A\u4E0B\u6587\u7528\u91CF"),
            React2.createElement(
              "button",
              {
                type: "button",
                className: "dsh-wb-ctxcard-close",
                "aria-label": "\u5173\u95ED",
                onClick: () => setOpen(false)
              },
              React2.createElement(
                "svg",
                { width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" },
                React2.createElement("line", { x1: 4, y1: 4, x2: 12, y2: 12 }),
                React2.createElement("line", { x1: 12, y1: 4, x2: 4, y2: 12 })
              )
            )
          ),
          React2.createElement(
            "div",
            { className: "dsh-wb-ctxcard-stats" },
            React2.createElement("span", { className: "dsh-wb-ctxcard-pc" }, occ.percent + "%"),
            React2.createElement(
              "span",
              { className: "dsh-wb-ctxcard-used" },
              React2.createElement("span", null, "\u5DF2\u4F7F\u7528"),
              React2.createElement("span", null, wbCompact(occ.used) + " / " + wbCompact(occ.window))
            )
          ),
          React2.createElement(
            "div",
            { className: "dsh-wb-ctxcard-bartrack" },
            React2.createElement(
              "div",
              { className: "dsh-wb-ctxcard-barfill", style: { width: occ.percent + "%" } },
              segs.map((s) => React2.createElement("i", { key: s.key, className: "seg-" + s.key, style: { width: s.pct.toFixed(2) + "%" } }))
            )
          ),
          React2.createElement(
            "div",
            { className: "dsh-wb-ctxcard-legend" },
            rows.map((r) => React2.createElement(
              "div",
              { key: r.key, className: "dsh-wb-ctxcard-lrow" },
              React2.createElement("span", { className: "dsh-wb-ctxcard-dot seg-" + r.key, "aria-hidden": "true" }),
              React2.createElement("span", { className: "dsh-wb-ctxcard-lname" }, r.label),
              React2.createElement("span", { className: "dsh-wb-ctxcard-lval" }, r.val !== null ? "~" + wbCompact(r.val) + " \u4E2A token" : "\u2014")
            )),
            mcpRows !== null && React2.createElement(
              "div",
              { className: "dsh-wb-ctxcard-lrow" },
              React2.createElement(
                "span",
                { className: "dsh-wb-ctxcard-ico", "aria-hidden": "true" },
                React2.createElement(
                  "svg",
                  { width: 12, height: 12, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" },
                  React2.createElement("path", { d: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" }),
                  React2.createElement("path", { d: "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" })
                )
              ),
              React2.createElement("span", { className: "dsh-wb-ctxcard-lname" }, "\u8FDE\u63A5\u5668\u53CAMCP"),
              React2.createElement(
                "span",
                { className: "dsh-wb-ctxcard-lval" },
                mcpRows.length === 0 ? "\u672A\u914D\u7F6E" : (() => {
                  const connected = mcpRows.filter((r) => r && r.status && r.status.state === "connected");
                  const toolsCount = connected.reduce((a, r) => a + (r.status && typeof r.status.toolCount === "number" ? r.status.toolCount : 0), 0);
                  return connected.length + "/" + mcpRows.length + " \u5DF2\u8FDE\u63A5 \xB7 " + toolsCount + " \u5DE5\u5177";
                })()
              )
            ),
            skillList !== null && React2.createElement(
              "div",
              { className: "dsh-wb-ctxcard-lrow" },
              React2.createElement(
                "span",
                { className: "dsh-wb-ctxcard-ico", "aria-hidden": "true" },
                React2.createElement(
                  "svg",
                  { width: 12, height: 12, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" },
                  React2.createElement("path", { d: "m12 3 9 5-9 5-9-5 9-5Z" }),
                  React2.createElement("path", { d: "m3 13 9 5 9-5" })
                )
              ),
              React2.createElement("span", { className: "dsh-wb-ctxcard-lname" }, "\u6280\u80FD"),
              React2.createElement(
                "span",
                { className: "dsh-wb-ctxcard-lval" },
                skillList.length === 0 ? "\u65E0" : skillList.length + " \u4E2A\uFF08\u6A21\u578B\u53EF\u8C03\u7528 " + skillList.filter((s) => s && s.modelInvocable).length + "\uFF09"
              )
            )
          )
        )
      )
    );
  }
  return function WorkBuddyContextCard(props) {
    return React2.createElement(CtxCardBoundary, null, React2.createElement(WorkBuddyContextCardInner, props));
  };
}

// src/client/meta.ts
var META_API = "/dsh-workbuddy-theme/meta/state";
var REPO_URL = "https://github.com/elegant01/dsh-workbuddy-theme";
var metaRequest = null;
function jsonOrNull(url) {
  return fetch(url, { headers: { "x-dsh-workbuddy": "dsh" } }).then((response) => response.ok ? response.json() : null).catch(() => null);
}
function pluginInfo() {
  if (metaRequest === null) {
    metaRequest = jsonOrNull(META_API).then((info) => {
      if (info !== null && typeof info.version === "string" && info.version !== "") return info;
      metaRequest = null;
      return null;
    });
  }
  return metaRequest;
}

// src/client/settings-page.ts
function makeSection(React2) {
  const h = React2.createElement;
  function Row(props) {
    return h(
      "div",
      { className: "dsh-wb-row" },
      h(
        "div",
        { className: "dsh-wb-row-main" },
        h("div", { className: "dsh-wb-row-label" }, props.label),
        props.desc ? h("div", { className: "dsh-wb-row-desc" }, props.desc) : null
      ),
      props.control ?? null
    );
  }
  function Segmented(props) {
    return h(
      "div",
      { className: "dsh-wb-segmented" },
      props.options.map((o) => h("button", {
        key: o.id,
        type: "button",
        "aria-pressed": props.value === o.id ? "true" : "false",
        disabled: o.disabled === true,
        onClick: () => {
          if (o.disabled !== true) props.onChange(o.id);
        }
      }, o.label))
    );
  }
  function PreviewItem(props) {
    return h(
      "div",
      { className: "dsh-wb-preview-item" },
      h("div", { className: "dsh-wb-preview-label" }, props.label),
      h("div", { className: "dsh-wb-preview-row" }, props.children)
    );
  }
  function SwitchReplica(props) {
    return h("button", {
      type: "button",
      role: "switch",
      "aria-checked": props.on ? "true" : "false",
      className: "_switch_1ik0f_5",
      tabIndex: -1
    }, h("span", { className: "_thumb_1ik0f_33" }));
  }
  function Swatch(props) {
    return h("span", { className: "dsh-wb-swatch", style: { background: props.fill } });
  }
  function SkinCard(props) {
    return h(
      "button",
      {
        type: "button",
        role: "radio",
        className: "dsh-wb-skin-card" + (props.selected ? " is-on" : ""),
        "aria-checked": props.selected ? "true" : "false",
        style: props.vars,
        onClick: props.onSelect,
        onMouseEnter: props.onHover,
        onMouseLeave: props.onLeave
      },
      h(
        "div",
        { className: "dsh-wb-skin-thumb" },
        h(
          "div",
          { className: "dsh-wb-skin-win" },
          h("div", { className: "dsh-wb-skin-bar" }, h("i"), h("i"), h("i")),
          h(
            "div",
            { className: "dsh-wb-skin-body" },
            h(
              "div",
              { className: "dsh-wb-skin-side" },
              h("span", { className: "dsh-wb-skin-ava" }),
              h("i"),
              h("i"),
              h("i")
            ),
            h(
              "div",
              { className: "dsh-wb-skin-main" },
              h("div", { className: "dsh-wb-skin-bub" }),
              h("i", { className: "l1" }),
              h("i", { className: "l2" }),
              h("div", { className: "dsh-wb-skin-composer" }, h("span"))
            )
          )
        )
      ),
      h(
        "div",
        { className: "dsh-wb-skin-cap" },
        h("span", { className: "dsh-wb-skin-name" }, props.name),
        props.sub ? h("span", { className: "dsh-wb-skin-sub" }, props.sub) : null
      ),
      props.selected ? h("span", { className: "dsh-wb-skin-check" }, "\u2713") : null
    );
  }
  const GUIDE_DISMISS_KEY = "dsh-workbuddy-theme:familiars-guide";
  function guideDismissed() {
    try {
      return localStorage.getItem(GUIDE_DISMISS_KEY) === "1";
    } catch {
      return false;
    }
  }
  return function WorkBuddySection() {
    const [on, setOn] = React2.useState(isEnabled);
    const [bundledFont, setBundledFont] = React2.useState(bundledFontEnabled);
    const [fontStatus, setFontStatus] = React2.useState("");
    const [accent, setAccent] = React2.useState(accentChoice);
    const [density, setDensity] = React2.useState(densityChoice);
    const [sessionDensity, setSessionDensity] = React2.useState(sessionListDensityChoice);
    const [skin, setSkin] = React2.useState(skinChoice);
    const [drift, setDriftState] = React2.useState(DRIFT.active);
    const [codehl, setCodehl] = React2.useState(codehlEnabled);
    const [surface, setSurface] = React2.useState(surfaceEnabled);
    const [historyNav, setHistoryNav] = React2.useState(historyNavEnabled);
    const [liveReasoning, setLiveReasoning] = React2.useState(liveReasoningEnabled);
    const [noWorkspace, setNoWorkspace] = React2.useState(noWorkspaceEnabled);
    const [contextCard, setContextCard] = React2.useState(contextCardEnabled);
    const [modelSwitch, setModelSwitch] = React2.useState(modelSwitchEnabled);
    const [automationCards, setAutomationCards] = React2.useState(automationCardsEnabled);
    const [navDock, setNavDock] = React2.useState(navDockEnabled);
    const [navDensity, setNavDensity] = React2.useState(navDockDensity);
    const [navLight, setNavLight] = React2.useState(navDockLightEnabled);
    const [workspaceAppearance, setWorkspaceAppearance] = React2.useState(workspaceAppearanceEnabled);
    const [placeholder, setPlaceholderState] = React2.useState(placeholderEnabled);
    const [menuEntry, setMenuEntry] = React2.useState(menuEntryEnabled);
    const [settingsTab, setSettingsTab] = React2.useState("appearance");
    const [motion, setMotion] = React2.useState(motionEnabled);
    const [icons, setIcons] = React2.useState(iconsEnabled);
    const [kunGif, setKunGif] = React2.useState(kunGifEnabled);
    const [bootSplash, setBootSplash] = React2.useState(bootSplashEnabled);
    const [bootSvg, setBootSvg] = React2.useState(customBootSvg);
    const [bootSvgText, setBootSvgText] = React2.useState("");
    const [bootSvgOpen, setBootSvgOpen] = React2.useState(false);
    const [bootSvgStatus, setBootSvgStatus] = React2.useState("");
    const [meta, setMeta] = React2.useState(null);
    React2.useEffect(() => {
      let live = true;
      pluginInfo().then((info) => {
        if (live) setMeta(info);
      });
      return () => {
        live = false;
      };
    }, []);
    const [familiarsPresent, setFamiliarsPresent] = React2.useState(() => document.documentElement.hasAttribute("data-dsh-wb-pets"));
    const [guideHidden, setGuideHidden] = React2.useState(guideDismissed);
    const [guideInstall, setGuideInstall] = React2.useState("");
    const [guideError, setGuideError] = React2.useState("");
    function dismissGuide() {
      try {
        localStorage.setItem(GUIDE_DISMISS_KEY, "1");
      } catch {
      }
      setGuideHidden(true);
    }
    function installFamiliars() {
      if (guideInstall === "installing") return;
      setGuideInstall("installing");
      setGuideError("");
      fetch("/dsh-workbuddy-theme/familiars/install", {
        method: "POST",
        headers: { "x-dsh-workbuddy": "dsh" },
        cache: "no-store"
      }).then((response) => response.ok ? response.json() : null).then((info) => {
        if (info === null || info.ok !== true) {
          setGuideInstall("error");
          const code = info && info.error && info.error.code;
          setGuideError(code === "management-required" ? "\u5BBF\u4E3B\u63D2\u4EF6\u7BA1\u7406\u4E0D\u53EF\u7528\uFF1A\u91CD\u542F DSH \u540E\u518D\u8BD5\uFF08\u672C\u6B21\u5B89\u88C5\u8DEF\u7531\u9700\u6574\u542F\u751F\u6548\uFF09\u3002" : code ? "\u5B89\u88C5\u5931\u8D25\uFF08\u9519\u8BEF\u7801 " + code + "\uFF09\uFF0C\u8BF7\u91CD\u8BD5\u3002" : "\u5B89\u88C5\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002");
          return;
        }
        setGuideInstall("done");
        if (info.application === "restart-required") setGuideInstall("restart");
        if (info.application === "applied") setFamiliarsPresent(true);
      }).catch(() => {
        setGuideInstall("error");
        setGuideError("\u5B89\u88C5\u5931\u8D25\uFF1A\u5BBF\u4E3B\u63A5\u53E3\u672A\u5C31\u7EEA\uFF08\u672C\u6B21\u5B89\u88C5\u8DEF\u7531\u9700\u91CD\u542F DSH \u540E\u751F\u6548\uFF09\u3002");
      });
    }
    const [importOpen, setImportOpen] = React2.useState(false);
    const [importText, setImportText] = React2.useState("");
    const [exportStatus, setExportStatus] = React2.useState("");
    React2.useEffect(() => {
      let live = true;
      return () => {
        live = false;
      };
    }, []);
    React2.useEffect(() => {
      DRIFT.listeners.add(setDriftState);
      return () => {
        DRIFT.listeners.delete(setDriftState);
      };
    }, []);
    React2.useEffect(() => {
      const fn = (enabled, message) => {
        setBundledFont(enabled);
        if (typeof message === "string") setFontStatus(message);
      };
      FONT.listeners.add(fn);
      return () => {
        FONT.listeners.delete(fn);
      };
    }, []);
    function pickSkin(id) {
      clearSkinPreview();
      writeSkin(id);
      try {
        REAPPLY.call();
      } catch (error) {
        console.warn("[dsh-workbuddy-theme] \u5207\u6362\u76AE\u80A4\u5931\u8D25\uFF1A", error);
      }
      setSkin(id);
    }
    function previewBootSplash() {
      const source = document.querySelector(".wb-boot-splash");
      if (!source) {
        setBootSvgStatus("\u9884\u89C8\u5931\u8D25\uFF1A\u542F\u52A8\u5C4F\u8FD8\u6CA1\u6CE8\u5165\uFF08index.js \u6539\u52A8\u9700\u91CD\u542F DSH \u540E\u751F\u6548\uFF09");
        return;
      }
      const draft = bootSvgOpen ? bootSvgText.trim() : "";
      const customRaw = draft !== "" ? draft : bootSvg;
      if (draft !== "") {
        const check = validateBootSvg(draft);
        if (!check.ok) {
          setBootSvgStatus("\u9884\u89C8\u5931\u8D25\uFF1A" + check.message);
          return;
        }
      }
      const node = source.cloneNode(true);
      node.removeAttribute("aria-hidden");
      node.style.display = "block";
      node.style.pointerEvents = "auto";
      node.style.zIndex = "2147483646";
      if (customRaw !== "") {
        const parsed = new DOMParser().parseFromString(customRaw, "image/svg+xml");
        const root = parsed.documentElement;
        if (parsed.getElementsByTagName("parsererror").length === 0 && String(root.nodeName).toLowerCase() === "svg") {
          const bad = { script: 1, foreignobject: 1, iframe: 1, object: 1, embed: 1, audio: 1, video: 1 };
          const walk = (el) => {
            if (bad[String(el.nodeName).toLowerCase()]) {
              if (el.parentNode) el.parentNode.removeChild(el);
              return;
            }
            for (const attr of [...el.attributes || []]) {
              const name = String(attr.name).toLowerCase();
              const val = String(attr.value || "");
              if (name.slice(0, 2) === "on") el.removeAttribute(attr.name);
              else if (name === "href" || name === "xlink:href" || name === "src") {
                const v = val.trim().toLowerCase();
                if (v.charAt(0) !== "#" && v.slice(0, 5) !== "data:") el.removeAttribute(attr.name);
              }
            }
            for (const child of [...el.children]) walk(child);
          };
          walk(root);
          const num = /^\s*([0-9.]+)(px)?\s*$/i;
          const mw = num.exec(root.getAttribute("width") || "");
          const mh = num.exec(root.getAttribute("height") || "");
          root.setAttribute("width", "100%");
          root.setAttribute("height", "100%");
          if (!root.getAttribute("viewBox") && mw && mh && parseFloat(mw[1]) > 0 && parseFloat(mh[1]) > 0) {
            root.setAttribute("viewBox", "0 0 " + parseFloat(mw[1]) + " " + parseFloat(mh[1]));
          }
          const art = node.querySelector(".wb-boot-splash-art");
          if (art) {
            art.textContent = "";
            art.appendChild(document.importNode(root, true));
            node.classList.add("wb-boot-splash-custom");
          }
        }
      }
      const hintText = pickBootText();
      const hint = node.querySelector(".wb-boot-hint");
      if (hint) hint.textContent = hintText;
      for (const el of node.querySelectorAll(".ws-hint")) el.textContent = hintText;
      const tip = document.createElement("div");
      tip.textContent = "\u9884\u89C8 \xB7 \u70B9\u51FB\u4EFB\u610F\u5904\u6216\u6309 Esc \u9000\u51FA";
      tip.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:2147483647;background:#000000a6;color:#fff;font-size:12px;line-height:18px;padding:6px 12px;border-radius:999px";
      node.appendChild(tip);
      const onKey = (event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        node.remove();
        document.removeEventListener("keydown", onKey, true);
      };
      node.addEventListener("click", () => {
        node.remove();
        document.removeEventListener("keydown", onKey, true);
      }, { once: true });
      document.addEventListener("keydown", onKey, true);
      document.body.appendChild(node);
    }
    const SETTINGS_TABS = [
      { id: "appearance", label: "\u5916\u89C2" },
      { id: "layout", label: "\u5E03\u5C40" },
      { id: "conversation", label: "\u5BF9\u8BDD" },
      { id: "components", label: "\u7EC4\u4EF6" },
      { id: "startup", label: "\u542F\u52A8" },
      { id: "advanced", label: "\u9AD8\u7EA7" }
    ];
    function onSettingsTabKeyDown(event, index) {
      let next = -1;
      if (event.key === "ArrowRight") next = (index + 1) % SETTINGS_TABS.length;
      else if (event.key === "ArrowLeft") next = (index + SETTINGS_TABS.length - 1) % SETTINGS_TABS.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = SETTINGS_TABS.length - 1;
      if (next < 0) return;
      event.preventDefault();
      const id = SETTINGS_TABS[next].id;
      setSettingsTab(id);
      document.getElementById("dsh-wb-settings-tab-" + id)?.focus();
    }
    const settingsPage = (id, ...children) => h("div", {
      key: id,
      id: "dsh-wb-settings-panel-" + id,
      className: "dsh-wb-settings-page",
      role: "tabpanel",
      "aria-labelledby": "dsh-wb-settings-tab-" + id,
      hidden: settingsTab !== id
    }, ...children);
    return h(
      "div",
      { className: "dsh-wb-panel" },
      h("div", { className: "dsh-wb-panel-title" }, "WorkBuddy \u5916\u89C2"),
      h("div", { className: "dsh-wb-panel-hint" }, "\u590D\u523B\u81EA WorkBuddy \u7684\u8BBE\u8BA1\u4EE4\u724C\uFF1A\u4E2D\u6027\u7070\u5E95 + \u8584\u8377\u7EFF\u4EA4\u4E92\u8272\uFF0C\u6B63\u6587 14/22\uFF0C\u5BF9\u8BDD\u680F 848px\u3002"),
      h(
        "div",
        { className: "dsh-wb-footer dsh-wb-footer--top" },
        h(
          "div",
          { className: "dsh-wb-footer-meta" },
          h("span", { className: "dsh-wb-footer-name" }, "WorkBuddy \u4E3B\u9898"),
          meta !== null && meta.version !== "" ? h("span", { className: "dsh-wb-footer-version" }, "v" + meta.version) : null
        ),
        h(
          "div",
          { className: "dsh-wb-footer-actions" },
          h(
            "a",
            {
              className: "dsh-wb-github",
              href: meta !== null && meta.repo !== "" ? meta.repo : REPO_URL,
              target: "_blank",
              rel: "noreferrer noopener",
              title: "\u6253\u5F00 GitHub \u4ED3\u5E93\uFF0C\u70B9\u4E2A Star \u652F\u6301\u4E00\u4E0B"
            },
            h(
              "svg",
              { viewBox: "0 0 16 16", width: 14, height: 14, "aria-hidden": "true", style: { fill: "currentColor" } },
              h("path", { d: "M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.42 7.42 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" })
            ),
            "GitHub",
            h("span", { className: "dsh-wb-github-sep", "aria-hidden": "true" }, "\xB7"),
            h(
              "svg",
              { className: "dsh-wb-github-star", viewBox: "0 0 24 24", width: 14, height: 14, "aria-hidden": "true", style: { fill: "currentColor" } },
              h("path", { d: "M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" })
            ),
            "Star"
          )
        )
      ),
      !familiarsPresent && !guideHidden ? h(
        "div",
        { className: "dsh-wb-guide", role: "note" },
        h(
          "div",
          { className: "dsh-wb-guide-main" },
          h("div", { className: "dsh-wb-guide-title" }, "\u88C5\u4E0A\u300CBuddy \u966A\u4F34\u7CBE\u7075\u300D\uFF0C\u529F\u80FD\u624D\u9F50\u5168"),
          h("div", { className: "dsh-wb-guide-desc" }, "\u4E3B\u9898\u53EA\u8D1F\u8D23\u5916\u89C2\u3002\u6BCF\u8F6E\u6A21\u578B\u6807\u7B7E\u3001\u4F1A\u8BDD\u5185\u641C\u7D22\u3001\u6982\u89C8\u5361\u3001\u589E\u5F3A\u63D0\u793A\u8BCD\u3001\u5BA0\u7269\u7ACB\u724C\u4E0E\u684C\u5BA0\u7A97\u5728\u72EC\u7ACB\u5305 dsh-familiars \u91CC\uFF1B\u88C5\u597D\u81EA\u52A8\u534F\u4F5C\uFF0C\u88C5\u5B8C\u91CD\u542F DSH \u751F\u6548\u3002"),
          h(
            "div",
            { className: "dsh-wb-guide-cmd" },
            h(
              "button",
              {
                type: "button",
                className: "dsh-wb-btn",
                disabled: guideInstall === "installing" || guideInstall === "restart" || guideInstall === "done",
                onClick: installFamiliars
              },
              guideInstall === "installing" ? "\u6B63\u5728\u5B89\u88C5\u2026" : guideInstall === "restart" ? "\u5DF2\u5B89\u88C5\uFF0C\u91CD\u542F DSH \u751F\u6548" : guideInstall === "done" ? "\u5DF2\u5B89\u88C5" : "\u5B89\u88C5 Buddy \u966A\u4F34\u7CBE\u7075"
            )
          ),
          guideError !== "" ? h("div", { className: "dsh-wb-guide-err" }, guideError) : null
        ),
        h("button", {
          type: "button",
          className: "dsh-wb-guide-close",
          "aria-label": "\u4E0D\u518D\u63D0\u793A",
          title: "\u4E0D\u518D\u63D0\u793A",
          onClick: dismissGuide
        }, "\xD7")
      ) : null,
      h(Row, {
        label: "\u542F\u7528 WorkBuddy \u4E3B\u9898",
        desc: "\u5173\u95ED\u540E\u7ACB\u5373\u56DE\u5230 DSH \u9ED8\u8BA4\u914D\u8272\u4E0E\u5B57\u4F53\uFF0C\u5F00\u5173\u72B6\u6001\u8BB0\u5728\u672C\u673A\u3002",
        control: h(Segmented, {
          value: on ? "on" : "off",
          options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
          onChange: (id) => {
            const next = id === "on";
            try {
              ON_SWITCH.call(next);
            } catch (error) {
              console.warn("[dsh-workbuddy-theme] \u5207\u6362\u4E3B\u9898\u5931\u8D25\uFF1A", error);
            }
            setOn(next);
          }
        })
      }),
      h(
        "div",
        { className: "dsh-wb-settings-tabs", role: "tablist", "aria-label": "\u4E3B\u9898\u8BBE\u7F6E\u5206\u7C7B" },
        SETTINGS_TABS.map((tab, index) => h("button", {
          key: tab.id,
          id: "dsh-wb-settings-tab-" + tab.id,
          type: "button",
          role: "tab",
          "aria-selected": settingsTab === tab.id ? "true" : "false",
          "aria-controls": "dsh-wb-settings-panel-" + tab.id,
          tabIndex: settingsTab === tab.id ? 0 : -1,
          onClick: () => setSettingsTab(tab.id),
          onKeyDown: (event) => onSettingsTabKeyDown(event, index)
        }, tab.label))
      ),
      settingsPage(
        "appearance",
        h(Row, {
          label: "HarmonyOS Sans SC \u5B57\u4F53",
          desc: fontStatus !== "" ? fontStatus : on ? FONT_DESC : "\u9700\u5148\u542F\u7528 WorkBuddy \u4E3B\u9898\u3002" + FONT_OFF_DESC,
          control: h(Segmented, {
            value: bundledFont ? "on" : "off",
            options: [
              { id: "on", label: "\u5F00", disabled: !on },
              { id: "off", label: "\u5173" }
            ],
            onChange: (id) => {
              const next = id === "on";
              if (!next) {
                writeBundledFont(false);
                setFontStatus("");
                removeFontFace();
                REAPPLY.call();
                return;
              }
              writeBundledFont(true);
              setFontStatus("\u6B63\u5728\u68C0\u67E5\u672C\u673A\u5B57\u4F53\u2026");
              ensureFont().then((result) => {
                if (!bundledFontEnabled()) {
                  setFontStatus("");
                  return;
                }
                if (!result.ok) {
                  writeBundledFont(false);
                  setFontStatus(fontFailureText(result.reason));
                  REAPPLY.call();
                  return;
                }
                installFontFace();
                REAPPLY.call();
                verifyFontFace().then((check) => {
                  if (!bundledFontEnabled()) return;
                  if (!check.ok) {
                    console.info("[dsh-workbuddy-theme] \u5B57\u4F53\u52A0\u8F7D\u5931\u8D25\uFF1A", check.reason, document.fonts?.status);
                    writeBundledFont(false);
                    setFontStatus(fontFailureText(check.reason));
                    removeFontFace();
                    REAPPLY.call();
                    return;
                  }
                  setFontStatus("\u5B57\u4F53\u5DF2\u751F\u6548");
                });
              });
            }
          })
        }),
        h(
          "div",
          { className: "dsh-wb-row dsh-wb-row-stack" },
          h(
            "div",
            { className: "dsh-wb-row-main" },
            h("div", { className: "dsh-wb-row-label" }, "\u5916\u89C2\u76AE\u80A4"),
            h("div", { className: "dsh-wb-row-desc" }, "\u9ED8\u8BA4\u7CFB\u7EDF\u5916\u89C2\uFF08WorkBuddy \u8584\u8377\u7EFF\uFF09\uFF1B\u9009\u4E2D\u76AE\u80A4\u540E\u63A5\u7BA1\u80CC\u666F\u3001\u4FA7\u680F\u3001\u6C14\u6CE1\u3001\u8FB9\u6846\u4E0E\u4E3B\u8272\uFF0C\u4EA4\u4E92\u8272\u4E09\u6863\u968F\u4E4B\u7981\u7528\uFF0C\u4EC5\u4F5C\u7528\u4E8E\u6D45\u8272\u4E3B\u9898\u3002")
          ),
          h(
            "div",
            { className: "dsh-wb-skins", role: "radiogroup", "aria-label": "\u5916\u89C2\u76AE\u80A4" },
            h(SkinCard, {
              key: "system",
              name: "\u7CFB\u7EDF\uFF08\u9ED8\u8BA4\uFF09",
              sub: "\u8584\u8377\u7EFF",
              selected: skin === "",
              vars: {
                "--bk-bg": "var(--dsw-alias-bg-base)",
                "--bk-side": "var(--dsw-specific-sidebar-fill)",
                "--bk-card": "var(--dsw-alias-bg-layer-1)",
                "--bk-bubble": "var(--wb-bubble-fill)",
                "--bk-line": "var(--wb-border)",
                "--bk-accent": (ACCENTS[accent] ?? ACCENTS.mint)["--wb-control-on"].light
              },
              onSelect: () => pickSkin(""),
              onHover: () => previewSkin(""),
              onLeave: () => endSkinPreview()
            }),
            SKIN_PRESETS.map((preset) => h(SkinCard, {
              key: preset.id,
              name: preset.name,
              sub: "",
              selected: skin === preset.id,
              vars: skinPreviewVars(preset),
              onSelect: () => pickSkin(preset.id),
              onHover: () => previewSkin(preset.id),
              onLeave: () => endSkinPreview()
            }))
          )
        ),
        h(Row, {
          label: "\u4EA4\u4E92\u8272",
          desc: skin === "" ? "\u6309\u94AE\u3001\u5F00\u5173\u3001\u590D\u9009\u6846\u3001\u53D1\u9001\u952E\u3001\u5149\u6807\u4E0E\u9009\u4E2D\u8272\u5171\u7528\uFF1B\u5207\u6362\u65F6 200ms \u6DE1\u5165\u3002" : "\u5DF2\u7531\u76AE\u80A4\u63D0\u4F9B\uFF0C\u5207\u56DE\u300C\u7CFB\u7EDF\u300D\u540E\u53EF\u624B\u52A8\u9009\u62E9\u3002",
          control: h(Segmented, {
            value: accent,
            options: [
              { id: "mint", label: "\u8584\u8377\u7EFF", disabled: skin !== "" },
              { id: "indigo", label: "\u975B\u84DD", disabled: skin !== "" },
              { id: "amber", label: "\u7425\u73C0", disabled: skin !== "" }
            ],
            onChange: (id) => {
              writeAccent(id);
              try {
                REAPPLY.call();
              } catch (error) {
                console.warn("[dsh-workbuddy-theme] \u5207\u6362\u4EA4\u4E92\u8272\u5931\u8D25\uFF1A", error);
              }
              setAccent(id);
            }
          })
        }),
        h(Row, {
          label: "\u5B57\u53F7\u5BC6\u5EA6",
          desc: "\u7D27\u51D1 13px / \u5BBD\u677E 15px\uFF1B\u6807\u51C6\u6863\u8DDF\u968F\u5BBF\u4E3B\u8BBE\u7F6E\u91CC\u7684\u5B57\u53F7\u8C03\u8282\u3002",
          control: h(Segmented, {
            value: density,
            options: [{ id: "compact", label: "\u7D27\u51D1" }, { id: "standard", label: "\u6807\u51C6" }, { id: "roomy", label: "\u5BBD\u677E" }],
            onChange: (id) => {
              writeDensity(id);
              try {
                REAPPLY.call();
              } catch (error) {
                console.warn("[dsh-workbuddy-theme] \u5207\u6362\u5B57\u53F7\u5BC6\u5EA6\u5931\u8D25\uFF1A", error);
              }
              setDensity(id);
            }
          })
        })
      ),
      settingsPage(
        "layout",
        h(Row, {
          label: "\u4F1A\u8BDD\u5217\u8868\u5BC6\u5EA6",
          desc: "\u53EA\u8C03\u6574\u4FA7\u680F\u4F1A\u8BDD\u884C\u9AD8\u5EA6\u3001\u5185\u8FB9\u8DDD\u548C\u6587\u5B57\u5B57\u53F7\uFF0C\u4E0D\u5F71\u54CD\u6B63\u6587\u5BC6\u5EA6\u3002",
          control: h(Segmented, {
            value: sessionDensity,
            options: [{ id: "compact", label: "\u7D27\u51D1" }, { id: "standard", label: "\u6807\u51C6" }, { id: "roomy", label: "\u5BBD\u677E" }],
            onChange: (id) => {
              writeSessionListDensity(id);
              setSessionDensity(id);
            }
          })
        }),
        h(Row, {
          label: "\u5E94\u7528\u5BFC\u822A\u575E",
          desc: "\u628A\u5BBF\u4E3B\u5168\u5C40\u9762\u677F\u62C6\u6210\u72EC\u7ACB\u5DE6\u8F68\uFF0C\u66F4\u65B0\u64CD\u4F5C\u4E0E\u8D26\u53F7\u5165\u53E3\u843D\u5728\u5DE6\u8F68\u5E95\u90E8\uFF0C\u53F3\u4FA7\u4FDD\u7559\u5DE5\u4F5C\u533A\u4E0E\u4F1A\u8BDD\u5217\u8868\uFF1B\u5165\u53E3\u5207\u6362\u548C\u300C\u66F4\u591A\u300D\u83DC\u5355\u91CC\u7684\u56FA\u5B9A\u64CD\u4F5C\u90FD\u6CBF\u7528\u5BBF\u4E3B\u3002\u62D6\u52A8\u5165\u53E3\u6392\u5E8F\uFF0C\u805A\u7126\u540E\u4E5F\u53EF\u6309 Alt+\u2191/\u2193 \u5FAE\u8C03\u3002",
          control: h(Segmented, {
            value: navDock ? "on" : "off",
            options: [{ id: "on", label: "\u5F00", disabled: !on }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeNavDock(next);
              setNavDock(next);
            }
          })
        }),
        on && navDock && h(Row, {
          label: "\u5BFC\u822A\u575E\u56FE\u6807\u5BC6\u5EA6",
          desc: navDock && on ? "\u53EA\u8C03\u6574\u575E\u5185\u56FE\u6807\u884C\u7684\u884C\u9AD8\u548C\u884C\u8DDD\uFF1A\u7D27\u51D1 28px\u3001\u6807\u51C6 32px\u3001\u5BBD\u677E 40px\uFF0C\u4E0D\u5F71\u54CD\u4FA7\u680F\u4F1A\u8BDD\u5217\u8868\u3002" : "\u9700\u5148\u542F\u7528\u4E3B\u9898\u548C\u5E94\u7528\u5BFC\u822A\u575E\u3002",
          control: h(Segmented, {
            value: navDensity,
            options: [{ id: "compact", label: "\u7D27\u51D1" }, { id: "standard", label: "\u6807\u51C6" }, { id: "roomy", label: "\u5BBD\u677E" }],
            onChange: (id) => {
              writeNavDockDensity(id);
              setNavDensity(id);
            }
          })
        }),
        on && navDock && h(Row, {
          label: "\u5BFC\u822A\u575E\u6C89\u6D78\u5149\u611F",
          desc: navDock && on ? "\u6307\u9488\u5212\u8FC7\u5165\u53E3\u65F6\u7559\u4E0B\u63A5\u8FD1\u767D\u5149\u7684\u67D4\u5149\u8F68\u8FF9\u548C\u7EC6\u5149\u5C18\uFF0C\u79BB\u5F00\u540E\u81EA\u7136\u6D88\u6563\uFF1B\u9075\u5FAA\u7CFB\u7EDF\u51CF\u5C11\u52A8\u6001\u6548\u679C\u8BBE\u7F6E\u3002" : "\u9700\u5148\u542F\u7528\u4E3B\u9898\u548C\u5E94\u7528\u5BFC\u822A\u575E\u3002",
          control: h(Segmented, {
            value: navLight ? "on" : "off",
            options: [{ id: "on", label: "\u5F00", disabled: !on || !navDock }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeNavDockLight(next);
              setNavLight(next);
            }
          })
        }),
        h(Row, {
          label: "\u5DE5\u4F5C\u533A\u56FE\u6807\u4E0E\u989C\u8272",
          desc: "\u5728\u5DE5\u4F5C\u533A\u7684\u7F16\u8F91\u914D\u7F6E\u91CC\u9009\u62E9\u9879\u76EE\u56FE\u6807\u548C\u989C\u8272\uFF0C\u4FDD\u5B58\u540E\u540C\u6B65\u5230\u5DE6\u4FA7\u5217\u8868\uFF1B\u5173\u95ED\u540E\u6062\u590D\u5BBF\u4E3B\u9ED8\u8BA4\u6587\u4EF6\u5939\u56FE\u6807\u3002",
          control: h(Segmented, {
            value: workspaceAppearance ? "on" : "off",
            options: [{ id: "on", label: "\u5F00", disabled: !on }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeWorkspaceAppearance(next);
              setWorkspaceAppearance(next);
            }
          })
        }),
        h(Row, {
          label: "\u81EA\u52A8\u5316\u4EFB\u52A1\u5361\u7247",
          desc: "\u81EA\u52A8\u5316\u4EFB\u52A1\u6539\u4E3A WorkBuddy \u5B9A\u65F6\u4EFB\u52A1\u7684\u53CC\u5217\u5361\u7247\uFF1A\u663E\u793A\u4EFB\u52A1\u63CF\u8FF0\u548C\u542F\u7528\u5F00\u5173\uFF1B\u5173\u95ED\u540E\u6062\u590D\u5BBF\u4E3B\u539F\u6837\u3002",
          control: h(Segmented, {
            value: automationCards ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeAutomationCards(next);
              setAutomationCards(next);
            }
          })
        })
      ),
      settingsPage(
        "conversation",
        h(Row, {
          label: "\u4EE3\u7801\u5757\u5916\u89C2",
          desc: "\u4EE3\u7801\u5757\u4F7F\u7528\u5706\u89D2\u3001\u6D45\u7070\u5E95\u548C\u7EC6\u8FB9\u6846\uFF0C\u5E76\u5207\u6362 WorkBuddy \u6DF1\u6D45\u8272\u8BED\u6CD5\u8272\u677F\u3002",
          control: h(Segmented, {
            value: codehl ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeCodehl(next);
              setCodehl(next);
            }
          })
        }),
        h(Row, {
          label: "\u5764\u5764\u8FD0\u7403",
          desc: "\u900F\u660E\u5E95\u8FD0\u7403\u5C0F\u4EBA\uFF08\u539F\u52A8\u56FE 89 \u5E27\u62A0\u56FE\uFF0C\u6D45\u6DF1\u80CC\u666F\u90FD\u878D\u5F97\u8FDB\u53BB\uFF09\u51FA\u73B0\u5728\u4E09\u5904\uFF1A\u6BCF\u6761\u56DE\u590D\u7684\u65F6\u95F4\u540E\u9762\uFF08\u975E\u6700\u65B0\u8F6E\u60AC\u505C\u624D\u663E\u793A\uFF09\u3001\u601D\u8003\u884C\u8017\u65F6\u540E\u9762\u3001\u6D41\u5F0F\u8F93\u51FA\u7684\u6587\u5B57\u672B\u5C3E\u3002",
          control: h(Segmented, {
            value: kunGif ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeKunGif(next);
              setKunGif(next);
            }
          })
        }),
        h(Row, {
          label: "\u601D\u8003\u8FC7\u7A0B",
          desc: "\u6A21\u578B\u8FD4\u56DE\u601D\u8003\u5185\u5BB9\u65F6\u81EA\u52A8\u5C55\u5F00\u5E76\u5E73\u6ED1\u8DDF\u968F\u6700\u65B0\u6587\u5B57\uFF0C\u672C\u8F6E\u7ED3\u675F\u540E\u6536\u8D77\uFF1B\u624B\u52A8\u5C55\u5F00\u548C\u6536\u8D77\u4ECD\u53EF\u4F7F\u7528\u3002\u6A21\u578B\u4E0D\u63D0\u4F9B\u601D\u8003\u5185\u5BB9\u65F6\u4E0D\u663E\u793A\u3002",
          control: h(Segmented, {
            value: liveReasoning ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeLiveReasoning(next);
              setLiveReasoning(next);
            }
          })
        }),
        h(Row, {
          label: "\u4F1A\u8BDD\u5386\u53F2\u5BFC\u822A",
          desc: "\u589E\u5F3A\u5BBF\u4E3B\u5DE6\u4FA7\u81EA\u5E26\u7684\u8F6E\u6B21\u5BFC\u822A\uFF1A\u90A3\u5217\u6A2A\u7EBF\u5728\u60AC\u505C\u65F6\u5411\u53F3\u5C55\u5F00\u73BB\u7483\u5217\u8868\uFF0C\u5217\u51FA\u5168\u90E8\u7528\u6237\u6D88\u606F\uFF08\u53EF\u6EDA\u52A8\uFF09\uFF0C\u70B9\u51FB\u5E73\u6ED1\u8DF3\u5230\u8BE5\u6761\uFF1B\u539F\u751F\u5355\u8F6E\u9884\u89C8\u88AB\u66FF\u6362\uFF0C\u5173\u6389\u6062\u590D\u5BBF\u4E3B\u539F\u6837\u3002",
          control: h(Segmented, {
            value: historyNav ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeHistoryNav(next);
              setHistoryNav(next);
            }
          })
        }),
        h(Row, {
          label: "\u65E0\u5DE5\u4F5C\u533A\u4F1A\u8BDD",
          desc: "\u65B0\u5EFA\u4F1A\u8BDD\u7684\u5DE5\u4F5C\u533A\u9009\u62E9\u5668\u589E\u52A0\u300C\u65E0\u5DE5\u4F5C\u533A\u300D\uFF1B\u9009\u540E\u65B0\u5EFA\u6216\u79FB\u51FA\u5F53\u524D\u7A7A\u767D\u4F1A\u8BDD\uFF0C\u7531\u5BBF\u4E3B\u5F52\u5165\u4FA7\u680F\u300C\u672A\u5206\u7EC4\u300D\u3002\u5173\u6389\u540E\u9009\u62E9\u5668\u6062\u590D\u539F\u6837\u3002",
          control: h(Segmented, {
            value: noWorkspace ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeNoWorkspace(next);
              setNoWorkspace(next);
            }
          })
        }),
        h(Row, {
          label: "\u4E0A\u4E0B\u6587\u5361\u7247",
          desc: "\u8F93\u5165\u533A\u5DE6\u4FA7\u6362\u7528 WorkBuddy \u98CE\u683C\u5706\u73AF\u5361\u7247\uFF1A\u5E38\u9A7B\u663E\u793A\u4E0A\u4E0B\u6587\u5360\u7528\u767E\u5206\u6BD4\uFF0C\u70B9\u51FB\u5F39\u51FA\u5206\u7C7B\u660E\u7EC6\uFF08\u7CFB\u7EDF\u63D0\u793A\u8BCD/\u5DE5\u5177/\u5BF9\u8BDD\u6D88\u606F/MCP/\u6280\u80FD\uFF09\uFF1B\u5BBF\u4E3B\u539F\u751F\u5706\u73AF\u9690\u85CF\uFF0C\u5173\u6389\u6062\u590D\u5BBF\u4E3B\u539F\u6837\u3002",
          control: h(Segmented, {
            value: contextCard ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeContextCard(next);
              setContextCard(next);
            }
          })
        }),
        h(Row, {
          label: "\u6A21\u578B\u5207\u6362\u63D0\u793A",
          desc: "\u5BF9\u8BDD\u4E2D\u9014\u6362\u6A21\u578B\u65F6\uFF0C\u4F1A\u8BDD\u6D41\u672B\u5C3E\u63D2\u4E00\u6761\u300C\u6A21\u578B\u5DF2\u4ECE A \u66F4\u6362\u4E3A B\u300D\u5206\u9694\u7EBF\uFF0C\u5E76\u5F39\u51FA\u5168\u5C40\u63D0\u793A\uFF08\u964D\u4F4E\u6027\u80FD/\u79EF\u5206\u6D88\u8017\u589E\u52A0\u7684\u8B66\u793A\uFF09\uFF1B\u7A7A\u4F1A\u8BDD\u6362\u6A21\u578B\u4E0D\u63D0\u793A\u3002\u5173\u6389\u540E\u4E0D\u63D2\u7EBF\u3001\u4E0D\u5F39\u7A97\u3002",
          control: h(Segmented, {
            value: modelSwitch ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeModelSwitch(next);
              setModelSwitch(next);
            }
          })
        }),
        h(Row, {
          label: "\u8F93\u5165\u6846\u5360\u4F4D\u63D0\u793A",
          desc: "\u7A7A\u8F93\u5165\u6846\u91CC\u8F6E\u64AD 6 \u6761 WorkBuddy \u98CE\u683C\u5F15\u5BFC\u8BED\uFF08@ \u6587\u4EF6\u3001/ \u547D\u4EE4\u3001\u6362\u884C\u4E0E\u641C\u7D22\u5FEB\u6377\u952E\u7B49\uFF09\u66FF\u4EE3\u5BBF\u4E3B\u56FA\u5B9A\u63D0\u793A\uFF1B\u5173\u6389\u56DE\u9000\u5BBF\u4E3B\u539F\u6837\u3002\u65B0\u4F1A\u8BDD\u6216\u5237\u65B0\u540E\u751F\u6548\u3002",
          control: h(Segmented, {
            value: placeholder ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writePlaceholder(next);
              setPlaceholderState(next);
            }
          })
        })
      ),
      settingsPage(
        "components",
        h(Row, {
          label: "\u8D26\u53F7\u83DC\u5355\u5916\u89C2\u5165\u53E3",
          desc: "\u5DE6\u4E0B\u89D2\u8D26\u53F7\u83DC\u5355\u5728\u300C\u8BBE\u7F6E\u300D\u4E0B\u9762\u591A\u4E00\u6761\u300C\u5916\u89C2\u300D\uFF0C\u70B9\u51FB\u5F39\u51FA\u72EC\u7ACB\u7684\u5916\u89C2\u8BBE\u7F6E\u5F39\u7A97\uFF08\u76AE\u80A4\u9884\u89C8\u5361 + \u4E3B\u9898\u8272\uFF0C\u60AC\u505C\u8BD5\u7A7F\u3001\u70B9\u51FB\u5373\u751F\u6548\uFF0C\u4E0E\u8BBE\u7F6E\u9875\u540C\u6B3E\uFF09\uFF1B\u5173\u6389\u540E\u83DC\u5355\u4FDD\u6301\u5BBF\u4E3B\u539F\u6837\uFF08\u4E0B\u6B21\u5F39\u51FA\u751F\u6548\uFF09\u3002",
          control: h(Segmented, {
            value: menuEntry ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeMenuEntryEnabled(next);
              setMenuEntry(next);
            }
          })
        }),
        h(Row, {
          label: "\u5217\u8868\u52A8\u6548",
          desc: "\u4FA7\u680F\u4F1A\u8BDD\u4E0E\u5DE5\u5177\u884C\u60AC\u505C 0.15s \u7F13\u52A8\u6DE1\u5165\u3001\u6309\u4F4F\u518D\u6DF1\u4E00\u6863\uFF0C\u53D1\u9001\u6309\u94AE\u6309\u538B\u53D8\u6DF1\uFF1B\u91CF\u81EA WorkBuddy \u52A8\u6548\u4EE4\u724C\u3002",
          control: h(Segmented, {
            value: motion ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeMotion(next);
              setMotion(next);
            }
          })
        }),
        h(Row, {
          label: "\u56FE\u6807",
          desc: "\u5DE5\u5177\u884C 7 \u7C7B\u3001\u53D1\u9001\u94AE\uFF08\u7EB8\u98DE\u673A\uFF09\u3001\u65B0\u5EFA\u4F1A\u8BDD\u94AE\uFF08\u65B9\u6846\u7B14\uFF09\u6362\u6210 WorkBuddy \u7684 lucide \u56FE\u6807\uFF1B\u5173\u6389\u56DE\u9000 DSH \u81EA\u7ED8\u56FE\u6807\u3002",
          control: h(Segmented, {
            value: icons ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeIcons(next);
              setIcons(next);
            }
          })
        }),
        h(Row, {
          label: "\u6D6E\u5C42\u76AE\u80A4",
          desc: "\u53F3\u952E\u83DC\u5355\u3001\u6A21\u578B\u4E0B\u62C9\u3001\u8D26\u53F7\u83DC\u5355\u3001toast\u3001\u6EDA\u52A8\u6761\u4E0E\u4F1A\u8BDD\u9762\u677F\u7EDF\u4E00\u6210 WorkBuddy \u6D45\u8272\u6D6E\u5C42\uFF1A\u767D\u5361\u3001\u5706\u89D2 12\u3001\u8F6F\u9634\u5F71\u3001hover 5% \u9ED1\uFF1B\u6697\u8272\u4E00\u5F8B\u6CBF\u7528\u5BBF\u4E3B\u3002",
          control: h(Segmented, {
            value: surface ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeSurface(next);
              setSurface(next);
            }
          })
        })
      ),
      settingsPage(
        "startup",
        h(Row, {
          label: "\u542F\u52A8\u52A8\u753B",
          desc: "DSH \u542F\u52A8\u52A0\u8F7D\u65F6\u7528\u6574\u9875 SVG \u52A8\u753B\uFF08\u54C1\u724C\u5149\u573A + \u661F\u8292\u6D9F\u6F2A\uFF09\u66FF\u4EE3\u5BBF\u4E3B\u52A0\u8F7D\u9875\uFF1B\u5173\u6389\u56DE\u9000\u5BBF\u4E3B\u539F\u59CB\u52A0\u8F7D\u9875\u3002\u4E0B\u6B21\u542F\u52A8\u751F\u6548\u3002",
          control: h(Segmented, {
            value: bootSplash ? "on" : "off",
            options: [{ id: "on", label: "\u5F00" }, { id: "off", label: "\u5173" }],
            onChange: (id) => {
              const next = id === "on";
              writeBootSplash(next);
              setBootSplash(next);
            }
          })
        }),
        h(Row, {
          label: "\u81EA\u5B9A\u4E49\u542F\u52A8\u52A8\u753B",
          desc: bootSvgOpen ? "\u7C98\u8D34\u4E00\u4E2A\u5B8C\u6574 SVG\uFF08\u2264300KB\uFF09\u6574\u9875\u8986\u76D6\u5185\u7F6E\u52A8\u753B\u3002\u5BBD\u9AD8\u4F1A\u5F3A\u5236\u94FA\u6EE1\uFF0C\u6CA1\u5199 viewBox \u65F6\u6309 width/height \u6216\u5185\u5BB9\u81EA\u52A8\u9002\u914D\u3002\u53EA\u4FDD\u7559\u56FE\u5F62\u4E0E\u6837\u5F0F\uFF1A\u811A\u672C\u3001\u4E8B\u4EF6\u5C5E\u6027\u3001\u5916\u94FE\u8D44\u6E90\u4F1A\u88AB\u5254\u9664\u3002" : bootSvgStatus !== "" ? bootSvgStatus : bootSvg !== "" ? "\u5DF2\u4F7F\u7528\u81EA\u5B9A\u4E49 SVG\uFF08\u7EA6 " + Math.max(1, Math.round(bootSvg.length / 1024)) + "KB\uFF09\uFF0C\u5185\u7F6E\u7684\u52A0\u8F7D\u63D0\u793A\u4F1A\u4E00\u5E76\u88AB\u66FF\u6362\u3002\u4E0B\u6B21\u542F\u52A8\u751F\u6548\u3002" : "\u7C98\u8D34\u81EA\u5DF1\u7684 SVG \u6574\u9875\u8986\u76D6\u5185\u7F6E\u52A8\u753B\uFF1B\u7559\u7A7A\u5219\u7528\u5185\u7F6E\u7684\u5149\u573A\u661F\u8292\u3002\u53EF\u7528 var(--wb-boot-accent)\u3001var(--wb-boot-canvas) \u7B49\u542F\u52A8\u9875\u53D8\u91CF\u8DDF\u968F\u76AE\u80A4\u4E0E\u6DF1\u6D45\u8272\u3002\u4E0B\u6B21\u542F\u52A8\u751F\u6548\u3002",
          control: bootSvgOpen ? h(
            "div",
            { className: "dsh-wb-reset-actions" },
            h("button", {
              type: "button",
              className: "dsh-wb-btn",
              onClick: () => {
                setBootSvgOpen(false);
                setBootSvgStatus("");
              }
            }, "\u6536\u8D77")
          ) : h(
            "div",
            { className: "dsh-wb-reset-actions" },
            h("button", {
              type: "button",
              className: "dsh-wb-btn",
              onClick: () => {
                setBootSvgText(bootSvg);
                setBootSvgOpen(true);
                setBootSvgStatus("");
              }
            }, bootSvg !== "" ? "\u66F4\u6362 SVG" : "\u81EA\u5B9A\u4E49 SVG"),
            h("button", {
              type: "button",
              className: "dsh-wb-btn",
              onClick: () => previewBootSplash()
            }, "\u9884\u89C8"),
            bootSvg !== "" ? h("button", {
              type: "button",
              className: "dsh-wb-btn",
              onClick: () => {
                writeCustomBootSvg("");
                setBootSvg("");
                setBootSvgStatus("\u5DF2\u6062\u590D\u5185\u7F6E\u52A8\u753B\uFF0C\u4E0B\u6B21\u542F\u52A8\u751F\u6548");
              }
            }, "\u6062\u590D\u5185\u7F6E") : null
          )
        }),
        bootSvgOpen ? h(
          "div",
          { className: "dsh-wb-row dsh-wb-row-stack" },
          h(
            "div",
            { className: "dsh-wb-row-main" },
            h("div", { className: "dsh-wb-row-label" }, "SVG \u6E90\u7801"),
            h("div", { className: "dsh-wb-row-desc" }, bootSvgStatus !== "" ? bootSvgStatus : "\u7C98\u8D34\u5B8C\u6574 <svg>\u2026</svg>" + (bootSvgText !== "" ? "\uFF1B\u5F53\u524D " + bootSvgText.length + " \u5B57\u7B26\uFF08\u4E0A\u9650 300KB\uFF09" : "\u3002"))
          ),
          h("textarea", {
            className: "dsh-wb-import-box",
            rows: 8,
            spellCheck: false,
            placeholder: '<svg viewBox="0 0 1440 900" xmlns="http://www.w3.org/2000/svg">\u2026</svg>',
            value: bootSvgText,
            onChange: (event) => setBootSvgText(event.target.value)
          }),
          h(
            "div",
            { className: "dsh-wb-reset-actions" },
            h("button", {
              type: "button",
              className: "dsh-wb-btn",
              onClick: () => {
                const raw = bootSvgText.trim();
                const check = validateBootSvg(raw);
                if (!check.ok) {
                  setBootSvgStatus("\u4FDD\u5B58\u5931\u8D25\uFF1A" + check.message);
                  return;
                }
                if (!writeCustomBootSvg(raw)) {
                  setBootSvgStatus("\u4FDD\u5B58\u5931\u8D25\uFF1A\u672C\u673A\u5B58\u50A8\u4E0D\u53EF\u5199");
                  return;
                }
                setBootSvg(raw);
                setBootSvgOpen(false);
                setBootSvgStatus("\u5DF2\u4FDD\u5B58\uFF0C\u4E0B\u6B21\u542F\u52A8\u751F\u6548");
              }
            }, "\u4FDD\u5B58"),
            h("button", {
              type: "button",
              className: "dsh-wb-btn",
              onClick: () => previewBootSplash()
            }, "\u9884\u89C8"),
            h("button", {
              type: "button",
              className: "dsh-wb-btn",
              onClick: () => {
                setBootSvgOpen(false);
                setBootSvgText(bootSvg);
                setBootSvgStatus("");
              }
            }, "\u53D6\u6D88")
          )
        ) : null
      ),
      settingsPage(
        "advanced",
        h(Row, {
          label: "\u6062\u590D\u9ED8\u8BA4 / \u5BFC\u51FA",
          desc: exportStatus !== "" ? exportStatus : "\u6062\u590D\u9ED8\u8BA4\u6E05\u7A7A\u672C\u673A\u5168\u90E8 WorkBuddy \u8BBE\u7F6E\u5E76\u56DE\u9000\u5BBF\u4E3B\u539F\u751F\uFF08\u7ACB\u5373\u751F\u6548\uFF09\uFF1B\u5BFC\u51FA\u628A\u5F53\u524D\u8BBE\u7F6E\u590D\u5236\u6210 JSON\u3002",
          control: h(
            "div",
            { className: "dsh-wb-reset-actions" },
            h("button", {
              type: "button",
              className: "dsh-wb-btn",
              onClick: () => {
                const config = {};
                try {
                  for (const key of Object.keys(localStorage)) {
                    if (key.startsWith("dsh-workbuddy-theme:")) config[key.slice("dsh-workbuddy-theme:".length)] = localStorage.getItem(key);
                  }
                  navigator.clipboard.writeText(JSON.stringify(config, null, 2)).then(() => setExportStatus("\u5DF2\u5BFC\u51FA\u5E76\u590D\u5236\u5230\u526A\u8D34\u677F")).catch(() => setExportStatus("\u590D\u5236\u5931\u8D25\uFF1A\u6D4F\u89C8\u5668\u62D2\u7EDD\u4E86\u526A\u8D34\u677F\u6743\u9650"));
                } catch {
                  setExportStatus("\u5BFC\u51FA\u5931\u8D25\uFF1A\u672C\u673A\u5B58\u50A8\u4E0D\u53EF\u8BFB");
                }
              }
            }, "\u5BFC\u51FA\u914D\u7F6E"),
            h("button", {
              type: "button",
              className: "dsh-wb-btn",
              onClick: () => {
                setImportOpen(!importOpen);
                setExportStatus("");
              }
            }, importOpen ? "\u6536\u8D77\u5BFC\u5165" : "\u5BFC\u5165\u914D\u7F6E"),
            h("button", {
              type: "button",
              className: "dsh-wb-btn is-danger",
              onClick: () => {
                try {
                  for (const key of Object.keys(localStorage)) {
                    if (key.startsWith("dsh-workbuddy-theme:")) localStorage.removeItem(key);
                  }
                } catch {
                }
                try {
                  ON_SWITCH.call(true);
                } catch {
                }
                setOn(true);
                setBundledFont(bundledFontEnabled());
                setFontStatus("");
                removeFontFace();
                setAccent(accentChoice());
                setDensity(densityChoice());
                setSessionDensity(sessionListDensityChoice());
                applySessionListDensity();
                setSkin(skinChoice());
                setCodehl(codehlEnabled());
                setMotion(motionEnabled());
                setIcons(iconsEnabled());
                setKunGif(kunGifEnabled());
                setLiveReasoning(liveReasoningEnabled());
                setSurface(true);
                setNoWorkspace(noWorkspaceEnabled());
                setAutomationCards(automationCardsEnabled());
                setNavDock(navDockEnabled());
                setNavDensity(navDockDensity());
                setNavLight(navDockLightEnabled());
                setWorkspaceAppearance(workspaceAppearanceEnabled());
                setBootSplash(bootSplashEnabled());
                setBootSvg(customBootSvg());
                setBootSvgOpen(false);
                setBootSvgText("");
                setBootSvgStatus("");
                setImportOpen(false);
                setImportText("");
                setExportStatus("\u5DF2\u6062\u590D\u9ED8\u8BA4\u8BBE\u7F6E");
              }
            }, "\u6062\u590D\u9ED8\u8BA4")
          )
        }),
        importOpen ? h(
          "div",
          { className: "dsh-wb-row dsh-wb-row-stack" },
          h(
            "div",
            { className: "dsh-wb-row-main" },
            h("div", { className: "dsh-wb-row-label" }, "\u5BFC\u5165\u914D\u7F6E"),
            h("div", { className: "dsh-wb-row-desc" }, "\u7C98\u8D34\u300C\u5BFC\u51FA\u914D\u7F6E\u300D\u590D\u5236\u51FA\u7684 JSON\uFF1B\u53EA\u6062\u590D\u767D\u540D\u5355\u952E\uFF08\u4E3B\u9898\u5F00\u5173\u3001\u5B57\u4F53\u3001\u4EA4\u4E92\u8272\u3001\u5BC6\u5EA6\u3001\u76AE\u80A4\u3001\u5BA0\u7269\u3001\u5404\u529F\u80FD\u5F00\u5173\u3001\u81EA\u5B9A\u4E49\u542F\u52A8 SVG\u3001\u589E\u5F3A\u6A21\u578B\u4E0E\u98CE\u683C\uFF09\uFF0C\u672A\u77E5\u6216\u975E\u6CD5\u503C\u5FFD\u7565\u3002")
          ),
          h("textarea", {
            className: "dsh-wb-import-box",
            rows: 5,
            spellCheck: false,
            placeholder: '{"accent": "indigo", "density": "compact", ...}',
            value: importText,
            onChange: (event) => setImportText(event.target.value)
          }),
          h(
            "div",
            { className: "dsh-wb-reset-actions" },
            h("button", {
              type: "button",
              className: "dsh-wb-btn",
              onClick: () => {
                const raw = importText.trim();
                if (raw === "") {
                  setExportStatus("\u5BFC\u5165\u5931\u8D25\uFF1A\u5185\u5BB9\u4E3A\u7A7A");
                  return;
                }
                let parsed;
                try {
                  parsed = JSON.parse(raw);
                } catch {
                  setExportStatus("\u5BFC\u5165\u5931\u8D25\uFF1A\u4E0D\u662F\u6709\u6548 JSON");
                  return;
                }
                if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
                  setExportStatus("\u5BFC\u5165\u5931\u8D25\uFF1A\u5E94\u4E3A\u952E\u503C\u5BF9\u8C61\uFF08\u5BFC\u51FA\u6587\u4EF6\u7684\u683C\u5F0F\uFF09");
                  return;
                }
                const IMPORT_KEYS = [
                  "enabled",
                  "bundled-font",
                  "accent",
                  "density",
                  "session-density",
                  "skin",
                  "codehl",
                  "motion",
                  "icons",
                  "kun-gif",
                  "surface",
                  "history-nav",
                  "live-reasoning",
                  "no-workspace",
                  "automation-cards",
                  "nav-dock",
                  "nav-dock-order",
                  "nav-dock-density",
                  "nav-dock-light",
                  "nav-dock-join",
                  "workspace-appearance",
                  "workspace-appearance-store",
                  "boot-splash",
                  "boot-svg"
                ];
                let applied = 0;
                try {
                  for (const key of IMPORT_KEYS) {
                    if (!Object.prototype.hasOwnProperty.call(parsed, key)) continue;
                    const value = parsed[key];
                    const limit = key === "boot-svg" ? BOOT_SVG_LIMIT : key === "workspace-appearance-store" ? 2e5 : key === "nav-dock-order" ? 4e3 : 200;
                    if (typeof value !== "string" || value.length > limit) continue;
                    if (key === "boot-svg" && (value === "" || !validateBootSvg(value).ok)) continue;
                    localStorage.setItem("dsh-workbuddy-theme:" + key, value);
                    applied += 1;
                  }
                } catch {
                  setExportStatus("\u5BFC\u5165\u5931\u8D25\uFF1A\u672C\u673A\u5B58\u50A8\u4E0D\u53EF\u5199");
                  return;
                }
                if (applied === 0) {
                  setExportStatus("\u5BFC\u5165\u5931\u8D25\uFF1A\u6CA1\u6709\u53EF\u8BC6\u522B\u7684\u767D\u540D\u5355\u952E");
                  return;
                }
                try {
                  ON_SWITCH.call(isEnabled());
                } catch {
                }
                try {
                  REAPPLY.call();
                } catch {
                }
                try {
                  applySessionListDensity();
                } catch {
                }
                try {
                  applyCodehlGate();
                  applySurfaceGate();
                  applyMotionGate();
                  applyIconsGate();
                  applyKunGifGate();
                  applyHistoryNavGate();
                  applyLiveReasoningGate();
                  applyNoWorkspaceGate();
                  applyAutomationCardsGate();
                  applyNavDockGate();
                  applyNavDockLightGate();
                  applyWorkspaceAppearanceGate();
                  notifyGate();
                } catch {
                }
                try {
                  if (bundledFontEnabled()) installFontFace();
                  else removeFontFace();
                } catch {
                }
                setOn(isEnabled());
                setBundledFont(bundledFontEnabled());
                setAccent(accentChoice());
                setDensity(densityChoice());
                setSessionDensity(sessionListDensityChoice());
                applySessionListDensity();
                setSkin(skinChoice());
                setCodehl(codehlEnabled());
                setMotion(motionEnabled());
                setIcons(iconsEnabled());
                setKunGif(kunGifEnabled());
                setSurface(surfaceEnabled());
                setHistoryNav(historyNavEnabled());
                setLiveReasoning(liveReasoningEnabled());
                setNoWorkspace(noWorkspaceEnabled());
                setNavDock(navDockEnabled());
                setNavDensity(navDockDensity());
                setNavLight(navDockLightEnabled());
                setWorkspaceAppearance(workspaceAppearanceEnabled());
                setBootSplash(bootSplashEnabled());
                setBootSvg(customBootSvg());
                setBootSvgOpen(false);
                setBootSvgText("");
                setBootSvgStatus("");
                setImportOpen(false);
                setImportText("");
                setExportStatus("\u5DF2\u5BFC\u5165 " + applied + " \u9879\u914D\u7F6E");
              }
            }, "\u5E94\u7528\u5BFC\u5165"),
            h("button", {
              type: "button",
              className: "dsh-wb-btn",
              onClick: () => {
                setImportOpen(false);
                setImportText("");
                setExportStatus("");
              }
            }, "\u53D6\u6D88")
          )
        ) : null,
        h(Row, { label: "\u914D\u8272", desc: "\u7531 --dsw-static-* \u9759\u6001\u8272\u9636\u6574\u4F53\u91CD\u6392\uFF0C\u660E\u6697\u4E24\u6001\u5404\u81EA\u6210\u5BF9\u3002", control: h("span", { className: "dsh-wb-row-label" }, "\u6D45\u8272 / \u8DDF\u968F\u7CFB\u7EDF") }),
        h(Row, { label: "\u5BF9\u8BDD\u680F\u5BBD\u5EA6", desc: "\u9ED8\u8BA4 848px\uFF1B\u7A97\u53E3\u5BBD\u4E8E 1681px \u65F6 1008px\uFF1B\u4ECD\u53EF\u7528\u5BBD\u5EA6\u624B\u67C4\u62D6\u62FD\u8986\u76D6\u3002" }),
        h(Row, { label: "\u5DF2\u77E5\u53D6\u820D", desc: "\u4E2D\u6027 14 \u6863\u660E\u6697\u540C\u503C\uFF1B\u6DF1\u8272\u662F\u300C\u8DDF\u968F\u300D\u800C\u975E\u9010\u6863\u590D\u523B\u3002" }),
        h(Row, {
          label: "\u9002\u914D\u72B6\u6001",
          desc: "\u5BBF\u4E3B\u5347\u7EA7\u6539\u4E86\u7C7B\u540D\u65F6\uFF0C\u7ED3\u6784\u5C42\u81EA\u52A8\u505C\u7528\u5E76\u5728\u8FD9\u91CC\u4E0E\u4F1A\u8BDD\u5934\u80F6\u56CA\u63D0\u793A\uFF1B\u914D\u8272\u4E0D\u53D7\u5F71\u54CD\u3002",
          control: h("span", {
            className: "dsh-wb-row-label",
            style: drift ? { color: "#d97706" } : void 0
          }, drift ? "\u9002\u914D\u5931\u6548 \xB7 \u8BF7\u66F4\u65B0\u63D2\u4EF6" : "\u6B63\u5E38")
        }),
        h("div", { className: "dsh-wb-panel-title", style: { marginTop: 14 } }, "\u63A7\u4EF6\u9884\u89C8"),
        h("div", { className: "dsh-wb-panel-hint" }, "\u4E3B\u9898\u5F53\u524D\u5B9E\u9645\u751F\u6548\u7684\u6548\u679C\uFF1B\u54EA\u4E00\u9879\u770B\u7740\u4E0D\u5BF9\uFF0C\u5C31\u662F\u90A3\u4E00\u5904\u574F\u4E86\u3002"),
        h(
          "div",
          { className: "dsh-wb-preview" },
          h(
            PreviewItem,
            { label: "\u590D\u9009\u6846" },
            h("input", { type: "checkbox", defaultChecked: true }),
            h("input", { type: "checkbox" })
          ),
          h(
            PreviewItem,
            { label: "\u5355\u9009\u6846" },
            h("input", { type: "radio", defaultChecked: true }),
            h("input", { type: "radio" })
          ),
          h(
            PreviewItem,
            { label: "\u5F00\u5173" },
            h(SwitchReplica, { on: true }),
            h(SwitchReplica, { on: false })
          ),
          h(PreviewItem, { label: "\u4EA4\u4E92\u8272" }, h(Swatch, { fill: "var(--wb-control-on)" })),
          h(PreviewItem, { label: "\u7528\u6237\u6C14\u6CE1" }, h(Swatch, { fill: "var(--wb-bubble-fill)" })),
          h(
            PreviewItem,
            { label: "\u6587\u5B57\u5C42\u7EA7" },
            h("span", { style: { color: "var(--dsw-alias-label-primary)" } }, "\u4E00"),
            h("span", { style: { color: "var(--dsw-alias-label-secondary)" } }, "\u4E8C"),
            h("span", { style: { color: "var(--dsw-alias-label-tertiary)" } }, "\u4E09")
          )
        )
      )
    );
  };
}

// src/client/register-surfaces.ts
function registerSurfaces(slots, React2, note) {
  const offs = [];
  const attach = (slot, spec, component) => {
    try {
      offs.push(slots.inject(slot, () => slots.register({ ...spec, name: slot }, component)));
      note("\u5DF2\u6302\u5230 " + slot);
    } catch (error) {
      note("\u6302 " + slot + " \u5931\u8D25\uFF1A" + String(error && error.message));
    }
  };
  if (React2 !== null && React2 !== void 0) {
    attach("sidebar.session.row.trailing", { id: "workbuddy-dot", order: 10 }, makeTrailing(React2));
    attach("conversation.composer.dock", { id: "workbuddy-context-card", order: 3 }, makeContextCard(React2));
    attach("conversation.chat.assistant-actions", { id: "workbuddy-kun", order: 100 }, makeKunAction(React2));
    attach("conversation.input.placeholder", {
      select: () => placeholderEnabled() && isEnabled() ? "workbuddy-guidance" : null
    }, makePlaceholder(React2));
  }
  attach("settings.section", {
    id: "workbuddy",
    order: 18,
    label: () => "WorkBuddy \u5916\u89C2"
  }, makeSection(React2));
  return () => {
    for (const off of offs) {
      try {
        off();
      } catch {
      }
    }
  };
}

// src/client/entry.ts
var React = null;
try {
  React = require("react");
} catch (error) {
  console.info('[dsh-workbuddy-theme] require("react") \u5931\u8D25\uFF0C\u8BBE\u7F6E\u9875\u5165\u53E3\u8DF3\u8FC7\uFF1A', error);
}
var lastFocusAt = 0;
function withFade(fn) {
  if (typeof document.startViewTransition === "function") {
    try {
      document.startViewTransition(fn);
      return;
    } catch {
    }
  }
  fn();
}
function apply(ctx) {
  teardown();
  setHostContext(ctx);
  try {
    lastFocusAt = document.hasFocus() ? Date.now() : lastFocusAt;
    window.addEventListener("focus", () => {
      lastFocusAt = Date.now();
    });
  } catch {
  }
  track(installWidgetStyle());
  const theme = ctx.get("theme");
  if (theme === null || theme === void 0 || typeof theme.overrideTokens !== "function") {
    console.warn("[dsh-workbuddy-theme] \u5BBF\u4E3B\u6CA1\u6709\u63D0\u4F9B theme \u670D\u52A1\uFF0C\u4E3B\u9898\u672A\u542F\u7528");
    return teardown;
  }
  const handles = { tokens: () => {
  }, structure: () => {
  }, skin: () => {
  } };
  ON_SWITCH.call = (next) => {
    withFade(() => {
      writeEnabled(next);
      handles.structure();
      handles.tokens();
      handles.skin();
      handles.structure = () => {
      };
      handles.tokens = () => {
      };
      handles.skin = () => {
      };
      applyTheme();
      applyCodehlGate();
      applySurfaceGate();
      applyMotionGate();
      applyIconsGate();
      applyKunGifGate();
      applyDividerGate();
      applyHistoryNavGate();
      applyLiveReasoningGate();
      applyNoWorkspaceGate();
      applyContextCardGate();
      applyModelSwitchGate();
      applyAutomationCardsGate();
      applyNavDockGate();
      applyNavDockLightGate();
      applyWorkspaceAppearanceGate();
      notifyGate();
    });
  };
  REAPPLY.call = (opts = {}) => {
    if (!isEnabled()) return;
    const reapply = () => {
      handles.tokens();
      handles.tokens = () => {
      };
      handles.tokens = theme.overrideTokens(SOURCE, buildTokens());
      document.documentElement.setAttribute("data-dsh-wb-density", densityChoice());
      handles.skin();
      handles.skin = installSkinStyle();
    };
    if (opts.fade === false) reapply();
    else withFade(reapply);
  };
  const checkFontAfterApply = (attempt) => {
    ensureFont().then((result) => {
      if (!isEnabled() || !bundledFontEnabled()) return;
      if (result.ok) {
        installFontFace();
        verifyFontFace().then((check) => {
          if (!isEnabled() || !bundledFontEnabled() || check.ok) return;
          console.info("[dsh-workbuddy-theme] \u5B57\u4F53\u52A0\u8F7D\u5931\u8D25\uFF1A", check.reason, document.fonts?.status);
          writeBundledFont(false, fontFailureText(check.reason));
          removeFontFace();
          REAPPLY.call();
        });
        return;
      }
      if (result.reason === "unavailable" && attempt < 1) {
        const timer = setTimeout(() => checkFontAfterApply(attempt + 1), 3e3);
        track(() => clearTimeout(timer));
        return;
      }
      writeBundledFont(false, fontFailureText(result.reason));
      REAPPLY.call();
    });
  };
  const applyTheme = () => {
    if (!isEnabled()) return;
    handles.tokens = theme.overrideTokens(SOURCE, buildTokens());
    handles.structure = installStructure();
    handles.skin = installSkinStyle();
    document.documentElement.setAttribute("data-dsh-wb-density", densityChoice());
    if (bundledFontEnabled()) checkFontAfterApply(0);
  };
  track(() => handles.structure());
  track(() => handles.tokens());
  track(() => handles.skin());
  applyCodehlGate();
  applySurfaceGate();
  applyMotionGate();
  applyIconsGate();
  applyKunGifGate();
  applyDividerGate();
  applyHistoryNavGate();
  applyLiveReasoningGate();
  applyNoWorkspaceGate();
  applyContextCardGate();
  applyModelSwitchGate();
  applyAutomationCardsGate();
  applyNavDockGate();
  applyNavDockLightGate();
  applyWorkspaceAppearanceGate();
  applyTheme();
  track(installTerminalCopyHooks());
  track(installThinkingHooks());
  track(installModelSwitchHooks());
  track(installAutomationCards());
  track(installNavDock());
  track(installNavDockLight());
  track(installWorkspaceAppearance());
  track(installScheduleSessionPins());
  track(installMenuEntryHooks());
  track(installScrollShade());
  const slots = ctx.get("slots");
  const note = (msg) => console.info("[dsh-workbuddy-theme] " + msg);
  try {
    const stale = document.getElementById("dsh-wb-diag");
    if (stale !== null && stale !== void 0) stale.remove();
  } catch {
  }
  const registerRow = () => {
    const off = slots.inject("settings.general.item", () => slots.register({
      name: "settings.general.item",
      id: ROW_ID,
      order: 9.5,
      label: LABEL
    }, makeRow(React)));
    note("\u8BBE\u7F6E\u884C\u5DF2\u6302\u5230 settings.general.item");
    return off;
  };
  if (React === null || React === void 0 || slots === null || slots === void 0) {
    note("\u5BBF\u4E3B\u672A\u63D0\u4F9B slots/react\uFF0C\u8BBE\u7F6E\u9875\u5165\u53E3\u8DF3\u8FC7\uFF08\u4E3B\u9898\u4ECD\u7136\u751F\u6548\uFF09");
    return teardown;
  }
  track(registerRow());
  track(registerSurfaces(slots, React, note));
  track(installLiveReasoning(slots, React));
  track(installNoWorkspacePicker(ctx, React));
  track(installHistoryNav());
  track(installRecentSessions(ctx, React));
  return teardown;
}
var inject = ["theme", "slots", "remote", "sessions", "uiWorkspace", "workspaces", "conversation"];
    return module.exports
  },
})
