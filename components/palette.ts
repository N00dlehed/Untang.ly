import { PotStyle, Season } from "@/lib/model";

export const SEASONS: Record<Season, { label: string; leaves: string[] }> = {
  spring: { label: "Spring", leaves: ["#9dc17d", "#b7d38f", "#7fa864"] },
  summer: { label: "Summer", leaves: ["#5f8a52", "#4c7442", "#6f9a5c"] },
  autumn: { label: "Autumn", leaves: ["#c98a4b", "#b56a3a", "#d9a24f"] },
};

export const POTS: Record<PotStyle, { label: string }> = {
  clay: { label: "Clay" },
  ceramic: { label: "Glazed" },
};

export const TAG_SWATCHES = ["#7fa168", "#d98fa0", "#c2825a", "#7d8fae", "#c9a24a", "#9b7aa0"];
