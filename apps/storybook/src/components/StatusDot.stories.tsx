import { resolveDocsLocale } from "../approved-source.js";
import { feedback } from "../families/feedback.js";

// State stories of an adopted member, rendered from its family data file under the story ids
// its AI shard lists (components-statusdot--<state>).
const statusDot = feedback.adopted.StatusDot;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    statusDot.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-statusdot", title: "Components/Feedback/StatusDot", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Tones = state("tones");
