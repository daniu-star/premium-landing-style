---
name: premium-landing-style
description: 企业官网级落地页的「风格路由器 + 动效运行时 + 文字配给器」。内置四套从真实站点逆向出的设计语言（Raycast 近黑精密 / Framer 纯黑大字 / Mercury 暖白编辑 / Rauno 中性微交互），每套带 1 个非模板记忆点（键帽 / 越界巨型词 / 手写批注 / 手绘记号），再用统一的 motion 运行时把动效做到位（逐字入场、滚动进度、视差、首屏让位、pin 分段叙事、磁吸按钮、3D 倾斜、无缝跑马灯、自定义光标、数字滚动），外加极慢的背景柔光/颗粒层（bg-motion，30fps、可停、reduce 静帧）与两种「资产级」动效：视频滚动 scrub 与 WebGL 粒子流光；同时强制「每屏一个主张」的文字预算（全页 ≤ 250 词 / 400 汉字、每段 ≤ 40 词、卡片 ≤ 3、按钮 ≤ 4 字），配套 scripts/check-density.mjs 与 scripts/run-evals.mjs 做硬门。只要用户提到落地页、官网、产品发布页、SaaS 首页、开发者工具页、金融科技页、个人作品集，或说出「做得高级一点」「要有设计感」「动效强一点」「背景太死」「AI 味太重」「像 Raycast / Framer / Mercury / Rauno 那样」「字太多了」「卡片太密」，就必须使用本技能；也用于把已有页面「减到只剩主张」、去密集卡片风、给暗色页面加精密感。
metadata:
  source_sites: https://www.raycast.com/ · https://www.framer.com/ · https://mercury.com/ · https://rauno.me/ · https://lusion.co/ · https://www.14islands.com/ · https://resn.co.nz/ · https://bruno-simon.com/
  captured: 2026-12-07 / 2026-12-08
  shared_runtime: assets/motion.js + assets/motion.css
  optional_modules: assets/particles.js（WebGL 点阵流光，可降级）· assets/micro.js + micro.css（悬停标签/下拉插槽/指针聚光/光标标签）
  style_tokens: assets/tokens-raycast.css · assets/tokens-framer.css · assets/tokens-mercury.css · assets/tokens-rauno.css
  style_refs: references/raycast.md · references/framer.md · references/mercury.md · references/rauno.md
  content_ref: references/content-blocks.md（9 类区块的填空骨架）
  asset_ref: references/assets.md（视频/3D 渲染/图片/字体的接法与降级）
  scout_ref: references/asset-scout.md（素材收集师 SOP：找、下、压、落地）
  review_ref: references/design-review.md（八角色评审会 → problems.md）
  review_log: references/review-2026-12-08.md（本轮评审会纪要 + 8 站点实测）
  micro_ref: references/micro-interactions.md（六个微交互 + 光标规格）
  anti_ai_ref: references/anti-ai-look.md（六感清单 + AI 味诊断表）
  text_ref: references/visual-first.md（文字预算 + 删减阶梯 + 一句话模板）
  density_tool: scripts/check-density.mjs（零依赖，词数/段落/卡片/导航/CTA 硬门）
  bg_runtime: assets/bg-motion.js + bg-motion.css（背景柔光/颗粒层，30fps、可停、reduce 静帧）
  memory_ref: references/memory-points.md（四套风格各 1 个非模板记忆点 + 禁止重复）
  eval_loop: evals/evals.json + scripts/run-evals.mjs（契约型冒烟评测，可接 CI）
  verification_ref: references/verification.md（结构/行为/感知三层探针）
---

# Premium Landing Style

一个入口，三套已验证的设计语言，一套动效运行时。

**核心主张：动效不是加糖，是版面的第二层结构。** 静态排版决定"读什么"，动效决定"按什么顺序被读到"。所以本技能的顺序永远是：**先定风格 → 再定叙事节奏 → 最后才挂动效**。

---

## 0. 先认模式（用户的提示词 → 走哪条路）

用户常甩一段很长的中文需求，先归类，再开工。四类模式，可叠加：

