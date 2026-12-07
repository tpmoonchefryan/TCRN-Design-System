import { resolveDocsLocale } from "../approved-source.js";
import { publicSiteCollectibles } from "../families/public-site-collectibles.js";

const member = publicSiteCollectibles.adopted.PublicSiteFooter;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    member.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-publicsitefooter", title: "Components/Public site and collectibles/PublicSiteFooter", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
