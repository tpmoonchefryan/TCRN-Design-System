import type { ComponentFamily } from "./types.js";

/** Formal typography components of board 02-typography. */
export const typography = {
  id: "typography",
  group: "Foundations",
  source: "apps/storybook/src/families/typography.ts",
  required: [],
  optional: [],
  formal: {
    Heading: {
      states: ["default", "levels", "truncated"],
      layout: { sizing: "fill", constraint: "The parent sets the line width; one line truncates with a title. Do not stretch its type scale.", implementation: "formal-layout.css.ts" },
    },
    Text: {
      states: ["default", "sizes", "strong", "numeral", "caps"],
      layout: { sizing: "fill", constraint: "The parent sets prose width; text wraps. Numeral and caps retain their own type roles; table cells own their typography.", implementation: "formal-layout.css.ts" },
    },
    Highlight: {
      states: ["default", "empty", "case-sensitive"],
      layout: { sizing: "content", constraint: "Inline text follows its enclosing line and may wrap; highlighting changes no container width.", implementation: "formal-layout.css.ts" },
    },
  },
} as const satisfies ComponentFamily;
