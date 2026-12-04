export const tcrnCollectibleRarities = ["n", "r", "sr", "ssr", "ur"] as const;
export type CollectibleRarity = (typeof tcrnCollectibleRarities)[number];
