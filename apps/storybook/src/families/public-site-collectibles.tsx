import type { ComponentFamily } from "./types.js";

/**
 * Adopted public site, editorial and collectible components. Each member takes the
 * same template fields as a formal component (see ComponentTemplate): summary,
 * props, guidance, layout, usage, states and render. A field left out stays listed
 * in the shard's template.missing and is not shown on the portal contract page.
 */
export const publicSiteCollectibles = {
  id: "public-site-collectibles",
  group: "Public site and collectibles",
  source: "apps/storybook/src/families/public-site-collectibles.tsx",
  specimen: "apps/storybook/src/voxward-batch3.stories.tsx",
  required: ["pattern/batch3-components-and-shell"],
  optional: ["pattern/seasonal-halloween-theme"],
  adopted: {
    PublicSiteHeader: { required: ["assets/brand"] },
    PublicSiteFooter: {},
    EditorialArticle: {},
    EditorialNote: {},
    BrandIcon: {},
    CollectibleStage: {},
    RarityBadge: {},
    TactileCard: {},
    FoilPack: {},
    CardDeckStack: {},
  },
} as const satisfies ComponentFamily;
