import { resolveDocsLocale } from "../approved-source.js";
import { publicSiteCollectibles } from "../families/public-site-collectibles.js";

const member = publicSiteCollectibles.adopted.TactileCard;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    member.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-tactilecard", title: "Components/Public site and collectibles/TactileCard", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Tiers = state("tiers");
export const Flippable = state("flippable");
export const Fluid = state("fluid");
