import { resolveDocsLocale } from "../approved-source.js";
import { inputs } from "../families/inputs.js";

const dateRangePicker = inputs.adopted.DateRangePicker;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    dateRangePicker.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-daterangepicker", title: "Components/Inputs and selection/DateRangePicker", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Filled = state("filled");
export const StartOnly = state("start-only");
export const OrderError = state("order-error");
export const FieldError = state("field-error");
export const Required = state("required");
export const Disabled = state("disabled");
export const Narrow = state("narrow");