| 模式 | 触发词 | 交付物 | 依据文档 |
| --- | --- | --- | --- |
| **A 出稿** | 「做个落地页」「优化稿不行」「要眼前一亮」 | 单文件页面 + 自检报告 | 本文件 §1–§5 |
| **B 批判** | 「/ui-ux-pro-max」「缺呼吸感/动态感/渐变感/玻璃感/自然感」「AI 味重」 | 先按 `anti-ai-look.md` 六感清单逐条判，再改 | `references/anti-ai-look.md` |
| **C 评审会** | 「/multi-agent-ui」「/plan-design-review」「拉个会」「指出所有问题」 | `problems.md`（P0/P1/P2 + 六维打分） | `references/design-review.md` |
| **D 素材** | 「素材收集师」「下载海报/图片/视频」「体感更好」 | `assets/` 素材包 + `CREDITS.md` | `references/asset-scout.md` |

**叠加顺序（硬规则）**：C（先诊断）→ D（补素材）→ B（去 AI 味）→ A（出稿）→ 自检。
**不许**跳过 C/D 直接堆动效——这就是上一版"AI 味重"的根因。

三种"角色扮演"提示词的处理方式：
- 「顶尖 AI 产品经理 + 美术组/设计组/素材收集师/前端组/UX组/算法组/模型组/开发组」→ 走 C，8 个角色各出 5 条问题，产出 `problems.md`。
- 「专家团队严苛审查元素/文字/设计/版面/颜色/主题」→ 走 C + B，问题按 P0/P1/P2 定级，每条必须带「位置 + 现象 + 改法」。
- 「拉设计师讨论光标」「拉团队敲定方案」→ 走本文件 §2.5 + `references/micro-interactions.md`，先给方案表（3 选 1 + 理由），再实现。

---

## 1. 先选风格（不要混搭，除非明确说明理由）

| 判断线索 | 选它 | 一句话气质 |
|---|---|---|
| 开发者工具、命令行、键盘优先、黑底荧光、要"精密/工业" | **raycast** | 近黑底 + 珊瑚红高光 + 键帽与聚光 |
| 设计工具、创作工具、AI 发布页、一句强主张、要"贵/克制" | **framer** | 纯黑 + 超大紧字距标题 + 一个演示匣 |
| 金融、银行、财务 SaaS、要"可信/静奢/高级"，内容偏文字 | **mercury** | 暖白底 + 衬线标题 + 三层令牌 + 极简装饰 |
| 工具感、纸面、极简、微交互、**字必须极少** | **rauno** | 浅灰纸面 + 墨黑 + 44px 药丸 + 1px 发丝线 |

**决策树（照这个顺序问自己）**
1. 产品是"操作型"（工具/命令行/快捷键）？→ raycast
2. 产品是"主张型"（一句话价值 + 一个作品）？→ framer
3. 产品是"信任型"（钱、合规、长期关系）？→ mercury
4. 产品是"日常型/个人型"（作品集、写作、小工具），且**希望每屏只有一句话**？→ rauno
5. 以上都不像 → 用产品的主要交互形态定：**键盘 → raycast；滚动画布 → framer；表单与数字 → mercury；极简与留白 → rauno**

**允许的混搭（必须显式说明）**
- raycast 的暗色 + framer 的"一句主张"排版 = 开发者工具发布页
- mercury 的暖白 + raycast 的键帽组件 = 面向财务的桌面工具
- rauno 的纸面 + framer 的大标题 = 个人作品集（**文字仍按 rauno 的预算走**）
- 禁止：三套以上同时上。令牌一旦混用，颜色与字重层级必然打架。

风格细节（完整数值、组件配方、反模式）在：
- `references/raycast.md`
- `references/framer.md`
- `references/mercury.md`
- `references/rauno.md`

---

## 2. 动效基线（缺一条就不算做完）

引入两个文件，HTML 上加属性即可，零依赖、零构建：

```html
<link rel="stylesheet" href="assets/motion.css">
<link rel="stylesheet" href="assets/tokens-raycast.css">   <!-- 按风格选一个 -->
<script src="assets/motion.js" defer></script>
```

**必须有的 5 条**

