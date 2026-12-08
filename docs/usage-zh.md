# premium-landing-style

一个让你在 30 分钟内做出「像 Raycast / Framer / Mercury / Rauno 官网」的落地页技能。
它不生成图片，也不依赖构建工具——输出是**一个可直接打开的单文件 HTML**，动效用自带的运行时实现。

## 30 秒上手

1. 从 `references/` 里选一套风格（`raycast.md` / `framer.md` / `mercury.md` / `rauno.md`），照着它的 tokens 写 `<html data-style="...">`。
2. 加动效钩子：标题 `data-plm-split`、段落 `data-plm-reveal`、主 CTA `data-plm-magnet="0.3"`、卡片 `data-plm-tilt="4"`、首屏 `data-plm-fade-at="0.3"`。
3. 引三个文件：`assets/motion.css` + `assets/motion.js`（必需）；要微交互再加 `micro.css` + `micro.js`；要背景氛围加 `bg-motion.css` + `bg-motion.js`。
4. 跑 `node scripts/check-density.mjs index.html`，把文字压到预算内再交付。

## 文件地图

| 文件 | 作用 |
|---|---|
| `SKILL.md` | 主流程：风格路由、结构骨架、动效清单、文字预算、自检与坑 |
| `references/style-*.md` | 四套设计语言（颜色、字体、间距、组件、手写批注等） |
| `references/memory-points.md` | 每套风格 1 个非模板记忆点（键帽 / 巨型词 / 批注 / 记号） |
| `references/visual-first.md` | 少字优先：字数配给、卡片上限、禁 AI 腔的文案写法 |
| `references/content-blocks.md` | 可复用的文案块与结构模板 |
| `references/assets.md` | 字体、图标、视频、截图的获取与授权注意 |
| `references/verification.md` | 验证清单与探针写法 |
| `assets/motion.js` | 动效运行时：reveal、split、count、marquee、scrub、parallax、pin、magnet、tilt、cursor、smooth、fade-at（弹簧缓动） |
| `assets/micro.js` | 微交互：下拉菜单、hover 标签、spotlight、磁吸/倾斜的另一种实现 |
| `assets/bg-motion.js` | 背景柔光 + 颗粒层（30fps 封顶、reduce 静帧） |
| `assets/particles.js` | WebGL 粒子流光（可选资产级动效） |
| `assets/tokens-*.css` | 四套风格的 CSS 变量，直接 import |
| `scripts/check-density.mjs` | 文字密度硬门（词/汉字/卡片/按钮/禁词），支持 `--json` |
| `scripts/run-evals.mjs` | 把 `evals/evals.json` 的 4 条提示词跑一遍，输出 PASS/FAIL |

## 文字预算（硬门）

- 全页 ≤ 250 词 / 400 汉字；每段 ≤ 40 词
- 卡片 ≤ 3；导航 ≤ 6 项；按钮文案 ≤ 4 字
- 禁词：赋能、一站式、无缝衔接、极致体验、颠覆、数字化转型、领先的解决方案、Lorem ipsum

## eval

```bash
node scripts/run-evals.mjs ../rauno-demo ../micro-demo
```

按 `data-style` 匹配 `evals/evals.json` 里对应的 contract，跑密度检查并输出 `PASS/FAIL + 计数`；有一条 FAIL 就退出码 1。

## 兼容与限制

- 动效运行时零依赖、原生 JS；`prefers-reduced-motion` 下自动降级为静帧/直接显示。
- 磁吸/倾斜/光标环用欠阻尼弹簧逐帧收敛（`springStep`，`c≈20` 时约 1.5% 回弹），比 `lerp` 有重量感；想更硬就把 `c` 调大。
- `motion.js` 与 `micro.js` 都实现了一套磁吸/倾斜；同一页面建议只引其中一套，或确认没有元素同时挂两种实现，避免 transform 互相覆盖。
- 视频 scrub 需要 `muted playsinline preload="metadata"`，低端设备建议提供 `<picture>` 降级。
- 这套东西保证「结构、排版、密度、动效词汇」到位，不保证像素级复刻：原站依赖的定制字体、3D 资产、视频素材需要你替换成自己的。
