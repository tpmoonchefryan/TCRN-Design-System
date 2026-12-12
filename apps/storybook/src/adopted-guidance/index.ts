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

export function adoptedGuidance(name: string, locale: Localized) {
  const members: Readonly<Record<string, Translation>> = translations[locale];
  const entry = members[name];
  if (!entry) throw new Error(`Missing guidance for ${name} in ${locale}`);
  return entry;
}
