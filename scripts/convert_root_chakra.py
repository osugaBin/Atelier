"""把「海底轮（Root Chakra）水晶素材」里的 20 张写实宝石图，转换成与现有珠子同款的
透明圆珠 PNG（/beads/<id>.png）和实心版（/beads/<id>-solid.png）。

处理流程（与 scripts/convert_all_beads.py 一致）：
  去背景（优先 rembg，不可用则回退 grabCut） -> 取最大连通前景 ->
  以最小外接圆做圆形遮罩 -> 居中裁成正方形。

用法：
  python3 scripts/convert_root_chakra.py
"""
import os
import sys
import numpy as np
import cv2
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_ROOT = os.path.join(ROOT, "海底轮（Root Chakra）水晶素材")
OUT = os.path.join(ROOT, "public", "beads")

# 文件夹关键词 -> (珠子 id, 实心版背景填充色 hex)
# 注意：black_onyx_bead / red_carnelian_bead 等文件夹名末尾带点，substring 匹配不受影响。
MAPPING = [
    ("black_golden_super", "black-golden-super", "#5a4a1f"),
    ("black_obsidian", "black-obsidian", "#15151a"),
    ("black_onyx_bead", "black-onyx", "#202024"),
    ("black_rutilated", "black-rutilated", "#2e2a26"),
    ("black_tourmaline", "black-tourmaline", "#1f1f24"),
    ("bronzite_lucky", "bronzite", "#6e4b2a"),
    ("golden_strawberry", "golden-strawberry", "#b5465c"),
    ("herkimer_diamond", "herkimer-diamond", "#dfe9ee"),
    ("red_carnelian_bead", "red-carnelian", "#c0412a"),
    ("red_cinnabar_bead", "red-cinnabar", "#c8302b"),
    ("red_coral_bead", "red-coral", "#e2736a"),
    ("red_phantoms_red", "red-phantom", "#9b3b46"),
    ("red_rabbit_hair", "red-rabbit-hair", "#c25a63"),
    ("red_ruby_bead", "red-ruby", "#a01b2e"),
    ("red_rutilated", "red-rutilated", "#b5432f"),
    ("red_tourmaline", "red-tourmaline", "#c64a6a"),
    ("silver_sheen", "silver-sheen", "#a8aeb6"),
    ("smoky_quartz_tea", "smoky-quartz", "#6e5a48"),
    ("southern_red_agate", "red-agate", "#a83a2e"),
    ("starry_arfvedsonite", "starry-arfvedsonite", "#28344d"),
]

# 探测 rembg 是否可用
try:
    from rembg import remove as rembg_remove

    HAVE_REMBG = True
    print("[info] 使用 rembg 去背景")
except Exception:
    HAVE_REMBG = False
    print("[info] rembg 不可用，回退 grabCut 去背景")


def hex2rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))


def largest_component_mask(mask_bool):
    num, labels, stats, _ = cv2.connectedComponentsWithStats(
        mask_bool.astype("uint8"), connectivity=8
    )
    if num <= 1:
        return mask_bool
    areas = stats[1:, cv2.CC_STAT_AREA]
    largest = int(areas.argmax()) + 1
    return labels == largest


def fg_mask_rembg(img_bgr):
    rgba = rembg_remove(img_bgr)  # 返回 BGRA
    rgba = cv2.cvtColor(rgba, cv2.COLOR_BGRA2RGBA)
    alpha = rgba[:, :, 3]
    return (alpha > 10), rgba


def fg_mask_grabcut(img_bgr):
    h, w = img_bgr.shape[:2]
    mask = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
    margin = max(4, int(min(h, w) * 0.04))
    mask[margin : h - margin, margin : w - margin] = cv2.GC_PR_FGD
    # 外圈明确为背景
    mask[0:margin, :] = cv2.GC_BGD
    mask[h - margin :, :] = cv2.GC_BGD
    mask[:, 0:margin] = cv2.GC_BGD
    mask[:, w - margin :] = cv2.GC_BGD
    bgd = np.zeros((1, 65), np.float64)
    fgd = np.zeros((1, 65), np.float64)
    rect = (margin, margin, w - 2 * margin, h - 2 * margin)
    cv2.grabCut(img_bgr, mask, rect, bgd, fgd, 5, cv2.GC_INIT_WITH_MASK)
    fg = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype("uint8")
    return fg > 0, None


def process(bead_id, src, solid_hex):
    if not os.path.exists(src):
        print(f"  [跳过] 找不到源图: {src}")
        return False
    img = cv2.imread(src, cv2.IMREAD_COLOR)  # BGR
    if img is None:
        print(f"  [跳过] 无法读取: {src}")
        return False

    if HAVE_REMBG:
        mask_bool, rgba = fg_mask_rembg(img)
        rgba = cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGRA)  # 统一成 BGRA 便于后续
        rgba = cv2.cvtColor(rgba, cv2.COLOR_BGRA2RGBA)
    else:
        mask_bool, _ = fg_mask_grabcut(img)
        rgba = cv2.cvtColor(img, cv2.COLOR_BGR2RGBA)

    mask = largest_component_mask(mask_bool)

    ys, xs = np.where(mask)
    if len(xs) == 0:
        print(f"  [跳过] {bead_id}: 未检测到珠子前景")
        return False

    (cx, cy), r = cv2.minEnclosingCircle(
        np.stack([xs, ys], axis=1).astype("float32")
    )
    r = int(r * 1.03) + 4
    h, w = mask.shape
    Y, X = np.ogrid[:h, :w]
    circ = (X - cx) ** 2 + (Y - cy) ** 2 <= r * r
    new_alpha = ((mask & circ).astype("uint8")) * 255
    rgba[:, :, 3] = new_alpha

    x0, x1 = max(0, int(cx - r)), min(w, int(cx + r))
    y0, y1 = max(0, int(cy - r)), min(h, int(cy + r))
    crop = rgba[y0:y1, x0:x1]
    sz = max(crop.shape[0], crop.shape[1])
    sq = Image.new("RGBA", (sz, sz), (0, 0, 0, 0))
    sq.paste(Image.fromarray(crop), ((sz - crop.shape[1]) // 2, (sz - crop.shape[0]) // 2))

    sq.save(os.path.join(OUT, f"{bead_id}.png"), "PNG")
    print(f"  透明圆球 -> {bead_id}.png ({sz}x{sz})")

    solid_color = hex2rgb(solid_hex)
    solid = Image.new("RGBA", (sz, sz), (*solid_color, 255))
    solid.paste(sq, (0, 0), sq)
    solid.save(os.path.join(OUT, f"{bead_id}-solid.png"), "PNG")
    print(f"  实心版   -> {bead_id}-solid.png")

    frac = int(new_alpha.sum()) / (new_alpha.size * 255)
    print(f"  前景占比 ~ {frac*100:.1f}%")
    return True


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    count = 0
    for name in sorted(os.listdir(SRC_ROOT)):
        d = os.path.join(SRC_ROOT, name)
        if not os.path.isdir(d):
            continue
        bid = None
        for key, b, _ in MAPPING:
            if key in name:
                bid = b
                break
        if not bid:
            continue
        screen = os.path.join(d, "screen.png")
        if not os.path.exists(screen):
            print(f"[跳过] {name}: 无 screen.png")
            continue
        solid_hex = dict((b, h) for k, b, h in MAPPING)[bid]
        print(f"[处理] {bid}  <-  {name}")
        if process(bid, screen, solid_hex):
            count += 1
    print(f"完成，共处理 {count} 个素材。输出目录: {OUT}")
