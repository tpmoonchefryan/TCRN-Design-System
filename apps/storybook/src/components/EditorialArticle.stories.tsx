import { resolveDocsLocale } from "../approved-source.js";
import { publicSiteCollectibles } from "../families/public-site-collectibles.js";

const member = publicSiteCollectibles.adopted.EditorialArticle;
const state = (name: string) => ({
  render: (_args: unknown, context: { globals: Record<string, unknown> }) =>
    member.render({ state: name, locale: resolveDocsLocale(String(context.globals.locale)) }),
});

export default { id: "components-editorialarticle", title: "Components/Public site and collectibles/EditorialArticle", parameters: { layout: "fullscreen", adoptedSupport: true } };
export const Default = state("default");
export const WithRelated = state("with-related");
