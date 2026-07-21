"""通用水晶素材转换脚本。

把某个「素材目录」里、每个含 screen.png 的子文件夹，转换成与现有珠子同款的
透明圆珠 PNG（/beads/<id>.png）和实心版（/beads/<id>-solid.png）。

处理流程（与 scripts/convert_all_beads.py 一致）：
  去背景（优先 rembg，不可用则回退 grabCut） -> 取最大连通前景 ->
  以最小外接圆做圆形遮罩 -> 居中裁成正方形。

用法：
  python3 scripts/convert_beads.py                # 默认处理「全脉轮水晶素材」
  python3 scripts/convert_beads.py --src 其它目录   # 处理任意素材目录

只需在下方 MAPPING 里为每个子文件夹加一行 (文件夹关键词, 珠子id, 实心背景色) 即可。
已存在同名输出图的会被自动跳过（避免覆盖已有素材）。
"""
import os
import sys
import argparse
import numpy as np
import cv2
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "beads")
DEFAULT_SRC = os.path.join(ROOT, "全脉轮水晶素材")

# (文件夹关键词, 珠子 id, 实心版背景填充色 hex)
MAPPING = [
    ("blue_kyanite_bead", "blue-kyanite", "#3a6ea5"),
    ("blue_tiger_eye", "blue-tiger-eye", "#4a6b8a"),
    ("citrine_yellow", "citrine", "#e0b020"),
    ("clear_quartz_white", "clear-quartz", "#e8eef2"),
    ("dumortierite_bead", "dumortierite", "#3b5b8c"),
    ("golden_healer", "golden-healer", "#d9c27a"),
    ("golden_rutilated", "golden-rutilated", "#caa83a"),
    ("green_phantoms", "green-phantom", "#4a9d5b"),
    ("green_rutilated", "green-rutilated", "#4f9d56"),
    ("green_strawberry", "green-strawberry", "#7fb87f"),
    ("green_tourmaline", "green-tourmaline", "#3f9d6a"),
    ("larimar_bead", "larimar", "#6fb7d6"),
    ("malachite_bead", "malachite", "#1f7a4d"),
    ("purple_mica", "purple-mica", "#7a5a9b"),
    ("purple_rutilated", "purple-rutilated", "#8a5fb0"),
    ("red_hematoid_quartz", "red-hematoid", "#8a3b3b"),
    ("rutilated_citrine", "rutilated-citrine", "#d8b13a"),
    ("sodalite_bead", "sodalite", "#3a5a9c"),
    ("sugilite_bead", "sugilite", "#6a3a7a"),
    ("sunstone_bead", "sunstone", "#d98a4a"),
    ("white_rabbit_hair", "white-rabbit-hair", "#eae6ef"),
    ("yellow_phantoms", "yellow-phantom", "#c9a93a"),
    ("yellow_rabbit_hair", "yellow-rabbit-hair", "#d4b24a"),
    ("yellow_tiger_eye", "yellow-tiger-eye", "#c9962e"),
    ("amazonite_bead", "amazonite", "#54b0a0"),
    ("aquamarine_bead", "aquamarine", "#6fd0d6"),
    ("orange_moonstone", "orange-moonstone", "#e0a060"),
    # 以下为与现有库重复的素材，已存在则不处理：
    # lapis_lazuli_bead -> lapis-lazuli (原库已有)
    # amethyst_crystal  -> amethyst (原库已有)
    # red_rabbit_hair   -> red-rabbit-hair (已加入海底轮系列)
]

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
    rgba = rembg_remove(img_bgr)
    rgba = cv2.cvtColor(rgba, cv2.COLOR_BGRA2RGBA)
    alpha = rgba[:, :, 3]
    return (alpha > 10), rgba


def fg_mask_grabcut(img_bgr):
    h, w = img_bgr.shape[:2]
    mask = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
    margin = max(4, int(min(h, w) * 0.04))
    mask[margin : h - margin, margin : w - margin] = cv2.GC_PR_FGD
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
    img = cv2.imread(src, cv2.IMREAD_COLOR)
    if img is None:
        print(f"  [跳过] 无法读取: {src}")
        return False

    if HAVE_REMBG:
        mask_bool, rgba = fg_mask_rembg(img)
        rgba = cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGRA)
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
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", default=DEFAULT_SRC, help="素材根目录")
    args = ap.parse_args()

    SRC_ROOT = args.src
    if not os.path.isdir(SRC_ROOT):
        print(f"[错误] 素材目录不存在: {SRC_ROOT}")
        sys.exit(1)

    os.makedirs(OUT, exist_ok=True)
    key2id = dict((k, b) for k, b, _ in MAPPING)
    id2hex = dict((b, h) for k, b, h in MAPPING)
    count = 0
    for name in sorted(os.listdir(SRC_ROOT)):
        d = os.path.join(SRC_ROOT, name)
        if not os.path.isdir(d):
            continue
        bid = None
        for key, b in key2id.items():
            if key in name:
                bid = b
                break
        if not bid:
            continue
        screen = os.path.join(d, "screen.png")
        if not os.path.exists(screen):
            print(f"[跳过] {name}: 无 screen.png")
            continue
        out_png = os.path.join(OUT, f"{bid}.png")
        if os.path.exists(out_png):
            print(f"[跳过] {bid}: 输出已存在 ({out_png})")
            continue
        print(f"[处理] {bid}  <-  {name}")
        if process(bid, screen, id2hex[bid]):
            count += 1
    print(f"完成，本次共处理 {count} 个素材。输出目录: {OUT}")
