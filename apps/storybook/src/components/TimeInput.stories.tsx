import { resolveDocsLocale } from "../approved-source.js";
import { inputs } from "../families/inputs.js";

const timeInput = inputs.adopted.TimeInput;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    timeInput.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-timeinput", title: "Components/Inputs and selection/TimeInput", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Bounds = state("bounds");
export const Error = state("error");
export const Disabled = state("disabled");
export const Readonly = state("readonly");
export const Required = state("required");
