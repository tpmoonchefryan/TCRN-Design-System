import { resolveDocsLocale } from "../approved-source.js";
import { layoutNavigation } from "../families/layout-navigation.js";

// BottomTabBar's state stories, rendered from its family data file under the story ids its AI
// shard lists (components-bottomtabbar--<state>).
const member = layoutNavigation.adopted.BottomTabBar;
const state = (name: (typeof member.states)[number]) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    member.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-bottomtabbar", title: "Components/Layout and navigation/BottomTabBar", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Links = state("links");
export const Sticky = state("sticky");
