import { resolveDocsLocale } from "../approved-source.js";
import { overlays } from "../families/overlays.js";

// InlineConfirmBar's state stories, rendered from its family data file under the story ids its AI shard lists.
const bar = overlays.adopted.InlineConfirmBar;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    bar.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});
// The two-stage example starts with its first step; the story presses it to show the bar.
const pressFirstStep = ({ canvasElement }: { canvasElement: HTMLElement }) =>
  canvasElement.querySelector<HTMLButtonElement>("button")?.click();

export default { id: "components-inlineconfirmbar", title: "Components/Overlays/InlineConfirmBar", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Warning = state("warning");
export const Disabled = state("disabled");
export const TwoStage = { ...state("two-stage"), play: pressFirstStep };
