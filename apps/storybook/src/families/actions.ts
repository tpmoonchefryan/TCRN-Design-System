import type { ComponentFamily } from "./types.js";

/** Formal action components of board 05-actions. Actions keep their content width. */
export const actions = {
  id: "actions",
  group: "Actions",
  source: "apps/storybook/src/families/actions.ts",
  required: [],
  optional: [],
  usage: { alignStart: true },
  formal: {
    Button: {
      states: ["default", "variants", "sizes", "hover", "active", "focus", "disabled", "loading", "selected"],
      layout: { sizing: "content", constraint: "Text, optional icon, token gap and two token insets determine width. Cap at the parent width and ellipsize long text; never inherit grid stretch or set a fixed width.", implementation: "actions.css.ts" },
    },
    IconButton: {
      states: ["default", "labelled", "sizes", "hover", "active", "focus", "disabled", "loading", "selected"],
      layout: { sizing: "mixed", constraint: "An unlabelled button is a token-height square. A visible label uses content width and token insets; an accessible name alone does not widen the square.", implementation: "actions.css.ts" },
    },
    LinkButton: {
      states: ["default", "variants", "external", "focus"],
      layout: { sizing: "content", constraint: "Navigation text and optional icon determine width with token insets. Long labels ellipsize at the parent limit; do not fill a grid track.", implementation: "actions.css.ts" },
    },
    ClipboardCopyButton: {
      states: ["default", "interaction", "copying", "copied", "failed", "unsupported"],
      layout: { sizing: "content", constraint: "Uses the real Button geometry. Copy feedback changes state/label, never a parent-imposed full width; test the browser clipboard separately.", implementation: "actions.css.ts" },
      usage: { edits: [["text={secret}", 'text="PRJ-2026-0412"']] },
    },
    ButtonGroup: {
      states: ["default", "quiet", "sizes", "five-actions"],
      layout: { sizing: "content", constraint: "The frame encloses members plus their 1px joins, in secondary and quiet variants. On a narrow parent, members may shrink and ellipsize; keep the joined row and token insets.", implementation: "actions.css.ts" },
      usage: { imports: ["Button"] },
    },
  },
} as const satisfies ComponentFamily;
