import { resolveDocsLocale } from "../approved-source.js";
import { layoutNavigation } from "../families/layout-navigation.js";

// Tabs' state stories, rendered from its family data file under the story ids its AI shard
// lists (components-tabs--<state>) (TCRN-DS-STORY-191).
const member = layoutNavigation.adopted.Tabs;
const state = (name: (typeof member.states)[number]) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    member.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-tabs", title: "Components/Layout and navigation/Tabs", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Disabled = state("disabled");
export const Overflow = state("overflow");
