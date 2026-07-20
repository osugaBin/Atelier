import { useEffect, useRef, useState } from "react";
import { Gemstone } from "../types";

interface FlatBraceletProps {
  selectedGemstone: Gemstone;
  beadGemstones: Gemstone[]; // List of gemstones for each bead in the ring
  braceletLength: number; // 14 to 22
  onBeadClick?: (index: number) => void;
  activeBeadIndex?: number | null;
}

/**
 * 2D 平面手串预览：把真实珠子素材图（/beads/<id>.png，透明圆球）
 * 沿圆环精确排布，替代原来的 3D 渲染。点击任意珠子可选中该槽位。
 */
export default function FlatBracelet({
  beadGemstones,
  braceletLength,
  onBeadClick,
  activeBeadIndex,
}: FlatBraceletProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  // 测量容器尺寸以做像素级精确排布
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const count = beadGemstones.length;
  const cx = size.w / 2;
  const cy = size.h / 2;
  const minSide = Math.min(size.w, size.h);

  // 环半径：随手串长度略微变化，保证珠子多时不至于溢出
  const ringRadius = minSide * (0.34 + (braceletLength - 14) * 0.004);

  // 珠子直径：让相邻珠子恰好相切（周长 / 珠子数），并做上下限约束
  const circumference = 2 * Math.PI * ringRadius;
  let beadD = count > 0 ? (circumference / count) * 1.02 : 0;
  beadD = Math.min(beadD, minSide * 0.24);
  beadD = Math.max(beadD, 6);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-hidden select-none"
      style={{
        background:
          "radial-gradient(120% 120% at 50% 35%, #fffdfb 0%, #fff5f0 45%, #f3e4df 100%)",
      }}
    >
      {/* 柔和的中心底盘光晕 */}
      {minSide > 0 && (
        <div
          className="absolute rounded-full pointer-events-none"
          style={{
            width: ringRadius * 2 + beadD * 1.6,
            height: ringRadius * 2 + beadD * 1.6,
            left: cx - (ringRadius + beadD * 0.8),
            top: cy - (ringRadius + beadD * 0.8),
            background:
              "radial-gradient(circle, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0) 68%)",
          }}
        />
      )}

      {/* 手串绳线圆环 */}
      {minSide > 0 && (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          width={size.w}
          height={size.h}
        >
          <circle
            cx={cx}
            cy={cy}
            r={ringRadius}
            fill="none"
            stroke="#d8c7c4"
            strokeWidth={1.5}
            strokeDasharray="2 4"
            opacity={0.7}
          />
        </svg>
      )}

      {/* 珠子 */}
      {minSide > 0 &&
        beadGemstones.map((gem, i) => {
          const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
          const x = cx + Math.cos(angle) * ringRadius;
          const y = cy + Math.sin(angle) * ringRadius;
          const isActive = activeBeadIndex === i;

          return (
            <button
              key={i}
              type="button"
              onClick={() => onBeadClick?.(i)}
              className="absolute rounded-full transition-transform duration-150 active:scale-95"
              style={{
                width: beadD,
                height: beadD,
                left: x - beadD / 2,
                top: y - beadD / 2,
                zIndex: isActive ? 20 : 10,
                transform: isActive ? "scale(1.12)" : undefined,
              }}
              title={`第 ${i + 1} 颗：${gem.nameCn}`}
            >
              <img
                src={gem.imageUrl}
                alt={gem.nameCn}
                draggable={false}
                className="w-full h-full object-contain pointer-events-none"
                style={{
                  filter: "drop-shadow(0 3px 4px rgba(90,60,60,0.28))",
                }}
              />
              {isActive && (
                <span
                  className="absolute inset-0 rounded-full ring-2 ring-primary ring-offset-1 ring-offset-transparent pointer-events-none"
                  style={{ boxShadow: "0 0 0 3px rgba(113,88,91,0.18)" }}
                />
              )}
            </button>
          );
        })}

      {/* 空态提示 */}
      {count === 0 && (
        <div className="absolute inset-0 flex items-center justify-center text-on-surface-variant text-sm">
          选择宝石开始设计
        </div>
      )}

      {/* 平面预览角标 */}
      <div className="absolute bottom-4 left-4 bg-primary/10 backdrop-blur-sm px-3 py-1.5 rounded-full pointer-events-none">
        <span className="text-xs text-primary font-medium tracking-wide">
          平面预览 · 点珠选中
        </span>
      </div>
    </div>
  );
}
