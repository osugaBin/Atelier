"""
用 rembg 自动抠掉珠子照片的背景，输出透明 PNG（居中裁剪到 400x400）。
用法:
  python3 scripts/process_beads.py
输入: assets/beads/<id>.png
输出: 覆盖写回 assets/beads/<id>.png（透明底）
"""
import os
import cv2
import numpy as np
from PIL import Image
from rembg import remove

BEADS_DIR = os.path.join(os.path.dirname(__file__), "..", "assets", "beads")

# 需要处理的珠子（与 data.ts 中的 id 对应）
BEAD_IDS = ["rose-quartz", "amethyst", "lapis-lazuli", "gold-spacer"]

# 珠子本色（取自 src/data.ts 的 color 字段），用于给 3D 版本填充背景
GEM_COLORS = {
    "rose-quartz": (255, 183, 197),   # #ffb7c5
    "amethyst": (111, 45, 168),       # #6f2da8
    "lapis-lazuli": (30, 58, 138),    # #1e3a8a
    "gold-spacer": (212, 175, 55),    # #d4af37 金色
}


def process_bead(bead_id, image_path, output_path):
    img = cv2.imread(image_path)
    if img is None:
        print(f"  未找到图片，跳过: {image_path}")
        return False

    # AI 自动去背景（U2-Net），生成带透明通道的 RGBA
    img_rgba = remove(img)
    pil_img = Image.fromarray(cv2.cvtColor(img_rgba, cv2.COLOR_BGRA2RGBA))

    # 用 alpha 通道找主体（珠子）轮廓
    alpha = img_rgba[:, :, 3]
    contours, _ = cv2.findContours(alpha, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

    if not contours:
        print(f"  未检测到珠子轮廓，保留原图: {image_path}")
        return False

    max_contour = max(contours, key=cv2.contourArea)
    x, y, w, h = cv2.boundingRect(max_contour)

    padding = 20
    x = max(0, x - padding)
    y = max(0, y - padding)
    w = min(alpha.shape[1] - x, w + 2 * padding)
    h = min(alpha.shape[0] - y, h + 2 * padding)

    cropped = pil_img.crop((x, y, x + w, y + h))

    target_size = 400
    new_img = Image.new("RGBA", (target_size, target_size), (255, 255, 255, 0))
    offset_x = (target_size - cropped.width) // 2
    offset_y = (target_size - cropped.height) // 2
    new_img.paste(cropped, (offset_x, offset_y))

    new_img.save(output_path, "PNG")
    print(f"  处理成功(透明) -> {output_path}")

    # 额外生成一版：用宝石本色填充背景，供 3D 球面贴图使用（看起来像实心珠子）
    solid_path = os.path.join(
        os.path.dirname(output_path),
        f"{os.path.splitext(os.path.basename(output_path))[0]}-solid.png",
    )
    bg_color = GEM_COLORS.get(bead_id, (230, 230, 230))
    solid_img = Image.new("RGBA", (target_size, target_size), (*bg_color, 255))
    solid_img.paste(cropped, (offset_x, offset_y), cropped)  # 用 cutout 作为 mask 粘贴
    solid_img.save(solid_path, "PNG")
    print(f"  处理成功(实心) -> {solid_path}")
    return True


def main():
    for bead_id in BEAD_IDS:
        src = os.path.join(BEADS_DIR, f"{bead_id}.png")
        if not os.path.exists(src):
            print(f"[跳过] 找不到 {src}")
            continue
        print(f"[处理] {bead_id}")
        process_bead(bead_id, src, src)


if __name__ == "__main__":
    main()
