import { resolveDocsLocale } from "../approved-source.js";
import { feedback } from "../families/feedback.js";

// State stories of an adopted member, rendered from its family data file under the story ids
// its AI shard lists (components-environmentbanner--<state>).
const environmentBanner = feedback.adopted.EnvironmentBanner;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    environmentBanner.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-environmentbanner", title: "Components/Feedback/EnvironmentBanner", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const CustomLabel = state("custom-label");
