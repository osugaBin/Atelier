# Crystal Atelier — 重做项目 Playbook

> 用途：本项目打算重做一次。本文件记录「素材从哪来、怎么处理、怎么喂给前端」，
> 以及原始设计系统 `DESIGN.md` 该怎么用。照着走一遍即可复现当前成果。
>
> **状态基线**：已 `git init` 并提交起点 `72af01a`（59 files，`node_modules/` 等已被 `.gitignore` 排除）。
> 之后任何回退用 `git checkout 72af01a -- <文件>` 即可，不必手动拼文件。

---

## 0. 一句话全局流程

```
stitch_diy_bracelet_creator_main/*/screen.png   (原始干净珠子素材，浅色纯背景，10 个目录)
        │
        │  scripts/convert_all_beads.py   (rembg 去背景 + 最大连通前景 + 最小外接圆裁圆)
        ▼
public/beads/<id>.png            (透明圆球，材料库/选择卡小图用)
public/beads/<id>-solid.png      (实心版，3D 球面贴图用)
        │
        │  src/data.ts 的 imageUrl="/beads/<id>.png"
        │  src/components/ThreeBracelet.tsx 贴 /beads/<id>-solid.png 做替换预览
        ▼
React 前端 (ThreeBracelet 3D 替换预览 + MaterialLibrary 选珠)
```

设计风格由 `stitch_diy_bracelet_creator_main/lumina_aura/DESIGN.md`（设计系统）统一约束
（配色、字体、圆角、阴影、玻璃拟态等）。

---

## 1. 设计系统 `DESIGN.md` 怎么用

### 1.1 它是什么
`DESIGN.md` 是 **Lumina Aura** 设计系统，是一份「设计 token 规范」，不是代码、不是能直接 import 的文件。
它的内容分两部分：

1. **Front-matter（YAML 块，第 1–97 行）**：一整套设计变量
   - `colors:` 完整配色（surface / primary / secondary / outline 等几十个 token，含十六进制色值）
   - `typography:` 字体阶梯（`Playfair Display` 衬线做标题、`Manrope` 无衬线做正文）
   - `rounded:` 圆角档位（`sm 0.25rem` … `full 9999px`）
   - `spacing:` 间距基准（`base 8px`、`container-padding 24px`、`section-gap 48px`）

2. **正文规范（第 99 行起）**：品牌调性、颜色语义、字体规则、布局哲学、阴影/玻璃拟态、
   形状语言、按钮/选择卡/滑块/DIY 托盘/卡片等组件规范。

### 1.2 在前端里怎么落地（关键）
本项目的 **Tailwind 主题色** 全部来自这份 `DESIGN.md` 的 `colors`：
- `bg-surface` / `text-on-surface` / `bg-primary` / `text-primary` 等 class 能直接用，
  是因为 `index.css` / Tailwind 配置里把 `DESIGN.md` 的色值登记成了 theme 变量
  （例如 `primary: '#71585b'`、`surface: '#fff8f5'`、`surface-container-low: '#fbf2ed'`）。
- 字体：标题用 `font-serif`（映射到 `Playfair Display`），正文 UI 用 `font-sans`（映射到 `Manrope`）。
- 圆角：按钮用 `rounded-2xl`（≈ `rounded.lg 1rem`），选择环用 `rounded-full`。
- 阴影：柔和暖色扩散阴影（如 `shadow-[0_-4px_20px_rgba(0,0,0,0.05)]`），模拟珠宝展厅顶光。
- 玻璃拟态：底部导航 / 浮动按钮用 `backdrop-blur` + 半透明白底。

### 1.3 重做时怎么用
- 想改配色 → 改 `DESIGN.md` 的 `colors`，再同步到 Tailwind theme（**唯一来源是这份 MD**）。
- 想加组件 → 先回 MD 看对应「Components」小节，按规范实现（金色 hairline 边框、圆形选择环、24px 上圆角托盘等）。
- **注意**：MD 里写的是「Champagne Gold 香槟金」做主强调色，但实际代码里 `primary` 用的是 `#71585b`（灰玫瑰），
  且渲染按钮用了 amber 渐变。重做时以 **MD 的香槟金意图** 还是 **代码现状** 为准，先定调。

