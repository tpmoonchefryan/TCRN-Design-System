import { resolveDocsLocale } from "../approved-source.js";
import { layoutNavigation } from "../families/layout-navigation.js";

// Stack's state stories, rendered from its family data file under the story ids its AI
// shard lists (components-stack--<state>).
const member = layoutNavigation.adopted.Stack;
const state = (name: (typeof member.states)[number]) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    member.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-stack", title: "Components/Layout and navigation/Stack", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Align = state("align");
