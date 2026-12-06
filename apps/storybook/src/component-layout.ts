import type { FormalComponentName } from "./component-catalog.js";
import { familyLayouts, familyMember, type ComponentLayout } from "./families/index.js";
import { actions } from "./families/actions.js";
import { brand } from "./families/brand.js";
import { icons } from "./families/icons.js";
import { inputs } from "./families/inputs.js";
import { shell } from "./families/shell.js";
import { typography } from "./families/typography.js";

export type { ComponentLayout } from "./families/index.js";

// Consumer/layout metadata augments the pinned board without changing its bytes or values.
// This is shared by the overview and AI shards; the approved API remains the catalogue.
// Each family's data file holds its members' layout.
export const componentLayouts: Readonly<Record<FormalComponentName, ComponentLayout>> = {
  ...familyLayouts(typography), ...familyLayouts(icons), ...familyLayouts(brand),
  ...familyLayouts(actions), ...familyLayouts(inputs), ...familyLayouts(shell),
};

export function componentFamily(name: string) {
  return familyMember(name).family.group;
}

export function needsHostFormColumn(name: string) {
  return familyMember(name).member.layout?.parent === "host-form-column";
}
