import { adoptedNote } from "../adopted-labels.js";
import { defaultApiLocale } from "../approved-api.js";
import type { ComponentTemplate } from "../families/types.js";
import type { DocsLocale } from "../approved-source.js";
import { guidance as zh } from "./zh-CN.js";
import { guidance as ja } from "./ja.js";
import { guidance as ko } from "./ko.js";
import { guidance as fr } from "./fr.js";

type Translation = { use: string; avoid: string; behavior: string; layout: string };
type Localized = Exclude<DocsLocale, "en">;
const translations: Record<Localized, Record<keyof typeof zh, Translation>> = {
  "zh-CN": zh, ja, ko, fr,
};

export function adoptedDetails(name: string, member: ComponentTemplate, locale: DocsLocale = defaultApiLocale) {
  const { guidance, layout } = member;
  if (locale === "en") return { guidance, layout };
  const members: Readonly<Record<string, Translation>> = translations[locale];
  const entry = members[name];
  if (!entry) throw new Error(`Missing guidance for ${name} in ${locale}`);
  return {
    guidance: {
      purpose: adoptedNote(name, locale),
      use: [entry.use],
      avoid: [entry.avoid],
      behavior: [entry.behavior],
    },
    layout: layout && { ...layout, constraint: entry.layout },
  };
}
