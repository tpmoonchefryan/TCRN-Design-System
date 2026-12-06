import type { ComponentFamily } from "./types.js";

/**
 * Adopted feedback components. Each member takes the same template fields as a
 * formal component (see ComponentTemplate): summary, props, guidance, layout,
 * usage, states and render. A field left out stays listed in the shard's
 * template.missing and is not shown on the portal contract page.
 */
export const feedback = {
  id: "feedback",
  group: "Feedback",
  source: "apps/storybook/src/families/feedback.tsx",
  specimen: "apps/storybook/src/voxward-batch3.stories.tsx",
  required: ["pattern/batch3-components-and-shell"],
  optional: ["pattern/seasonal-halloween-theme"],
  adopted: {
    Badge: {},
    StatusBadge: {},
    StatusDot: {},
    InlineAlert: {},
    EnvironmentBanner: {},
    StateSurface: {},
    EmptyState: {},
    ErrorState: {},
    Toast: {},
  },
} as const satisfies ComponentFamily;
