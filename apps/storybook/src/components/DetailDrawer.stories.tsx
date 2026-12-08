import { resolveDocsLocale } from "../approved-source.js";
import { overlays } from "../families/overlays.js";

// DetailDrawer's state stories, rendered from its family data file under the story ids its AI shard
// lists. Like Dialog, a drawer always portals over the page, so each example starts closed; the
// story opens it from its first trigger.
const detailDrawer = overlays.adopted.DetailDrawer;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    detailDrawer.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) => canvasElement.querySelector<HTMLButtonElement>("button")?.click(),
});

export default { id: "components-detaildrawer", title: "Components/Overlays/DetailDrawer", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Large = state("large");
export const Busy = state("busy");
