# 六个微交互 + 光标设计（规格书）

> 全部已实现为 `assets/micro.js` + `assets/micro.css`（倾斜与磁吸在 `motion.js`）。都是"低幅度、慢收敛"，参数给你调，别调大。

## 0. 总则

- 全部只碰 `opacity / transform / filter`，不碰布局。
- 收敛统一用 `lerp(cur, target, 0.16~0.26)`，在 rAF 里持续收敛，**不要只在 pointermove 里插一次**（鼠标停住会卡在半路）。
- 指针移动的监听一律 `{passive:true}`；滚动监听绝不读布局。
- 所有 hover 效果都要有 `focus-visible` 等价物，否则键盘用户拿不到信息。
- `prefers-reduced-motion: reduce` 时：标签常显、菜单点开即开、聚光关、倾斜归零、磁吸归零。

## 1. 悬停标签（Hover Label）

**要解决**：建筑/对象不认识，需要"指到才说名字"，平时不抢视线。

```html
<article class="tile" data-plm-label>
  <span class="plm-tag">Atrium · 中庭</span>
  ...
</article>
```

| 参数 | 值 | 说明 |
| --- | --- | --- |
| 出现延迟 | 0ms（进入即出） | 延迟会让人以为坏了 |
| 动画 | opacity .26s + translateY 6→0 + scale .97→1 | `cubic-bezier(.22,1,.36,1)` |
| 位置 | 元素上方 10px，左对齐 | `bottom: calc(100% + 10px)` |
| 箭头 | 8px 旋转方块，与标签同色 | 不用图片 |
| 消失 | 200ms 内淡出 | 不做 1s 残影 |

**反模式**：整块加 `title` 属性（样式丑且不可控）；标签跟着鼠标乱跑（信息在飘）。

## 2. 下拉 / 折叠插槽（Hover Menu，移开 1s 后收起）

```html
<div class="nav__item" data-plm-menu>
  <button data-plm-menu-trigger aria-expanded="false" aria-controls="m-more">更多</button>
  <div class="plm-menu" id="m-more" role="menu">
    <a class="plm-menu__item" href="/docs">文档 <span class="plm-menu__hint">⌘D</span></a>
  </div>
</div>
```

| 参数 | 值 | 说明 |
| --- | --- | --- |
| 打开延迟 | 0ms | 悬停即滑出 |
| 关闭延迟 | **1000ms** | 用户"移开看一眼再回来"不该被打断 |
| 重入取消 | `clearTimeout` | 回来立刻复活，不重播动画 |
| 动画 | translateY -8→0 + scale .985→1 + opacity .22s | |
| 收起动画 | 0.22s 淡出 + `visibility` 延时切换 | 不能用 `display:none`（无过渡） |
| 键盘 | focusin 开、focusout 延时关 | 焦点在面板内不关 |

**实现坑**：`pointerenter` 绑在**容器**上，不是按钮上；否则从按钮移到面板途中就关了。

## 3. 指针聚光（Spotlight）

```html
<div class="card" data-plm-spotlight>…</div>
```

- 只写两个变量 `--sx / --sy`（相对元素左上角的 px），光斑用 `::after` 的 `radial-gradient(240px at var(--sx) var(--sy))`。
- 亮起：`.is-lit` → `::after` opacity 0→1（.3s），同时 `border-color` 提亮到 `rgba(255,255,255,.22)`。
- 强度上限：白 10% → **不要再高**，否则像手电筒。
- 不建 DOM、不 `mix-blend-mode:screen` 加全场（会烧显卡）。
- 变体：把 `[data-plm-spotlight]` 挂到导航胶囊上，聚光跟随指针，等于"光会跟着你"。

## 4. 滚动渐显（Scroll Reveal）

已在 `motion.js`：`data-plm-reveal` / `data-plm-split`，IntersectionObserver 阈值 0.16、`rootMargin: -6%`。

