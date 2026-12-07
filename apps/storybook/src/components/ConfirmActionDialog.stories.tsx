import { resolveDocsLocale } from "../approved-source.js";
import { overlays } from "../families/overlays.js";

// ConfirmActionDialog's state stories, rendered from its family data file under the story ids its AI shard lists.
const confirm = overlays.adopted.ConfirmActionDialog;
// The dialog portals over the page, so each example starts closed; the story opens it from its trigger.
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    confirm.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) => canvasElement.querySelector<HTMLButtonElement>("button")?.click(),
});

export default { id: "components-confirmactiondialog", title: "Components/Overlays/ConfirmActionDialog", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Warning = state("warning");
export const Disabled = state("disabled");
