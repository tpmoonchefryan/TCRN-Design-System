import { resolveDocsLocale } from "../approved-source.js";
import { dataDisplay } from "../families/data-display.js";

// KeyValueList's state stories, rendered from its family data file under the story ids its AI
// shard lists (components-keyvaluelist--<state>).
const keyValueList = dataDisplay.adopted.KeyValueList;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    keyValueList.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-keyvaluelist", title: "Components/Data display/KeyValueList", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const LongValue = state("long-value");
