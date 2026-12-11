import { resolveDocsLocale } from "../approved-source.js";
import { inputs } from "../families/inputs.js";

// State stories of an adopted member, rendered from the input family data file under the
// ids listed in its shard (components-fileupload--<state>).
const fileUpload = inputs.adopted.FileUpload;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    fileUpload.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-fileupload", title: "Components/Inputs and selection/FileUpload", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Hover = state("hover");
export const Focus = state("focus");
export const DragOver = state("drag-over");
export const Multiple = state("multiple");
export const TypeError = state("type-error");
export const SizeError = state("size-error");
export const Failed = state("failed");
export const Limit = state("limit");
export const Disabled = state("disabled");
export const Required = state("required");
export const Single = state("single");
