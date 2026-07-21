# Atelier · 水晶手串定制工坊

一个基于 React + Vite 的水晶手串在线 DIY 定制应用。用户可以自由挑选宝石珠子、调整手串长度，在 **2D 平面预览**中实时看到用真实素材图拼出的手串效果，并可一键生成**影棚级渲染图**、保存与分享设计。

> UI 遵循 “Lumina Aura” 设计规范（Playfair Display 标题 / Manrope 正文、柔玫瑰主色、玻璃拟态），追求精致、治愈的珠宝质感。

---

## ✨ 功能特性

- **宝石素材库**：多种真实水晶/宝石与金银隔珠、吊坠，按七大脉轮分类（海底轮、脐轮、太阳轮、心轮、喉轮、眉心轮、顶轮），均使用去背景后的高清素材图。
- **2D 平面预览**：珠子沿圆环精确排布（相邻珠子按周长自动相切），点击任意槽位即可替换宝石，选中珠有放大高亮。相比 3D 渲染更轻量、加载更快。
- **影棚级渲染图**：一键把当前手串生成为带影棚背景、光影的高质感 2D 渲染图，可切换背景、调整珠子尺寸并下载 PNG。
- **手串长度调节**：14–22 颗自适应排布。
- **保存设计与分享**：保存当前搭配并生成分享。
- **每日能量寄语**：随机展示治愈系文案。

---

## 🎨 手串设计交互

「选择核心宝石」列表里点选宝石，按当前手链状态决定作用：

| 当前状态 | 操作 | 效果 |
| --- | --- | --- |
| 单色基础（所有珠子同款） | **单击**宝石 | 整条手链换成该宝石（打基础珠子） |
| 已选中某颗珠子（点平面预览珠子 / 点「排布公式」小圆孔） | **单击**宝石 | 仅替换那一颗珠子，手链进入混搭 |
| 混搭中、未选中槽位 | **单击**宝石 | 只更新当前高亮宝石，不动手链（不会再误整条变单色） |
| 任意状态 | **双击**宝石 | 整条重新填成该宝石，恢复单色（相当于重新来过） |

- 右侧「手链珠子排布公式」下的 **恢复单色** 按钮始终有效：一键把整条手链填成当前宝石。
- 想做多色搭配：先点某颗珠子选中槽位，再在宝石列表里点想放的宝石即可逐颗定制。

---

## 🛠 技术栈

| 分类 | 技术 |
| --- | --- |
| 前端框架 | React 19 + TypeScript |
| 构建工具 | Vite 6 |
| 样式 | Tailwind CSS 4 |
| 图标 | lucide-react |
| 动效 | motion |
| 素材处理 | Python（rembg / OpenCV / Pillow / NumPy） |

---

## 🚀 本地运行

**前置要求：** Node.js

```bash
# 1. 安装依赖
npm install

# 2. （可选）如需 AI 相关能力，在 .env.local 配置 Gemini API Key
#    GEMINI_API_KEY=your_key_here

# 3. 启动开发服务器
npm run dev
```

默认运行在 `http://localhost:3000/`。

其它脚本：

```bash
npm run build     # 生产构建
npm run preview   # 预览生产构建
npm run lint      # tsc --noEmit 类型检查
```

---

## 📁 目录结构

```
crystal-atelier/
├── public/
│   └── beads/                     # 转换后的珠子素材图（<id>.png 透明圆球 + <id>-solid.png 实心版）
├── scripts/
│   ├── convert_beads.py           # 通用素材转换脚本（去背景 + 裁圆 + 生成实心版），可指定 --src
│   └── convert_all_beads.py       # 早期转换脚本（stitch 原始素材）
├── src/
│   ├── App.tsx                    # 主页面与状态管理
│   ├── data.ts                    # 宝石数据（GEMSTONES）与每日寄语
│   ├── types.ts                   # Gemstone 等类型定义
│   ├── components/
│   │   ├── FlatBracelet.tsx       # 2D 平面手串预览（当前主预览）
│   │   ├── ThreeBracelet.tsx      # 3D 预览（保留备用，未在主页引用）
│   │   ├── PhotorealisticRenderModal.tsx  # 影棚级渲染图弹窗
│   │   ├── MaterialLibrary.tsx    # 宝石素材库
│   │   ├── CrystalDetailModal.tsx # 宝石详情
│   │   └── ShareModal.tsx         # 分享弹窗
│   └── utils/
├── 海底轮（Root Chakra）水晶素材/   # 海底轮素材（每个子目录含 screen.png）
├── 全脉轮水晶素材/                  # 全脉轮素材（每个子目录含 screen.png）
├── stitch_diy_bracelet_creator_main/   # 原始素材（每个子目录含 screen.png）
└── REDO_PLAYBOOK.md               # 重做/维护手册
```

