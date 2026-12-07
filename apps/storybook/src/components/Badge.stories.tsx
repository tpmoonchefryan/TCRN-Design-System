import { resolveDocsLocale } from "../approved-source.js";
import { feedback } from "../families/feedback.js";

// State stories of an adopted member, rendered from its family data file under the story ids
// its AI shard lists (components-badge--<state>).
const badge = feedback.adopted.Badge;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    badge.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-badge", title: "Components/Feedback/Badge", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Tones = state("tones");
export const LongLabel = state("long-label");
