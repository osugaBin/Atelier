# Crystal Atelier — 重做项目 Playbook

> 用途：本项目打算重做一次。本文件记录「素材从哪来、怎么处理、怎么喂给前端」，
> 以及原始设计系统 `DESIGN.md` 该怎么用。照着走一遍即可复现当前成果。

---

## 0. 一句话全局流程

```
stitch_diy_bracelet_creator_main/   (原始干净珠子素材，浅色纯背景)
        │
        │  scripts/process_beads.py  /  scripts/make_round_beads.py
        │  (rembg 去背景 + OpenCV 裁圆 + 居中导出)
        ▼
assets/beads/*.png                 (透明圆球图 + 实心版 -solid.png)
        │
        │  src/utils/beadImages.ts  (按 id 自动映射)
        ▼
React 前端 (FlatBracelet 平面预览 / ThreeBracelet 3D)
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

裸跑命令（在 `crystal-atelier/` 根目录执行）：
```bash
conda activate bdcases
python scripts/process_beads.py
python scripts/make_round_beads.py
```

### 2.2 脚本一：`scripts/process_beads.py`（通用去背景）
- **输入**：`assets/beads/<id>.png`（原始带背景的珠子照片）
- **输出**：原地覆盖 `assets/beads/<id>.png`（透明 RGBA），并额外生成
  `assets/beads/<id>-solid.png`（用宝石本色填充背景，给 3D 球面贴图用，看起来像实心珠子）
- **处理的珠子**（id 与 `src/data.ts` 对应）：
  `rose-quartz` / `amethyst` / `lapis-lazuli` / `gold-spacer`
- **原理**：`rembg.remove()` 去背景 → 用 alpha 通道 `findContours` 找最大轮廓 → 居中裁到 400×400 透明 PNG。
- 颜色表 `GEM_COLORS` 取自 `src/data.ts` 的 `color`：
  - rose-quartz `#ffb7c5`、amethyst `#6f2da8`、lapis-lazuli `#1e3a8a`、gold-spacer `#d4af37`

### 2.3 脚本二：`scripts/make_round_beads.py`（强制裁成圆球）
- **为什么有这个脚本**：第一次跑 `process_beads.py` 后，除青金石外其他珠子图还是「方形 + 残留背景」，
  因为只有青金石是对的。这个脚本把图强制裁成「只有圆球」的透明 PNG。
- **输入源**：`stitch_diy_bracelet_creator_main/` 里的**原始干净素材** `screen.png`
  （浅色纯背景的珠子照片，比 `assets/beads` 里的更干净）：
  - `.../rose_quartz_crystal/screen.png`
  - `.../amethyst_crystal/screen.png`
  - `.../gold_spacer_charm_for/screen.png`
- **输出**：`assets/beads/<id>.png`（透明圆球）和 `assets/beads/<id>-solid.png`
- **原理**：
  `rembg.remove()` → `cv2.connectedComponentsWithStats` 取**最大连通前景**
  → `cv2.minEnclosingCircle` 求**最小外接圆**做圆形遮罩（保证「只有圆球」）
  → 按圆 bounding box 居中裁成正方形。
- **只处理 3 颗**：`rose-quartz` / `amethyst` / `gold-spacer`；`lapis-lazuli` 保持原样不动。

### 2.4 产物清单（`assets/beads/`）
```
rose-quartz.png        rose-quartz-solid.png
amethyst.png           amethyst-solid.png
lapis-lazuli.png       lapis-lazuli-solid.png
gold-spacer.png        gold-spacer-solid.png
README.md
```
- `*.png`：透明圆球，2D 平面预览 / 材料库小图用
- `*-solid.png`：实心版（宝石本色背景），3D 球面贴图用

---

## 3. 前端怎么吃到这些图（`src/utils/beadImages.ts`）

- 用 Vite 的 `import.meta.glob` 把 `assets/beads/*.{png,jpg,...}` 全部 eager 加载。
- 按**文件名去掉扩展名 = 宝石 id**（小写）建立映射，例如 `rose-quartz.png` → id `rose-quartz`。
- 关键函数：
  - `getBeadImage(gem)`：优先本地图，没有则回退 `data.ts` 里的 `imageUrl`
  - `hasLocalBeadImage(id)`：是否有本地图（3D 贴图仅对本地图启用，避免远程跨域）
  - `getBeadSolidImageUrl(id)`：取 `-solid` 实心版 URL，给 3D 用
- **结论**：重做时只要把图片按 `id.png` 放进 `assets/beads/`，前端自动生效，无需改代码。

---

## 4. 关键目录 / 文件速查

| 路径 | 作用 |
|------|------|
| `stitch_diy_bracelet_creator_main/lumina_aura/DESIGN.md` | 设计系统总规范（配色/字体/组件） |
| `stitch_diy_bracelet_creator_main/*/screen.png` | 原始干净珠子素材（python 处理源） |
| `scripts/process_beads.py` | 通用去背景 + 生成实心版 |
| `scripts/make_round_beads.py` | 强制裁成圆球透明 PNG |
| `assets/beads/*.png` | 处理后产物（前端实际用的图） |
| `src/utils/beadImages.ts` | 本地图 → 宝石 id 自动映射 |
| `src/data.ts` | 宝石列表（id / color / name / imageUrl） |
| `src/App.tsx` | 主容器（平面预览 + 影棚渲染按钮 + 分享） |
| `src/components/FlatBracelet.tsx` | 平面圆环排珠预览 |
| `src/components/PhotorealisticRenderModal.tsx` | canvas 程序化影棚渲染弹窗 |

---

## 5. 重做一次性清单（Recommended）

1. 初始化 git，先提交一个干净基线，之后任何回退都能 `git revert`，不必手动拼文件。
2. `conda activate bdcases`，确认 `rembg/onnxruntime/cv2/numpy/PIL` 都在。
3. 设计：以 `DESIGN.md` 为准，把色值/字体登记进 Tailwind theme；先定「香槟金 vs 灰玫瑰」主色。
4. 素材：用 `stitch_diy_bracelet_creator_main/*/screen.png` 跑两个 python 脚本，产出 `assets/beads/*`。
5. 前端：按 `beadImages.ts` 的 id 约定放图即可自动生效。
6. 功能取舍（本次反复改过的点，重做时一次性定好）：
   - 平面预览 `FlatBracelet` ✅ 保留
   - 影棚级渲染弹窗 `PhotorealisticRenderModal` ✅ 保留
   - 3D 动态 `ThreeBracelet` ⚠️ 渲染效果差，最终未采用（保留备用）
