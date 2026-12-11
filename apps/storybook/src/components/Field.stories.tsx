import { resolveDocsLocale } from "../approved-source.js";
import { inputs } from "../families/inputs.js";

// State stories of an adopted member, rendered from its family data file under the story ids
// its AI shard lists (components-field--<state>).
const field = inputs.adopted.Field;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    field.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-field", title: "Components/Inputs and selection/Field", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Required = state("required");
export const Error = state("error");
export const Disabled = state("disabled");
export const LongText = state("long-text");
export const Controls = state("controls");
export const ControlsError = state("controls-error");
