import { resolveDocsLocale } from "../approved-source.js";
import { publicSiteCollectibles } from "../families/public-site-collectibles.js";

const member = publicSiteCollectibles.adopted.PublicSiteHeader;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    member.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-publicsiteheader", title: "Components/Public site and collectibles/PublicSiteHeader", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const WithControls = state("with-controls");
