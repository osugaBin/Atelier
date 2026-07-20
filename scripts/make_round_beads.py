"""把珠子图处理成「只有圆球」的透明 PNG。

源图用 stitch_diy_bracelet_creator_main 里的原始素材（浅色纯色背景的珠子照片）。
对每张图：rembg 去背景 -> 取最大连通前景 -> 以最小外接圆做圆形遮罩 -> 居中裁剪为正方形。
输出透明版 <id>.png（2D/平面用）和实心版 <id>-solid.png。

仅处理用户指定的 3 颗（rose-quartz / amethyst / gold-spacer），lapis-lazuli 保持原样。
"""
import os
import numpy as np
import cv2
from PIL import Image
from rembg import remove

OUT = "assets/beads"
STITCH = "stitch_diy_bracelet_creator_main"

SRC = {
    "rose-quartz": f"{STITCH}/high_resolution_photorealistic_isolated_gemstone_asset_of_a_rose_quartz_crystal/screen.png",
    "amethyst": f"{STITCH}/high_resolution_photorealistic_isolated_gemstone_asset_of_an_amethyst_crystal/screen.png",
    "gold-spacer": f"{STITCH}/high_resolution_photorealistic_isolated_asset_of_a_gold_spacer_charm_for/screen.png",
}

# 珠子本色（取自 src/data.ts 的 color 字段），用于实心版背景填充
GEM_COLORS = {
    "rose-quartz": (255, 183, 197),  # #ffb7c5
    "amethyst": (111, 45, 168),      # #6f2da8
    "gold-spacer": (212, 175, 55),   # #d4af37
}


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
        print(f"[跳过] 找不到源图: {src}")
        return
    img = cv2.imread(src, cv2.IMREAD_UNCHANGED)  # BGR / BGRA
    rgba = remove(img)                            # rembg 返回 BGRA
    rgba = cv2.cvtColor(rgba, cv2.COLOR_BGRA2RGBA)  # -> RGBA

    alpha = rgba[:, :, 3]
    mask = largest_component_mask(alpha > 10)

    ys, xs = np.where(mask)
    if len(xs) == 0:
        print(f"[跳过] {bead_id}: 未检测到珠子前景")
        return

    # 最小外接圆 -> 圆形遮罩（保证「只有圆球」）
    (cx, cy), r = cv2.minEnclosingCircle(
        np.stack([xs, ys], axis=1).astype("float32")
    )
    r = int(r * 1.03) + 4  # 轻微留边
    h, w = mask.shape
    Y, X = np.ogrid[:h, :w]
    circ = (X - cx) ** 2 + (Y - cy) ** 2 <= r * r
    new_alpha = (mask & circ).astype("uint8") * 255
    rgba[:, :, 3] = new_alpha

    # 按圆形裁 bounding box，居中到正方形
    x0, x1 = max(0, int(cx - r)), min(w, int(cx + r))
    y0, y1 = max(0, int(cy - r)), min(h, int(cy + r))
    crop = rgba[y0:y1, x0:x1]
    sz = max(crop.shape[0], crop.shape[1])
    sq = Image.new("RGBA", (sz, sz), (0, 0, 0, 0))
    sq.paste(Image.fromarray(crop), ((sz - crop.shape[1]) // 2, (sz - crop.shape[0]) // 2))

    sq.save(os.path.join(OUT, f"{bead_id}.png"), "PNG")
    print(f"  透明圆球 -> {bead_id}.png ({sz}x{sz})")

    solid = Image.new("RGBA", (sz, sz), (*GEM_COLORS[bead_id], 255))
    solid.paste(sq, (0, 0), sq)
    solid.save(os.path.join(OUT, f"{bead_id}-solid.png"), "PNG")
    print(f"  实心版   -> {bead_id}-solid.png")


if __name__ == "__main__":
    for bead_id, src in SRC.items():
        print(f"[处理] {bead_id}")
        process(bead_id, src)
    print("完成。")
