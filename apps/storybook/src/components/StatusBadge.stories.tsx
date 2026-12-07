import { resolveDocsLocale } from "../approved-source.js";
import { feedback } from "../families/feedback.js";

// State stories of an adopted member, rendered from its family data file under the story ids
// its AI shard lists (components-statusbadge--<state>).
const statusBadge = feedback.adopted.StatusBadge;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    statusBadge.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-statusbadge", title: "Components/Feedback/StatusBadge", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Roster = state("roster");
export const OutOfRoster = state("out-of-roster");