| 动作 | 写法 | 为什么必须有 |
|---|---|---|
| 逐字入场 | `data-plm-split` 或 `data-plm-reveal` | 标题是首个信息，必须"被读出来"而不是"刷出来" |
| 滚动进度 | 自动写 `--plm-scroll` | 顶部 2px 进度条 = 用户知道还剩多少 |
| 视差 | `data-plm-parallax="0.16"` | 单层平面最显廉价；0.1~0.2 的位移就够 |
| 首屏让位 | `data-plm-fade-at="0.3"` | 首屏滚过 60% 视口后淡出 24px 上移——让正文第一句接管焦点 |
| 磁吸 | `data-plm-magnet="0.35"`（只给主 CTA） | 主按钮"会看你"是最低成本的高级感 |
| 自定义光标 | `data-plm-cursor` + `.plm-cursor__dot/__ring` | 全站光标形态统一 = 品牌细节 |

**升级 4 条（按屏数选）**

| 动作 | 写法 | 适用 |
|---|---|---|
| pin 分段叙事 | `data-plm-pin` + `.plm-sticky` + `.plm-panel` | ≥4 屏、要讲流程 |
| 3D 倾斜 | `data-plm-tilt`（自动写 `--mx/--my` 给光斑） | 卡片/截图墙 |
| 无缝跑马灯 | `data-plm-marquee="26"` + `[data-plm-marquee-track]` | 客户 logo、标签、技术栈 |
| 数字滚动 | `data-plm-count="12800"` | 指标、规模、版本 |

**资产级动效（有真素材才用，缺素材按 `references/assets.md` 降级）**

| 动作 | 写法 | 前置条件 |
|---|---|---|
| 视频滚动 scrub | `<video data-plm-scrub muted playsinline preload="auto">`，写 `--scrub` | 2–4s 循环视频 + poster；section 高 `140~200vh` |
| WebGL 粒子/流光 | `<canvas data-plm-particles>` + `assets/particles.js` | 暗色首屏；无 WebGL 自动降级为静态渐变 |

**动效节奏（这是"高级感"的真正来源）**
- 入场曲线统一 `cubic-bezier(.22,1,.36,1)`，时长 `0.62s~0.82s`；**不要**用 `ease`/`ease-in-out`
- 逐字错峰 `26ms`；同屏超过 24 个字就改用整块入场，否则像打字机故障
- 视差系数 `0.10~0.20`；超过 0.3 会晕
- 磁吸强度 `0.2~0.5`；超过 0.6 按钮会"跑"
- pin 段数 ≤ 4；每段停留 ≈ 1 屏

---

## 2.5 贴近感微交互（六个，按需挂，规格见 `references/micro-interactions.md`）

引入：`micro.css` + `micro.js`（可与 motion.js 并存，不要给同一元素同时挂 tilt 与 spotlight）。

| 效果 | 写法 | 关键参数 |
| --- | --- | --- |
| 悬停标签 | `data-plm-label` + 子元素 `.plm-tag` | 进入即显，200ms 淡出 |
| 下拉/折叠 | `data-plm-menu` + `[data-plm-menu-trigger]` + `.plm-menu` | **移开 1000ms 才收起**，重入取消计时 |
| 指针聚光 | `data-plm-spotlight` | 只写 `--sx/--sy`，亮面 ≤ 10% 白 |
| 滚动渐显 | `data-plm-reveal` / `data-plm-split` | 位移 12px，0.62–0.82s，一次性 |
| 倾斜卡片 | `data-plm-tilt="4"` | **4deg 是高级上限**，>6 变玩具 |
| 磁吸按钮 | `data-plm-magnet="0.3"` | 0.2–0.4，位移 ≤14px |

**光标方案（结论：一点一环，不做图形）**：默认 6px 实心点 + 34px 描边环；可点击 → 环 54px、点隐去；带 `data-plm-cursor-label="查看详情"` 的元素 → 环上方浮出文字；触屏全禁用。设计理由与备选方案见 `references/micro-interactions.md` §7。

---

## 2.6 文字配给（比动效更重要的硬门）

> 差评里 80% 的「AI 味」不是配色，是**字太多、卡太密**。完整规范见 `references/visual-first.md`，这里给可执行的部分。

**上限表（超了必须删）**

| 位置 | 上限 |
| --- | --- |
| 首屏 | ≤ 8 个词 / ≤ 24 汉字（一行主标 + 一行副标 + 一个 CTA） |
| 每个 section 正文 | 最多 1 段，≤ 40 词 / ≤ 80 汉字 |
| 全页可见文字 | 英文 ≤ 250 词 / 中文 ≤ 400 字 |
| 卡片 | ≤ 3 张，每张 ≤ 12 个词 |
| 导航 | ≤ 6 项 |
| 按钮 | ≤ 4 个汉字 / ≤ 2 个词 |
| 标签/列表 | ≤ 5 条，每条 ≤ 4 个词 |

