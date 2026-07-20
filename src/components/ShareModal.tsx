import { useState } from "react";
import { X, Check, Copy, Share2, Sparkles } from "lucide-react";
import { Gemstone, SavedDesign } from "../types";

interface ShareModalProps {
  beads: Gemstone[];
  length: number;
  onSave: (name: string) => void;
  onClose: () => void;
  lang: "cn" | "en";
}

export default function ShareModal({ beads, length, onSave, onClose, lang }: ShareModalProps) {
  const [designName, setDesignName] = useState(
    lang === "en" ? "My Crystal Bracelet" : "我的水晶手链"
  );
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  // Group beads by count to show a list of what's inside
  const beadCounts = beads.reduce((acc, b) => {
    acc[b.id] = acc[b.id] ? { ...acc[b.id], count: acc[b.id].count + 1 } : { b, count: 1 };
    return acc;
  }, {} as Record<string, { b: Gemstone; count: number }>);

  const handleSave = () => {
    onSave(designName);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
    }, 3000);
  };

  const handleCopyLink = () => {
    const shareText = `🔮 Crystal Atelier — ${designName}\n` +
      `📏 ${lang === "en" ? "Length" : "长度"}: ${length}cm\n` +
      `💎 ${lang === "en" ? "Gemstones" : "包含宝石"}:\n` +
      Object.values(beadCounts)
        .map(({ b, count }) => `  • ${lang === "en" ? b.nameEn : b.nameCn} x${count}`)
        .join("\n") +
      `\n✨ Created on Crystal Atelier. Design your spiritual connection.`;
    
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 backdrop-blur-sm flex justify-center items-center p-4">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative w-full max-w-md bg-background rounded-3xl shadow-2xl p-6 border border-outline-variant/30 z-10 animate-scale-up">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container rounded-full transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-2 mb-6">
          <div className="inline-flex p-3 bg-primary/10 text-primary rounded-2xl mb-1">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-on-surface">
            {lang === "en" ? "Save & Share Design" : "保存与分享设计"}
          </h2>
          <p className="text-xs text-on-surface-variant max-w-xs mx-auto">
            {lang === "en"
              ? "Name your custom bracelet and share your spiritual alignment with others."
              : "命名您的专属水晶手链，并与他人分享您的灵性调和。"}
          </p>
        </div>

        <div className="space-y-4">
          {/* Name Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">
              {lang === "en" ? "Design Name" : "手链名称"}
            </label>
            <input
              type="text"
              value={designName}
              onChange={(e) => setDesignName(e.target.value)}
              className="w-full px-4 py-3 bg-surface-container rounded-xl border border-outline-variant/50 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary text-sm font-semibold text-on-surface"
              placeholder={lang === "en" ? "E.g. Lunar Harmony" : "例如：满月和谐"}
            />
          </div>

          {/* Bracelet Specs Preview */}
          <div className="bg-surface-container-low p-4 rounded-2xl border border-outline-variant/25 space-y-3">
            <div className="flex justify-between items-center text-xs font-bold text-on-surface-variant border-b border-outline-variant/20 pb-2">
              <span>{lang === "en" ? "Bracelet Length" : "手链长度"}</span>
              <span className="text-primary">{length} cm</span>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] uppercase font-bold text-on-surface-variant tracking-wider">
                {lang === "en" ? "Gemstone Formula" : "宝石配方"}
              </span>
              <div className="grid grid-cols-1 gap-2 max-h-[120px] overflow-y-auto pr-1 no-scrollbar">
                {Object.values(beadCounts).map(({ b, count }) => (
                  <div key={b.id} className="flex justify-between items-center bg-white p-2 rounded-xl shadow-sm border border-outline-variant/20">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded-full shadow-inner border border-black/5"
                        style={{ backgroundColor: b.color }}
                      />
                      <span className="text-xs font-bold text-on-surface">
                        {lang === "en" ? b.nameEn : b.nameCn}
                      </span>
                    </div>
                    <span className="text-xs text-primary font-bold">x{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={handleSave}
              className={`py-3.5 rounded-xl font-bold text-sm transition-all active:scale-95 flex items-center justify-center gap-2 ${
                saved
                  ? "bg-emerald-500 text-white"
                  : "bg-surface-container hover:bg-surface-container-high text-primary border border-primary/20"
              }`}
            >
              {saved ? (
                <>
                  <Check className="w-4 h-4" />
                  {lang === "en" ? "Saved!" : "已保存!"}
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  {lang === "en" ? "Save (保存)" : "保存设计"}
                </>
              )}
            </button>

            <button
              onClick={handleCopyLink}
              className={`py-3.5 rounded-xl font-bold text-sm transition-all active:scale-95 flex items-center justify-center gap-2 ${
                copied ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : "bg-primary text-on-primary"
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  {lang === "en" ? "Copied Spec!" : "配置已复制!"}
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  {lang === "en" ? "Copy Specs" : "复制配方"}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
