# Atelier · 水晶手串定制工坊

一个基于 React + Vite 的水晶手串在线 DIY 定制应用。用户可以自由挑选宝石珠子、调整手串长度，在 **2D 平面预览**中实时看到用真实素材图拼出的手串效果，并可一键生成**影棚级渲染图**、保存与分享设计。

> UI 遵循 “Lumina Aura” 设计规范（Playfair Display 标题 / Manrope 正文、柔玫瑰主色、玻璃拟态），追求精致、治愈的珠宝质感。

---

## ✨ 功能特性

- **宝石素材库**：多种真实水晶/宝石与金银隔珠、吊坠，均使用去背景后的高清素材图。
- **2D 平面预览**：珠子沿圆环精确排布（相邻珠子按周长自动相切），点击任意槽位即可替换宝石，选中珠有放大高亮。相比 3D 渲染更轻量、加载更快。
- **影棚级渲染图**：一键把当前手串生成为带影棚背景、光影的高质感 2D 渲染图，可切换背景、调整珠子尺寸并下载 PNG。
- **手串长度调节**：14–22 颗自适应排布。
- **保存设计与分享**：保存当前搭配并生成分享。
- **每日能量寄语**：随机展示治愈系文案。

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
│   └── convert_all_beads.py       # 通用素材转换脚本（去背景 + 裁圆 + 生成实心版）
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
├── stitch_diy_bracelet_creator_main/   # 原始素材（每个子目录含 screen.png）
└── REDO_PLAYBOOK.md               # 重做/维护手册
```

---

## 🧩 添加新的珠子素材

1. 把包含 `screen.png` 的素材文件夹放入 `stitch_diy_bracelet_creator_main/`。
2. 运行转换脚本（需要 Python 环境，含 rembg / opencv / pillow / numpy）：
   ```bash
   python scripts/convert_all_beads.py
   ```
   脚本会去背景、按最小外接圆裁成圆球透明图，并生成 `-solid` 实心版，输出到 `public/beads/`。
3. 在 `src/data.ts` 的 `GEMSTONES` 中新增一条记录，`imageUrl` 指向 `/beads/<id>.png`。
4. 前端会自动应用到 2D 平面预览与影棚渲染。

> 更多细节见 [`REDO_PLAYBOOK.md`](./REDO_PLAYBOOK.md)。

---

## 📄 License

本项目仅供学习与个人使用。