**三条铁律**
1. 一屏一个主张——同屏两个重点 = 零个重点。
2. 能用图/动效/数字说清的，不用句子；句子只补图说不清的那半句。
3. 留白是内容。没有素材时宁可用留白与排版，**不要造"假窗口 / 假仪表盘 / 4 个渐变圆"**。

**删减阶梯（从上往下试）**：删形容词 → 删副标题 → 删卡片 → 删整节 → 把剩下的句子换成一个**数字 / 专名 / 时间**（"服务 128 家团队，平均上线 6 周" 而不是 "帮助众多企业增长"）。

**一句话首屏（改名词即可）**

| 模板 | 例 |
| --- | --- |
| 动词 + 名词 | **Ship faster.** 把想法变成可用的界面。 |
| 名词 + 限定 | **Design, engineered.** 为 AI 产品做界面。 |
| 反常识一句 | **No settings.** 打开就是成品。 |
| 数字 + 结果 | **6 周上线。** 从空白到可演示。 |
| 主语 + 承诺 | **你的产品，值得被认真做一次。** |

**硬检查（交付前必跑）**
```bash
node scripts/check-density.mjs path/to/index.html
```
- P0（退出码 1）：全页词数/汉字超限、卡片 > 3
- P1：段落 > 40 词、导航 > 6、按钮 > 4 字
- 任何 WARN 都要在交付说明里写清"为什么保留"，否则按 P0 处理

**反 AI 味禁词**：赋能、一站式、无缝、极致、重新定义、未来已来、开启新篇章、让 X 更简单、不止于 X；禁三连排比；禁 emoji 当图标；禁 12px 以下灰字。

---

## 3. 性能与可访问性（硬门）

- 只允许**一条**主 rAF 循环；滚动/指针事件必须 `{passive:true}`，且回调里只写变量、不读布局
- 位移/透明度用 `transform` + `opacity`，禁止动画 `top/left/width/height`
- `will-change` 只加在真正动的元素上，同屏不超过 12 个
- `prefers-reduced-motion: reduce` 时：所有入场立即完成、视差归零、pin 退化为普通流
- 自定义光标只对 `(pointer: fine)` 生效；触屏必须完全禁用
- 键盘可用：焦点可见、`Tab` 顺序与视觉顺序一致；不能因为 `cursor:none` 让焦点丢失
- 不做 `transform` 劫持式整页平滑滚动（会毁掉 `position:sticky` 与读屏）。需要时只用 `data-plm-smooth` 的滚轮拦截版

---

## 4. 版面骨架（三套通用）

```
导航（fixed 胶囊 / 顶部条）
Hero      标题 + 副标 + 主 CTA + 一个"证据"（截图/演示匣/实拍）
Proof     客户 logo 跑马灯 或 指标数字
Feature   3 张卡（或 pin 分段叙事）
Detail    一个大号产品截图 / 假窗口
CTA       一句主张 + 按钮
Footer    四列 + 法务 + 状态点
```

段距：raycast `224px`、framer `120px`、mercury `clamp(72px,9vw,144px)`；移动端一律降到 `56~112px`。

### 4.1 内容骨架：先填满，再谈动效

骨架只决定"哪里放什么"，**空壳页面再好的动效也救不回来**。填什么、每段几个字、
用什么语气，见 `references/content-blocks.md`（9 类区块的填空模板 + 三档语气）。

三条硬规则：
1. 每段只讲一件事；讲两件就拆成两段。
2. 只读所有 `h2`，能否连成完整叙事？连不成就是标题没写对。
3. 全页至少 3 处**具体数字或专有名词**（版本号、延迟、口径）；一处都没有就是空话。

### 4.2 资产位：哪些必须有真素材

素材的接法与降级见 `references/assets.md`。一句话原则：
**3D 渲染、实拍视频、定制字体不可凭空生成，缺了就降级，不要用 CSS 假装主体。**

