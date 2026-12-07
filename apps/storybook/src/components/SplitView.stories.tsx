import { resolveDocsLocale } from "../approved-source.js";
import { layoutNavigation } from "../families/layout-navigation.js";

// SplitView's state stories, rendered from its family data file under the story ids its AI
// shard lists (components-splitview--<state>).
const member = layoutNavigation.adopted.SplitView;
const state = (name: (typeof member.states)[number]) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    member.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-splitview", title: "Components/Layout and navigation/SplitView", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
