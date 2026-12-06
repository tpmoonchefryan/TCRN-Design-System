import type { ComponentFamily } from "./types.js";

/**
 * Adopted data display components. Each member takes the same template fields as a
 * formal component (see ComponentTemplate): summary, props, guidance, layout,
 * usage, states and render. A field left out stays listed in the shard's
 * template.missing and is not shown on the portal contract page.
 */
export const dataDisplay = {
  id: "data-display",
  group: "Data display",
  source: "apps/storybook/src/families/data-display.tsx",
  specimen: "apps/storybook/src/voxward-batch3.stories.tsx",
  required: ["pattern/batch3-components-and-shell"],
  optional: ["pattern/seasonal-halloween-theme"],
  adopted: {
    Card: {},
    Avatar: {},
    StatCard: {},
    Progress: {},
    FilterBar: {},
    FilterChip: {},
    TableShell: {},
    RecordTable: {},
    TableToolbar: {},
    KeyValueList: {},
    StagePipeline: {},
    RawPayloadBox: {},
  },
} as const satisfies ComponentFamily;
