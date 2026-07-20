import { useEffect, useRef, useState } from "react";
import { X, Download, Share2, Sparkles, Sliders, RefreshCw } from "lucide-react";
import { Gemstone } from "../types";
import { lightenColor, darkenColor } from "../utils/colorUtils";

interface PhotorealisticRenderModalProps {
  beads: Gemstone[];
  length: number;
  onClose: () => void;
  lang: "en" | "cn";
}

type StudioBackground = "twilight" | "forest" | "ocean" | "studio" | "midnight";

export default function PhotorealisticRenderModal({
  beads,
  length,
  onClose,
  lang,
}: PhotorealisticRenderModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [backgroundType, setBackgroundType] = useState<StudioBackground>("twilight");
  const [showShadows, setShowShadows] = useState(true);
  const [beadSize, setBeadSize] = useState(36); // Size on canvas
  const [isRendering, setIsRendering] = useState(true);

  const backgrounds = {
    twilight: {
      nameCn: "晨曦暖粉",
      nameEn: "Warm Twilight",
      colors: ["#fff5f0", "#ffe4e1", "#ffd3b6"],
    },
    forest: {
      nameCn: "静谧竹林",
      nameEn: "Zen Forest",
      colors: ["#f4f9f4", "#e8f2e8", "#c8dec8"],
    },
    ocean: {
      nameCn: "深海微风",
      nameEn: "Ocean Breeze",
      colors: ["#f0f8ff", "#e0f0f8", "#b8dcf0"],
    },
    studio: {
      nameCn: "极简影棚",
      nameEn: "Beige Studio",
      colors: ["#faf6f0", "#f3eae1", "#e3d2c1"],
    },
    midnight: {
      nameCn: "极光幽邃",
      nameEn: "Midnight Cosmic",
      colors: ["#11131a", "#1a1f2c", "#2d3548"],
    },
  };

  useEffect(() => {
    renderBracelet();
  }, [beads, backgroundType, showShadows, beadSize]);

  const renderBracelet = () => {
    setIsRendering(true);
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // 1. Setup high-res canvas (1000x1000 for crisp export)
    const W = 1000;
    const H = 1000;
    canvas.width = W;
    canvas.height = H;

    ctx.clearRect(0, 0, W, H);

    // 2. Draw Soft Studio Gradient Background
    const bg = backgrounds[backgroundType];
    const bgGrad = ctx.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, W * 0.7);
    bgGrad.addColorStop(0, bg.colors[0]);
    bgGrad.addColorStop(0.5, bg.colors[1]);
    bgGrad.addColorStop(1, bg.colors[2]);

    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Add dynamic paper texture/noise overlay for realism
    ctx.fillStyle = "rgba(0, 0, 0, 0.015)";
    for (let i = 0; i < 4000; i++) {
      const x = Math.random() * W;
      const y = Math.random() * H;
      const size = Math.random() * 1.5;
      ctx.fillRect(x, y, size, size);
    }

    // 3. Bracelet circular calculation
    const numBeads = beads.length;
    const cx = W / 2;
    const cy = H / 2;
    // Bracelet ring radius: adapts to count to fit beautifully
    const radius = Math.min(270 + numBeads * 3.5, 360);

    // 4. Draw Soft Ambient Shadow (Layer 1 - overall bracelet drop shadow)
    if (showShadows) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy + 12, radius, 0, Math.PI * 2);
      ctx.strokeStyle = backgroundType === "midnight" ? "rgba(0, 0, 0, 0.6)" : "rgba(80, 40, 30, 0.12)";
      ctx.lineWidth = beadSize * 2.2;
      ctx.filter = "blur(22px)";
      ctx.stroke();
      ctx.restore();

      // Soft contact shadow for individual beads
      beads.forEach((_, index) => {
        const angle = (index / numBeads) * Math.PI * 2 - Math.PI / 2;
        const bx = cx + Math.cos(angle) * radius;
        const by = cy + Math.sin(angle) * radius;

        ctx.beginPath();
        ctx.arc(bx + 4, by + 12, beadSize * 0.95, 0, Math.PI * 2);
        ctx.fillStyle = backgroundType === "midnight" ? "rgba(0, 0, 0, 0.4)" : "rgba(60, 30, 20, 0.1)";
        ctx.filter = "blur(8px)";
        ctx.fill();
        ctx.filter = "none";
      });
    }

    // 5. Draw Gold Spacer Beads (Separators between beads)
    // Gold spacer rings are placed exactly halfway between each consecutive pair of beads
    beads.forEach((_, index) => {
      const angle1 = (index / numBeads) * Math.PI * 2 - Math.PI / 2;
      const angle2 = (((index + 1) % numBeads) / numBeads) * Math.PI * 2 - Math.PI / 2;
      
      // Midpoint angle
      const midAngle = angle1 + (angle2 - angle1) / 2 + (angle2 < angle1 ? Math.PI : 0);
      const sx = cx + Math.cos(midAngle) * radius;
      const sy = cy + Math.sin(midAngle) * radius;

      const spacerRadius = beadSize * 0.26;

      // Draw metallic gold spacer (layered disc rings)
      ctx.save();
      // Rotate spacer to point towards the center
      ctx.translate(sx, sy);
      ctx.rotate(midAngle + Math.PI / 2);

      // Spacer drop shadow
      if (showShadows) {
        ctx.beginPath();
        ctx.ellipse(0, 3, spacerRadius, spacerRadius * 0.4, 0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0,0,0,0.18)";
        ctx.filter = "blur(2px)";
        ctx.fill();
        ctx.filter = "none";
      }

      // Metallic body
      const goldGrad = ctx.createLinearGradient(
        -spacerRadius,
        0,
        spacerRadius,
        0
      );
      goldGrad.addColorStop(0, "#8a661c"); // deep bronze gold
      goldGrad.addColorStop(0.25, "#ffd700"); // bright gold
      goldGrad.addColorStop(0.5, "#fffbeb"); // light white reflect
      goldGrad.addColorStop(0.75, "#f1c40f"); // pure gold
      goldGrad.addColorStop(1, "#9a7b1c"); // deep shadow

      ctx.fillStyle = goldGrad;
      
      // Draw a ridged gear-like spacer bead disc
      ctx.beginPath();
      ctx.ellipse(0, 0, spacerRadius, spacerRadius * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Outer rim ring
      ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, spacerRadius - 0.5, spacerRadius * 0.48, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Highlight line
      ctx.beginPath();
      ctx.arc(0, 0, spacerRadius * 0.1, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();

      ctx.restore();
    });

    // 6. Draw the Crystal Beads
    beads.forEach((gem, index) => {
      const angle = (index / numBeads) * Math.PI * 2 - Math.PI / 2;
      const bx = cx + Math.cos(angle) * radius;
      const by = cy + Math.sin(angle) * radius;

      // Base crystal body radial gradient
      const beadGrad = ctx.createRadialGradient(
        bx - beadSize / 3,
        by - beadSize / 3,
        beadSize * 0.08,
        bx,
        by,
        beadSize
      );

      const colorHex = gem.color;
      const clarity =
        gem.transmission > 0.8
          ? "transparent"
          : gem.transmission > 0.4
          ? "translucent"
          : "opaque";

      if (clarity === "opaque") {
        beadGrad.addColorStop(0, lightenColor(colorHex, 45));
        beadGrad.addColorStop(0.45, colorHex);
        beadGrad.addColorStop(1, darkenColor(colorHex, 48));
      } else if (clarity === "translucent") {
        beadGrad.addColorStop(0, lightenColor(colorHex, 55));
        beadGrad.addColorStop(0.35, colorHex);
        beadGrad.addColorStop(0.75, darkenColor(colorHex, 30));
        beadGrad.addColorStop(0.95, lightenColor(colorHex, 20)); // inner refraction glow
        beadGrad.addColorStop(1, darkenColor(colorHex, 15));
      } else {
        // High glass transparency
        beadGrad.addColorStop(0, "rgba(255, 255, 255, 0.9)");
        beadGrad.addColorStop(0.2, lightenColor(colorHex, 45) + "a0");
        beadGrad.addColorStop(0.65, colorHex + "60");
        beadGrad.addColorStop(0.92, darkenColor(colorHex, 35) + "c0");
        beadGrad.addColorStop(1, lightenColor(colorHex, 15) + "d0");
      }

      ctx.beginPath();
      ctx.arc(bx, by, beadSize, 0, Math.PI * 2);
      ctx.fillStyle = beadGrad;
      ctx.fill();

      // Draw subtle outer rim gloss border
      ctx.beginPath();
      ctx.arc(bx, by, beadSize - 0.5, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // SPECULAR HIGHLIGHT: Primary glossy hot-spot reflection
      const specGrad = ctx.createRadialGradient(
        bx - beadSize * 0.4,
        by - beadSize * 0.4,
        1,
        bx - beadSize * 0.4,
        by - beadSize * 0.4,
        beadSize * 0.5
      );
      specGrad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      specGrad.addColorStop(0.35, "rgba(255, 255, 255, 0.35)");
      specGrad.addColorStop(1, "rgba(255, 255, 255, 0)");

      ctx.beginPath();
      ctx.arc(bx - beadSize * 0.4, by - beadSize * 0.4, beadSize * 0.55, 0, Math.PI * 2);
      ctx.fillStyle = specGrad;
      ctx.fill();

      // Secondary soft reflection on bottom right edge
      if (clarity !== "opaque") {
        const bounceGrad = ctx.createRadialGradient(
          bx + beadSize * 0.45,
          by + beadSize * 0.45,
          1,
          bx + beadSize * 0.45,
          by + beadSize * 0.45,
          beadSize * 0.45
        );
        bounceGrad.addColorStop(0, lightenColor(colorHex, 45) + "85");
        bounceGrad.addColorStop(1, "rgba(255, 255, 255, 0)");

        ctx.beginPath();
        ctx.arc(bx + beadSize * 0.4, by + beadSize * 0.4, beadSize * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = bounceGrad;
        ctx.fill();
      }

      // Optional fine center hole for realistic threading (subtle dark dots where thread enters spacer)
      ctx.beginPath();
      ctx.arc(bx - Math.cos(angle) * beadSize, by - Math.sin(angle) * beadSize, 2, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0,0,0,0.2)";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(bx + Math.cos(angle) * beadSize, by + Math.sin(angle) * beadSize, 2, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0,0,0,0.2)";
      ctx.fill();
    });

    // 7. Draw Elegant Minimalist Atelier Signature / Brand Badge
    ctx.fillStyle = backgroundType === "midnight" ? "rgba(255,255,255,0.2)" : "rgba(45,24,15,0.18)";
    ctx.font = "italic 300 24px 'Playfair Display', serif, system-ui";
    ctx.textAlign = "center";
    ctx.fillText("Crystal Atelier", cx, H - 75);

    ctx.font = "normal bold 12px 'Inter', sans-serif";
    ctx.letterSpacing = "6px";
    ctx.fillText(
      lang === "en" ? `HANDCRAFTED CURATION • ${length}CM` : `匠心定制脉轮手链 • ${length}CM`,
      cx,
      H - 50
    );

    setIsRendering(false);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `crystal-atelier-render-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-surface rounded-3xl w-full max-w-lg border border-outline-variant/30 flex flex-col max-h-[95vh] overflow-hidden shadow-2xl animate-scale-in">
        
        {/* Header */}
        <div className="px-5 py-4 border-b border-outline-variant/30 flex items-center justify-between bg-surface-container/30">
          <div className="flex items-center gap-2 text-primary">
            <Sparkles className="w-5 h-5" />
            <h3 className="font-serif text-lg font-bold">
              {lang === "en" ? "Studio Photo Rendering" : "高奢艺术效果图生成"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-surface-container rounded-full text-on-surface-variant transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 flex-1 overflow-y-auto space-y-6 no-scrollbar">
          
          {/* Canvas Preview Container */}
          <div className="relative aspect-square w-full rounded-2xl overflow-hidden border border-outline-variant/40 shadow-lg bg-surface-container flex items-center justify-center">
            <canvas
              ref={canvasRef}
              className="w-full h-full object-contain"
            />
            {isRendering && (
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                <div className="bg-surface p-4 rounded-2xl flex items-center gap-2 shadow-xl border border-outline-variant/30">
                  <RefreshCw className="w-4 h-4 text-primary animate-spin" />
                  <span className="text-xs font-bold text-on-surface">
                    {lang === "en" ? "Rendering High-Fi Photo..." : "影棚级光影渲染中..."}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Config Controls */}
          <div className="space-y-4">
            
            {/* Background selection */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider block">
                {lang === "en" ? "Studio Ambient Theme" : "选择影棚背景滤镜"}
              </label>
              <div className="grid grid-cols-5 gap-2">
                {(Object.keys(backgrounds) as StudioBackground[]).map((key) => {
                  const bg = backgrounds[key];
                  const isSelected = backgroundType === key;
                  return (
                    <button
                      key={key}
                      onClick={() => setBackgroundType(key)}
                      className={`py-2 px-1.5 rounded-xl border text-[10px] font-bold text-center transition-all flex flex-col items-center gap-1.5 ${
                        isSelected
                          ? "border-primary bg-primary/5 text-primary scale-102"
                          : "border-outline-variant/30 hover:bg-surface-container/40 text-on-surface-variant"
                      }`}
                    >
                      <div
                        className="w-7 h-7 rounded-full shadow-inner border border-black/5"
                        style={{
                          background: `radial-gradient(circle, ${bg.colors[0]} 0%, ${bg.colors[2]} 100%)`,
                        }}
                      />
                      <span className="truncate w-full block">
                        {lang === "en" ? bg.nameEn : bg.nameCn}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Slider and toggles */}
            <div className="grid grid-cols-2 gap-4 bg-surface-container/40 p-4 rounded-2xl border border-outline-variant/20">
              
              {/* Bead scale */}
              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <label className="text-xs font-bold text-on-surface-variant">
                    {lang === "en" ? "Bead Dimension" : "珠子视觉尺寸"}
                  </label>
                  <span className="text-[11px] font-mono font-bold text-primary">{beadSize}px</span>
                </div>
                <input
                  type="range"
                  min="30"
                  max="68"
                  value={beadSize}
                  onChange={(e) => setBeadSize(Number(e.target.value))}
                  className="w-full h-1.5 bg-outline-variant/40 rounded-lg appearance-none cursor-pointer accent-primary"
                />
              </div>

              {/* Shadows checkbox */}
              <div className="flex flex-col justify-center pl-2 space-y-1">
                <label className="text-xs font-bold text-on-surface-variant">
                  {lang === "en" ? "Studio Shading" : "拟真漫反射光影"}
                </label>
                <button
                  type="button"
                  onClick={() => setShowShadows(!showShadows)}
                  className={`py-1.5 px-3 rounded-xl border text-xs font-bold transition-all text-center ${
                    showShadows
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-outline-variant/40 text-on-surface-variant"
                  }`}
                >
                  {showShadows ? (lang === "en" ? "ON (启用)" : "已启用高真实度") : (lang === "en" ? "OFF (停用)" : "已关闭阴影")}
                </button>
              </div>

            </div>

          </div>

          {/* Action buttons */}
          <div className="flex gap-4 pt-2 border-t border-outline-variant/20">
            <button
              onClick={handleDownload}
              className="flex-1 py-4 bg-primary text-on-primary font-bold rounded-2xl shadow-lg shadow-primary/25 active:scale-95 transition-all flex items-center justify-center gap-2 hover:bg-primary/95"
            >
              <Download className="w-5 h-5" />
              {lang === "en" ? "Save to Album" : "保存高清大图"}
            </button>
          </div>

          <p className="text-[11px] text-on-surface-variant/70 text-center leading-normal italic px-2">
            {lang === "en"
              ? "📸 Drawn locally at 1000x1000px using advanced glass and metal procedural shaders. Safe to save and share!"
              : "📸 1000x1000px 摄影影棚级高清渲染，运用高阶玻璃漫射、金属镜面算法，可直接保存到手机或电脑本地。"}
          </p>

        </div>
      </div>
    </div>
  );
}
