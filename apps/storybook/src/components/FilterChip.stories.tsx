import { resolveDocsLocale } from "../approved-source.js";
import { dataDisplay } from "../families/data-display.js";

// FilterChip's state stories, rendered from its family data file under the story ids its AI
// shard lists (components-filterchip--<state>).
const filterChip = dataDisplay.adopted.FilterChip;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    filterChip.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-filterchip", title: "Components/Data display/FilterChip", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Selected = state("selected");
export const Variants = state("variants");
export const Disabled = state("disabled");
