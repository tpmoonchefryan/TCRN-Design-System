import { resolveDocsLocale } from "../approved-source.js";
import { layoutNavigation } from "../families/layout-navigation.js";

// NumberedPagination's state stories, rendered from its family data file under the story ids its AI
// shard lists (components-numberedpagination--<state>).
const member = layoutNavigation.adopted.NumberedPagination;
const state = (name: (typeof member.states)[number]) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    member.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-numberedpagination", title: "Components/Layout and navigation/NumberedPagination", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const FirstAndLast = state("first-and-last");
export const SinglePage = state("single-page");
export const ManyPages = state("many-pages");
export const PageSize = state("page-size");
export const FilterReset = state("filter-reset");
export const Loading = state("loading");
export const Links = state("links");
export const Narrow = state("narrow");
