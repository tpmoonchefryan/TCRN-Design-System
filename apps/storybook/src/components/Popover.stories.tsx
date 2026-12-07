import { resolveDocsLocale } from "../approved-source.js";
import { overlays } from "../families/overlays.js";

// Popover's state stories, rendered from its family data file under the story ids its AI shard lists.
const popover = overlays.adopted.Popover;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    popover.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});
// The anchored example starts closed, as a product's popover does; the story opens it from its trigger.
const openFromTrigger = ({ canvasElement }: { canvasElement: HTMLElement }) =>
  canvasElement.querySelector<HTMLButtonElement>("button[aria-haspopup]")?.click();

export default { id: "components-popover", title: "Components/Overlays/Popover", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const InitialFocus = state("initial-focus");
export const Anchored = { ...state("anchored"), play: openFromTrigger };
