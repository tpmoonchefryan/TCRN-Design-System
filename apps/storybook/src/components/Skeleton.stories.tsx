import { resolveDocsLocale } from "../approved-source.js";
import { feedback } from "../families/feedback.js";

// State stories of an adopted member, rendered from its family data file under the story ids
// its AI shard lists (components-skeleton--<state>).
const skeleton = feedback.adopted.Skeleton;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    skeleton.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-skeleton", title: "Components/Feedback/Skeleton", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Text = state("text");
export const Rectangular = state("rectangular");
export const Circular = state("circular");
export const Composed = state("composed");
export const LoadingRegion = state("loading-region");
