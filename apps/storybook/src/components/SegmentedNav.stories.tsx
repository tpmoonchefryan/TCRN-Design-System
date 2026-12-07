import { resolveDocsLocale } from "../approved-source.js";
import { layoutNavigation } from "../families/layout-navigation.js";

// SegmentedNav's state stories, rendered from its family data file under the story ids its AI
// shard lists (components-segmentednav--<state>).
const member = layoutNavigation.adopted.SegmentedNav;
const state = (name: (typeof member.states)[number]) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    member.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-segmentednav", title: "Components/Layout and navigation/SegmentedNav", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const IconsBadges = state("icons-badges");
export const LongLabels = state("long-labels");
