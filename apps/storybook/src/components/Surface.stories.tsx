import { resolveDocsLocale } from "../approved-source.js";
import { layoutNavigation } from "../families/layout-navigation.js";

// Surface's state stories, rendered from its family data file under the story ids its AI
// shard lists (components-surface--<state>).
const member = layoutNavigation.adopted.Surface;
const state = (name: (typeof member.states)[number]) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    member.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-surface", title: "Components/Layout and navigation/Surface", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Actions = state("actions");
export const NoHeader = state("no-header");
