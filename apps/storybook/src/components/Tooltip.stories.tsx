import { resolveDocsLocale } from "../approved-source.js";
import { overlays } from "../families/overlays.js";

// Tooltip's state stories, rendered from its family data file under the story ids its AI shard lists.
const tooltip = overlays.adopted.Tooltip;
// Tooltip holds its own state and shows on hover or focus, so each story focuses its first trigger.
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    tooltip.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
  play: ({ canvasElement }: { canvasElement: HTMLElement }) => canvasElement.querySelector<HTMLButtonElement>("button")?.focus(),
});

export default { id: "components-tooltip", title: "Components/Overlays/Tooltip", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Placements = state("placements");
export const LongText = state("long-text");
