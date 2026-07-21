import { useState, useEffect } from "react";
import {
  Globe,
  Sparkles,
  BookOpen,
  Compass,
  Flame,
  User,
  Heart,
  Settings,
  ShoppingBag,
  LogOut,
  ChevronRight,
  Share2,
  Bookmark,
  RefreshCw,
  Plus,
  HelpCircle,
  Eye,
  ArrowRight,
  Scale,
  Camera
} from "lucide-react";
import { Gemstone, SavedDesign } from "./types";
import { GEMSTONES, DAILY_AFFIRMATION } from "./data";
import FlatBracelet from "./components/FlatBracelet";
import CrystalDetailModal from "./components/CrystalDetailModal";
import ShareModal from "./components/ShareModal";
import MaterialLibrary from "./components/MaterialLibrary";
import CollectionPage from "./components/CollectionPage";
import CreateGemstoneModal from "./components/CreateGemstoneModal";
import PhotorealisticRenderModal from "./components/PhotorealisticRenderModal";

export default function App() {
  const [activeTab, setActiveTab] = useState<"design" | "library" | "spiritual" | "collection">("design");
  const [lang, setLang] = useState<"en" | "cn">("cn"); // Default to Chinese as requested, with EN toggle

  // Custom materials library state
  const [customGemstones, setCustomGemstones] = useState<Gemstone[]>(() => {
    try {
      const saved = localStorage.getItem("crystal_custom_gemstones");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const allGemstones = [...GEMSTONES, ...customGemstones];

  // Main customizer state
  const [selectedGemstone, setSelectedGemstone] = useState<Gemstone>(GEMSTONES[0]);
  const [braceletLength, setBraceletLength] = useState<number>(16); // cm
  
  // Custom bead-by-bead layout state (user can customize individual beads!)
  const [beadGemstones, setBeadGemstones] = useState<Gemstone[]>([]);
  const [activeBeadIndex, setActiveBeadIndex] = useState<number | null>(null);

  // 当前手链是否为“单色基础”状态（所有珠子同款）。
  // 派生值：据此决定点选宝石时是整条换色还是只改单颗。
  const isBaseline =
    beadGemstones.length > 0 &&
    beadGemstones.every((g) => g.id === beadGemstones[0].id);

  // Modals state
  const [viewingGemstone, setViewingGemstone] = useState<Gemstone | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showRenderModal, setShowRenderModal] = useState(false);

  // Saved Collections and Favorites state (synced with localStorage)
  const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>(() => {
    try {
      const saved = localStorage.getItem("crystal_saved_designs");
      return saved ? JSON.parse(saved) : [
        {
          id: "design-1",
          name: lang === "en" ? "Tranquility Wrap" : "宁静之绕",
          length: 16,
          beads: Array(16).fill({ gemstoneId: "rose-quartz" }),
          createdAt: new Date().toISOString(),
        },
        {
          id: "design-2",
          name: lang === "en" ? "Focus Amulet" : "专注护符",
          length: 18,
          beads: Array(18).fill({ gemstoneId: "lapis-lazuli" }),
          createdAt: new Date().toISOString(),
        }
      ];
    } catch {
      return [];
    }
  });

  const [favoriteGemstoneIds, setFavoriteGemstoneIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("crystal_favorite_gemstones");
      return saved ? JSON.parse(saved) : ["rose-quartz", "amethyst", "moonstone"];
    } catch {
      return [];
    }
  });

  // Sync state to localStorage
  useEffect(() => {
    localStorage.setItem("crystal_saved_designs", JSON.stringify(savedDesigns));
  }, [savedDesigns]);

  useEffect(() => {
    localStorage.setItem("crystal_favorite_gemstones", JSON.stringify(favoriteGemstoneIds));
  }, [favoriteGemstoneIds]);

  useEffect(() => {
    localStorage.setItem("crystal_custom_gemstones", JSON.stringify(customGemstones));
  }, [customGemstones]);

  // Sync beads list with length slider when it changes
  useEffect(() => {
    // If the bead count doesn't match length, re-generate or adjust
    // Length is roughly 1-to-1 with number of beads (12mm bead with spacing fits roughly 1 bead per cm)
    const targetBeadCount = braceletLength;
    setBeadGemstones((prev) => {
      if (prev.length === targetBeadCount) return prev;
      if (prev.length < targetBeadCount) {
        // Expand using currently selected gemstone
        const diff = targetBeadCount - prev.length;
        return [...prev, ...Array(diff).fill(selectedGemstone)];
      } else {
        // Shrink
        return prev.slice(0, targetBeadCount);
      }
    });
  }, [braceletLength]);

  // 点选宝石：单点改单颗 / 整条换色；双击 = 重新来过（整条恢复单色）
  const handleGemstoneSelect = (gemstone: Gemstone, isDoubleClick = false) => {
    setSelectedGemstone(gemstone);

    // 双击：整条重新变成单色（打基础 / 重新来过）
    if (isDoubleClick) {
      setBeadGemstones(Array(braceletLength).fill(gemstone));
      setActiveBeadIndex(null);
      return;
    }

    if (activeBeadIndex !== null) {
      // 已选中某颗珠子：只替换该单颗
      setBeadGemstones((prev) => {
        const next = [...prev];
        next[activeBeadIndex] = gemstone;
        return next;
      });
      setActiveBeadIndex(null); // 清除选中槽位
    } else if (isBaseline) {
      // 当前仍是单色基础状态：点选即整条换色（打基础珠子）
      setBeadGemstones(Array(braceletLength).fill(gemstone));
    }
    // 其他情况（已进入混搭且未选中槽位）：只更新当前宝石，不动手链
  };

  const handleToggleFavoriteGemstone = (id: string) => {
    setFavoriteGemstoneIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSaveDesign = (name: string) => {
    const newDesign: SavedDesign = {
      id: "design-" + Date.now(),
      name,
      length: braceletLength,
      beads: beadGemstones.map((bg) => ({ gemstoneId: bg.id })),
      createdAt: new Date().toISOString(),
    };
    setSavedDesigns((prev) => [newDesign, ...prev]);
  };

  const handleDeleteDesign = (id: string) => {
    setSavedDesigns((prev) => prev.filter((d) => d.id !== id));
  };

  const handleLoadDesign = (design: SavedDesign) => {
    setBraceletLength(design.length);
    const loadedBeads = design.beads.map((b) => {
      const found = allGemstones.find((g) => g.id === b.gemstoneId);
      return found || allGemstones[0];
    });
    setBeadGemstones(loadedBeads);
    // Find the dominant gemstone to select
    const counts = design.beads.reduce((acc, b) => {
      acc[b.gemstoneId] = (acc[b.gemstoneId] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    let maxGemId = allGemstones[0].id;
    let maxCount = 0;
    Object.entries(counts).forEach(([id, count]) => {
      if (count > maxCount) {
        maxCount = count;
        maxGemId = id;
      }
    });
    const maxGem = allGemstones.find((g) => g.id === maxGemId) || allGemstones[0];
    setSelectedGemstone(maxGem);
    setActiveTab("design");
  };

  // Quick reset to pure selected gemstone
  const handleResetBracelet = () => {
    setBeadGemstones(Array(braceletLength).fill(selectedGemstone));
    setActiveBeadIndex(null);
  };

  return (
    <div className="bg-background text-on-background min-h-screen flex flex-col font-sans selection:bg-primary/20 selection:text-primary max-w-md mx-auto shadow-2xl relative border-x border-outline-variant/20">
      
      {/* Premium Top Navigation Header */}
      <header className="fixed top-0 left-0 right-0 max-w-md mx-auto z-40 bg-surface/85 backdrop-blur-md border-b border-outline-variant/30 px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-primary">
          <Globe className="w-5 h-5 animate-pulse" />
          <span className="text-xs uppercase tracking-widest font-extrabold opacity-75">
            {lang === "en" ? "Atelier" : "工作室"}
          </span>
        </div>

        <h1 className="font-serif text-2xl font-bold tracking-tight text-primary">
          Crystal Atelier
        </h1>

        <button
          onClick={() => setLang((l) => (l === "en" ? "cn" : "en"))}
          className="text-primary font-bold text-xs tracking-wider px-3 py-1.5 rounded-full border border-primary/20 bg-primary-container/10 hover:bg-primary-container/30 active:scale-95 transition-all"
        >
          {lang === "en" ? "CN / 繁中" : "EN / 英文"}
        </button>
      </header>

      {/* Main Container */}
      <main className="flex-1 pt-16 pb-24 overflow-y-auto bg-[#fff8f5]">
        
        {/* TAB 1: DESIGN / CUSTOMIZER */}
        {activeTab === "design" && (
          <div className="animate-fade-in flex flex-col">
            
            {/* Title */}
            <div className="px-5 pt-5 pb-2">
              <h2 className="font-serif text-3xl font-bold text-on-surface">
                {lang === "en" ? "2D Customization" : "2D 平面预览"}
              </h2>
              <p className="text-on-surface-variant text-sm mt-1">
                {lang === "en" ? "Design your spiritual connection" : "设计属于您的灵性纽带与脉轮链接"}
              </p>
            </div>

            {/* 2D Flat Preview Box Container */}
            <div className="w-full aspect-[4/5] bg-surface-container-low relative border-y border-outline-variant/15 overflow-hidden shadow-inner">
              <FlatBracelet
                selectedGemstone={selectedGemstone}
                beadGemstones={beadGemstones}
                braceletLength={braceletLength}
                activeBeadIndex={activeBeadIndex}
                onBeadClick={(index) => {
                  setActiveBeadIndex(index);
                }}
              />
            </div>

            {/* Controls Panel */}
            <div className="px-5 py-6 space-y-6">
              
              {/* Gemstone List selection */}
              <div className="space-y-3.5">
                <div className="flex justify-between items-center">
                  <h3 className="font-serif text-lg font-bold text-on-surface">
                    {lang === "en" ? "Select Gemstone" : "选择核心宝石"}
                  </h3>
                  <button
                    onClick={() => setViewingGemstone(selectedGemstone)}
                    className="text-xs text-primary font-bold hover:underline flex items-center gap-1"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    {lang === "en" ? "About This Stone" : "了解此水晶属性"}
                  </button>
                </div>

                <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
                  {allGemstones.map((gem) => {
                    const isSelected = selectedGemstone.id === gem.id;
                    return (
                      <button
                        key={gem.id}
                        onClick={() => handleGemstoneSelect(gem)}
                        onDoubleClick={() => handleGemstoneSelect(gem, true)}
                        className={`flex-shrink-0 w-16 h-16 rounded-full bg-cover bg-center shadow-md transition-all active:scale-95 relative ${
                          isSelected
                            ? "ring-4 ring-primary ring-offset-2 scale-105"
                            : "hover:scale-102"
                        }`}
                        style={{ backgroundImage: `url('${gem.imageUrl}')` }}
                        title={lang === "en" ? gem.nameEn : gem.nameCn}
                      >
                        <div className="absolute inset-0 bg-black/10 rounded-full" />
                        <span className="absolute bottom-1 left-1 right-1 text-[9px] font-extrabold text-white text-center bg-black/45 rounded px-0.5 truncate">
                          {lang === "en" ? gem.nameEn : gem.nameCn}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Beads formula designer - click slot to customize specifically! */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                    {lang === "en" ? "Bracelet Layout Formula" : "手链珠子排布公式"}
                  </h3>
                  <button
                    onClick={handleResetBracelet}
                    className="text-[11px] font-bold text-primary hover:underline flex items-center gap-1 bg-primary/5 px-2 py-1 rounded-lg"
                  >
                    <RefreshCw className="w-3 h-3" />
                    {lang === "en" ? "Reset to Solid" : "恢复单色"}
                  </button>
                </div>
                
                <div className="flex items-center gap-1.5 overflow-x-auto pb-2 no-scrollbar">
                  {beadGemstones.map((gem, idx) => {
                    const isActive = activeBeadIndex === idx;
                    return (
                      <button
                        key={idx}
                        onClick={() => setActiveBeadIndex(isActive ? null : idx)}
                        className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center border transition-all relative ${
                          isActive
                            ? "border-primary scale-110 shadow-md ring-2 ring-primary/20 z-10"
                            : "border-black/5 hover:scale-105"
                        }`}
                        style={{ backgroundColor: gem.color }}
                        title={`Slot ${idx + 1}: ${lang === "en" ? gem.nameEn : gem.nameCn}`}
                      >
                        <span className="text-[9px] font-extrabold text-white mix-blend-difference">
                          {idx + 1}
                        </span>
                        {isActive && (
                          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-primary rounded-full" />
                        )}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[10px] text-on-surface-variant italic">
                  {activeBeadIndex !== null
                    ? lang === "en"
                      ? `✨ Tap any gemstone below to place it at position ${activeBeadIndex + 1}`
                      : `✨ 点击下方宝石即可替换第 ${activeBeadIndex + 1} 颗珠子的材质`
                    : lang === "en"
                    ? "💡 Tap individual numbers above to create a custom multi-gem layout!"
                    : "💡 点击上方小圆孔可以自定义每一颗单独珠子的水晶材质！"}
                </p>
              </div>

              {/* Slider for length */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="font-serif text-lg font-bold text-on-surface">
                    {lang === "en" ? "Bracelet Length" : "调整手链长度"}
                  </h3>
                  <span className="text-primary font-bold text-lg">{braceletLength} cm</span>
                </div>
                
                <input
                  type="range"
                  min="14"
                  max="22"
                  value={braceletLength}
                  onChange={(e) => setBraceletLength(Number(e.target.value))}
                  className="w-full h-2 bg-outline-variant/40 rounded-lg appearance-none cursor-pointer accent-primary"
                />

                <div className="flex justify-between text-xs text-on-surface-variant font-bold">
                  <span>14cm ({lang === "en" ? "Petit" : "偏细"})</span>
                  <span>18cm ({lang === "en" ? "Medium" : "中等"})</span>
                  <span>22cm ({lang === "en" ? "Large" : "宽大"})</span>
                </div>
              </div>

              {/* Bottom save/share and render buttons */}
              <div className="flex flex-col gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRenderModal(true)}
                  className="w-full py-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white active:scale-98 rounded-2xl font-bold shadow-lg shadow-amber-500/15 transition-all flex items-center justify-center gap-2 border border-amber-600/10"
                >
                  <Camera className="w-5 h-5" />
                  {lang === "en" ? "Generate Photo Rendering" : "📸 生成影棚级渲染图"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowShareModal(true)}
                  className="w-full py-3.5 bg-surface-container hover:bg-surface-container-high border border-outline-variant/30 text-on-surface hover:text-primary active:scale-98 rounded-2xl font-bold transition-all flex items-center justify-center gap-2"
                >
                  <Share2 className="w-4.5 h-4.5" />
                  {lang === "en" ? "Save & Share" : "保存设计与分享"}
                </button>
              </div>

            </div>
          </div>
        )}

        {/* TAB 2: LIBRARY / 材料库 */}
        {activeTab === "library" && (
          <div className="animate-fade-in">
            <MaterialLibrary
              lang={lang}
              gemstonesList={allGemstones}
              onCreateCustomClick={() => setShowCreateModal(true)}
              onDeleteCustomGemstone={(id) => {
                setCustomGemstones((prev) => prev.filter((g) => g.id !== id));
                // If currently selected or in the active customizer slots, revert to first gemstone
                if (selectedGemstone.id === id) {
                  setSelectedGemstone(GEMSTONES[0]);
                }
                setBeadGemstones((prev) => prev.map((bg) => bg.id === id ? GEMSTONES[0] : bg));
              }}
              onSelectGemstone={(gem) => setViewingGemstone(gem)}
            />
          </div>
        )}

        {/* TAB 3: SPIRITUAL / 灵性引导 */}
        {activeTab === "spiritual" && (
          <div className="animate-fade-in px-5 pt-5 space-y-6">
            
            <div>
              <h2 className="font-serif text-3xl font-bold text-on-surface">
                {lang === "en" ? "Spiritual Guidance" : "灵性频率引导"}
              </h2>
              <p className="text-on-surface-variant text-sm mt-1">
                {lang === "en"
                  ? "Align your vibration with earthly frequencies"
                  : "水晶散发恒定微磁场，可调和人体特定脉轮频率"}
              </p>
            </div>

            {/* Meditate Daily Affirmation Banner */}
            <div className="rounded-3xl overflow-hidden relative aspect-[16/10] shadow-xl group border border-outline-variant/20">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBxxL5l5gcOprQZ0LdxOItdpayO3Qo4q7RTky4jsCU3M9g-TMrGEZipfFV6x0Mqprje6GF8wUzvr3AH9dLmRwa5DhgGifzckfIMy5l_kQ2WScLwXSZzeWbekC2U65wA3MtaW9ZIVtpdJHOxQROYi4ihq0aHEPPwM-uRdFspjjXVtR9A8t0sInO2nIgfCxAlTuPWsrFnBw7QDrSZh3AxVs69vGfZSoMwo1c-5OgS8ou8Hg8290LJuyZaPy6wqLi7E2PANmhkz5-p4KCf"
                alt="Meditation scene"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-1000"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/10 flex flex-col justify-end p-6" />
              <div className="absolute inset-0 flex flex-col justify-end p-6 text-white space-y-1">
                <p className="text-amber-300 text-xs font-bold uppercase tracking-wider">
                  {lang === "en" ? DAILY_AFFIRMATION.en.title : DAILY_AFFIRMATION.cn.title}
                </p>
                <h3 className="font-serif text-xl font-bold italic tracking-wide">
                  {lang === "en" ? DAILY_AFFIRMATION.en.quote : DAILY_AFFIRMATION.cn.quote}
                </h3>
              </div>
            </div>

            {/* Spiritual Guides Info Cards */}
            <div className="space-y-4">
              
              <div className="bg-white p-5 rounded-2xl border border-outline-variant/30 shadow-sm flex items-start gap-4">
                <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-on-surface text-base">
                    {lang === "en" ? "Cleansing & Charging" : "消磁与月光净化"}
                  </h4>
                  <p className="text-xs text-on-surface-variant leading-relaxed mt-1 text-justify">
                    {lang === "en"
                      ? "Crystals accumulate complex environmental residues. Cleanse your bracelet regularly under soft moonlight, or lay it on a Selenite/Clear Quartz plate for 6 hours."
                      : "水晶会记忆并留存环境的磁场波动。定期将手链置于柔和月光下晾晒一宿，或放置于白水晶消磁石/透石膏盘上净化 6 小时以上以恢复充沛纯净能量。"}
                  </p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-outline-variant/30 shadow-sm flex items-start gap-4">
                <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                  <Compass className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-on-surface text-base">
                    {lang === "en" ? "Meditation Resonance" : "冥想能量调和"}
                  </h4>
                  <p className="text-xs text-on-surface-variant leading-relaxed mt-1 text-justify">
                    {lang === "en"
                      ? "Hold your bracelet in your left hand during quiet breathing. The left side of the body acts as the receiving channel for energetic fields, bringing peace to the nervous system."
                      : "在安稳静坐冥想时，将手链握于左手。人体左侧磁场属“吸纳型”通道，握持水晶可辅助平抚神经中枢的躁动，达成极佳的心脑调谐效果。"}
                  </p>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-outline-variant/30 shadow-sm flex items-start gap-4">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-on-surface text-base">
                    {lang === "en" ? "Chakra Frequency Mapping" : "脉轮对应指南"}
                  </h4>
                  <p className="text-xs text-on-surface-variant leading-relaxed mt-1 text-justify">
                    {lang === "en"
                      ? "Colors relate directly to chakra vibrations: Red gems (Carnelian/Jasper) anchor the root, yellow (Citrine/Tiger's Eye) boost solar self-agency, and blue/purple (Lapis/Amethyst) amplify communication & wisdom."
                      : "水晶颜色直接反映其微观振荡波长：红黑宝石（红玛瑙/黑曜石）稳固根基海底轮，暖黄水晶（黄水晶）强化太阳轮自我意志，蓝紫水晶（青金石/紫水晶）则启迪灵性与高维真理。"}
                  </p>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 4: COLLECTION / 个人收藏 */}
        {activeTab === "collection" && (
          <div className="animate-fade-in">
            {/* Elena Vance Master Designer Header */}
            <div className="px-5 pt-5 pb-2 flex items-center gap-4">
              <div className="w-20 h-20 rounded-full border-4 border-primary-container overflow-hidden shadow-md">
                <img
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuD8taaEz3yS-hpb1BNKNrosqExnQvvEN-o7px4_LkfeJhPHZrjRQ3zuGigfJeckf30QftQdZDwGwCpnPcy_pqKD9znrky2cGCZKSxPIgjmdJUd3wGau8vcZoEa_DhqWuxbpwcnL2MyBhyVdjGGfwDsAF44By9a42Uw9ci5Jq455n3OMRHepet_K5-r_9Obow2NOaGy7SRMSsuo-PhN7xpfQDvkKeb3fZpc7PROWFtNx5abkWmmPaJGKGuttHDGcexigMhe8M64Y8IT8"
                  alt="Elena Vance portrait"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h2 className="font-serif text-2xl font-bold text-on-surface">Elena Vance</h2>
                <p className="text-xs bg-primary/10 text-primary font-bold px-2 py-0.5 rounded-full inline-block mt-1">
                  {lang === "en" ? "Master Jewelry Designer" : "珠宝设计大师"}
                </p>
              </div>
            </div>

            {/* Custom collections view */}
            <CollectionPage
              savedDesigns={savedDesigns}
              onDeleteDesign={handleDeleteDesign}
              onLoadDesign={handleLoadDesign}
              favoriteGemstoneIds={favoriteGemstoneIds}
              onSelectGemstone={(gem) => setViewingGemstone(gem)}
              lang={lang}
              gemstonesList={allGemstones}
            />

            {/* Secondary Profile Actions list */}
            <div className="px-5 pt-4 border-t border-outline-variant/30 space-y-1">
              <button className="w-full flex items-center justify-between py-4 text-on-surface hover:bg-surface-container/20 rounded-xl px-2 transition-all">
                <div className="flex items-center gap-3">
                  <Settings className="w-5 h-5 text-on-surface-variant" />
                  <span className="text-sm font-semibold">{lang === "en" ? "Account Settings" : "账户设置"}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-on-surface-variant/70" />
              </button>

              <button className="w-full flex items-center justify-between py-4 text-on-surface hover:bg-surface-container/20 rounded-xl px-2 transition-all">
                <div className="flex items-center gap-3">
                  <ShoppingBag className="w-5 h-5 text-on-surface-variant" />
                  <span className="text-sm font-semibold">{lang === "en" ? "Order History" : "定制订单历史"}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-on-surface-variant/70" />
              </button>

              <button className="w-full flex items-center justify-between py-4 text-rose-500 hover:bg-rose-50/20 rounded-xl px-2 transition-all">
                <div className="flex items-center gap-3">
                  <LogOut className="w-5 h-5" />
                  <span className="text-sm font-semibold">{lang === "en" ? "Sign Out" : "安全退出"}</span>
                </div>
              </button>
            </div>
          </div>
        )}

      </main>

      {/* Premium Glass Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto z-40 bg-surface/90 backdrop-blur-xl border-t border-outline-variant/30 px-3 pb-6 pt-3 flex justify-around items-center shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        
        <button
          onClick={() => setActiveTab("design")}
          className={`flex flex-col items-center gap-1.5 w-16 transition-all ${
            activeTab === "design" ? "text-primary scale-105" : "text-on-surface-variant/70 hover:text-primary"
          }`}
        >
          <div className="h-7 flex items-center justify-center">
            <Sparkles className="w-6 h-6" fill={activeTab === "design" ? "currentColor" : "none"} />
          </div>
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-center">
            {lang === "en" ? "Design" : "定制"}
          </p>
        </button>

        <button
          onClick={() => setActiveTab("library")}
          className={`flex flex-col items-center gap-1.5 w-16 transition-all ${
            activeTab === "library" ? "text-primary scale-105" : "text-on-surface-variant/70 hover:text-primary"
          }`}
        >
          <div className="h-7 flex items-center justify-center">
            <BookOpen className="w-6 h-6" fill={activeTab === "library" ? "currentColor" : "none"} />
          </div>
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-center">
            {lang === "en" ? "Library" : "馆藏"}
          </p>
        </button>

        <button
          onClick={() => setActiveTab("spiritual")}
          className={`flex flex-col items-center gap-1.5 w-16 transition-all ${
            activeTab === "spiritual" ? "text-primary scale-105" : "text-on-surface-variant/70 hover:text-primary"
          }`}
        >
          <div className="h-7 flex items-center justify-center">
            <Compass className="w-6 h-6" fill={activeTab === "spiritual" ? "currentColor" : "none"} />
          </div>
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-center">
            {lang === "en" ? "Spiritual" : "灵性"}
          </p>
        </button>

        <button
          onClick={() => setActiveTab("collection")}
          className={`flex flex-col items-center gap-1.5 w-16 transition-all ${
            activeTab === "collection" ? "text-primary scale-105" : "text-on-surface-variant/70 hover:text-primary"
          }`}
        >
          <div className="h-7 flex items-center justify-center">
            <User className="w-6 h-6" fill={activeTab === "collection" ? "currentColor" : "none"} />
          </div>
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-center">
            {lang === "en" ? "Collection" : "个人"}
          </p>
        </button>

      </nav>

      {/* Crystal Detail Sheet / Modal overlay */}
      {viewingGemstone && (
        <CrystalDetailModal
          gemstone={viewingGemstone}
          onClose={() => setViewingGemstone(null)}
          isFavorited={favoriteGemstoneIds.includes(viewingGemstone.id)}
          onToggleFavorite={() => handleToggleFavoriteGemstone(viewingGemstone.id)}
          onAddToDesign={() => handleGemstoneSelect(viewingGemstone)}
          lang={lang}
        />
      )}

      {/* Custom Share Modal overlay */}
      {showShareModal && (
        <ShareModal
          beads={beadGemstones}
          length={braceletLength}
          onSave={handleSaveDesign}
          onClose={() => setShowShareModal(false)}
          lang={lang}
        />
      )}

      {/* Create Custom Gemstone Modal overlay */}
      {showCreateModal && (
        <CreateGemstoneModal
          lang={lang}
          onClose={() => setShowCreateModal(false)}
          onSave={(newGem) => {
            setCustomGemstones((prev) => [newGem, ...prev]);
            setSelectedGemstone(newGem);
            setShowCreateModal(false);
            // Optionally auto-apply to the active customizer slot
            if (activeBeadIndex !== null) {
              setBeadGemstones((prev) => {
                const next = [...prev];
                next[activeBeadIndex] = newGem;
                return next;
              });
            }
          }}
        />
      )}

      {/* Photorealistic Render Modal overlay */}
      {showRenderModal && (
        <PhotorealisticRenderModal
          beads={beadGemstones}
          length={braceletLength}
          onClose={() => setShowRenderModal(false)}
          lang={lang}
        />
      )}

    </div>
  );
}