| 资产 | 有素材 | 缺素材 |
| --- | --- | --- |
| 视频（scrub） | `data-plm-scrub` + poster + 2–4s 循环 | 去钩子，用静帧 + 渐变压暗 |
| 3D 渲染图 | `mask-image` 打光 + 8–12% 透明边距 | 只用 2–3 层径向渐变做"氛围光" |
| 产品截图 | 优先真实界面截图 | 没有就别造"假窗口"，改用数字/日志等结构化内容 |
| 定制字体 | 授权文件 + `font-display:swap` | Google Fonts 回退（Inter / Instrument Serif / JetBrains Mono） |

### 4.3 可选 WebGL 层（暗色首屏专用）

```html
<canvas data-plm-particles></canvas>
<script src="assets/particles.js" defer></script>
```

- 调色走 CSS 变量：`--plm-particles-a` / `-b` / `-alpha` / `-size`
- 无 WebGL → 自动挂 `.plm-no-webgl`，由 `motion.css` 画静态径向渐变兜底
- `prefers-reduced-motion` → 只画一帧静止画面
- 浅色底**不要**用这一层，改用 SVG `feTurbulence` 细噪点
- 自检：`window.__plmParticles.ok` 为 `true` 且 `frames` 在增长

### 4.4 背景动效层（2026-12 新增，默认开）

纯色背景是最容易露怯的一刀。用一层**极慢、极淡**的柔光 + 颗粒给页面"呼吸"，视觉强度控制在 3–6% 不透明度，滚动时不抢读。

```html
<link rel="stylesheet" href="assets/bg-motion.css">
<canvas data-plm-bg data-plm-bg-tone="neutral" data-plm-bg-strength="0.85" aria-hidden="true"></canvas>
<script src="assets/bg-motion.js" defer></script>
```

- `tone`：`neutral`（浅色纸面）/ `dark`（暗色首屏）/ `warm`（暖白）/ `cool`（冷调）
- `strength`：0.4（几乎看不见）~ 1.2（明显），**首屏文字多时往下压**
- 30fps 封顶、`visibilitychange` 与 IntersectionObserver 双重暂停；`reduce` 下只画静帧
- 页面内容容器必须是**透明底**，否则会把背景层盖死；暗色页要设 `--plm-bg-base`
- 自检：同一位置隔 500ms 取两次 `getImageData`，像素值应不同；`reduce` 下两次应相同

---

## 5. 交付自检（逐条打勾，缺一不可）

- [ ] 风格与产品气质一致，且**没有**混用第二套令牌
- [ ] 5 条动效基线全部到位，且能在 DevTools 里看到 `--plm-scroll` 变化
- [ ] 首屏不空白（无头环境也要有兜底）
- [ ] 60fps：滚动时 Performance 面板无长任务 > 50ms
- [ ] `reduce` 模式下页面完整可读
- [ ] 触屏（390px）无横向滚动、无 hover-only 信息
- [ ] 控制台 0 报错、0 404（字体/图片）
- [ ] 珊瑚红/强调色**全站文字不超过 3 处**
- [ ] 所有锚点可跳转、被固定顶栏遮住时用 `scroll-margin-top`
- [ ] 有 scrub 段时：视频静音、`duration > 0`、`--scrub` 随滚动 0→1
- [ ] 有粒子层时：`window.__plmParticles.ok === true` 且 `frames` 在增长（或已降级为 `.plm-no-webgl`）
- [ ] 背景层：[ ] 已挂 `canvas[data-plm-bg]`；[ ] 内容容器是透明底（背景可见）；[ ] 隔 500ms 两次采样像素不同；[ ] `reduce` 下退化成静帧
- [ ] 记忆点：[ ] 全页只出现 **1 个**（键帽 / 巨型词 / 手写批注 / 手绘记号），且在首屏可见
- [ ] 有微交互时：标签 `.is-hover` 生效、菜单移开 900ms 仍开 / 1300ms 关闭、聚光 `--sx/--sy` 在动、倾斜 ≤4.6deg、磁吸 ≤14px
- [ ] 光标：`is-link` / `is-label` 状态正确；`(pointer:coarse)` 下 `.plm-cursor` 不创建
- [ ] 过了 `references/anti-ai-look.md` 第 7 节诊断表（命中 ≥3 项就返工）
- [ ] 评审类需求先出了 `problems.md`（P0 改完再谈打磨）
- [ ] 已做一次感知比对：成品截图与参考截图并排看，而不是只看探针数字

---

## 6. 反模式（出现即返工）

