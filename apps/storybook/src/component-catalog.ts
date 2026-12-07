import { approvedApi } from "./approved-api.js";
import { familyMember, familyStates } from "./families/index.js";
import { actions } from "./families/actions.js";
import { brand } from "./families/brand.js";
import { icons } from "./families/icons.js";
import { inputs } from "./families/inputs.js";
import { shell } from "./families/shell.js";
import { typography } from "./families/typography.js";

// State names are discovery metadata. The shared examples render the actual controls;
// hover/focus previews do not stand in for pointer and keyboard interaction checks.
// Each formal family's data file lists its members' states, in approved API order.
export const componentStates = {
  ...familyStates(typography), ...familyStates(icons), ...familyStates(brand),
  ...familyStates(actions), ...familyStates(inputs), ...familyStates(shell),
};
export type FormalComponentName = keyof typeof componentStates;
export type ComponentState = (typeof componentStates)[FormalComponentName][number];

export function componentContract(name: string) {
  const contract = approvedApi.find(api => api.name === name);
  if (!contract || !(name in componentStates)) throw new Error(`Unknown formal component: ${name}`);
  return contract;
}

export const componentExamplesSource = "apps/storybook/src/component-examples.tsx";
export function componentStoryId(name: string, state = "default") {
  familyMember(name);
  const exportId = state.replace(/^v([12])$/, "v-$1");
  return `components-${name.toLowerCase()}--${exportId}`;
}
