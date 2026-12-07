import type { ComponentFamily } from "./types.js";

/** Formal brand components of board 04-brand; product keys come from the registered marks. */
export const brand = {
  id: "brand",
  group: "Foundations",
  source: "apps/storybook/src/families/brand.ts",
  required: ["assets/brand"],
  optional: [],
  formal: {
    ProductLogo: {
      states: ["default", "products", "variants"],
      layout: { sizing: "mixed", constraint: "The registered graphic stays a fixed square inside its inline wrapper. The parent aligns that wrapper when a content footprint is needed; do not stretch the SVG.", implementation: "brand.css.ts" },
      usage: { alignStart: true },
    },
    ProductLockup: {
      states: ["default", "products", "rail", "first-line"],
      layout: { sizing: "mixed", constraint: "Registered mark and scale fix the graphic; copy uses remaining parent space and truncates where specified. Keep the complete lockup geometry.", implementation: "brand.css.ts" },
    },
  },
} as const satisfies ComponentFamily;
