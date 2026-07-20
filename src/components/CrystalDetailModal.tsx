import { Gemstone } from "../types";
import { Heart, X, Sparkles, ArrowRight, Bookmark } from "lucide-react";

interface CrystalDetailModalProps {
  gemstone: Gemstone;
  onClose: () => void;
  isFavorited: boolean;
  onToggleFavorite: () => void;
  onAddToDesign: () => void;
  lang: "cn" | "en";
}

export default function CrystalDetailModal({
  gemstone,
  onClose,
  isFavorited,
  onToggleFavorite,
  onAddToDesign,
  lang,
}: CrystalDetailModalProps) {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 backdrop-blur-sm flex justify-center items-end sm:items-center p-0 sm:p-4">
      {/* Background click listener */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Modal Content */}
      <div className="relative w-full sm:max-w-xl bg-background rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[85vh] animate-slide-up sm:animate-fade-in z-10 border border-outline-variant/30">
        
        {/* Header toolbar */}
        <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-20">
          <button
            onClick={onClose}
            className="p-2 bg-white/85 hover:bg-white active:scale-95 rounded-full shadow text-primary transition-all"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            onClick={onToggleFavorite}
            className={`p-2 rounded-full shadow active:scale-95 transition-all ${
              isFavorited
                ? "bg-rose-50 text-rose-500"
                : "bg-white/85 hover:bg-white text-primary"
            }`}
          >
            <Heart className="w-5 h-5" fill={isFavorited ? "currentColor" : "none"} />
          </button>
        </div>

        {/* Scrollable content area */}
        <div className="overflow-y-auto pb-24">
          {/* Main Hero Image */}
          <div className="relative w-full aspect-[4/3] bg-surface-container-low flex items-center justify-center overflow-hidden">
            <img
              src={gemstone.detailImageUrl || gemstone.imageUrl}
              alt={gemstone.nameEn}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover select-none"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/40 to-transparent pointer-events-none" />
          </div>

          {/* Details */}
          <div className="px-6 pt-6 space-y-6">
            <div>
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h1 className="font-serif text-3xl font-bold tracking-tight text-on-surface">
                    {lang === "en" ? gemstone.nameEn : gemstone.nameCn}
                    <span className="font-sans text-lg font-medium text-on-surface-variant/75 ml-2">
                      ({lang === "en" ? gemstone.nameCn : gemstone.nameEn})
                    </span>
                  </h1>
                </div>
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-2 mt-3">
                <span className="px-3 py-1 bg-rose-50 text-rose-700 rounded-full text-xs font-semibold uppercase tracking-wider">
                  {lang === "en" ? gemstone.taglineEn : gemstone.taglineCn}
                </span>
                <span className="px-3 py-1 bg-surface-container text-on-surface-variant rounded-full text-xs font-semibold uppercase tracking-wider">
                  {gemstone.grade} {lang === "en" ? "Grade" : "级别"}
                </span>
              </div>
            </div>

            {/* Chakra Match Box */}
            <div className="bg-amber-50/75 border border-amber-100 p-4 rounded-2xl flex items-center gap-4">
              <div className="p-3 bg-amber-400/20 text-amber-700 rounded-xl">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs uppercase font-bold text-amber-800 tracking-wider">
                  CHAKRA ({lang === "en" ? gemstone.chakraEn : gemstone.chakraCn})
                </p>
                <p className="text-sm font-semibold text-amber-950">
                  {lang === "en" ? gemstone.chakraSubEn : gemstone.chakraSubCn}
                </p>
              </div>
            </div>

            {/* Description Section */}
            <div className="space-y-3">
              <h3 className="font-sans font-bold text-on-surface text-lg border-b border-outline-variant/40 pb-2">
                {lang === "en" ? "About the Stone" : "关于宝石"}
              </h3>
              <p className="text-sm leading-relaxed text-on-surface-variant text-justify">
                {lang === "en" ? gemstone.descriptionEn : gemstone.descriptionCn}
              </p>
            </div>

            {/* Specs Grid */}
            <div className="grid grid-cols-3 gap-2 bg-surface-container-low p-4 rounded-2xl text-center border border-outline-variant/20">
              <div className="border-r border-outline-variant/30">
                <p className="text-[10px] uppercase tracking-wider text-on-surface-variant/80 font-bold mb-1">
                  {lang === "en" ? "Size" : "尺寸"}
                </p>
                <p className="text-sm font-bold text-on-surface">{gemstone.size}</p>
              </div>
              <div className="border-r border-outline-variant/30">
                <p className="text-[10px] uppercase tracking-wider text-on-surface-variant/80 font-bold mb-1">
                  {lang === "en" ? "Grade" : "等级"}
                </p>
                <p className="text-sm font-bold text-on-surface">{gemstone.grade}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-on-surface-variant/80 font-bold mb-1">
                  {lang === "en" ? "Finish" : "光泽"}
                </p>
                <p className="text-sm font-bold text-on-surface">
                  {lang === "en" ? gemstone.finishEn : gemstone.finishCn}
                </p>
              </div>
            </div>

            {/* Perfect Pairing Section */}
            <div className="bg-primary/5 p-4 rounded-2xl border border-primary/10">
              <div className="flex gap-4">
                {gemstone.perfectPairingImage && (
                  <img
                    src={gemstone.perfectPairingImage}
                    alt="Pairing crystal"
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-xl object-cover border border-outline-variant/20"
                  />
                )}
                <div className="flex-1 flex flex-col justify-center">
                  <h4 className="font-bold text-sm text-primary flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    {lang === "en" ? "Perfect Pairing" : "完美搭配"}
                  </h4>
                  <p className="text-xs text-on-surface-variant leading-relaxed mt-1">
                    {lang === "en" ? gemstone.perfectPairingEn : gemstone.perfectPairingCn}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Actions Fixed Area */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-background/95 border-t border-outline-variant/30 backdrop-blur-md flex gap-3 z-20">
          <button
            onClick={onToggleFavorite}
            className={`flex-1 py-3.5 border-2 rounded-xl font-bold transition-all active:scale-95 flex items-center justify-center gap-2 text-sm ${
              isFavorited
                ? "border-rose-500 bg-rose-50 text-rose-600"
                : "border-primary text-primary hover:bg-primary/5"
            }`}
          >
            <Bookmark className="w-4 h-4" fill={isFavorited ? "currentColor" : "none"} />
            {isFavorited
              ? lang === "en"
                ? "Saved in Collection"
                : "已存入收藏"
              : lang === "en"
              ? "Collection (收藏)"
              : "加入收藏"}
          </button>
          
          <button
            onClick={() => {
              onAddToDesign();
              onClose();
            }}
            className="flex-1 py-3.5 bg-primary text-on-primary hover:bg-primary/95 active:scale-95 rounded-xl font-bold shadow-md shadow-primary/15 transition-all flex items-center justify-center gap-2 text-sm"
          >
            <Sparkles className="w-4 h-4" />
            {lang === "en" ? "Add to Design" : "添加设计"}
          </button>
        </div>

      </div>
    </div>
  );
}
