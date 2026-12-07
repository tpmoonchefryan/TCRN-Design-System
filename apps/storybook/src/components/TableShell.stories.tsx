import { resolveDocsLocale } from "../approved-source.js";
import { dataDisplay } from "../families/data-display.js";

// TableShell's state stories, rendered from its family data file under the story ids its AI
// shard lists (components-tableshell--<state>).
const tableShell = dataDisplay.adopted.TableShell;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    tableShell.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-tableshell", title: "Components/Data display/TableShell", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Columns = state("columns");
export const Selectable = state("selectable");
export const Empty = state("empty");
