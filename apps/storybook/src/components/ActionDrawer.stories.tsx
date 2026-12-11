import { resolveDocsLocale } from "../approved-source.js";
import { overlays } from "../families/overlays.js";

// ActionDrawer's state stories, rendered from its family data file under the story ids its AI shard
// lists. Like Dialog, a drawer always portals over the page, so each example starts closed; the
// story opens it from its first trigger. The discard state opens with the confirmation footer.
const actionDrawer = overlays.adopted.ActionDrawer;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    actionDrawer.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) => canvasElement.querySelector<HTMLButtonElement>("button")?.click(),
});

export default { id: "components-actiondrawer", title: "Components/Overlays/ActionDrawer", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Discard = state("discard");