- 霓虹渐变按钮 + 玻璃拟态 + 大圆角 + 阴影三层叠：不是高级，是 2021
- 每段都做滚动动画：动效必须有**信息差**，否则只是噪音
- 用 `setTimeout` 串动画而不是一条 rAF
- 用 `transform: translateY` 做"假滚动"，破坏 sticky 与锚点
- 标题里塞满 emoji 与感叹号
- 中文文案用英文间距（`letter-spacing` 大于 `0.02em` 会散架）
- 把三套风格的元素各取一点"融合"——令牌会打架
- 首屏塞 3 行以上文案，或副标题把主标说第二遍（一屏一个主张）
- 能力区 4–6 张卡片平铺（>3 张就是功能罗列；改成 1 张大图 + 3 个动词，或 3 张卡 + 1 个数字）
- 12px 以下灰字、每句话都配一个"小标签"（碎字 = AI 味）
- 全页可见词 > 250（英文）/ 400（中文）——先跑 `node scripts/check-density.mjs index.html`，P0 不通过不许交付
- 背景纯色、无任何纵深或颗粒（2026 年最明显的"模板感"来源之一）；或背景层被内容的不透明白底盖死
- 记忆点缺失，或一条页面里塞两套记忆点（键帽 + 手写体同时出现 = 噪音）
- 用"赋能 / 一站式 / 无缝 / 极致 / 重新定义"解释价值——这些词出现即删

---

## 7. 快速开始（30 秒）

0. 先跑 `node scripts/check-density.mjs index.html`（没有文件时先写骨架再跑）——P0 不过不往下做
1. 选风格 → 引入 `tokens-*.css` + `motion.css` + `motion.js` + `bg-motion.css/js`（背景层，默认开）；要微交互再加 `micro.css` + `micro.js`
2. 给页面选 1 个记忆点（`references/memory-points.md`）：raycast 键帽 / framer 巨型词 / mercury 手写批注 / rauno 手绘记号
3. 套第 4 节的骨架
4. 给标题 `data-plm-split`、给段落 `data-plm-reveal`、给主 CTA `data-plm-magnet="0.3"`、给卡片 `data-plm-tilt="4"`、给首屏 `data-plm-fade-at="0.3"`
5. 需要流程叙事就加 `data-plm-pin`，需要社会证明就加 `data-plm-marquee`
6. 有真视频/真截图就加 `data-plm-scrub` 与 `canvas[data-plm-particles]`；没有就按 4.2 降级
7. 导航/折叠加 `data-plm-menu`，卡片加 `data-plm-spotlight`、`data-plm-label`
8. 按 `references/content-blocks.md` 把每段填满；先过 `anti-ai-look.md` 六感清单，再跑第 5 节自检
9. 交付前跑 `node scripts/run-evals.mjs <demo-dir>`（契约型回归，见 §9.3）

**如果用户甩来的是评审类长提示词**：不要直接改代码。先按 §0 归到 C/B 模式，输出 `problems.md`（`references/design-review.md`），拿到 P0 清单再动手。

---

## 8. 已经踩过的坑（照做能省一轮返工）

这些都是用无头 Chrome + CDP 逐项探针实测出来的，不是推测。

1. **pin 段落同一时刻只能显示一段。**
   用"连续透明度"（`local = prog*N-k`）会让相邻两段同时半透明地叠在一起，字压字。
   正确做法是取当前段落索引 `active = Math.min(N-1, Math.floor(prog*N))`，非当前段 `opacity:0`，淡入淡出交给 CSS `transition`。
2. **同一元素不要同时挂 `data-plm-parallax` 和 `data-plm-tilt`。**
   两者都写 inline `transform`，后写的会覆盖前一个（实测倾斜元素只剩 `translate3d`）。要叠加就拆成父子两层。
3. **首屏文案列与演示匣必须共用同一个 `max-width`。**
   实测文案列 940px 居中、演示匣 1200px 居中时，左边界差 130px，一眼就"没对齐"。都设 1200px 才只有一个左对齐基准。
4. **`html{scroll-behavior:smooth}` 会让程序化 `scrollIntoView` 在自动化里"没走完"。**
   验证脚本统一用 `window.scrollTo({top,behavior:'instant'})`，否则量到的位置和截图全是中间态（实测差 800px）。
