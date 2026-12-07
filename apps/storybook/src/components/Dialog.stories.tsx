import { resolveDocsLocale } from "../approved-source.js";
import { overlays } from "../families/overlays.js";

// Dialog's state stories, rendered from its family data file under the story ids its AI shard lists.
const dialog = overlays.adopted.Dialog;
// Dialog always portals over the page, so each example starts closed; the story opens it from its first trigger.
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    dialog.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) => canvasElement.querySelector<HTMLButtonElement>("button")?.click(),
});

export default { id: "components-dialog", title: "Components/Overlays/Dialog", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const InitialFocus = state("initial-focus");
export const Stage = state("stage");
export const Sizes = state("sizes");
