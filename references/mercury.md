<!-- 来源：mercury-style/SKILL.md（已并入 premium-landing-style） -->


# Mercury · 暖白编辑型金融科技

一句话：**暖灰白的纸感底 + 衬线标题的"编辑部"气质 + 一套严格的三层令牌 + 一支配色克制的实拍视频。**
它不像科技产品页，更像一本财经杂志的封面 —— 高级感来自**字体的对比、色调的暖、以及装饰的极度节制**。

## 何时用 / 何时不用

用：金融/银行/记账/薪酬/面向 CFO 的工具、需要"可信 + 克制 + 有品味"的品牌官网、面向高净值或企业决策者的产品页。
不用：开发者工具（太软）、消费娱乐产品（不够刺激）、需要强色彩品牌的场景。

## 视觉 DNA（全部为实测原值）

| 维度 | 取值 |
|---|---|
| 暖白底（浅色） | `--neutral-base-50`（近 `#fbfcfd`~`#f7f7fa`） |
| 次白/输入底 | `--neutral-base-100` |
| 面板 | `--neutral-base-150` / hover `-200` / active `-300` |
| 深色文字 | `--neutral-base-800/900`（如 `#363644`） |
| 弱文字 | `--neutral-base-500/600`（如 `#70707d`） |
| **品牌强调** | `--purple-magic-600` = **`#5266eb`** |
| 强调浅阶 | `200 #cdddff` / `300 #b4c9f8` / `400 #9cb4e8` |
| 强调 alpha | `#5266eb1a`（=alpha-3，微紫底） |
| 危险/警示 | `--red-magic-600` = **`#d03275`**（品红，不是正红） |
| 分隔线 | 中性 `#dddde5` / `#535461`（深色模式下） |
| 深色首屏文字 | `rgb(237,237,243)`（不是纯白，偏冷的近白） |

**令牌三层**（照这个结构建，别直接甩 hex）：
```
原始层  --color-purple-magic-600: #5266eb
        --color-neutral-base-150: #f2f2f7
语义层  --surface-primary: var(--color-purple-magic-600)
        --surface-elevated: var(--color-neutral-base-0)
        --text-default / --text-subdued / --text-emphasized
        --border-default / --border-frosted
组件层  button / input / card 只用语义层
```
好处：换主题只改语义层（原站有 `theme-transition-ease: cubic-bezier(0,0,.6,1)`，说明它在**动画化地切换主题**）。

## 字体系统（双字族，是这套风格最大的识别点）

| 角色 | 字族 | 实测 |
|---|---|---|
| 标题（衬线） | `tiemposHeadline`（替代：Newsreader / Source Serif 4 / Fraunces） | 300/400/500 三档 |
| 展示无衬线 | `arcadiaDisplay`（替代：Inter Display / Söhne Breit） | variable **320–480** |
| 正文 | `arcadia`（替代：Inter / Geist） | variable **360–500** |
| 数字/代码/脚注 | `IBM Plex Mono` 400 | 只在脚注、金额、代码处 |

**光学字重**是关键：它不是 400/500/700，而是 `360 / 420 / 480 / 530`。可变字体在 420 处的"半粗"比 500 更有纸感。
如果你只有静态字体，用 `font-variation-settings: "wght" 420` 或直接 400 + 微调 `letter-spacing`。

实测排版：

| 元素 | 字号 | 字重 | 字距 | 行高 |
|---|---|---|---|---|
| h1 | `49.35px`（随视口缩放） | 480 | normal | `54.28px`（1.1） |
| h2 | `42px` | 480 | **`+0.42px`** | `48.3px`（1.15） |
| p | `14px` | 420 | **`+0.07px`** | `14px`（1.0） |
| 按钮 | `14px` | 420 | `+0.07px` | `14px` |
| 正文基础 | `16px` | 400 | normal | `24px`（1.5） |

注意：**这里的字距是"微小正值"，和 Raycast/Framer 的负值相反**。衬线排版要"松一口气"的感觉，正 0.07–0.42px 就够了。
字号阶梯用 14 级（`0.625 → 3.438rem`：xxs/xs/sm/base/md/lg/xl/2xl…7xl），**不要临时造字号**。

## 版面节奏

- 首屏 **全屏实拍视频**（原站 `hero-scrub-lg.mp4`，2250px 高的 hero，视频按滚动进度重定时 = "scrub"），文字浮在画面上方居中。
- 首屏文字结构：`h1 一句主张 → 两行说明 → 邮箱输入 + 两个按钮（主强调色 / 白底次按钮）→ 底部一条深色圆角免责声明条`。
- 段落 13 个，高度 2250 / 972 / 393 / 668 / 1130 / 338 / 732 / 712 / 1045 / 449 / 744 / 621 / 787 —— **每段只做一件事**，短段（338–449）用来换气和做信任状。
- 装饰极省：全站 CSS 仅 **3 处 radial-gradient / 1 处 conic / 42 处 linear**（其中多数是遮罩与分隔），`clamp()` 24 处，`backdrop-filter` 16 处。
- 圆角 7 档：`.25 / .375 / .5 / .75 / 1 / 1.5 / 2.5rem`。

