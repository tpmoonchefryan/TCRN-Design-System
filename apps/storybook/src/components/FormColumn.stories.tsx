import { resolveDocsLocale } from "../approved-source.js";
import { inputs } from "../families/inputs.js";

// State stories of an adopted member, rendered from its family data file under the story ids
// its AI shard lists (components-formcolumn--<state>).
const formColumn = inputs.adopted.FormColumn;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    formColumn.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-formcolumn", title: "Components/Inputs and selection/FormColumn", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Narrow = state("narrow");
