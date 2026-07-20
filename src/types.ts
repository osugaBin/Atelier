export interface Gemstone {
  id: string;
  nameEn: string;
  nameCn: string;
  taglineEn: string;
  taglineCn: string;
  color: string; // Hex code for 3D render
  roughness: number; // 3D material
  metalness: number; // 3D material
  transmission: number; // 3D material (0 for opaque, 0.9 for glass)
  opacity: number;
  clearcoat?: number;
  chakraEn: string;
  chakraCn: string;
  chakraColor: string; // UI accent color for this chakra
  chakraSubEn: string;
  chakraSubCn: string;
  descriptionEn: string;
  descriptionCn: string;
  size: string;
  grade: string;
  finishEn: string;
  finishCn: string;
  imageUrl: string; // The bead image
  detailImageUrl?: string; // Tumble/Geode/Context image
  perfectPairingEn: string;
  perfectPairingCn: string;
  perfectPairingImage?: string;
}

export interface SavedDesign {
  id: string;
  name: string;
  beads: { gemstoneId: string }[];
  length: number; // in cm
  createdAt: string;
}

export interface CollectionItem {
  gemstoneId: string;
  savedAt: string;
}