| 参数 | 值 |
| --- | --- |
| 位移 | 12px（上下左右由 `data-plm-reveal="up|left|right|scale"` 决定） |
| 时长 | 0.62–0.82s，`cubic-bezier(.22,1,.36,1)` |
| 错峰 | 同组 40ms，逐字 26ms |
| 一次性 | 播完 `unobserve`，不来回闪 |
| 首屏 | 不要给首屏挂 reveal（首屏要立刻可读） |

**节奏**：一屏内最多 2 组入场；第三组用"已就位 + 轻微视差"，否则整页像幻灯片。

## 5. 倾斜卡片（Tilt，小角度）

```html
<div class="card" data-plm-tilt="4">…</div>
```

| 参数 | 值 | 说明 |
| --- | --- | --- |
| 最大角度 | **4deg**（`data-plm-tilt` 值） | 6 度开始"像玩具"，8 度以上直接廉价 |
| 透视 | `perspective(900px)` | 越近越夸张，900 是安全值 |
| 收敛 | rx/ry lerp 0.14，指针离开回 0 | |
| 高光 | 同步写 `--mx/--my`，给 `::after` 光斑 | 倾斜不带光=纸片 |
| 禁止 | 与 `data-plm-parallax` 同挂一个元素（transform 打架） | 要叠就拆父子 |

## 6. 磁吸按钮（Magnetic）

```html
<a class="btn" data-plm-magnet="0.3">开始使用</a>
```

| 参数 | 值 | 说明 |
| --- | --- | --- |
| 强度 | 0.2–0.4 | 0.5 以上按钮"跑"，0.15 以下没感觉 |
| 作用半径 | 元素宽 ×0.7、高 ×1.2 | 只给主 CTA 和 1–2 个次级按钮 |
| 收敛 | lerp 0.18；离开回 0 | 回位要慢半拍才自然 |
| 位移上限 | ≤ 14px | 超过会挡住邻元素 |

## 7. 光标设计（Cursor）

**结论：默认"一点一环"，不做花哨图形。** 光标是品牌细节，不是主角。

| 状态 | dot | ring | 触发 |
| --- | --- | --- | --- |
| 默认 | 6px 实心 | 34px 1px 描边 | — |
| 可点击 | 收为 0 | 放大到 54px，描边 1.4px | `a, button, [data-plm-cursor-state]` |
| 按下 | — | 26px | pointerdown |
| 带标签 | 隐藏 | 34px + 下方浮出文字标签 | 元素加 `data-plm-cursor-label="查看详情"` |
| 触屏 | 全禁用 | 全禁用 | `(pointer:coarse)` |

实现：dot 逐帧**硬对齐**（`cx = tx`，绝不拖影）；ring `lerp 0.26`（跟手但要有一点"重量"）。

**可选升级（只在暗色 + 沉浸页）**：
- 环内加 8px 径向光晕（`box-shadow: 0 0 24px rgba(93,132,255,.35)`）。
- 指针所在区块挂聚光（第 3 条），光标本身保持安静——**两个发光的东西不能同时存在**。

**反模式**：`cursor:url(...)` 自绘图片（高 DPI 糊、不可状态化）；整站 `cursor:none` 却不做替代光标（可用性事故）；光标加拖尾粒子（2020 味）。

## 8. 自检（每条都要能报数）

- [ ] 标签：`article.classList.contains('is-hover')` 为 true，`.plm-tag` computed opacity = 1
- [ ] 菜单：移开 900ms 仍 `is-open`，1300ms 变 false
- [ ] 聚光：`--sx/--sy` 随指针变化，`.is-lit` 时 `::after` opacity = 1
- [ ] 渐显：滚动后 `.plm-in` 数量增加，且只增不减
- [ ] 倾斜：`matrix3d` 里角度 ≤ 4.6deg
- [ ] 磁吸：位移 ≤ 14px，离开后回到 0
- [ ] 光标：`is-link` / `is-label` 状态切换正确；触屏下 `.plm-cursor` 不创建
- [ ] reduce：以上全部降级但仍可用
