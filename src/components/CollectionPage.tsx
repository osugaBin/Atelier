import { Gemstone, SavedDesign } from "../types";
import { Trash2, Heart, ExternalLink, Sparkles, AlertCircle } from "lucide-react";

interface CollectionPageProps {
  savedDesigns: SavedDesign[];
  onDeleteDesign: (id: string) => void;
  onLoadDesign: (design: SavedDesign) => void;
  favoriteGemstoneIds: string[];
  onSelectGemstone: (gemstone: Gemstone) => void;
  lang: "cn" | "en";
  gemstonesList: Gemstone[];
}

export default function CollectionPage({
  savedDesigns,
  onDeleteDesign,
  onLoadDesign,
  favoriteGemstoneIds,
  onSelectGemstone,
  lang,
  gemstonesList,
}: CollectionPageProps) {
  // Map favorite gemstone ids to actual objects
  const favoriteGemstones = gemstonesList.filter((gem) => favoriteGemstoneIds.includes(gem.id));

  return (
    <div className="space-y-8 px-4 pb-20 pt-4">
      {/* Saved Custom Designs Section */}
      <div className="space-y-4">
        <div className="flex justify-between items-center border-b border-outline-variant/30 pb-2">
          <h2 className="font-serif text-2xl font-bold text-on-surface flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            {lang === "en" ? "Your Custom Designs" : "已保存的设计"}
          </h2>
          <span className="text-xs bg-primary/10 text-primary font-bold px-2 py-1 rounded-full">
            {savedDesigns.length} {lang === "en" ? "Items" : "件"}
          </span>
        </div>

        {savedDesigns.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {savedDesigns.map((design) => {
              // Group beads to display summarized names
              const beadsList = design.beads.map((b) => {
                const found = gemstonesList.find((g) => g.id === b.gemstoneId);
                return found ? (lang === "en" ? found.nameEn : found.nameCn) : "?";
              });

              // Unique list of gemstones
              const uniqueGems = Array.from(new Set(beadsList)).slice(0, 3).join(" • ");

              // First gemstone image to show on thumbnail
              const firstGemId = design.beads[0]?.gemstoneId;
              const firstGem = gemstonesList.find((g) => g.id === firstGemId);

              return (
                <div
                  key={design.id}
                  className="bg-white rounded-2xl p-4 flex gap-4 shadow-sm border border-outline-variant/30 relative group transition-all hover:shadow-md"
                >
                  <div
                    onClick={() => onLoadDesign(design)}
                    className="w-20 h-20 rounded-xl bg-surface-container-low flex-shrink-0 overflow-hidden cursor-pointer border border-outline-variant/20 flex items-center justify-center"
                  >
                    <img
                      src={firstGem?.imageUrl || "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=200"}
                      alt="Thumbnail"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-center">
                    <h4
                      onClick={() => onLoadDesign(design)}
                      className="font-bold text-on-surface text-base cursor-pointer hover:text-primary truncate"
                    >
                      {design.name}
                    </h4>
                    <p className="text-xs text-on-surface-variant truncate mt-0.5">
                      {uniqueGems} {beadsList.length > 3 ? "..." : ""}
                    </p>
                    <div className="flex items-center gap-3 mt-1.5 text-[10px] text-on-surface-variant/80 font-bold">
                      <span className="bg-surface-container px-2 py-0.5 rounded-full text-primary">
                        {design.length}cm
                      </span>
                      <span>
                        {new Date(design.createdAt).toLocaleDateString(lang === "en" ? "en-US" : "zh-CN", {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between items-end gap-2 pl-2">
                    <button
                      onClick={() => onDeleteDesign(design.id)}
                      className="p-1.5 hover:bg-rose-50 text-on-surface-variant/75 hover:text-rose-500 rounded-lg transition-all"
                      title={lang === "en" ? "Delete design" : "删除设计"}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    
                    <button
                      onClick={() => onLoadDesign(design)}
                      className="p-1.5 bg-primary/5 hover:bg-primary/10 text-primary rounded-lg transition-all flex items-center gap-1 text-[10px] font-bold"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      {lang === "en" ? "Edit" : "编辑"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-surface-container-low rounded-3xl p-8 border border-outline-variant/20 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-on-surface-variant/40 mx-auto" />
            <p className="text-sm font-bold text-on-surface-variant">
              {lang === "en" ? "No saved custom designs yet" : "暂无已保存的水晶设计"}
            </p>
            <p className="text-xs text-on-surface-variant/80">
              {lang === "en"
                ? "Go to the Design screen to build and save your crystal bracelet formula."
                : "前往“设计”页面定制属于您的独特水晶配方，并点击“保存设计”存入此处。"}
            </p>
          </div>
        )}
      </div>

      {/* Favorited Gemstones Section */}
      <div className="space-y-4 pt-4">
        <div className="flex justify-between items-center border-b border-outline-variant/30 pb-2">
          <h2 className="font-serif text-2xl font-bold text-on-surface flex items-center gap-2">
            <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
            {lang === "en" ? "Favorited Gemstones" : "收藏的宝石"}
          </h2>
          <span className="text-xs bg-rose-50 text-rose-600 font-bold px-2 py-1 rounded-full">
            {favoriteGemstones.length} {lang === "en" ? "Items" : "种"}
          </span>
        </div>

        {favoriteGemstones.length > 0 ? (
          <div className="grid grid-cols-2 gap-4">
            {favoriteGemstones.map((gem) => (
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
                  />
                  <div className="absolute top-2 right-2 p-1.5 bg-white/90 backdrop-blur-sm text-rose-500 rounded-full shadow-sm">
                    <Heart className="w-3.5 h-3.5 fill-rose-500" />
                  </div>
                </div>
                <h4 className="font-bold text-on-surface text-sm truncate">
                  {lang === "en" ? gem.nameEn : gem.nameCn}
                </h4>
                <p className="text-[10px] text-on-surface-variant mt-0.5 truncate uppercase font-bold tracking-wider">
                  {lang === "en" ? gem.chakraEn : gem.chakraCn}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-surface-container-low rounded-3xl p-8 border border-outline-variant/20 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-on-surface-variant/40 mx-auto" />
            <p className="text-sm font-bold text-on-surface-variant">
              {lang === "en" ? "No favorited gemstones yet" : "暂无收藏的单品宝石"}
            </p>
            <p className="text-xs text-on-surface-variant/80">
              {lang === "en"
                ? "Tap on any crystal in the Library and click 'Add to Collection' to keep track."
                : "在“图库”中查看任何宝石的详情，点击“加入收藏”即可随时回来查看。"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
