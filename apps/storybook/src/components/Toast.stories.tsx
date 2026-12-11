import { resolveDocsLocale } from "../approved-source.js";
import { feedback } from "../families/feedback.js";

// State stories of an adopted member, rendered from its family data file under the story ids
// its AI shard lists (components-toast--<state>).
const toast = feedback.adopted.Toast;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    toast.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-toast", title: "Components/Feedback/Toast", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Tones = state("tones");
export const Dismissible = state("dismissible");
export const OverContent = state("over-content");
