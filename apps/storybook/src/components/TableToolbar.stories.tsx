import { resolveDocsLocale } from "../approved-source.js";
import { dataDisplay } from "../families/data-display.js";

// TableToolbar's state stories, rendered from its family data file under the story ids its AI
// shard lists (components-tabletoolbar--<state>).
const tableToolbar = dataDisplay.adopted.TableToolbar;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    tableToolbar.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-tabletoolbar", title: "Components/Data display/TableToolbar", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const BulkSelection = state("bulk-selection");
