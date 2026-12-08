# Style 4 · rauno —— 中性微交互

> 逆向自 **https://rauno.me/**（2026-12-08 实测）
> 首屏可见词 **52**，全页 **6,010px** 高、2 个 section、0 个 canvas、0 张图片、3 个自绘 SVG。
> 一句话：**它几乎没有"设计元素"，全靠排版、1px 发丝线、44px 药丸和极短的动效。**

---

## 1. 它为什么高级

| 手段 | 观察 |
| --- | --- |
| 浅灰纸面 `#ededed` | 不是纯白；纯白会显得"廉价网页"，浅灰像纸张 |
| 墨黑正文 `#1a1a1a` | 不用纯黑，纯黑对比太硬 |
| 只有四级字号 | 44 / 22 / 14 / 12，**没有第五级** |
| 字距收紧 | 标题 -0.025em，正文 -0.006em |
| 1px 发丝线 | 所有分隔都用 `#dcdcdc` 1px，不用色块 |
| 44px 药丸 | 导航、按钮统一高度，圆角 999px |
| 微交互 | hover 只动 1px / 0.92 透明度 / 下划线从 0 到 100% |
| 自绘图标 | 3 个手写 SVG，不用图标库 |

---

## 2. 色板

```css
--rauno-paper: #ededed;      /* 页面底 */
--rauno-surface: #ffffff;    /* 卡片/输入 */
--rauno-surface-2: #f5f5f5;  /* hover 底 */
--rauno-ink: #1a1a1a;        /* 主文字/主按钮 */
--rauno-ink-2: #4b4b4b;      /* 正文 */
--rauno-muted: #6b6b6b;      /* 次要 */
--rauno-line: #dcdcdc;       /* 发丝线 */
--rauno-line-strong: #c4c4c4;/* hover 线 */
```

**不要**加渐变、不要加彩色高光、不要加阴影堆叠。它靠"少"赢。

---

## 3. 字阶（只有四级）

| 用途 | 大小 | 行高 | 字距 | 字重 |
| --- | --- | --- | --- | --- |
| 页面主标 | clamp(34px, 3.4vw, 44px) | 1.08 | -0.025em | 600 |
| 区块标题 | 22px | 1.25 | -0.015em | 600 |
| 正文 | 14px | 1.6 | -0.006em | 400 |
| 眉标/注脚 | 11px | 1.5 | 0.08em | 400（等宽、大写） |

中文回退：`"PingFang SC", "Microsoft YaHei"`。**不要用衬线**——rauno 的气质是"工具"，不是"杂志"。

---

## 4. 组件配方

### 药丸导航
```html
<nav class="plm-nav">
  <a href="#" aria-current="page">Work</a>
  <a href="#">Writing</a>
  <a href="#">About</a>
</nav>
```
44px 高、白底、1px 线、12px 内边距、hover 只换底色。

### 白卡
```html
<article class="plm-card">
  <h3>Interaction</h3>
  <p>两个词就够。</p>
</article>
```
白底 + 1px 线 + 12px 圆角 + 无阴影；hover 才加极浅阴影。

### 按钮
```html
<a class="plm-btn" href="#">Contact</a>
```
44px 高、墨黑实心、白字、hover 上移 1px + 0.92 透明度。

### 下划线链接
```html
<a class="plm-link" href="#">Read more</a>
```
`background-image: linear-gradient(currentColor,currentColor)`，`background-size: 0% 1px` → hover 100%。**不要变色、不要加箭头。**

---

## 5. 版面节奏（6,010px 怎么排）

```
[ 44px 药丸导航，吸顶 ]
[ 160px 留白 ]
[ 44px 主标，1 句 ]         ← 52 词里 12 词在这
[ 48px ]
[ 14px 正文，1 段 ≤ 40 词 ]
[ 120px 留白 ]
[ 1px 发丝线 ]
[ 3 张白卡，每张 ≤ 12 词 ]
[ 120px 留白 ]
[ 11px 眉标 + 3 条链接 ]
[ 64px 页脚，1 行 ]
```

**每 600–800px 只放一个信息块**；留白占全页 55–65%。

---

## 6. 微交互（跟 skill 的 micro.js 对接）

| 效果 | rauno 里的样子 | 参数 |
| --- | --- | --- |
| 悬停标签 | 链接旁 120ms 浮出小标签 | `data-plm-label` |
| 下拉 | 移开 1s 收起 | `data-plm-menu` |
| 聚光 | 卡片上一团 8% 白光跟手 | `data-plm-spotlight` |
| 渐显 | 段落 12px 上浮，一次性 | `data-plm-reveal` |
| 倾斜 | **不用**（rauno 不做 3D 倾斜） | — |
| 磁吸 | 只给主 CTA，≤ 8px | `data-plm-magnet="0.2"` |

---

## 7. 反模式（用 rauno 就别做这些）

- ❌ 暗色底（rauno 是浅灰纸面，暗色请选 raycast）
- ❌ 大段渐变光斑（那是 framer 的语言）
- ❌ 6 张卡片（3 张是极限）
- ❌ 12px 以下灰字（用 `--muted` 而不是缩字号）
- ❌ 图标库（手写 3 个 SVG 就够）
- ❌ 横向跑马灯（rauno 不用）

---

## 8. 与其它三套的边界

| 想要 | 用 |
| --- | --- |
| 精密、工业、暗色 | raycast |
| 主张、作品、纯黑 | framer |
| 信任、金融、暖白衬线 | mercury |
| **工具感、纸面、极简、微交互** | **rauno** |
