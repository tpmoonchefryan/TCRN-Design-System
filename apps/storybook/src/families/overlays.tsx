import type { ComponentFamily } from "./types.js";

/**
 * Adopted overlay components. Each member takes the same template fields as a
 * formal component (see ComponentTemplate): summary, props, guidance, layout,
 * usage, states and render. A field left out stays listed in the shard's
 * template.missing and is not shown on the portal contract page.
 */
export const overlays = {
  id: "overlays",
  group: "Overlays",
  source: "apps/storybook/src/families/overlays.tsx",
  specimen: "apps/storybook/src/voxward-batch3.stories.tsx",
  required: ["pattern/batch3-components-and-shell"],
  optional: ["pattern/seasonal-halloween-theme"],
  adopted: {
    Menu: {},
    Popover: {},
    Tooltip: {},
    Dialog: {},
    ConfirmActionDialog: {},
    InlineConfirmBar: {},
  },
} as const satisfies ComponentFamily;
