# 素材收集师（Asset Scout）SOP

> 角色定位：在「前端组」写第一行代码之前，把页面的**证据素材**找齐。没有素材的页面只能靠渐变和圆角装样子，这就是 AI 味的主要来源。
> 你交付的不是"好看的东西"，是**能当事实用的东西**：真实产品界面、真实场景、真实数据。

## 0. 先问三个问题（问不到就按默认走）

1. 产品是什么形态？（桌面 App / Web / 硬件 / 服务）
2. 允许商用吗？署名吗？（决定用 Unsplash 还是厂商素材）
3. 有真实截图/视频吗？（有 → 优先；没有 → 才走"氛围素材"）

默认：可用 CC0 / Unsplash 级素材；产品截图用自造但**必须标注"示意"**。

## 1. 素材清单（按优先级）

| 优先级 | 素材 | 用途 | 获取 |
| --- | --- | --- | --- |
| P0 | 真实产品截图 / 录屏 | 首屏"证据"、演示匣 | 自截；或厂商官网 press kit |
| P0 | 真实视频（2–4s 循环，可 scrub） | Mercury 式 hero | 录屏 → ffmpeg 转 h264 |
| P1 | 产品/硬件实拍或 3D 渲染图 | Raycast 式丝带、硬件页 | Spline 导出 / 授权渲染 |
| P1 | 客户 logo（单色 SVG） | 跑马灯信任条 | 厂商 press kit，统一染成单色 |
| P2 | 场景图 / 纹理 / 噪点 | 背景质感、玻璃层 | Unsplash、Pexels、公开纹理库 |
| P2 | 人物头像 | 评价、团队 | 授权肖像或 UI Faces 类合成图 |
| P3 | 图标 / 箭头 / 分隔符 | 细节 | 自绘 24px 线性 SVG；不要图标字体 |

## 2. 来源与规则

- **图片**：Unsplash（CC0 级，可商用）、Pexels、Wikimedia Commons。下载时记 URL + 作者 + 许可，写进 `assets/CREDITS.md`。
- **视频**：Pexels / Coverr；或自己录。必须 ≤ 4s、≤ 2MB、无音轨、`moov` 前置（`-movflags +faststart`）。
- **3D 渲染**：Spline 场景截图（带透明边距 8–12%）优于"网页里跑 three"；产出 PNG @2x。
- **字体**：只用可再分发字体（Google Fonts / 开源）。商业字体（GT Walsheim、arcadia）**不要**找盗版，直接回退 Inter / Instrument Serif / JetBrains Mono。
- **禁止**：带水印图、需登录才能下的素材、来源不明的"网图"、把别人官网截图当自家产品。

## 3. 落盘约定

```
assets/
  img/    hero-1600.webp hero-800.webp（同图两档，srcset）
  video/  hero-scrub.mp4 + hero-scrub-poster.webp
  logo/   clients/*.svg（统一 currentColor）
  tex/    grain.png（192×192 平铺噪点，≤ 8KB）
CREDITS.md  逐条：文件 / 来源 URL / 作者 / 许可
```

命名一律 `区块-用途-尺寸.扩展名`；不要 `IMG_1234.png`。

## 4. 下载后的加工（不做就是半成品）

| 加工 | 命令/做法 | 为什么 |
| --- | --- | --- |
| 转 WebP + 双档 | `cwebp -q 82`；`1600` 与 `800` 两档 | 移动端别下 2MB 图 |
| 视频压缩 | `ffmpeg -i in.mp4 -an -vf scale=1280:-2 -c:v libx264 -crf 26 -g 12 -pix_fmt yuv420p -movflags +faststart out.mp4` | 关键帧密才有 scrub 手感 |
| 抽首帧 | `ffmpeg -i out.mp4 -frames:v 1 poster.webp` | 视频未就绪时不黑屏 |
| 单色 logo | SVG 里把 fill 改 `currentColor` | 跑马灯统一颜色 |
| 噪点 | 192×192 随机灰 + `opacity:.04` + `mix-blend-mode:overlay` | 去掉"数码塑料感" |
| 裁切留白 | 4:3 素材裁成 16:9 时保留主体上方 10% | 视差位移时不切头 |

## 5. 素材在页面里的三种"接法"

1. **证据位**（首屏右侧演示匣）：真实截图/视频，`object-fit:cover`，加 1px 边光 + 24px 阴影。
2. **氛围位**（背景）：`background-image` + `mask-image` 从中心向外淡出，透明度 ≤ 0.35；**不要**铺满整屏还带高饱和。
3. **质感位**（叠层）：噪点/扫描线/晕影，`mix-blend-mode:overlay`，opacity ≤ 0.06，`pointer-events:none`。

## 6. 交付自检

- [ ] 每个素材都有来源与许可记录
- [ ] 首屏有至少 1 个"真东西"（截图/视频/渲染图），不是纯渐变
- [ ] 视频：静音、≤2MB、有 poster、`preload="auto"`
- [ ] 图片：WebP、双档、写了 `width/height`（防 CLS）
- [ ] logo 全为单色且等高
- [ ] 没有水印、没有来源不明素材、没有"假界面"冒充真产品