---

## 2. Python 图片处理怎么用

### 2.1 运行环境（重要）
必须用一个装好 AI 抠图链的 Python 环境（系统 base conda 不行，会缺包）：

```
conda activate bdcases
# 需要：rembg, onnxruntime, opencv-python (cv2), numpy, Pillow (PIL)
# 注意：不要在 base 环境误装这些包，也不要误删 base 的 tqdm（conda 自身依赖，删了 conda 会崩）
```

### 2.2 脚本：`scripts/convert_all_beads.py`（通用转换，全部素材）
- **扫描** `stitch_diy_bracelet_creator_main/` 下所有含 `screen.png` 的目录，按**目录关键词**自动推断珠子 id。
- 对每个素材：`rembg.remove()` 去背景 → `cv2.connectedComponentsWithStats` 取**最大连通前景**
  → `cv2.minEnclosingCircle` 求**最小外接圆**做圆形遮罩（保证「只有圆球」）→ 居中裁成正方形透明 PNG。
- **输出**到 `public/beads/`：
  - `<id>.png`（透明圆球，材料库/选择卡小图用）
  - `<id>-solid.png`（实心版：用宝石本色填充背景，避免 3D 球面贴图出现透明破洞）
- **目录关键词 → id 映射**（新增素材按此规则自动归类，无需改脚本逻辑，只要目录名含这些词）：
  | 目录含关键词 | 珠子 id |
  |---|---|
  | `rose_quartz` | rose-quartz |
  | `amethyst` | amethyst |
  | `lapis_lazuli` | lapis-lazuli |
  | `moonstone` | moonstone |
  | `green_aventurine` | aventurine |
  | `gold_spacer` | gold-spacer |
  | `silver_spacer` | silver-spacer |
  | `decorative_gold_charm` | gold-charm |
  | `garnet` | garnet |
  | `turquoise` | turquoise |
- 实心版背景色表 `GEM_COLORS` 在脚本里维护（宝石本色）。
- **裸跑**：
  ```bash
  conda activate bdcases
  python scripts/convert_all_beads.py
  ```

> 旧脚本 `process_beads.py` / `make_round_beads.py` 已弃用，逻辑合并进 `convert_all_beads.py`。

### 2.3 产物清单（`public/beads/`，当前 10 种 × 2 = 20 张）
```
rose-quartz.png          rose-quartz-solid.png
amethyst.png             amethyst-solid.png
lapis-lazuli.png        lapis-lazuli-solid.png
moonstone.png           moonstone-solid.png
aventurine.png          aventurine-solid.png
garnet.png              garnet-solid.png
turquoise.png           turquoise-solid.png
gold-spacer.png         gold-spacer-solid.png
silver-spacer.png       silver-spacer-solid.png
gold-charm.png          gold-charm-solid.png
```
- `*.png`：透明圆球，材料库小图 / 选择卡用（经 `data.ts` 的 `imageUrl` 引用）
- `*-solid.png`：实心版，3D 球面贴图用（经 `ThreeBracelet` 引用）

---

## 3. 前端怎么吃到这些图

**没有** `src/utils/beadImages.ts`（早期版本用过、已移除）。当前是**直连路径**：

- `src/data.ts` 每个 `Gemstone` 的 `imageUrl: "/beads/<id>.png"`，
  `detailImageUrl: "/beads/<id>-solid.png"`。
  Vite 把 `public/` 目录原样映射到站点根，所以 `/beads/...` 在 dev 和 build 都可用
  （`<img>`、CSS `background-image`、Three.js `TextureLoader` 通吃）。
