import { resolveDocsLocale } from "../approved-source.js";
import { feedback } from "../families/feedback.js";

// State stories of an adopted member, rendered from its family data file under the story ids
// its AI shard lists (components-emptystate--<state>).
const emptyState = feedback.adopted.EmptyState;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    emptyState.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-emptystate", title: "Components/Feedback/EmptyState", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const NoResults = state("no-results");
