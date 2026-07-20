import { useState, FormEvent } from "react";
import { X, Sparkles, Check } from "lucide-react";
import { Gemstone } from "../types";
import { generateBeadDataUrl } from "../utils/colorUtils";

interface CreateGemstoneModalProps {
  onClose: () => void;
  onSave: (gemstone: Gemstone) => void;
  lang: "en" | "cn";
}

export default function CreateGemstoneModal({ onClose, onSave, lang }: CreateGemstoneModalProps) {
  const [nameCn, setNameCn] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [color, setColor] = useState("#6f2da8");
  const [chakra, setChakra] = useState<"Root" | "Heart" | "Solar Plexus" | "Throat" | "Crown">("Heart");
  const [clarity, setClarity] = useState<"opaque" | "translucent" | "transparent">("translucent");
  const [taglineCn, setTaglineCn] = useState("");
  const [taglineEn, setTaglineEn] = useState("");
  const [descCn, setDescCn] = useState("");
  const [descEn, setDescEn] = useState("");

  const presets = [
    { nameCn: "绯红玛瑙", nameEn: "Carnelian", hex: "#e2583e", chakra: "Root" as const, clarity: "translucent" as const },
    { nameCn: "紫夜水晶", nameEn: "Deep Amethyst", hex: "#4b0082", chakra: "Crown" as const, clarity: "transparent" as const },
    { nameCn: "金曜石", nameEn: "Gold Obsidian", hex: "#1c1c1c", chakra: "Root" as const, clarity: "opaque" as const },
    { nameCn: "蔷薇粉晶", nameEn: "Rose Quartz", hex: "#ffb7c5", chakra: "Heart" as const, clarity: "translucent" as const },
    { nameCn: "蜜蜡黄晶", nameEn: "Amber Citrine", hex: "#ffbf00", chakra: "Solar Plexus" as const, clarity: "transparent" as const },
    { nameCn: "天河石", nameEn: "Amazonite", hex: "#00c4b4", chakra: "Throat" as const, clarity: "opaque" as const },
    { nameCn: "拉长石", nameEn: "Labradorite", hex: "#4a5d6e", chakra: "Crown" as const, clarity: "translucent" as const },
    { nameCn: "翡翠绿东陵", nameEn: "Green Aventurine", hex: "#3f7a5c", chakra: "Heart" as const, clarity: "opaque" as const },
  ];

  const chakraData = {
    Root: {
      cn: "海底轮",
      en: "Root Chakra",
      color: "#ef4444",
      subCn: "生存、安全与扎根",
      subEn: "Survival, Security & Grounding",
    },
    Heart: {
      cn: "心轮",
      en: "Heart Chakra",
      color: "#ec4899",
      subCn: "爱、同情与和谐",
      subEn: "Love, Compassion & Harmony",
    },
    "Solar Plexus": {
      cn: "太阳轮",
      en: "Solar Plexus Chakra",
      color: "#eab308",
      subCn: "意志、自信与自尊",
      subEn: "Will, Confidence & Self-Esteem",
    },
    Throat: {
      cn: "喉轮",
      en: "Throat Chakra",
      color: "#3b82f6",
      subCn: "沟通、真实与自我表达",
      subEn: "Communication, Truth & Self-Expression",
    },
    Crown: {
      cn: "眉心轮 / 顶轮",
      en: "Third Eye & Crown",
      color: "#a855f7",
      subCn: "直觉、智慧与灵性",
      subEn: "Intuition, Wisdom & Spirituality",
    },
  };

  const applyPreset = (preset: typeof presets[0]) => {
    setNameCn(preset.nameCn);
    setNameEn(preset.nameEn);
    setColor(preset.hex);
    setChakra(preset.chakra);
    setClarity(preset.clarity);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!nameCn || !nameEn) {
      alert(lang === "en" ? "Please fill out both Chinese and English gemstone names!" : "请同时填写中文和英文的宝石名称！");
      return;
    }

    // Set fallback descriptors if user leaves them blank
    const selectedChakra = chakraData[chakra];
    const finalTaglineCn = taglineCn || `${selectedChakra.cn}共鸣疗愈石`;
    const finalTaglineEn = taglineEn || `Resonant ${selectedChakra.en} Crystal`;
    const finalDescCn = descCn || `这颗由您亲手设计的自定义宝石，对应着人体的${selectedChakra.cn}。它饱含独特的色彩张力，有助于引导并增幅您的${selectedChakra.subCn}振动。`;
    const finalDescEn = descEn || `This custom-designed gemstone resonates deeply with your ${selectedChakra.en}. Its unique vibrational frequencies are crafted to align and elevate your sense of ${selectedChakra.subEn}.`;

    // Map clarity to Three.js physical material settings
    let roughness = 0.15;
    let metalness = 0.05;
    let transmission = 0.8;
    let opacity = 0.9;

    if (clarity === "opaque") {
      roughness = 0.4;
      metalness = 0.1;
      transmission = 0;
      opacity = 1;
    } else if (clarity === "transparent") {
      roughness = 0.05;
      metalness = 0.02;
      transmission = 0.95;
      opacity = 0.9;
    }

    // Generate high-fidelity shaded thumbnail preview base64 url!
    const beadDataUrl = generateBeadDataUrl(color, clarity);

    const newGem: Gemstone = {
      id: "custom-" + Date.now(),
      nameEn,
      nameCn,
      taglineEn: finalTaglineEn,
      taglineCn: finalTaglineCn,
      color,
      roughness,
      metalness,
      transmission,
      opacity,
      clearcoat: 1.0,
      chakraEn: selectedChakra.en,
      chakraCn: selectedChakra.cn,
      chakraColor: selectedChakra.color,
      chakraSubEn: selectedChakra.subEn,
      chakraSubCn: selectedChakra.subCn,
      descriptionEn: finalDescEn,
      descriptionCn: finalDescCn,
      size: "12mm",
      grade: "Custom",
      finishEn: clarity.charAt(0).toUpperCase() + clarity.slice(1),
      finishCn: clarity === "opaque" ? "不透明" : clarity === "translucent" ? "半透明" : "全透明高透",
      imageUrl: beadDataUrl,
      detailImageUrl: beadDataUrl,
      perfectPairingEn: "Combines beautifully with Clear Quartz.",
      perfectPairingCn: "与白水晶搭配效果最佳。"
    };

    onSave(newGem);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-surface rounded-3xl w-full max-w-md border border-outline-variant/30 flex flex-col max-h-[90vh] overflow-hidden shadow-2xl animate-scale-in">
        
        {/* Header */}
        <div className="px-5 py-4 border-b border-outline-variant/30 flex items-center justify-between bg-surface-container/30">
          <div className="flex items-center gap-2 text-primary">
            <Sparkles className="w-5 h-5" />
            <h3 className="font-serif text-lg font-bold">
              {lang === "en" ? "Create Custom Bead" : "添加自定义珠子"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-surface-container rounded-full text-on-surface-variant transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-5 flex-1 no-scrollbar">
          
          {/* Preset templates */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider block">
              {lang === "en" ? "💡 Quick Presets (快速预设)" : "💡 快速选择模板"}
            </label>
            <div className="flex gap-2 overflow-x-auto pb-1.5 no-scrollbar">
              {presets.map((preset, index) => (
                <button
                  type="button"
                  key={index}
                  onClick={() => applyPreset(preset)}
                  className="flex-shrink-0 px-3 py-1.5 rounded-xl border border-outline-variant/40 hover:border-primary/50 text-xs font-bold bg-white shadow-sm flex items-center gap-1.5 transition-all hover:scale-102"
                >
                  <span className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: preset.hex }} />
                  {lang === "en" ? preset.nameEn : preset.nameCn}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Chinese name */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-on-surface-variant block">
                {lang === "en" ? "Chinese Name (中文名) *" : "中文名称 *"}
              </label>
              <input
                type="text"
                required
                value={nameCn}
                onChange={(e) => setNameCn(e.target.value)}
                placeholder="例如: 极光金曜石"
                className="w-full px-3 py-2 bg-surface-container rounded-xl border border-outline-variant/40 focus:outline-none focus:ring-2 focus:ring-primary/40 text-sm font-semibold"
              />
            </div>

            {/* English name */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-on-surface-variant block">
                {lang === "en" ? "English Name *" : "英文名称 *"}
              </label>
              <input
                type="text"
                required
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="e.g. Golden Obsidian"
                className="w-full px-3 py-2 bg-surface-container rounded-xl border border-outline-variant/40 focus:outline-none focus:ring-2 focus:ring-primary/40 text-sm font-semibold"
              />
            </div>
          </div>

          {/* Color Select */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-on-surface-variant">
                {lang === "en" ? "Crystal Color (色调选择)" : "水晶主色调"}
              </label>
              <span className="text-xs font-mono text-primary font-bold">{color}</span>
            </div>
            <div className="flex gap-3 items-center bg-surface-container p-3 rounded-2xl border border-outline-variant/20">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-12 h-10 rounded-xl cursor-pointer border-0 bg-transparent flex-shrink-0"
              />
              <p className="text-[11px] text-on-surface-variant leading-tight">
                {lang === "en" 
                  ? "Pick a precise hexadecimal shade to paint your gemstone inside our 3D view and rendered photo." 
                  : "选择精确的晶体原石色调，此色彩将即时投射到 3D 渲染和成品大图预览中。"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Chakra alignment */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-on-surface-variant block">
                {lang === "en" ? "Chakra Resonance" : "对应人体脉轮"}
              </label>
              <select
                value={chakra}
                onChange={(e) => setChakra(e.target.value as any)}
                className="w-full px-3 py-2 bg-surface-container rounded-xl border border-outline-variant/40 focus:outline-none focus:ring-2 focus:ring-primary/40 text-sm font-semibold"
              >
                <option value="Root">{lang === "en" ? "Root (海底轮)" : "海底轮"}</option>
                <option value="Heart">{lang === "en" ? "Heart (心轮)" : "心轮"}</option>
                <option value="Solar Plexus">{lang === "en" ? "Solar Plexus (太阳轮)" : "太阳轮"}</option>
                <option value="Throat">{lang === "en" ? "Throat (喉轮)" : "喉轮"}</option>
                <option value="Crown">{lang === "en" ? "Third Eye / Crown (顶轮)" : "眉心轮 / 顶轮"}</option>
              </select>
            </div>

            {/* Clarity / Transparency */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-on-surface-variant block">
                {lang === "en" ? "Luster & Clarity" : "晶体清透度"}
              </label>
              <select
                value={clarity}
                onChange={(e) => setClarity(e.target.value as any)}
                className="w-full px-3 py-2 bg-surface-container rounded-xl border border-outline-variant/40 focus:outline-none focus:ring-2 focus:ring-primary/40 text-sm font-semibold"
              >
                <option value="opaque">{lang === "en" ? "Opaque (不透明)" : "不透明 / 浓郁"}</option>
                <option value="translucent">{lang === "en" ? "Translucent (半透明)" : "半透明 / 冰透"}</option>
                <option value="transparent">{lang === "en" ? "Transparent (全透明)" : "全透明 / 高透玻璃"}</option>
              </select>
            </div>
          </div>

          {/* Optional Tagline and Description */}
          <div className="space-y-3.5 pt-1 border-t border-outline-variant/20">
            <div className="flex justify-between items-center">
              <h4 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                {lang === "en" ? "Energetic Attributes (Optional)" : "灵性属性信息 (选填)"}
              </h4>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <input
                  type="text"
                  value={taglineCn}
                  onChange={(e) => setTaglineCn(e.target.value)}
                  placeholder="中文宣传语 (如: 治愈之光)"
                  className="w-full px-3 py-2 bg-surface-container rounded-xl border border-outline-variant/40 focus:outline-none focus:ring-2 focus:ring-primary/40 text-xs font-semibold"
                />
              </div>
              <div className="space-y-1">
                <input
                  type="text"
                  value={taglineEn}
                  onChange={(e) => setTaglineEn(e.target.value)}
                  placeholder="English Tagline"
                  className="w-full px-3 py-2 bg-surface-container rounded-xl border border-outline-variant/40 focus:outline-none focus:ring-2 focus:ring-primary/40 text-xs font-semibold"
                />
              </div>
            </div>

            <div className="space-y-2">
              <textarea
                value={descCn}
                onChange={(e) => setDescCn(e.target.value)}
                placeholder="请输入该水晶的中文功能描述..."
                rows={2}
                className="w-full px-3 py-2 bg-surface-container rounded-xl border border-outline-variant/40 focus:outline-none focus:ring-2 focus:ring-primary/40 text-xs font-semibold resize-none"
              />
              <textarea
                value={descEn}
                onChange={(e) => setDescEn(e.target.value)}
                placeholder="Enter English description..."
                rows={2}
                className="w-full px-3 py-2 bg-surface-container rounded-xl border border-outline-variant/40 focus:outline-none focus:ring-2 focus:ring-primary/40 text-xs font-semibold resize-none"
              />
            </div>
          </div>

          {/* Action button */}
          <button
            type="submit"
            className="w-full py-3.5 mt-2 bg-primary text-on-primary font-bold rounded-2xl shadow-lg shadow-primary/25 active:scale-95 transition-all flex items-center justify-center gap-2 hover:bg-primary/95"
          >
            <Check className="w-5 h-5" />
            {lang === "en" ? "Add to Material Library" : "确认添加至材料库"}
          </button>
        </form>
      </div>
    </div>
  );
}
