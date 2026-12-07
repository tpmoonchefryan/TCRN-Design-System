import { resolveDocsLocale } from "../approved-source.js";
import { dataDisplay } from "../families/data-display.js";

// Card's state stories, rendered from its family data file under the story ids its AI
// shard lists (components-card--<state>).
const card = dataDisplay.adopted.Card;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    card.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-card", title: "Components/Data display/Card", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Tones = state("tones");
export const Interactive = state("interactive");
