import { resolveDocsLocale } from "../approved-source.js";
import { dataDisplay } from "../families/data-display.js";

// RawPayloadBox's state stories, rendered from its family data file under the story ids its AI
// shard lists (components-rawpayloadbox--<state>).
const rawPayloadBox = dataDisplay.adopted.RawPayloadBox;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    rawPayloadBox.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-rawpayloadbox", title: "Components/Data display/RawPayloadBox", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Copyable = state("copyable");
export const MaxHeight = state("max-height");
