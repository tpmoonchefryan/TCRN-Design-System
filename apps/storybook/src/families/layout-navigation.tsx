import type { ComponentFamily } from "./types.js";

/**
 * Adopted layout and navigation components. Each member takes the same template
 * fields as a formal component (see ComponentTemplate): summary, props, guidance,
 * layout, usage, states and render. A field left out stays listed in the shard's
 * template.missing and is not shown on the portal contract page.
 */
export const layoutNavigation = {
  id: "layout-navigation",
  group: "Layout and navigation",
  source: "apps/storybook/src/families/layout-navigation.tsx",
  specimen: "apps/storybook/src/voxward-batch3.stories.tsx",
  required: ["pattern/batch3-components-and-shell"],
  optional: ["pattern/seasonal-halloween-theme"],
  adopted: {
    Surface: {},
    Divider: {},
    SettingsLayout: {},
    SplitView: {},
    CollapsibleRegion: {},
    SegmentedNav: {},
    Pagination: {},
    BottomTabBar: {},
  },
} as const satisfies ComponentFamily;