5. **磁吸、倾斜、光标环必须逐帧收敛，不能只在 `pointermove` 里插一次。**
   鼠标停住后元素会卡在半路；硬切换又没有重量感。现在统一用 `springStep(pos, vel, target, k, c, dt)`（欠阻尼弹簧，`c≈20` 时约 1.5% 回弹），每帧推进并只在差值 >0.01 时写样式。
6. **容器上的 `mask-image` 渐变救不了"被视口截断"的观感。**
   遮罩作用在元素自身高度上，元素底部在视口之外时完全看不见。露出比例只能靠"上边距 + 高度"控制。
7. **指针监听绑 `window` 并换算文档坐标，不要绑在被内容盖住的 canvas/容器上。**
   背景层常是 `z-index:-1`，指针事件根本到不了它；绑 window 再减去容器偏移才稳。
8. **数字滚动要向下找子元素。**
   `data-plm-count` 现已由 `initCounters()` 独立观察，不必挂在 reveal 容器上；若挂在容器内也可，回调里用 `dataset.plmCounted` 去重，避免二次计数。
9. **中文断行会拆词。**
   "真实代码"被拆成"真/实"是 CJK 正常断行；想避免就在该段用 `text-wrap:pretty` 并把行宽卡在 52–56ch。
10. **别在 motion.js 的注释里写 `</script>`。**
    内联进 HTML 时浏览器会在注释处提前闭合脚本，整段 JS 变成文本（实测报 `SyntaxError: Invalid or unexpected token`）。文档里写 `<script src="motion.js" defer>` 即可，不要带闭合标签。
11. **scrub 视频必须静音 + `playsinline` + `preload="auto"`，且只在 `loadedmetadata` 之后测量。**
    `duration` 未就绪时算出来的 `currentTime` 全是 0；另外每帧 seek 会解码风暴，实测按 1/30s 阈值节流后 CPU 才正常。
12. **WebGL 粒子 canvas 必须显式给尺寸。**
    `clientWidth=0` 时 `gl.viewport` 为 0，画出来是全黑；要么给父容器高度，要么给 canvas 设 `width/height` 属性。
13. **`data-plm-scrub` 所在容器高度决定灵敏度。**
    `100vh` 的容器几乎 scrub 不动（总行程 = 高 − 视口 = 0）；至少 `140vh`，推荐 `180vh`。
14. **下拉菜单必须绑在容器上，并把关闭计时器存在元素闭包里。**
    绑在按钮上，指针从按钮移向面板的途中就触发 `pointerleave`，"滑不动"。关闭要用 `setTimeout(1000)` + `clearTimeout`，重入时取消，不能靠 CSS `:hover`（无法做 1s 延迟且面板会闪）。
15. **倾斜角度按属性读，不要写死。**
    同一套卡片墙里，主卡 4deg、小卡 2deg 是常态；写死 12/14deg 会立刻变"网页玩具"。默认值给 4，超过 6 一律返工。
16. **指针聚光用 `::after` + CSS 变量，不要每个卡片塞一个跟随 DOM。**
    20 张卡 × 一个跟随 div，滚动时合成层爆炸；`--sx/--sy` + `radial-gradient` 是零布局成本方案，且能随 `border-radius` 自动裁切。

## 9. 实测数据（1440×900，作为基线）

| 项 | 实测 |
| --- | --- |
| 逐字入场 | 26 个字符 span，逐字错峰 |
| 全局滚动进度 | `--plm-scroll` 0 → 0.94 连续 |
| pin 分段 | 4 段，`--p` 0 → 1，同一时刻仅 1 段可见 |
| 磁吸 | CTA 位移 8.75px / -5.57px（指针偏 24px） |
| 3D 倾斜 | `matrix3d` 旋转，`--mx` 随指针 |
| 跑马灯 | 420ms 位移 14.7px，无缝 |
| 数字滚动 | 12,800 / 96 / 3.4 终值精确 |
| 视差 | 首屏 4.4px → 能力区 28.8px |
| 悬停标签 | `.is-hover` 后 `.plm-tag` opacity 1，移开即消失 |
| 下拉菜单 | 悬停即开；移开 900ms 仍开、1350ms 关闭（1s 延迟生效） |
| 指针聚光 | `--sx/--sy` 随指针写值（264.2px / 202.5px），`.is-lit` 亮面 opacity 1 |
| 倾斜卡片 | 4deg 上限实测 rotateX -1.14° / rotateY 1.22°，离开回 0.06° |
| 磁吸 | 指针偏 22px 时位移 6.55px / 2.38px（不超 14px 上限） |
| 光标标签 | `is-label` 生效，标签文本「开始 →」；移开复位 |
| 微交互降级 | reduce：光标不创建、标签仍可读、菜单仍可用、倾斜归零 |
| 视频 scrub | `--scrub` 0.20 / 0.50 / 0.85 ↔ `currentTime` 0.49 / 1.23 / 2.10（片长 2.52s） |
| WebGL 粒子 | 120 点、60fps（800ms 内 frames 44→92）、无 WebGL 自动降级 |
| 降级 | `prefers-reduced-motion` 下 4 段全可见、光标关闭、pin 取消、粒子只画一帧 |
| 控制台 | 0 异常 0 错误 |

