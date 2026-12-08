# 四套风格的「非模板记忆点」

通用极简最容易死在「胶囊导航 + 同构卡片 + 大留白」——这是所有作品集模板的公共脸。
每套风格必须带 **1 个只属于它的记号**，且全页只准出现一次。两个记忆点同时出现，就不是记忆点，是噪音。

| 风格 | 记忆点 | 落地方式 | 禁止 |
| --- | --- | --- | --- |
| Raycast | **会呼吸的键帽** | 首屏右侧 3×2 键帽矩阵；鼠标靠近整排下沉 `translateY(2px)`，按下时键帽顶面压暗、阴影收紧 | 键帽上不要写功能文案，只放 ⌘/K/⏎ 这类单字符 |
| Framer | **越出边界的巨型词** | 首屏一个 18–22vw 的词被容器裁切；滚动时词以 0.06~0.1 的视差滑出，露出/藏起笔画 | 不要给巨型词加渐变字，纯黑或纯白更硬 |
| Mercury | **手写批注压在拼图上** | 一张图片 `rotate(-2deg)`，上方 12px 手写体标签 + 一条红色细线框；图片比网格宽 8% 越过栏线 | 手写体只用于 1–3 个词的批注，不要写整句 |
| Rauno | **只属于你的记号** | 首屏角落手绘 monogram（SVG path，1.6px 描边，`stroke-dashoffset` 画入），h1 下一道手绘下划线 | 记号不要发光、不要彩色；黑白细线才像人手的痕迹 |

## 为什么是这四样

- Raycast 的签名是**硬件隐喻**：它把软件能力画成键盘。任何仿作只要出现键帽矩阵，观者立刻知道「这是那个风格」。
- Framer 的签名是**版式胆量**：敢让一个字大于屏幕。多数模板不敢，所以这是分水岭。
- Mercury 的签名是**编辑制品感**：手写批注 + 轻微歪斜，是纸媒编辑留下的手迹，不是 UI 组件。
- Rauno 的签名是**手作痕迹**：一条画得不完美的手绘线，比任何阴影都更能证明"有人真的做过这一页"。

## 使用规则

1. 记忆点必须**服务主张**：键帽证明"键盘优先"，巨型词就是主张本身，批注解释图片，记号签名。
2. 记忆点**只做一次**。重复出现会降级为装饰花纹。
3. 记忆点**必须可降级**：`prefers-reduced-motion` 下停动画但保留静态形态，不能整块消失。
4. 记忆点不占文字预算：它不写句子，最多写 1–3 个词。

## 代码骨架

见 `assets/bg-motion.js`（背景层）与各风格 tokens；手绘记号参考：

```html
<svg class="mark" viewBox="0 0 120 64" aria-hidden="true">
  <path d="M10 44 C 34 34 52 20 84 10 S 112 8 114 14" />
</svg>
```
```css
.mark path {
  fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round;
  stroke-dasharray: 240; stroke-dashoffset: 240;
  animation: mark-draw 1.6s .5s cubic-bezier(.65, 0, .35, 1) forwards;
}
@keyframes mark-draw { to { stroke-dashoffset: 0; } }
@media (prefers-reduced-motion: reduce) { .mark path { animation: none; stroke-dashoffset: 0; } }
```
