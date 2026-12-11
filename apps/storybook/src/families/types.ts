import type { ReactNode } from "react";
import type { DocsLocale } from "../approved-source.js";

/** How a component sizes itself and what its parent supplies. */
export interface ComponentLayout {
  sizing: "content" | "fill" | "fixed" | "mixed";
  parent?: "host-form-column";
  constraint: string;
  implementation: string;
}

/** A fixed text, or one computed from the member name. */
export type MemberText = string | ((name: string) => string);

/**
 * Parts of the complete consumer module shown as the usage example. The family
 * gives defaults, the host-column template applies to fill fields, and the member
 * overrides: lists add up in that order, single values are replaced.
 */
export interface UsageTemplate {
  /** Import lines placed before the package imports. */
  typeImports?: readonly string[];
  /** Further named imports from @tcrn/ui-react/approved after the component itself. */
  imports?: readonly string[];
  /** Comment lines above the example function. */
  preamble?: readonly string[];
  parameters?: MemberText;
  /** Statements before the returned markup. */
  setup?: readonly string[];
  /** Extra attributes on the themed root element. */
  rootAttributes?: string;
  /** Content-width members align to the start of the grid root. */
  alignStart?: boolean;
  /** JSX of the example. Formal members default to their pinned API example. */
  element?: MemberText;
  /** First-occurrence replacements applied to the element. */
  edits?: readonly (readonly [string, string])[];
  /** The opening and closing JSX around the element, such as the form column of a fill field. */
  wrap?: readonly [string, string];
  /** Markup lines after the element. */
  after?: readonly string[];
}

/** The consumer obligations of members whose layout parent is the host form column. */
export interface HostColumnTemplate {
  usage: UsageTemplate;
  contract: {
    owner: string;
    inspectBeforeGeneration: string;
    missing: string;
    templateInput: string;
    checks: readonly string[];
  };
}

/** What types cannot say: the purpose, when to use or avoid it, and hidden behavior. */
export interface ComponentGuidance {
  purpose: string;
  use: readonly string[];
  avoid: readonly string[];
  behavior: readonly string[];
}

/**
 * The template fields of one component. Formal members take their summary, props
 * and normative text from the pinned API record and must give states and layout.
 * Adopted members fill every field here; a missing field is reported in the shard's
 * `template.missing` and left out of the portal contract page.
 */
export interface ComponentTemplate {
  /** Story states; each is the Storybook story `components-<name>--<state>`. */
  states?: readonly string[];
  layout?: ComponentLayout;
  usage?: UsageTemplate;
  /** AI rules this member requires or suggests in addition to its family's. */
  required?: readonly string[];
  optional?: readonly string[];
  summary?: Readonly<Record<DocsLocale, string>>;
  props?: readonly string[];
  guidance?: ComponentGuidance;
  /** Renders one state for the portal contract page and the family's stories. */
  render?: (input: { state: string; locale: DocsLocale }) => ReactNode;
}

/**
 * One component family: its rule dependencies, defaults and members. One family
 * may hold formal and adopted members.
 */
export interface ComponentFamily {
  id: string;
  /** Portal and Storybook group. */
  group: string;
  /** This data file, as listed in the AI source manifest. */
  source: string;
  /** AI rules every member requires or suggests besides `global` (and a formal member's board). */
  required: readonly string[];
  optional: readonly string[];
  /** Specimen module of the family's adopted members. */
  specimen?: string;
  usage?: UsageTemplate;
  hostColumn?: HostColumnTemplate;
  /** Product data a member needs that its example does not invent. */
  productInputs?: string;
  /** Members the approved API pins to a published board. */
  formal?: { readonly [name: string]: ComponentTemplate };
  /** Adopted members without a pinned board. */
  adopted?: { readonly [name: string]: ComponentTemplate };
}

type Formal<F extends ComponentFamily> = NonNullable<F["formal"]>;

/** The states of every formal member, keyed by name with their literal types. */
export function familyStates<F extends ComponentFamily>(family: F) {
  return Object.fromEntries(Object.entries(family.formal ?? {}).map(([name, member]) => [name, member.states ?? []])) as {
    -readonly [K in keyof Formal<F>]: NonNullable<Formal<F>[K]["states"]>;
  };
}

/** The layout of every formal member. */
export function familyLayouts<F extends ComponentFamily>(family: F) {
  return Object.fromEntries(Object.entries(family.formal ?? {}).flatMap(([name, member]) => member.layout ? [[name, member.layout]] : [])) as {
    -readonly [K in keyof Formal<F>]: ComponentLayout;
  };
}
