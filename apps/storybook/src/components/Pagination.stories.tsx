import { resolveDocsLocale } from "../approved-source.js";
import { layoutNavigation } from "../families/layout-navigation.js";

// Pagination's state stories, rendered from its family data file under the story ids its AI
// shard lists (components-pagination--<state>).
const member = layoutNavigation.adopted.Pagination;
const state = (name: (typeof member.states)[number]) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    member.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-pagination", title: "Components/Layout and navigation/Pagination", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const PreviousAndNext = state("previous-and-next");
export const Complete = state("complete");
export const MissingCount = state("missing-count");
