import { resolveDocsLocale } from "../approved-source.js";
import { dataDisplay } from "../families/data-display.js";

// FilterBar's state stories, rendered from its family data file under the story ids its AI
// shard lists (components-filterbar--<state>).
const filterBar = dataDisplay.adopted.FilterBar;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    filterBar.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-filterbar", title: "Components/Data display/FilterBar", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Wrap = state("wrap");
