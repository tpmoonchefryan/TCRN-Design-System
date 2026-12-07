import { resolveDocsLocale } from "../approved-source.js";
import { layoutNavigation } from "../families/layout-navigation.js";

// Divider's state stories, rendered from its family data file under the story ids its AI
// shard lists (components-divider--<state>).
const member = layoutNavigation.adopted.Divider;
const state = (name: (typeof member.states)[number]) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    member.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-divider", title: "Components/Layout and navigation/Divider", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
