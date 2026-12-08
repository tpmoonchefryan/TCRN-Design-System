import { resolveDocsLocale } from "../approved-source.js";
import { dataDisplay } from "../families/data-display.js";

// DataGrid's state stories, rendered from its family data file under the story ids its AI
// shard lists (components-datagrid--<state>).
const member = dataDisplay.adopted.DataGrid;
const state = (name: (typeof member.states)[number]) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    member.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-datagrid", title: "Components/Data display/DataGrid", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Ascending = state("ascending");
export const Descending = state("descending");
export const Keyboard = state("keyboard");
export const Empty = state("empty");
export const Narrow = state("narrow");
