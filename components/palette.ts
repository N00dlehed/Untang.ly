import { PotStyle, Season } from "@/lib/model";

/**
 * Canopy palettes, ordered deep → mid → light so the layered clumps read as
 * shadow, body, and catch-light. `sprinkle` is an optional soft accent dotted
 * sparsely through the canopy (spring blossom petals, autumn ember flecks).
 */
export const SEASONS: Record<Season, { label: string; leaves: [string, string, string]; sprinkle?: string }> = {
  spring: { label: "Spring", leaves: ["#57804a", "#7aa763", "#a3c684"], sprinkle: "#e8bcc6" },
  summer: { label: "Summer", leaves: ["#33573a", "#4f7d49", "#729d5d"] },
  autumn: { label: "Autumn", leaves: ["#8f5630", "#b57d3f", "#d3a355"], sprinkle: "#c26a3d" },
};

export const POTS: Record<PotStyle, { label: string }> = {
  clay: { label: "Clay" },
  ceramic: { label: "Glazed" },
};

/** Gentle, low-saturation accents — garden tones, nothing that reads as an alarm. */
export const TAG_SWATCHES = ["#87a075", "#c9a0ab", "#b98d68", "#8b9bb4", "#c0a468", "#a591ab"];