## 组件配方

### 1) 首屏（视频 + 居中编辑排版）
```
容器：100vh（或 120vh），video 绝对铺满，object-fit:cover，overlay 一层从底部开始的深色渐变保证文字可读
文字：居中，最大宽 760–820px；h1 衬线或无衬线展示体；说明 14–16px/1.5 近白
输入：白底（或半透明 frosted），圆角 12px，右侧一个强调色胶囊按钮
底部：深色圆角条（radius 16px 以上），放合规声明，小字 12px，透明度 .7
```
视频不要自动播放带声音；移动端降级为静帧 + 轻 ken-burns。

### 2) 按钮
```
主：background var(--surface-primary) #5266eb; color 近白; radius:999px; padding 14px 22px; font 420 14px;
    hover: var(--surface-primary-hover)（深一阶 #5266eb → 更暗）
次：background #fff; color 深色文字; 1px border var(--border-subdued)
第三：纯文字 + 下划线，用 --text-subdued
```
强调色**只出现在按钮、链接与图标**，不要用它铺卡片底（除了 alpha-3 那种 `#5266eb1a` 微紫底）。

### 3) 卡片 / 面板
`background: var(--surface-elevated)`（白）+ `border:1px solid var(--border-subdued)` + `radius: 1rem`，正文 14px/420/1.5，**不加阴影**。
需要"浮起"时用 `--surface-frosted`（半透明白 + blur 16px），浮层才允许 blur。

### 4) 衬线标题的用法（重要）
- 衬线**只给"主张句"**（h1、分区引言、引文），正文一律无衬线。
- 衬线标题的字号要比同级的无衬线**大 6–10%**，因为衬线的 x-height 小，看起来更小。
- 一句里不要混两种字族；如果要点缀，用**斜体衬线**做单个词。

## 动效规则

- 主题切换：`cubic-bezier(0,0,.6,1)`，让底色与文字色一起过渡（这是它的隐藏彩蛋）。
- 结构动效：只用 `fadeIn / fadeInCopy / fadeInTabTranslate` 这类"淡入 + 8–16px 位移"，200–400ms。
- 表情动效：`form-step-lift / fall`（表单步骤的抬升/落下）、`collapseUp/Down`、`fadeOutBlur`（退出用模糊），可以学这三个名字的做法。
- easing 库：`cubic-bezier(.4,0,1,1)` / `(0,0,.2,1)` / `(.65,.05,.36,1)` / `(.22,1,.36,1)` / 主题 `(0,0,.6,1)`。
- 禁止：弹跳、旋转、彩色渐变流动、大面积玻璃、滚动劫持（视频 scrub 可以用，但必须 `prefers-reduced-motion` 时退化为静态帧）。

## 反模式

1. 底色用纯白 `#fff` → 失去"暖纸感"，衬线立刻显得廉价；要用 `#fbfcfd`/`#f2f2f7` 这一档。
2. 强调色换成通用蓝（#0066ff / #1a73e8）→ 气质从"品牌"掉到"模板"；必须用 `#5266eb` 这种偏紫的靛蓝。
3. 标题也用无衬线 → 编辑感消失，变成普通 SaaS。
4. 字重直接用 700 → 太厚；要用 420/480 的"光学中间值"。
5. 装饰渐变超过 5 处 → 就不是这套语言了。
6. 阴影堆叠、亮色玻璃卡片 → 它的"贵"来自平面与留白。

## 交付前自检

- [ ] 底色是暖白档（`#fbfcfd`~`#f2f2f7`），不是纯白
- [ ] 令牌有三层：原始色阶 → 语义别名 → 组件
- [ ] 标题用一个衬线族，正文用无衬线，两者都给了字体回退
- [ ] 字重在 360–530 区间（不是 400/700 二选一），字距为微小正值
- [ ] 强调色 #5266eb 只出现在动作与链接上
- [ ] 首屏有实拍视频/大图，且有深色渐变压暗保证可读
- [ ] 全站径向渐变 ≤5 处

## 取证与边界

数据来自 2026-12-07 对该站的实测：CSS 变量 1,637 个（已裁剪）、@font-face 4 族、`getComputedStyle` 排版值、13 个 section 的高度、CSS 统计（3 radial / 1 conic / 42 linear / 16 backdrop-filter / 24 clamp / 15 view-transition）、45 个 keyframes 名称与 6 条 easing。未取得：arcadia 字体文件授权（**不要直接盗用字体**，用文中给的免费替代并调整字重/字距模拟）；视频素材。复制粘贴级令牌见 `assets/tokens.css`。
