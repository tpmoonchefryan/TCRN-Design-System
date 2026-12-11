import type { ComponentFamily } from "./types.js";

/** Formal icon component of board 03-icons; names come from the published roster and the adopted icons. */
export const icons = {
  id: "icons",
  group: "Foundations",
  source: "apps/storybook/src/families/icons.ts",
  required: ["assets/icons"],
  optional: [],
  formal: {
    Icon: {
      states: ["default", "sizes", "meaningful"],
      layout: { sizing: "fixed", constraint: "The icon size token fixes the square. A meaningful icon needs a name; it is not a fill-width control.", implementation: "icon.css.ts" },
    },
  },
} as const satisfies ComponentFamily;
