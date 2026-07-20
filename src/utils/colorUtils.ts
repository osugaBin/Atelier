/**
 * Color manipulation and procedural bead generation utilities
 */

// Lighten a hex color by a percentage
export function lightenColor(hex: string, percent: number): string {
  hex = hex.replace(/^\s*#|\s*$/g, "");
  if (hex.length === 3) {
    hex = hex.replace(/(.)/g, "$1$1");
  }
  let r = parseInt(hex.substr(0, 2), 16);
  let g = parseInt(hex.substr(2, 2), 16);
  let b = parseInt(hex.substr(4, 2), 16);

  r = Math.min(255, Math.floor(r + (255 - r) * (percent / 100)));
  g = Math.min(255, Math.floor(g + (255 - g) * (percent / 100)));
  b = Math.min(255, Math.floor(b + (255 - b) * (percent / 100)));

  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

// Darken a hex color by a percentage
export function darkenColor(hex: string, percent: number): string {
  hex = hex.replace(/^\s*#|\s*$/g, "");
  if (hex.length === 3) {
    hex = hex.replace(/(.)/g, "$1$1");
  }
  let r = parseInt(hex.substr(0, 2), 16);
  let g = parseInt(hex.substr(2, 2), 16);
  let b = parseInt(hex.substr(4, 2), 16);

  r = Math.max(0, Math.floor(r * (1 - percent / 100)));
  g = Math.max(0, Math.floor(g * (1 - percent / 100)));
  b = Math.max(0, Math.floor(b * (1 - percent / 100)));

  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

// Generate a high-fidelity 3D shaded sphere base64 data URL
export function generateBeadDataUrl(
  colorHex: string,
  clarity: "opaque" | "translucent" | "transparent",
  specialTexture?: "lapis" | "citrine" | "aquamarine"
): string {
  if (typeof document === "undefined") return "";

  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const cx = 64;
  const cy = 64;
  const r = 50;

  // Clear canvas
  ctx.clearRect(0, 0, 128, 128);

  // Soft spherical shadow under the bead
  ctx.beginPath();
  ctx.arc(cx, cy + 5, r, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(45, 20, 10, 0.12)";
  ctx.filter = "blur(5px)";
  ctx.fill();
  ctx.filter = "none";

  // Base sphere radial gradient
  const grad = ctx.createRadialGradient(cx - r / 3, cy - r / 3, 4, cx, cy, r);

  let finalColor = colorHex;
  if (specialTexture === "lapis") {
    finalColor = "#1e3a8a"; // Deep royal blue
    grad.addColorStop(0, "#3b82f6");
    grad.addColorStop(0.4, "#1e3a8a");
    grad.addColorStop(0.8, "#172554");
    grad.addColorStop(1, "#0f172a");
  } else if (specialTexture === "citrine") {
    finalColor = "#fbbf24"; // Warm golden yellow
    grad.addColorStop(0, "#fde047");
    grad.addColorStop(0.35, "#fbbf24");
    grad.addColorStop(0.75, "#d97706");
    grad.addColorStop(0.95, "#fef08a"); // Inner glow
    grad.addColorStop(1, "#78350f");
  } else if (specialTexture === "aquamarine") {
    finalColor = "#a5f3fc"; // Glowing sky blue
    grad.addColorStop(0, "#e0f7fa");
    grad.addColorStop(0.3, "#a5f3fc");
    grad.addColorStop(0.75, "#06b6d4");
    grad.addColorStop(0.92, "#cffafe"); // Light refraction
    grad.addColorStop(1, "#0891b2");
  } else {
    if (clarity === "opaque") {
      grad.addColorStop(0, lightenColor(colorHex, 35));
      grad.addColorStop(0.4, colorHex);
      grad.addColorStop(1, darkenColor(colorHex, 45));
    } else if (clarity === "translucent") {
      grad.addColorStop(0, lightenColor(colorHex, 45));
      grad.addColorStop(0.35, colorHex);
      grad.addColorStop(0.75, darkenColor(colorHex, 25));
      grad.addColorStop(0.95, lightenColor(colorHex, 15)); // internal back-scattering glow
      grad.addColorStop(1, darkenColor(colorHex, 10));
    } else {
      // Transparent glass-like
      grad.addColorStop(0, "rgba(255, 255, 255, 0.85)");
      grad.addColorStop(0.2, lightenColor(colorHex, 35) + "90");
      grad.addColorStop(0.6, colorHex + "50");
      grad.addColorStop(0.9, darkenColor(colorHex, 30) + "a0");
      grad.addColorStop(1, lightenColor(colorHex, 10) + "b0");
    }
  }

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  // Draw natural textures inside the bead for special varieties
  if (specialTexture === "lapis") {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    // 1. Mottling white clouds
    for (let i = 0; i < 6; i++) {
      const mx = cx + (Math.random() - 0.5) * r * 1.2;
      const my = cy + (Math.random() - 0.5) * r * 1.2;
      const mr = Math.random() * 20 + 8;
      const cloudGrad = ctx.createRadialGradient(mx, my, 1, mx, my, mr);
      cloudGrad.addColorStop(0, "rgba(241, 245, 249, 0.18)");
      cloudGrad.addColorStop(1, "rgba(241, 245, 249, 0)");
      ctx.fillStyle = cloudGrad;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Pyrite gold sparkle particles
    for (let i = 0; i < 40; i++) {
      const fx = cx + (Math.random() - 0.5) * r * 1.5;
      const fy = cy + (Math.random() - 0.5) * r * 1.5;
      const dist = Math.sqrt((fx - cx) ** 2 + (fy - cy) ** 2);
      if (dist < r - 2) {
        const size = Math.random() * 2 + 0.6;
        ctx.fillStyle = Math.random() > 0.4 ? "#f1c40f" : "#d4af37";
        ctx.fillRect(fx, fy, size, size);
      }
    }
    ctx.restore();
  } else if (specialTexture === "citrine") {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    // 1. Translucent icy crackle lines
    ctx.strokeStyle = "rgba(254, 240, 138, 0.45)";
    ctx.lineWidth = 1;
    for (let j = 0; j < 6; j++) {
      ctx.beginPath();
      let lx = cx + (Math.random() - 0.5) * r * 0.7;
      let ly = cy + (Math.random() - 0.5) * r * 0.7;
      ctx.moveTo(lx, ly);
      for (let k = 0; k < 4; k++) {
        lx += (Math.random() - 0.5) * r * 0.35;
        ly += (Math.random() - 0.5) * r * 0.35;
        ctx.lineTo(lx, ly);
      }
      ctx.stroke();
    }

    // 2. Glowing inner shards (crystallite facets)
    for (let i = 0; i < 5; i++) {
      const sx = cx + (Math.random() - 0.5) * r * 0.5;
      const sy = cy + (Math.random() - 0.5) * r * 0.5;
      const size = Math.random() * 10 + 5;
      ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + size, sy + size * 0.3);
      ctx.lineTo(sx + size * 0.2, sy + size * 0.9);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  } else if (specialTexture === "aquamarine") {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    // 1. Soft feather clouds (ice cotton)
    for (let i = 0; i < 5; i++) {
      const mx = cx + (Math.random() - 0.5) * r * 0.8;
      const my = cy + (Math.random() - 0.5) * r * 0.8;
      const mr = Math.random() * 22 + 6;
      const cloudGrad = ctx.createRadialGradient(mx, my, 1, mx, my, mr);
      cloudGrad.addColorStop(0, "rgba(255, 255, 255, 0.38)");
      cloudGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = cloudGrad;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Crystal growth lines
    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.lineWidth = 0.8;
    for (let j = 0; j < 3; j++) {
      ctx.beginPath();
      let lx = cx + (Math.random() - 0.5) * r * 0.6;
      let ly = cy + (Math.random() - 0.5) * r * 0.6;
      ctx.moveTo(lx, ly);
      for (let k = 0; k < 3; k++) {
        lx += (Math.random() - 0.5) * r * 0.3;
        ly += (Math.random() - 0.5) * r * 0.3;
        ctx.lineTo(lx, ly);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Strong Specular Highlight (shiny reflection of light source on top left)
  const specGrad = ctx.createRadialGradient(
    cx - r / 2.5,
    cy - r / 2.5,
    1,
    cx - r / 2.5,
    cy - r / 2.5,
    r / 2
  );
  specGrad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
  specGrad.addColorStop(0.3, "rgba(255, 255, 255, 0.35)");
  specGrad.addColorStop(1, "rgba(255, 255, 255, 0)");

  ctx.beginPath();
  ctx.arc(cx - r / 2.5, cy - r / 2.5, r / 2, 0, Math.PI * 2);
  ctx.fillStyle = specGrad;
  ctx.fill();

  // Fine highlight ring for glossiness
  ctx.beginPath();
  ctx.arc(cx, cy, r - 1.5, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
  ctx.lineWidth = 1;
  ctx.stroke();

  // Secondary soft bounce light on the bottom-right edge for realistic refraction
  if (clarity !== "opaque" || specialTexture === "citrine" || specialTexture === "aquamarine") {
    const bounceGrad = ctx.createRadialGradient(
      cx + r / 2,
      cy + r / 2,
      1,
      cx + r / 2,
      cy + r / 2,
      r / 2.5
    );
    bounceGrad.addColorStop(0, lightenColor(finalColor, 40) + "80");
    bounceGrad.addColorStop(1, "rgba(255,255,255,0)");

    ctx.beginPath();
    ctx.arc(cx + r / 2.2, cy + r / 2.2, r / 2.5, 0, Math.PI * 2);
    ctx.fillStyle = bounceGrad;
    ctx.fill();
  }

  return canvas.toDataURL("image/png");
}

// Process an uploaded bead photo to clip center circle and apply 3D sphere shaders
export function processUploadedBeadPhoto(
  fileUrl: string,
  callback: (dataUrl: string) => void
) {
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cx = 128;
    const cy = 128;
    const r = 110;

    ctx.clearRect(0, 0, 256, 256);

    // 1. Draw a soft drop shadow
    ctx.beginPath();
    ctx.arc(cx, cy + 8, r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0, 0, 0, 0.15)";
    ctx.filter = "blur(8px)";
    ctx.fill();
    ctx.filter = "none";

    // 2. Clip a circle from the uploaded image (centered)
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    // Calculate crop coordinates (center cover)
    const minSide = Math.min(img.width, img.height);
    const sx = (img.width - minSide) / 2;
    const sy = (img.height - minSide) / 2;
    
    ctx.drawImage(img, sx, sy, minSide, minSide, cx - r, cy - r, r * 2, r * 2);
    ctx.restore();

    // 3. Overlay spherical 3D shade (shadow around the rim)
    const rimShadow = ctx.createRadialGradient(
      cx - r / 3,
      cy - r / 3,
      r * 0.4,
      cx,
      cy,
      r
    );
    rimShadow.addColorStop(0, "rgba(0,0,0,0)");
    rimShadow.addColorStop(0.7, "rgba(0,0,0,0.18)");
    rimShadow.addColorStop(1, "rgba(0,0,0,0.62)"); // realistic edge shading

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = rimShadow;
    ctx.fill();

    // 4. Strong Specular Highlight (glossy reflection)
    const specGrad = ctx.createRadialGradient(
      cx - r / 2.5,
      cy - r / 2.5,
      2,
      cx - r / 2.5,
      cy - r / 2.5,
      r * 0.55
    );
    specGrad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
    specGrad.addColorStop(0.35, "rgba(255, 255, 255, 0.35)");
    specGrad.addColorStop(1, "rgba(255, 255, 255, 0)");

    ctx.beginPath();
    ctx.arc(cx - r / 2.5, cy - r / 2.5, r * 0.55, 0, Math.PI * 2);
    ctx.fillStyle = specGrad;
    ctx.fill();

    // 5. Outer fine reflection rim
    ctx.beginPath();
    ctx.arc(cx, cy, r - 2, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    ctx.lineWidth = 2;
    ctx.stroke();

    callback(canvas.toDataURL("image/png"));
  };
  img.src = fileUrl;
}