### 9.1 文字密度基线（2026-12-08 实测，`scripts/check-density.mjs` 同口径）

| 站点 | 首屏可见词 | 技术栈 | 备注 |
| --- | --- | --- | --- |
| bruno-simon.com | 0 | Three.js 全屏 | 0 文字，全交互 |
| resn.co.nz | 3 | OGL + 2 canvas | 文字近乎为零 |
| activetheory.net | 5（门禁页） | OGL | 浏览器门禁也是品牌 |
| rauno.me | **52** | Next.js，17 chunk，3 个自绘 SVG | 极简排版 + 微交互密度 |
| 14islands.com | 215 | Next.js + Lenis + OGL | 98px 大标题 + 平滑滚动 |
| lusion.co | 960 | Astro + Three.js + OGL | 长文案也能高级：每屏一句 |
| aristidebenoist.com | 1,327 | OGL + 2 canvas | 衬线 × 等宽混排 |
| igloo.inc | 0 | 单脚本 canvas | 全屏视觉 |
| dpt.co.jp | **9** | 零 JS 静态页 | 9 个词也能撑住整站 |
| unseen.co | 115 | Three.js + OGL，1 canvas | 柔光场，字极少 |
| buck.co | 269 | Next + OGL + Lottie | 作品集式，图代文 |
| altcinc.com | 394 | 24 个 video | 视频墙，几乎无字 |
| hellomonday.com | 481 | GSAP + Lenis + OGL + Pixi | 衬线 80px 大标题 |
| monogrid.com | 927 | Three.js + GSAP + Lenis + OGL | 黑底 + 1 视频 + 1 canvas |

**结论**：顶级站首屏词数中位数 **≈ 5–52**，极端能压到 9；本技能自带的样例页一屏 80–160 词，**高出 2–3 倍**——这是"AI 味"的最大单一来源。交付前必须跑到 `check-density.mjs` 的 PASS 或 WARN。另：文字极少的站，视觉密度全靠**运动背景**（WebGL/canvas/video）补——这正是 4.4 背景层和 §2 动效基线存在的原因。

### 9.2 密度检查实测

| 页面 | words | cjk | cards | verdict |
| --- | --- | --- | --- | --- |
| `premium-demo/index.html` | 161 | 688 | 7 | **FAIL** — P0：中文 688 > 400、卡片 7 > 3；P1：CTA 6 字 > 4 |
| `micro-demo/index.html` | 50 | 178 | 3 | **PASS**（1 条 WARN：段落 5 > 区块 4） |

### 9.3 契约型评测（2026-12-08 建立，`scripts/run-evals.mjs`）

`evals/evals.json` 定义 4 条提示词（Raycast / rauno / Mercury / Framer），每条带硬约束；runner 对 demo 目录逐项检查文字预算、`data-style` 声明、动效钩子、禁词与背景层。首次跑三个自带样例：

| demo | 结果 | 原因 |
| --- | --- | --- |
| `rauno-demo` | **PASS** | words 34 / cjk 100 / cards 3 / cta 2，背景层与记忆点齐全 |
| `micro-demo` | FAIL | 缺 `data-style` 声明（密度本身 PASS） |
| `premium-demo` | **FAIL** | cjk 688 / cards 7 / cta 6，且缺 `data-style` |

注意：这是**契约冒烟**，不是审美评测；模型生成质量需用 subagent 按 evals 跑完后人工比对参考站。 |