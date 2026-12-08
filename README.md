# premium-landing-style

An agent skill that turns a one-line brief into an **editor-grade landing page** — four design languages reverse-engineered from real product sites, a zero-dependency motion runtime, and a hard text-density gate that kills the "AI slop" look.

![preview](docs/preview.png)

> Chinese-first skill body, English docs here. Works with Claude Code / Codex / any agent that loads `SKILL.md` + `references/`.

## The four languages

| Style | Reference site | Feel | Signature memory point |
|---|---|---|---|
| `data-style="raycast"` | raycast.com | near-black, precise, engineering | mechanical keycap |
| `data-style="framer"` | framer.com / remix.run | pure black, oversized grotesque | word breaking the viewport |
| `data-style="mercury"` | mercury.com | warm paper, editorial | handwritten annotation |
| `data-style="rauno"` | rauno.me | neutral, micro-interaction | hand-drawn mark |

Each style ships its own `assets/tokens-*.css`; `references/<style>.md` documents colors, type, spacing and component recipes measured from the live sites.

## Why it doesn't look templated

- **Text budget enforced in code**: ≤ 250 words / 400 CJK chars per page, ≤ 3 cards, ≤ 4-char buttons, banned marketing words. `scripts/check-density.mjs` fails the build if you overshoot.
- **Real motion, no library**: reveal, word-split, counters, marquee, video scroll-scrub, parallax, pinned sections, magnetic buttons, 3D tilt, custom cursor, smooth scroll, and a always-on background glow/grain layer — all in ~25 KB of vanilla JS with `prefers-reduced-motion` fallbacks.
- **Underdamped springs**, not linear interpolation: pointer followers overshoot ~1.5 % and settle in ~0.5 s.
- **One memorable element per page** (`references/memory-points.md`), never a second one.

## Install

```bash
# Claude Code
git clone https://github.com/<you>/premium-landing-style.git ~/.claude/skills/premium-landing-style

# DeepSeek Harness / agents that read ~/.agents/skills
git clone https://github.com/<you>/premium-landing-style.git ~/.agents/skills/premium-landing-style
```

Or take the packaged `premium-landing-style.skill` from the Releases page.

## Use it

```text
做一个 Raycast 风格的开发者工具落地页，卖点是本地优先的搜索，英文文案。
```

The skill routes to a style, scaffolds the page, and self-checks:

```bash
node scripts/check-density.mjs index.html      # 文字密度硬门
node scripts/run-evals.mjs ../my-demo         # 跑 evals/evals.json 的 4 条组合
```

## File map

```
SKILL.md                 # 主流程：路由 → 骨架 → 动效 → 预算 → 自检
references/              # 四套风格、少字用法、反 AI 腔、记忆点、验证清单
assets/motion.js|css     # 动效运行时（reveal/split/scrub/pin/magnet/tilt/cursor/smooth）
assets/micro.js|css      # 微交互（下拉菜单、hover 标签、spotlight）
assets/bg-motion.js|css  # 背景柔光 + 颗粒（30 fps 封顶，reduce 静帧）
assets/particles.js      # 可选 WebGL 粒子流光
assets/tokens-*.css      # 四套风格变量
scripts/check-density.mjs
scripts/run-evals.mjs
evals/evals.json
```

## Limitations (honest)

This gets **structure, typography, density and motion vocabulary** right — not pixel parity. The originals depend on commissioned 3D renders, scrubbed video assets, proprietary typefaces (GT Walsheim, CursorGothic…) and custom shaders. Swap in your own assets; don't expect the same "materiality" from CSS alone.

## License

MIT © 2026 Chen Junliang
