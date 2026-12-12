import { adoptedNote, readinessRoster } from "../adopted-labels.js";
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

const stateLabels = {
  "zh-CN": "可用状态：", ja: "使用できる状態：", ko: "사용 가능한 상태: ", fr: "États acceptés : ",
};

export function adoptedDetails(name: string, member: ComponentTemplate, locale: DocsLocale = defaultApiLocale) {
  const { guidance, layout } = member;
  if (locale === "en") return { guidance, layout };
  const members: Readonly<Record<string, Translation>> = translations[locale];
  const entry = members[name];
  if (!entry) throw new Error(`Missing guidance for ${name} in ${locale}`);
  const use = ["StatusBadge", "RecordTable", "EnvironmentBanner", "StagePipeline"].includes(name)
    ? `${entry.use} ${stateLabels[locale]}${readinessRoster.join(", ")}`
    : entry.use;
  return {
    guidance: {
      purpose: adoptedNote(name, locale),
      use: [use],
      avoid: [entry.avoid],
      behavior: [entry.behavior],
    },
    layout: layout && { ...layout, constraint: entry.layout },
  };
}