---

## 🧩 添加新水晶素材指南

素材图来自「每个子目录含 `screen.png` 的写实宝石图」压缩包（如 `全脉轮水晶素材/`、`海底轮（Root Chakra）水晶素材/`）。转换流程把任意素材目录里的图片，处理成与现有珠子同款的**透明圆珠 PNG** 和**实心版 PNG**，再登记进素材库。

### 1. 准备素材目录

把素材放进一个文件夹，结构如下（子目录名随意，关键是有 `screen.png`）：

```
全脉轮水晶素材/
├── high_resolution_photorealistic_..._of_a_citrine_yellow/
│   └── screen.png          # 1024x1024 写实宝石图（RGB 即可，脚本会自动去背景）
├── ...
└── lumina_aura/             # 没有 screen.png 的子目录会被自动跳过
    └── DESIGN.md
```

### 2. 登记素材映射（MAPPING）

打开 `scripts/convert_beads.py`，在 `MAPPING` 里为**每个**素材子目录加一行：

```python
# (文件夹关键词, 珠子 id, 实心版背景填充色 hex)
MAPPING = [
    ("citrine_yellow", "citrine", "#e0b020"),
    ("clear_quartz_white", "clear-quartz", "#e8eef2"),
    # ……
]
```

- **文件夹关键词**：能唯一匹配子目录名的一段字符串（如 `citrine_yellow`）。
- **珠子 id**：素材库与图片文件名用的 kebab-case 短名（如 `citrine` → 输出 `public/beads/citrine.png`）。
- **实心版背景色**：该宝石的代表色，用于 `-solid.png` 实心背景。

> 脚本会自动跳过「输出已存在」的珠子，所以与现有库重复的素材（如 `lapis-lazuli`、`amethyst`、`red-rabbit-hair`）只需在 MAPPING 里省略即可，不会覆盖已有图。

### 3. 运行转换脚本

需要 Python 环境，并安装：`pip install rembg onnxruntime opencv-python pillow numpy`（首选 `rembg` 去背景；不可用时自动回退 `OpenCV grabCut`）。

```bash
# 默认处理「全脉轮水晶素材」
python scripts/convert_beads.py

# 或指定任意素材目录
python scripts/convert_beads.py --src 海底轮（Root Chakra）水晶素材
```

脚本会：去背景 → 取最大连通前景 → 以最小外接圆做圆形遮罩 → 居中裁成正方形，输出：

```
public/beads/<id>.png          # 透明圆珠（用于 2D 预览与选石卡）
public/beads/<id>-solid.png    # 实心版（用于详情大图）
```

### 4. 登记到素材库（src/data.ts）

在 `GEMSTONES` 数组末尾新增一条记录，关键是**脉轮分类字段**与图片路径：

```ts
{
  id: "citrine",
  nameEn: "Citrine",
  nameCn: "黄水晶",
  taglineEn: "Abundance & Confidence",
  taglineCn: "财富与自信",
  color: "#e0b020",                 // 槽位背景色
  roughness: 0.3, metalness: 0.0, transmission: 0.6, opacity: 0.95, clearcoat: 0.4,
  chakraEn: "Solar Plexus",         // 脉轮（英文）
  chakraCn: "太阳轮",               // 脉轮（中文）
  chakraColor: "#e0b020",          // 脉轮主题色
  chakraSubEn: "Draws abundance and lights the self.",
  chakraSubCn: "招引丰盛，点亮自我。",
  descriptionEn: "…", descriptionCn: "…",
  size: "8mm 圆珠", grade: "AAA 级", finishEn: "Polished", finishCn: "抛光",
  imageUrl: "/beads/citrine.png",
  detailImageUrl: "/beads/citrine-solid.png",
  perfectPairingEn: "…", perfectPairingCn: "…",
  perfectPairingImage: "/beads/golden-rutilated.png",
}
```

**七大脉轮**取值参考：`Root / 海底轮`、`Sacral / 脐轮`、`Solar Plexus / 太阳轮`、`Heart / 心轮`、`Throat / 喉轮`、`Third Eye / 眉心轮`、`Crown / 顶轮`，以及 `All Chakras / 全脉轮`（如白水晶、金发晶疗愈）。

新增后前端会自动应用到 **2D 平面预览**、**选石卡**、**影棚级渲染**与**详情弹窗**，无需其它改动。

> 更多维护细节见 [`REDO_PLAYBOOK.md`](./REDO_PLAYBOOK.md)。

---

## 📄 License

本项目仅供学习与个人使用。
