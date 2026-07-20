import { useState } from "react";
import { Gemstone } from "../types";
import { Sparkles, SlidersHorizontal, Heart, Search, Trash2 } from "lucide-react";

interface MaterialLibraryProps {
  onSelectGemstone: (gemstone: Gemstone) => void;
  lang: "cn" | "en";
  gemstonesList: Gemstone[];
  onCreateCustomClick: () => void;
  onDeleteCustomGemstone: (id: string) => void;
}

export default function MaterialLibrary({
  onSelectGemstone,
  lang,
  gemstonesList,
  onCreateCustomClick,
  onDeleteCustomGemstone,
}: MaterialLibraryProps) {
  const [filter, setFilter] = useState<"all" | "best" | "new">("all");
  const [activeChakraFilter, setActiveChakraFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Chakra definitions for sections and buttons
  const chakras = [
    { id: "Root", en: "Root", cn: "海底轮", color: "bg-red-500", descEn: "Survival, Security & Grounding", descCn: "生存、安全与扎根" },
    { id: "Heart", en: "Heart", cn: "心轮", color: "bg-pink-500", descEn: "Love, Compassion & Harmony", descCn: "爱、同情与和谐" },
    { id: "Solar Plexus", en: "Solar Plexus", cn: "太阳轮", color: "bg-yellow-500", descEn: "Will, Confidence & Self-Esteem", descCn: "意志、自信与自尊" },
    { id: "Throat", en: "Throat", cn: "喉轮", color: "bg-blue-500", descEn: "Communication, Truth & Self-Expression", descCn: "沟通、真实与自我表达" },
    { id: "Crown", en: "Third Eye / Crown", cn: "眉心轮 / 顶轮", color: "bg-purple-500", descEn: "Intuition, Wisdom & Spirituality", descCn: "直觉、智慧与灵性" },
  ];

  // Filtering logic
  const filteredGemstones = gemstonesList.filter((gem) => {
    // 1. Search Query
    const nameMatch =
      gem.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      gem.nameCn.includes(searchQuery);
    if (!nameMatch) return false;

    // 2. Chakra Filter
    if (activeChakraFilter) {
      const match = gem.chakraEn.toLowerCase().includes(activeChakraFilter.toLowerCase()) ||
                    gem.chakraCn.includes(activeChakraFilter);
      if (!match) return false;
    }

    // 3. Category Filter
    if (filter === "best") {
      // simulate best sellers
      return ["rose-quartz", "amethyst", "tigers-eye", "obsidian"].includes(gem.id);
    }
    if (filter === "new") {
      // simulate new releases
      return ["aquamarine", "moonstone", "malachite"].includes(gem.id) || gem.id.startsWith("custom-");
    }

    return true;
  });

  // Group gemstones by chakra for display
  const groupedGemstones = chakras.reduce((acc, chakra) => {
    const gemsInChakra = filteredGemstones.filter(
      (gem) =>
        gem.chakraEn.toLowerCase().includes(chakra.id.toLowerCase()) ||
        gem.chakraCn.includes(chakra.cn)
    );
    if (gemsInChakra.length > 0) {
      acc.push({ ...chakra, gemstones: gemsInChakra });
    }
    return acc;
  }, [] as Array<typeof chakras[0] & { gemstones: Gemstone[] }>);


  return (
    <div className="space-y-6 pb-20">
      {/* Search Input */}
      <div className="px-4 pt-4">
        <div className="relative flex items-center">
          <Search className="absolute left-4 text-on-surface-variant/60 w-5 h-5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-surface-container rounded-2xl border border-outline-variant/40 focus:outline-none focus:ring-2 focus:ring-primary/40 text-sm font-semibold text-on-surface"
            placeholder={lang === "en" ? "Search gemstone name..." : "搜索宝石名称..."}
          />
        </div>
      </div>

      {/* Create Custom Bead Quick Banner */}
      <div className="px-4">
        <button
          type="button"
          onClick={onCreateCustomClick}
          className="w-full py-4 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border border-primary/20 rounded-3xl flex items-center justify-between px-5 hover:border-primary/40 active:scale-99 transition-all text-left shadow-sm group"
        >
          <div className="flex-1 pr-2">
            <span className="text-[10px] font-bold text-primary uppercase tracking-widest block">
              {lang === "en" ? "EXCLUSIVE MATERIAL CUSTOMIZATION" : "专属材料库定制"}
            </span>
            <h3 className="font-serif text-base font-extrabold text-on-surface mt-0.5 group-hover:text-primary transition-colors">
              {lang === "en" ? "+ Create Your Own Gemstone" : "+ 设计自定义专属珠子"}
            </h3>
            <p className="text-[11px] text-on-surface-variant mt-0.5 leading-normal">
              {lang === "en" ? "Define custom colors, chakra alignment, and physical luster" : "定义水晶色彩、物理质感与人体脉轮对应频"}
            </p>
          </div>
          <div className="w-9 h-9 rounded-2xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-105 transition-transform flex-shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
        </button>
      </div>

      {/* Hero Banner Area */}
      <div className="px-4">
        <div className="bg-primary/5 border border-primary/10 rounded-3xl p-6 relative overflow-hidden shadow-sm">
          <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-15 pointer-events-none flex items-center justify-center">
            <Sparkles className="w-24 h-24 text-primary" />
          </div>
          
          <h2 className="font-serif text-3xl font-bold text-primary tracking-tight">
            {lang === "en" ? "Curation Library" : "材料库"}
          </h2>
          <p className="text-xs text-on-surface-variant leading-relaxed mt-2 max-w-sm">
            {lang === "en"
              ? "Explore our curated collection of premium gemstones, classified by their energetic frequencies and chakra alignments."
              : "探索我们根据能量共鸣和脉轮对齐分类的精选宝石系列。每一颗都蕴含独特的地球磁场力量。"}
          </p>

          {/* Filtering Chips */}
          <div className="flex gap-2 mt-4 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setFilter("all")}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                filter === "all"
                  ? "bg-primary text-on-primary shadow-sm"
                  : "bg-surface-container hover:bg-surface-container-high text-on-surface-variant"
              }`}
            >
              {lang === "en" ? "All Crystals" : "全部水晶"}
            </button>
            <button
              onClick={() => setFilter("best")}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                filter === "best"
                  ? "bg-primary text-on-primary shadow-sm"
                  : "bg-surface-container hover:bg-surface-container-high text-on-surface-variant"
              }`}
            >
              {lang === "en" ? "Best Sellers" : "畅销款"}
            </button>
            <button
              onClick={() => setFilter("new")}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                filter === "new"
                  ? "bg-primary text-on-primary shadow-sm"
                  : "bg-surface-container hover:bg-surface-container-high text-on-surface-variant"
              }`}
            >
              {lang === "en" ? "New Releases" : "新品上市"}
            </button>
          </div>
        </div>
      </div>

      {/* Filter Horizontal Row */}
      <div className="px-4">
        <div className="flex gap-2 items-center overflow-x-auto no-scrollbar py-1">
          <div className="p-2 bg-surface-container border border-outline-variant/30 rounded-xl text-primary flex-shrink-0">
            <SlidersHorizontal className="w-4 h-4" />
          </div>

          <button
            onClick={() => setActiveChakraFilter(null)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
              activeChakraFilter === null
                ? "bg-primary/10 border-primary text-primary"
                : "border-outline-variant/40 text-on-surface-variant bg-transparent hover:bg-surface-container"
            }`}
          >
            {lang === "en" ? "Filter All" : "全部筛选"}
          </button>

          {chakras.map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveChakraFilter(c.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border whitespace-nowrap flex items-center gap-1.5 ${
                activeChakraFilter === c.id
                  ? "bg-primary/10 border-primary text-primary"
                  : "border-outline-variant/40 text-on-surface-variant bg-transparent hover:bg-surface-container"
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${c.color}`} />
              {lang === "en" ? c.en : c.cn}
            </button>
          ))}
        </div>
      </div>

      {/* Chakra Grouped Grid Sections */}
      <div className="space-y-8 px-4">
        {groupedGemstones.length > 0 ? (
          groupedGemstones.map((section) => (
            <div key={section.id} className="space-y-4">
              {/* Category Header */}
              <div className="flex items-start gap-3 border-b border-outline-variant/30 pb-2">
                <div className={`w-3.5 h-3.5 rounded-full ${section.color} mt-1`} />
                <div>
                  <h3 className="font-serif text-xl font-bold text-on-surface">
                    {lang === "en" ? section.en : section.cn}
                  </h3>
                  <p className="text-[10px] uppercase font-semibold text-on-surface-variant tracking-wider">
                    {lang === "en" ? section.descEn : section.descCn}
                  </p>
                </div>
              </div>

              {/* Grid of Crystals */}
              <div className="grid grid-cols-2 gap-4">
                {section.gemstones.map((gem) => (
                  <div
                    key={gem.id}
                    onClick={() => onSelectGemstone(gem)}
                    className="group cursor-pointer bg-white p-3 rounded-2xl border border-outline-variant/20 hover:border-primary/40 hover:shadow-md transition-all active:scale-98"
                  >
                    <div className="aspect-square rounded-xl overflow-hidden bg-surface-container-low mb-2.5 relative">
                      <img
                        src={gem.imageUrl}
                        alt={gem.nameEn}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      {gem.id.startsWith("custom-") && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteCustomGemstone(gem.id);
                          }}
                          className="absolute top-2 right-2 p-1.5 bg-rose-50/95 hover:bg-rose-100 text-rose-500 rounded-lg shadow-sm border border-rose-100/40 transition-all z-10 active:scale-90"
                          title={lang === "en" ? "Delete custom bead" : "删除自定义珠子"}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <h4 className="font-bold text-on-surface text-sm line-clamp-1">
                      {lang === "en" ? gem.nameEn : gem.nameCn}
                    </h4>
                    <p className="text-[11px] text-on-surface-variant mt-0.5 line-clamp-1 font-medium">
                      {lang === "en" ? gem.taglineEn : gem.taglineCn}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12 space-y-2">
            <p className="text-sm font-bold text-on-surface-variant">
              {lang === "en" ? "No gemstones found" : "未找到匹配的宝石"}
            </p>
            <button
              onClick={() => {
                setActiveChakraFilter(null);
                setSearchQuery("");
                setFilter("all");
              }}
              className="text-xs text-primary font-bold underline"
            >
              {lang === "en" ? "Reset all filters" : "重置所有筛选项"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
