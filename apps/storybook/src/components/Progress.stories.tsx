import { resolveDocsLocale } from "../approved-source.js";
import { dataDisplay } from "../families/data-display.js";

// Progress's state stories, rendered from its family data file under the story ids its AI
// shard lists (components-progress--<state>).
const progress = dataDisplay.adopted.Progress;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    progress.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-progress", title: "Components/Data display/Progress", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Indeterminate = state("indeterminate");
export const Clamped = state("clamped");
