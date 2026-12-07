import { resolveDocsLocale } from "../approved-source.js";
import { dataDisplay } from "../families/data-display.js";

// RecordTable's state stories, rendered from its family data file under the story ids its AI
// shard lists (components-recordtable--<state>).
const recordTable = dataDisplay.adopted.RecordTable;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    recordTable.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-recordtable", title: "Components/Data display/RecordTable", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Selectable = state("selectable");
export const UnknownState = state("unknown-state");
