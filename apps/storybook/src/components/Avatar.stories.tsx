import { resolveDocsLocale } from "../approved-source.js";
import { dataDisplay } from "../families/data-display.js";

// Avatar's state stories, rendered from its family data file under the story ids its AI
// shard lists (components-avatar--<state>).
const avatar = dataDisplay.adopted.Avatar;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    avatar.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-avatar", title: "Components/Data display/Avatar", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Sizes = state("sizes");
export const Initials = state("initials");
