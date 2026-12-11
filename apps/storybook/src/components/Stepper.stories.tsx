import { resolveDocsLocale } from "../approved-source.js";
import { dataDisplay } from "../families/data-display.js";

// Stepper's state story, rendered from its family data file under the story id its AI shard
// lists (components-stepper--default) (TCRN-DS-STORY-192). The one state shows every case: the
// current, completed and upcoming steps, going back, and the stacked arrangement in 390px frames.
const member = dataDisplay.adopted.Stepper;
const state = (name: (typeof member.states)[number]) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    member.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-stepper", title: "Components/Data display/Stepper", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
