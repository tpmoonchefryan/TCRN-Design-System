import { resolveDocsLocale } from "../approved-source.js";
import { feedback } from "../families/feedback.js";

// State stories of an adopted member, rendered from its family data file under the story ids
// its AI shard lists (components-errorstate--<state>).
const errorState = feedback.adopted.ErrorState;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    errorState.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-errorstate", title: "Components/Feedback/ErrorState", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const WithDetails = state("with-details");
