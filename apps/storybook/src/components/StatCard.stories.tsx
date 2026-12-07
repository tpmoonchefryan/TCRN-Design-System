import { resolveDocsLocale } from "../approved-source.js";
import { dataDisplay } from "../families/data-display.js";

// StatCard's state stories, rendered from its family data file under the story ids its AI
// shard lists (components-statcard--<state>).
const statCard = dataDisplay.adopted.StatCard;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    statCard.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-statcard", title: "Components/Data display/StatCard", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Tones = state("tones");
