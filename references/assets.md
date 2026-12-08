# 资产位约定：哪些必须有真素材，哪些可以用 CSS 假装

技能能做的：版式、字阶、色板、几何、动效编排。
技能**不能**做的：凭空生成可信的 3D 渲染、实拍视频、定制字体。
下面每类资产都给了「有真素材怎么接」「没有怎么降级」两条路，不要含糊过去。

---

## 1. 视频（Mercury 式滚动 scrub）

**规格**：短循环 2–4 秒，960×540 或 1280×720 即可，H.264 mp4 + webm 各一份，
单文件 ≤ 2MB，关键帧密集（`-g 12`），必须**静音**（`muted` + `playsinline`）。

```html
<section class="plm-scrub" style="height:180vh">
  <div class="plm-sticky" style="top:0;height:100vh">
    <video data-plm-scrub muted playsinline preload="auto"
           poster="assets/hero-poster.jpg">
      <source src="assets/hero-scrub.webm" type="video/webm">
      <source src="assets/hero-scrub.mp4" type="video/mp4">
    </video>
  </div>
</section>
```

- 没有视频 → 用 `poster` + CSS 渐变叠加，并把 `data-plm-scrub` 去掉（避免空 seek）。
- 没有 poster → 用一张 2:1 的静帧图 + `linear-gradient` 压低对比，仍不要留纯黑。
- 注意：scrub 依赖 `duration`，`loadedmetadata` 后运行时才会测量；section 高度决定灵敏度
  （`100vh` 段 = 几乎不scrub，`180vh` 段 = 有足够行程）。
- iOS Safari 上首帧需要一次 `video.play().then(()=>pause())` 解锁，本技能不含该补丁，
  由使用者按需加。

## 2. 3D 渲染图（Raycast 的丝带、Framer 的材质球）

- 有图：PNG/WebP，边缘留 8–12% 透明边距，1x 就行（配 `mask-image` 打光）。
- 没有图：**不要**用 CSS 造"伪 3D 扭曲体"——最多用 2–3 层 `radial-gradient` + `blur(20px)`
  做体积光，并明确这是氛围层，不是主体。
- 打光的通用做法：`mask-image: radial-gradient(95% 70% at 17% 48%, #d9d9d9 17%, transparent 84%)`。

## 3. 图片与截图

- 演示产品时优先用**真实界面截图**（哪怕自己截图后裁一裁），比纯 CSS 造界面可信 10 倍。
- 需要 9:16 / 3:2 等比例时写进 `aspect-ratio`，别用固定 px。
- 暗色站点用 `brightness(.9) contrast(1.05)` 压一下，避免截图发灰。

## 4. 字体

- 优先系统栈 + Google Fonts 回退（`Inter` / `Instrument Serif` / `JetBrains Mono`）。
- 想要原站的定制字（GT Walsheim、Arcadia、Söhne）→ 需要授权文件，技能只写占位
  `--font-display: "GT Walsheim", Inter, system-ui, sans-serif`，缺字时自动回退。
- 中文务必配 `Noto Sans SC` 或 `PingFang SC`，避免"英文字重正常、中文偏瘦"。

## 5. 图标

- 统一 1.5px 线宽、24px 网格、同一套风格（不要混 outline 与 filled）。
- 数量少时直接内联 SVG（省请求，也和文字同一颜色变量）。

## 6. 粒子/流光

- 默认用 `assets/particles.js`（WebGL 点阵，零依赖）；没有 WebGL 时自动降级为静态渐变。
- 颜色来自 CSS 变量：`--plm-particles-a` / `--plm-particles-b` /
  `--plm-particles-alpha` / `--plm-particles-size`。
- 黑色底上 alpha 建议 .5–.65；浅色底不要用这层，改用细噪点（SVG feTurbulence）。

---

## 目录建议

```
site/
  index.html
  assets/
    motion.js  motion.css  particles.js  tokens.css
    hero-scrub.mp4  hero-scrub.webm  hero-poster.jpg
    render-ribbon.webp  ui-checkout.webp
```

## 硬规则

1. 缺素材就降级，不要用 CSS 假装 3D 主体。
2. 视频必须静音、`playsinline`、`preload="auto"`、有关键帧密集的编码。
3. 任何"数据"都必须是真数字或明确标注为示例，不要编造客户与统计。
4. 图片必须写 `width/height` 或 `aspect-ratio`，避免滚动抖动。
