import { resolveDocsLocale } from "../approved-source.js";
import { publicSiteCollectibles } from "../families/public-site-collectibles.js";

const member = publicSiteCollectibles.adopted.RarityBadge;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    member.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-raritybadge", title: "Components/Public site and collectibles/RarityBadge", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const Tiers = state("tiers");
export const Solid = state("solid");
