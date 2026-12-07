import { resolveDocsLocale } from "../approved-source.js";
import { dataDisplay } from "../families/data-display.js";

// StagePipeline's state stories, rendered from its family data file under the story ids its AI
// shard lists (components-stagepipeline--<state>).
const stagePipeline = dataDisplay.adopted.StagePipeline;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    stagePipeline.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-stagepipeline", title: "Components/Data display/StagePipeline", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const UnknownState = state("unknown-state");
