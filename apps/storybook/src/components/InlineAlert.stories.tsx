import { resolveDocsLocale } from "../approved-source.js";
import { feedback } from "../families/feedback.js";

// State stories of an adopted member, rendered from its family data file under the story ids
// its AI shard lists (components-inlinealert--<state>).
const inlineAlert = feedback.adopted.InlineAlert;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    inlineAlert.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-inlinealert", title: "Components/Feedback/InlineAlert", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const WithTitle = state("with-title");
export const WithActions = state("with-actions");
export const TitleAndActions = state("title-and-actions");
export const LongText = state("long-text");
export const Tones = state("tones");
