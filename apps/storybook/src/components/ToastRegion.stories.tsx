import { resolveDocsLocale } from "../approved-source.js";
import { feedback } from "../families/feedback.js";

// State stories of an adopted member, rendered from its family data file under the story ids
// its AI shard lists (components-toastregion--<state>).
const toastRegion = feedback.adopted.ToastRegion;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    toastRegion.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-toastregion", title: "Components/Feedback/ToastRegion", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Sequence = state("sequence");
export const LongMessage = state("long-message");
