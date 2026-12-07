import { resolveDocsLocale } from "../approved-source.js";
import { overlays } from "../families/overlays.js";

// Menu's state stories, rendered from its family data file under the story ids its AI shard lists.
const menu = overlays.adopted.Menu;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    menu.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});
// The anchored example starts closed, as a product's menu does; the story opens it from its trigger.
const openFromTrigger = ({ canvasElement }: { canvasElement: HTMLElement }) =>
  canvasElement.querySelector<HTMLButtonElement>("button[aria-haspopup]")?.click();

export default { id: "components-menu", title: "Components/Overlays/Menu", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Descriptions = state("descriptions");
export const Danger = state("danger");
export const Disabled = state("disabled");
export const Anchored = { ...state("anchored"), play: openFromTrigger };
