"""通用珠子图转换：扫描 stitch_diy_bracelet_creator_main 下所有素材目录，
把每张 screen.png 处理成「只有圆球」的透明 PNG，并生成实心版，输出到 public/beads/。

处理流程（对每个素材）：
  rembg 去背景 -> 取最大连通前景 -> 以最小外接圆做圆形遮罩 -> 居中裁成正方形
  输出 <id>.png（透明，2D/平面/选择卡用）和 <id>-solid.png（实心，3D 球面贴图用）

id 通过与素材目录名的关键词匹配自动推断，新增素材只需在 STITCH 目录下丢入含 screen.png 的文件夹即可。
"""
import os
import numpy as np
import cv2
from PIL import Image
from rembg import remove

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STITCH = os.path.join(ROOT, "stitch_diy_bracelet_creator_main")
OUT = os.path.join(ROOT, "public", "beads")

# 目录关键词 -> 珠子 id（新增素材按此规则自动归类）
FOLDER_KEYS = [
    ("rose_quartz", "rose-quartz"),
    ("amethyst", "amethyst"),
    ("lapis_lazuli", "lapis-lazuli"),
    ("moonstone", "moonstone"),
    ("green_aventurine", "aventurine"),
    ("gold_spacer", "gold-spacer"),
    ("silver_spacer", "silver-spacer"),
    ("decorative_gold_charm", "gold-charm"),
    ("garnet", "garnet"),
    ("turquoise", "turquoise"),
]

# 实心版背景填充色（宝石本色），避免 3D 球面贴图出现透明破洞
GEM_COLORS = {
    "rose-quartz": (255, 183, 197),   # #ffb7c5
    "amethyst": (111, 45, 168),       # #6f2da8
    "lapis-lazuli": (30, 58, 138),   # #1e3a8a
    "moonstone": (232, 228, 240),     # 月光石：淡紫白
    "aventurine": (74, 160, 90),      # 绿东陵：绿
    "gold-spacer": (212, 175, 55),    # #d4af37
    "silver-spacer": (192, 192, 192), # 银
    "gold-charm": (212, 175, 55),     # 金
    "garnet": (155, 27, 48),          # 石榴石：酒红
    "turquoise": (48, 180, 170),      # 绿松石：蓝绿
}


def folder_to_id(name: str):
    for key, bid in FOLDER_KEYS:
        if key in name:
            return bid
    return None


def largest_component_mask(mask_bool):
    num, labels, stats, _ = cv2.connectedComponentsWithStats(
        mask_bool.astype("uint8"), connectivity=8
    )
    if num <= 1:
        return mask_bool
    areas = stats[1:, cv2.CC_STAT_AREA]
    largest = int(areas.argmax()) + 1
    return labels == largest


def process(bead_id, src):
    if not os.path.exists(src):
        print(f"  [跳过] 找不到源图: {src}")
        return
    img = cv2.imread(src, cv2.IMREAD_UNCHANGED)  # BGR / BGRA
    rgba = remove(img)                             # rembg 返回 BGRA
    rgba = cv2.cvtColor(rgba, cv2.COLOR_BGRA2RGBA)

    alpha = rgba[:, :, 3]
    mask = largest_component_mask(alpha > 10)

    ys, xs = np.where(mask)
    if len(xs) == 0:
        print(f"  [跳过] {bead_id}: 未检测到珠子前景")
        return

    (cx, cy), r = cv2.minEnclosingCircle(
        np.stack([xs, ys], axis=1).astype("float32")
    )
    r = int(r * 1.03) + 4  # 轻微留边
    h, w = mask.shape
    Y, X = np.ogrid[:h, :w]
    circ = (X - cx) ** 2 + (Y - cy) ** 2 <= r * r
    new_alpha = (mask & circ).astype("uint8") * 255
    rgba[:, :, 3] = new_alpha

    x0, x1 = max(0, int(cx - r)), min(w, int(cx + r))
    y0, y1 = max(0, int(cy - r)), min(h, int(cy + r))
    crop = rgba[y0:y1, x0:x1]
    sz = max(crop.shape[0], crop.shape[1])
    sq = Image.new("RGBA", (sz, sz), (0, 0, 0, 0))
    sq.paste(Image.fromarray(crop), ((sz - crop.shape[1]) // 2, (sz - crop.shape[0]) // 2))

    sq.save(os.path.join(OUT, f"{bead_id}.png"), "PNG")
    print(f"  透明圆球 -> {bead_id}.png ({sz}x{sz})")

    solid = Image.new("RGBA", (sz, sz), (*GEM_COLORS.get(bead_id, (230, 230, 230)), 255))
    solid.paste(sq, (0, 0), sq)
    solid.save(os.path.join(OUT, f"{bead_id}-solid.png"), "PNG")
    print(f"  实心版   -> {bead_id}-solid.png")


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    count = 0
    for name in sorted(os.listdir(STITCH)):
        if not os.path.isdir(os.path.join(STITCH, name)):
            continue
        bid = folder_to_id(name)
        if not bid:
            continue
        screen = os.path.join(STITCH, name, "screen.png")
        if not os.path.exists(screen):
            print(f"[跳过] {name}: 无 screen.png")
            continue
        print(f"[处理] {bid}  <-  {name}")
        process(bid, screen)
        count += 1
    print(f"完成，共处理 {count} 个素材。输出目录: {OUT}")
