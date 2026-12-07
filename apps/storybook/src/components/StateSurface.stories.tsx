import { resolveDocsLocale } from "../approved-source.js";
import { feedback } from "../families/feedback.js";

// State stories of an adopted member, rendered from its family data file under the story ids
// its AI shard lists (components-statesurface--<state>).
const stateSurface = feedback.adopted.StateSurface;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    stateSurface.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-statesurface", title: "Components/Feedback/StateSurface", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const WithAction = state("with-action");
