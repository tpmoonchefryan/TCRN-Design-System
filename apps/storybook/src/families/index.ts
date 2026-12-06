import { actions } from "./actions.js";
import { brand } from "./brand.js";
import { dataDisplay } from "./data-display.js";
import { feedback } from "./feedback.js";
import { icons } from "./icons.js";
import { inputs } from "./inputs.js";
import { layoutNavigation } from "./layout-navigation.js";
import { overlays } from "./overlays.js";
import { publicSiteCollectibles } from "./public-site-collectibles.js";
import { shell } from "./shell.js";
import { typography } from "./typography.js";
import type { ComponentFamily, ComponentTemplate } from "./types.js";

export * from "./types.js";

// One data file per component family. A new family is a new file and one entry here;
// it does not touch another family's file.
export const componentFamilies: readonly ComponentFamily[] = [
  typography, icons, brand, actions, inputs, shell,
  feedback, dataDisplay, layoutNavigation, overlays, publicSiteCollectibles,
];

const members = new Map<string, { family: ComponentFamily; member: ComponentTemplate; adopted: boolean }>();
for (const family of componentFamilies) {
  for (const [adopted, list] of [[false, family.formal], [true, family.adopted]] as const) {
    for (const [name, member] of Object.entries(list ?? {})) {
      const other = members.get(name);
      if (other) throw new Error(`Component ${name} is in both ${other.family.id} and ${family.id}`);
      members.set(name, { family, member, adopted });
    }
  }
}

export function familyMember(name: string) {
  const entry = members.get(name);
  if (!entry) throw new Error(`Component without a family: ${name}`);
  return entry;
}

/** Formal members of every family, in family order. */
export const formalComponentNames: readonly string[] = Object.freeze(
  [...members].filter(([, entry]) => !entry.adopted).map(([name]) => name),
);

/** Adopted members of every family, in code point order. */
export const adoptedComponentNames: readonly string[] = Object.freeze(
  [...members].filter(([, entry]) => entry.adopted).map(([name]) => name).sort(),
);