- `src/components/ThreeBracelet.tsx` 在生成每颗珠子的材质时，
  加载 `getBeadTexture(gemstone.id)` → URL `/beads/<id>-solid.png`，
  作为 `MeshPhysicalMaterial.map` 贴到球面，并把 `transmission` 关掉、`color` 设白，
  让真实素材外观显示出来——这就是「替换预览」：点哪颗、换成哪种宝石，3D 球面就换成对应真实图。
  金属隔珠/吊坠（gold/silver）保留 `metalness: 0.3` 的金属感，同时贴图本色仍可见。

**结论**：重做时只要把图片按 `id.png` 放进 `public/beads/`，并在 `data.ts` 加一条
（含 `imageUrl` / `detailImageUrl` 指向 `/beads/...`），前端自动生效，无需改组件代码。

---

## 4. 关键目录 / 文件速查

| 路径 | 作用 |
|------|------|
| `stitch_diy_bracelet_creator_main/lumina_aura/DESIGN.md` | 设计系统总规范（配色/字体/组件） |
| `stitch_diy_bracelet_creator_main/*/screen.png` | 原始干净珠子素材（python 处理源） |
| `scripts/convert_all_beads.py` | 通用转换：全部素材 → `public/beads/` 圆球图 + 实心版 |
| `public/beads/*.png` | 处理后产物（前端实际用的图，站点根 `/beads/...`） |
| `src/data.ts` | 宝石列表（原始 `Gemstone` 结构：nameEn/nameCn/chakraColor/roughness...）+ `DAILY_AFFIRMATION` |
| `src/App.tsx` | 主容器（3D 预览 + 材料库 + 分享 + 每日心语） |
| `src/components/ThreeBracelet.tsx` | 3D 圆环排珠，贴本地实心图做替换预览 |
| `src/components/MaterialLibrary.tsx` | 材料库（best/new 筛选 + 选珠替换） |
| `src/components/CrystalDetailModal.tsx` | 宝石详情弹窗（用 `imageUrl` / `detailImageUrl`） |

> 说明：当前从「原文件」还原的版本**不含** `FlatBracelet.tsx` 与 `PhotorealisticRenderModal.tsx`
> （那是之前反复改动时加的，已不在基线里）。如有需要再单独加。

---

## 5. 重做一次性清单（Recommended）

1. ✅ **已 git 打基线** `72af01a`（59 files）。后续回退：
   `git checkout 72af01a -- <文件>`；或 `git switch -c <分支名>` 在新分支试。
2. `conda activate bdcases`，确认 `rembg/onnxruntime/cv2/numpy/PIL` 都在。
3. 设计：以 `DESIGN.md` 为准，把色值/字体登记进 Tailwind theme；先定「香槟金 vs 灰玫瑰」主色。
4. 素材：把含 `screen.png` 的素材目录丢进 `stitch_diy_bracelet_creator_main/`，
   跑 `python scripts/convert_all_beads.py`，产出 `public/beads/*`（新增素材按 §2.2 关键词表自动归类）。
5. 前端：`data.ts` 的 `GEMSTONES` 只保留**有本地图的珠子**（当前 10 种），
   每条带 `imageUrl: "/beads/<id>.png"` 与 `detailImageUrl: "/beads/<id>-solid.png"`；
   多余无图素材直接删除。注意 `App.tsx` 还会从 `data.ts` 导入 `DAILY_AFFIRMATION`，别漏。
6. 替换预览：`ThreeBracelet` 已贴 `/beads/<id>-solid.png` 做球面贴图，无需额外改动即可换珠预览。
7. 功能取舍（基线已定，重做时一次性想清）：
   - 3D 替换预览 `ThreeBracelet` ✅ 当前主预览（已接本地图）
   - 平面预览 `FlatBracelet` ⚠️ 基线不含，需要再单独加
   - 影棚级渲染弹窗 `PhotorealisticRenderModal` ⚠️ 基线不含，需要再单独加
