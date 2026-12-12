import { resolveTcrnLocale, type TcrnLocale } from "@tcrn/ui-copy-state";
import type { CollectibleRarity } from "./types.js";

export type CollectibleEmblemKind =
  | "radio"
  | "prism"
  | "tri_star"
  | "crosshair"
  | "compass"
  | "constellation"
  | "crown";

export interface CollectibleTierSpec {
  key: CollectibleRarity;
  code: string;
  packName: string;
  packNameEn: string;
  labelZh: string;
  labelEn: string;
  deep: string;
  mid: string;
  edge: string;
  hi: string;
  surface: string;
  accentMetal: string;
  glow: string;
  slit: string;
  foilStyle: "matte" | "brushed" | "velvet_silver" | "gold_leaf" | "opal_prism";
  flipMs: number;
  subtitleZh: string;
  subtitleEn: string;
  demoStats: readonly [number, number, number, number, number, number];
  demoTags: readonly [string, string][];
  demoMore: number;
}

export const tcrnCollectibleTierSpecs: Readonly<Record<CollectibleRarity, CollectibleTierSpec>> = Object.freeze({
  n: {
    key: "n",
    code: "N",
    packName: "基础包",
    packNameEn: "Basic Pack",
    labelZh: "普通",
    labelEn: "Standard",
    deep: "#3d3f3c",
    mid: "#747670",
    edge: "#c7c3b8",
    hi: "#ebe7dd",
    surface: "#f4f2ec",
    accentMetal: "#8c897f",
    glow: "rgba(116,118,112,0.26)",
    slit: "#e8e4da",
    foilStyle: "matte",
    flipMs: 420,
    subtitleZh: "档案石纸 · 盲压灰铅",
    subtitleEn: "Archival stone · Blind deboss",
    demoStats: [34, 38, 42, 28, 36, 38],
    demoTags: [["N", "标准印版"]],
    demoMore: 0
  },
  r: {
    key: "r",
    code: "R",
    packName: "高级包",
    packNameEn: "Advanced Pack",
    labelZh: "高级",
    labelEn: "Refined",
    deep: "#143652",
    mid: "#28648f",
    edge: "#80b3d4",
    hi: "#d8ecf8",
    surface: "#f3f7fa",
    accentMetal: "#c2a05e",
    glow: "rgba(40,100,143,0.45)",
    slit: "#8cc4e8",
    foilStyle: "brushed",
    flipMs: 520,
    subtitleZh: "钴蓝珐琅 · 拉丝黄铜",
    subtitleEn: "Cobalt enamel · Brushed brass",
    demoStats: [52, 58, 62, 48, 56, 54],
    demoTags: [["R", "钴蓝精印"], ["N", "黄铜铆边"]],
    demoMore: 1
  },
  sr: {
    key: "sr",
    code: "SR",
    packName: "稀有包",
    packNameEn: "Rare Pack",
    labelZh: "稀有",
    labelEn: "Sterling",
    deep: "#351d52",
    mid: "#6e459e",
    edge: "#c3a6e6",
    hi: "#efe6fa",
    surface: "#f7f3fb",
    accentMetal: "#e4e7f2",
    glow: "rgba(110,69,158,0.55)",
    slit: "#d4b8f7",
    foilStyle: "velvet_silver",
    flipMs: 720,
    subtitleZh: "紫晶绒面 · 925 银叶",
    subtitleEn: "Amethyst velvet · Sterling silver",
    demoStats: [70, 74, 78, 72, 76, 74],
    demoTags: [["SR", "紫晶银叶"], ["R", "切角雕扣"]],
    demoMore: 2
  },
  ssr: {
    key: "ssr",
    code: "SSR",
    packName: "精选包",
    packNameEn: "Premier Pack",
    labelZh: "精选",
    labelEn: "Gilded",
    deep: "#5c3905",
    mid: "#b37c19",
    edge: "#efd07e",
    hi: "#fff4cc",
    surface: "#fcf8ec",
    accentMetal: "#f6df98",
    glow: "rgba(217,166,56,0.68)",
    slit: "#ffe89e",
    foilStyle: "gold_leaf",
    flipMs: 940,
    subtitleZh: "佛罗伦萨鎏金 · 浮雕星徽",
    subtitleEn: "Florentine gold · Relief crest",
    demoStats: [86, 88, 92, 89, 87, 86],
    demoTags: [["SSR", "鎏金日冕"], ["SSR", "星徽浮雕"]],
    demoMore: 3
  },
  ur: {
    key: "ur",
    code: "UR",
    packName: "特别包",
    packNameEn: "Special Pack",
    labelZh: "特别",
    labelEn: "Prismatic",
    deep: "#6b152c",
    mid: "#b83254",
    edge: "#f5d896",
    hi: "#fff3e6",
    surface: "#fdf9f4",
    accentMetal: "#f7e0a3",
    glow: "rgba(217,75,107,0.78)",
    slit: "#ff99b8",
    foilStyle: "opal_prism",
    flipMs: 1240,
    subtitleZh: "绯红蛋白石 · 虹彩星冕",
    subtitleEn: "Crimson opal · Prismatic crown",
    demoStats: [95, 96, 100, 97, 98, 96],
    demoTags: [["UR", "蛋白石虹彩"], ["UR", "星冕秘印"]],
    demoMore: 5
  }
});

export interface CollectibleBackingSpec {
  id: number;
  slug: string;
  nameZh: string;
  nameEn: string;
  pool: "general" | "special";
  bg: string;
  ink: string;
  style: string;
}

export const tcrnCollectibleBackingSpecs: readonly CollectibleBackingSpec[] = Object.freeze([
  { id: 1, slug: "linen_ivory", nameZh: "暖白亚麻纸", nameEn: "Ivory Linen", pool: "general", bg: "#f4efe4", ink: "#d5cbb5", style: "linen" },
  { id: 2, slug: "grid_draft", nameZh: "编辑部方格", nameEn: "Editorial Grid", pool: "general", bg: "#ecefe9", ink: "#c6cfc2", style: "draft_grid" },
  { id: 3, slug: "twill_viridian", nameZh: "黛青斜纹呢", nameEn: "Viridian Twill", pool: "general", bg: "#e2efec", ink: "#9fc4bc", style: "herringbone" },
  { id: 4, slug: "sakura_washi", nameZh: "樱染越前和纸", nameEn: "Blossom Washi", pool: "general", bg: "#f8e8ec", ink: "#e3b3c1", style: "petals" },
  { id: 5, slug: "celadon_mica", nameZh: "青瓷云母片", nameEn: "Celadon Mica", pool: "general", bg: "#e3eff6", ink: "#9bc2db", style: "seigaiha" },
  { id: 6, slug: "ochre_parchment", nameZh: "暮色赭金纸", nameEn: "Ochre Parchment", pool: "general", bg: "#f5ead6", ink: "#d4b079", style: "guilloche_tile" },
  { id: 7, slug: "prussian_chart", nameZh: "普鲁士星图", nameEn: "Prussian Chart", pool: "general", bg: "#1c2e45", ink: "#4c729e", style: "star_chart" },
  { id: 8, slug: "obsidian_foil", nameZh: "曜石金砂纸", nameEn: "Obsidian Gold", pool: "general", bg: "#1e1d1a", ink: "#9c8049", style: "gold_dust" },
  { id: 9, slug: "academy_tartan", nameZh: "学园格纹呢", nameEn: "Academy Tartan", pool: "special", bg: "#e3ebe4", ink: "#476e61", style: "tartan" },
  { id: 10, slug: "staff_sonata", nameZh: "鎏金五线谱", nameEn: "Gilded Staff", pool: "special", bg: "#faf3e3", ink: "#c99b42", style: "music_staff" },
  { id: 11, slug: "esports_carbon", nameZh: "六角碳纤网", nameEn: "Carbon Hex Mesh", pool: "special", bg: "#17202b", ink: "#329e96", style: "hex_mesh" },
  { id: 12, slug: "mahjong_wave", nameZh: "青碧青海波", nameEn: "Jade Seigaiha", pool: "special", bg: "#1f3d33", ink: "#6bb092", style: "seigaiha" },
  { id: 13, slug: "shrine_asanoha", nameZh: "朱砂麻叶纹", nameEn: "Cinnabar Asanoha", pool: "special", bg: "#f3e3dc", ink: "#bd605a", style: "asanoha" },
  { id: 14, slug: "velvet_lattice", nameZh: "绯蔷薇菱格", nameEn: "Crimson Lattice", pool: "special", bg: "#271422", ink: "#a8365b", style: "gothic_lattice" },
  { id: 15, slug: "abyss_caustic", nameZh: "深海波光珠", nameEn: "Abyss Caustics", pool: "special", bg: "#133a59", ink: "#5ec2db", style: "caustics" },
  { id: 16, slug: "royal_damask", nameZh: "王庭百合锦", nameEn: "Royal Damask", pool: "special", bg: "#233054", ink: "#d4b362", style: "damask" },
  { id: 17, slug: "alchemy_sphere", nameZh: "炼金天球仪", nameEn: "Armillary Sphere", pool: "special", bg: "#251f3b", ink: "#a689d9", style: "astrolabe_tile" },
  { id: 18, slug: "forest_botanical", nameZh: "森林藤叶纹", nameEn: "Forest Botanical", pool: "special", bg: "#213d2f", ink: "#7cb58a", style: "botanical" },
  { id: 19, slug: "optic_circuit", nameZh: "光路刻蚀阵", nameEn: "Optic Circuit", pool: "special", bg: "#0f1c29", ink: "#24bfa8", style: "circuit" },
  { id: 20, slug: "opal_prism", nameZh: "蛋白石全息膜", nameEn: "Opal Prism Film", pool: "special", bg: "#efe8f5", ink: "#a690d4", style: "opal" },
  { id: 21, slug: "apothecary_cross", nameZh: "洁净十字清波", nameEn: "Cross Weave", pool: "special", bg: "#eaf4f4", ink: "#68b0b5", style: "cross_weave" },
  { id: 22, slug: "silver_halide", nameZh: "暗房银盐粒", nameEn: "Silver Halide", pool: "special", bg: "#292a2e", ink: "#8f949e", style: "linen" },
  { id: 23, slug: "cedar_rings", nameZh: "篝火暖杉纹", nameEn: "Cedar Rings", pool: "special", bg: "#422f21", ink: "#b88758", style: "wood_rings" },
  { id: 24, slug: "nebula_spiral", nameZh: "深空星云涡", nameEn: "Nebula Spiral", pool: "special", bg: "#14122b", ink: "#c274cf", style: "astrolabe_tile" }
]);

export interface CollectibleCardBackSpec {
  id: number;
  slug: string;
  nameZh: string;
  nameEn: string;
  groupZh: string;
  groupEn: string;
  bg: string;
  mid: string;
  hi: string;
  crest: CollectibleEmblemKind;
  demoTier: CollectibleRarity;
  holo?: boolean;
}

export const tcrnCollectibleCardBackSpecs: readonly CollectibleCardBackSpec[] = Object.freeze([
  { id: 1, slug: "standard", nameZh: "档案标准背", nameEn: "Archival Standard", groupZh: "通用默认", groupEn: "Default", bg: "#143038", mid: "#2d6664", hi: "#e8d29b", crest: "radio", demoTier: "r" },
  { id: 2, slug: "tier_n", nameZh: "普通 N 石纸背", nameEn: "Tier N Slate", groupZh: "五档预示", groupEn: "Tier Foreshadow", bg: "#373936", mid: "#6b6e68", hi: "#d8d4ca", crest: "radio", demoTier: "n" },
  { id: 3, slug: "tier_r", nameZh: "高级 R 钴铜背", nameEn: "Tier R Cobalt", groupZh: "五档预示", groupEn: "Tier Foreshadow", bg: "#14344d", mid: "#2a638c", hi: "#d4b77b", crest: "radio", demoTier: "r" },
  { id: 4, slug: "tier_sr", nameZh: "稀有 SR 紫银背", nameEn: "Tier SR Amethyst", groupZh: "五档预示", groupEn: "Tier Foreshadow", bg: "#2f1a4a", mid: "#6c449c", hi: "#e6e9f2", crest: "radio", demoTier: "sr" },
  { id: 5, slug: "tier_ssr", nameZh: "精选 SSR 鎏金背", nameEn: "Tier SSR Gold", groupZh: "五档预示", groupEn: "Tier Foreshadow", bg: "#4a2e04", mid: "#b07918", hi: "#fae6a5", crest: "radio", demoTier: "ssr" },
  { id: 6, slug: "tier_ur", nameZh: "特别 UR 虹冕背", nameEn: "Tier UR Opal", groupZh: "五档预示", groupEn: "Tier Foreshadow", bg: "#521124", mid: "#b53054", hi: "#f7dfb0", crest: "radio", demoTier: "ur", holo: true },
  { id: 7, slug: "series_prism", nameZh: "光学棱镜系列背", nameEn: "Optical Prism", groupZh: "系列雕花", groupEn: "Series Emblem", bg: "#1a2942", mid: "#c7485b", hi: "#f0d7b8", crest: "prism", demoTier: "ur" },
  { id: 8, slug: "series_celestial", nameZh: "双星天幕系列背", nameEn: "Twin-Star Stage", groupZh: "系列雕花", groupEn: "Series Emblem", bg: "#103652", mid: "#3e9ec7", hi: "#dff5ff", crest: "tri_star", demoTier: "ur" },
  { id: 9, slug: "series_reticle", nameZh: "战术准星系列背", nameEn: "Tactical Reticle", groupZh: "系列雕花", groupEn: "Series Emblem", bg: "#1d1830", mid: "#bd336e", hi: "#f2cde0", crest: "crosshair", demoTier: "ur" },
  { id: 10, slug: "series_compass", nameZh: "北极星象系列背", nameEn: "Polar Astrolabe", groupZh: "系列雕花", groupEn: "Series Emblem", bg: "#212442", mid: "#7d64ba", hi: "#e8dff7", crest: "compass", demoTier: "ur" },
  { id: 11, slug: "series_constellation", nameZh: "群星星图系列背", nameEn: "Star Chart", groupZh: "系列雕花", groupEn: "Series Emblem", bg: "#17332e", mid: "#bd913c", hi: "#f7ebca", crest: "constellation", demoTier: "ur" },
  { id: 12, slug: "edition_vintage", nameZh: "典藏旧相簿背", nameEn: "Vintage Folio", groupZh: "特殊纪念", groupEn: "Commemorative", bg: "#423226", mid: "#9e7856", hi: "#f0e0cc", crest: "constellation", demoTier: "r" },
  { id: 13, slug: "edition_crown", nameZh: "精选星冠特印背", nameEn: "Celestial Crown", groupZh: "特殊纪念", groupEn: "Commemorative", bg: "#451629", mid: "#c95370", hi: "#f7dfad", crest: "crown", demoTier: "ur", holo: true },
  { id: 14, slug: "edition_gift", nameZh: "礼封火漆星缄背", nameEn: "Wax-Seal Gift", groupZh: "特殊纪念", groupEn: "Commemorative", bg: "#183340", mid: "#569ca1", hi: "#f5e3b0", crest: "compass", demoTier: "ssr" }
]);

interface CollectibleTierDefaults {
  packName: string;
  demoTags: readonly [string, string][];
}

/**
 * What a tier prints when the caller gives no pack name or trait tags, in each built-in locale
 * (TCRN-DS-STORY-191): the foil pack's tier pill and the card's demo trait tags. zh-CN repeats the
 * spec's packName and demoTags, en its packNameEn. A card prints the first five characters of a tag
 * name, so every name here has five or fewer.
 */
const collectibleTierDefaults: Readonly<Record<TcrnLocale, Readonly<Record<CollectibleRarity, CollectibleTierDefaults>>>> = {
  "zh-CN": {
    n: { packName: "基础包", demoTags: [["N", "标准印版"]] },
    r: { packName: "高级包", demoTags: [["R", "钴蓝精印"], ["N", "黄铜铆边"]] },
    sr: { packName: "稀有包", demoTags: [["SR", "紫晶银叶"], ["R", "切角雕扣"]] },
    ssr: { packName: "精选包", demoTags: [["SSR", "鎏金日冕"], ["SSR", "星徽浮雕"]] },
    ur: { packName: "特别包", demoTags: [["UR", "蛋白石虹彩"], ["UR", "星冕秘印"]] }
  },
  en: {
    n: { packName: "Basic Pack", demoTags: [["N", "Plate"]] },
    r: { packName: "Advanced Pack", demoTags: [["R", "Print"], ["N", "Brass"]] },
    sr: { packName: "Rare Pack", demoTags: [["SR", "Leaf"], ["R", "Clasp"]] },
    ssr: { packName: "Premier Pack", demoTags: [["SSR", "Gilt"], ["SSR", "Crest"]] },
    ur: { packName: "Special Pack", demoTags: [["UR", "Opal"], ["UR", "Crown"]] }
  },
  ja: {
    n: { packName: "ベーシックパック", demoTags: [["N", "標準版"]] },
    r: { packName: "アドバンスパック", demoTags: [["R", "藍刷り"], ["N", "真鍮縁"]] },
    sr: { packName: "レアパック", demoTags: [["SR", "紫水晶"], ["R", "角留め"]] },
    ssr: { packName: "プレミアムパック", demoTags: [["SSR", "金冠"], ["SSR", "星章"]] },
    ur: { packName: "スペシャルパック", demoTags: [["UR", "オパール"], ["UR", "星冠印"]] }
  },
  ko: {
    n: { packName: "베이직 팩", demoTags: [["N", "표준판"]] },
    r: { packName: "어드밴스 팩", demoTags: [["R", "코발트"], ["N", "황동"]] },
    sr: { packName: "레어 팩", demoTags: [["SR", "자수정"], ["R", "모서리"]] },
    ssr: { packName: "프리미엄 팩", demoTags: [["SSR", "금관"], ["SSR", "별문장"]] },
    ur: { packName: "스페셜 팩", demoTags: [["UR", "오팔"], ["UR", "별왕관"]] }
  },
  fr: {
    n: { packName: "Pack de base", demoTags: [["N", "Base"]] },
    r: { packName: "Pack avancé", demoTags: [["R", "Encre"], ["N", "Rivet"]] },
    sr: { packName: "Pack rare", demoTags: [["SR", "Mauve"], ["R", "Coin"]] },
    ssr: { packName: "Pack premium", demoTags: [["SSR", "Doré"], ["SSR", "Écu"]] },
    ur: { packName: "Pack spécial", demoTags: [["UR", "Opale"], ["UR", "Sceau"]] }
  }
};

/** A tier's built-in pack name and demo tags: in a built-in locale, or a tag that resolves to one; the Chinese ones without it. */
function tierDefaultsFor(rarity: CollectibleRarity, locale: TcrnLocale | string | undefined): CollectibleTierDefaults {
  return collectibleTierDefaults[locale === undefined ? "zh-CN" : resolveTcrnLocale(locale)][rarity];
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function estVisualUnits(str: string): number {
  let u = 0;
  for (const ch of String(str || "")) {
    u += /[\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]/.test(ch) ? 1.0 : 0.58;
  }
  return u;
}

/** Mathematical banknote Guilloché rosette path generator. */
export function guillochePath(cx: number, cy: number, R: number, r: number, d: number, steps = 200): string {
  const pts: string[] = [];
  const k = (R - r) / r;
  const maxT = Math.PI * 2 * (r / gcd(Math.round(R), Math.round(r)));
  const totalT = Math.min(maxT, Math.PI * 16);
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * totalT;
    const x = cx + (R - r) * Math.cos(t) + d * Math.cos(k * t);
    const y = cy + (R - r) * Math.sin(t) - d * Math.sin(k * t);
    pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return `${pts.join(" ")} Z`;
}

export function renderDialTicksSvg(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  count: number,
  majorEvery = 4,
  color = "#fff",
  opacity = 0.55
): string {
  let out = "";
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const isMajor = i % majorEvery === 0;
    const r1 = isMajor ? rInner - 2.2 : rInner;
    const r2 = isMajor ? rOuter + 1.4 : rOuter;
    const x1 = (cx + Math.cos(a) * r1).toFixed(1);
    const y1 = (cy + Math.sin(a) * r1).toFixed(1);
    const x2 = (cx + Math.cos(a) * r2).toFixed(1);
    const y2 = (cy + Math.sin(a) * r2).toFixed(1);
    out += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${isMajor ? 1.15 : 0.6}" opacity="${isMajor ? opacity : opacity * 0.6}"/>`;
  }
  return out;
}

function star4(cx: number, cy: number, rOuter: number, rInner: number, fill: string, stroke = "none"): string {
  const pts: string[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? rOuter : rInner;
    pts.push(`${(cx + Math.sin(a) * r).toFixed(1)},${(cy - Math.cos(a) * r).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(" ")}" fill="${fill}" stroke="${stroke}" stroke-width="0.6"/>`;
}

export function renderCollectibleEmblemSvg(
  kind: CollectibleEmblemKind,
  cx: number,
  cy: number,
  scale: number,
  mainCol: string,
  foilCol: string,
  uid: string
): string {
  let inner = "";
  if (kind === "radio") {
    inner = `
      <g fill="none" stroke="${foilCol}" stroke-linecap="round">
        <path d="M-16,-14 A20,20 0 0,1 16,-14" stroke-width="1.5" opacity="0.9"/>
        <path d="M-23,-19 A29,29 0 0,1 23,-19" stroke-width="1.1" opacity="0.65"/>
        <path d="M-29,-24 A37,37 0 0,1 29,-24" stroke-width="0.8" opacity="0.4"/>
      </g>
      <polygon points="0,-13 -15,23 -9,23 0,2 9,23 15,23" fill="url(#${uid}-metal)" stroke="${foilCol}" stroke-width="0.9"/>
      <line x1="-10" y1="15" x2="10" y2="15" stroke="${foilCol}" stroke-width="1.3"/>
      <line x1="-6" y1="6" x2="6" y2="6" stroke="${foilCol}" stroke-width="1.0"/>
      <line x1="-8" y1="15" x2="5" y2="6" stroke="${foilCol}" stroke-width="0.8" opacity="0.75"/>
      <line x1="8" y1="15" x2="-5" y2="6" stroke="${foilCol}" stroke-width="0.8" opacity="0.75"/>
      ${star4(0, -14, 7.5, 2.2, "#fff9e6", foilCol)}
      <line x1="-22" y1="26" x2="22" y2="26" stroke="${foilCol}" stroke-width="1" opacity="0.7"/>
      <line x1="-14" y1="30" x2="14" y2="30" stroke="${mainCol}" stroke-width="1" opacity="0.75"/>
    `;
  } else if (kind === "prism") {
    const rays: readonly [string, number][] = [
      ["#e85d6b", -12], ["#eba050", -7], ["#edd458", -2],
      ["#5cc48e", 3], ["#4fa8db", 8], ["#8c6fd9", 13]
    ];
    inner = `
      <line x1="-32" y1="6" x2="-8" y2="-2" stroke="#ffffff" stroke-width="1.6" opacity="0.85"/>
      ${rays.map(([c, dy]) => `<line x1="8" y1="${(dy * 0.25).toFixed(1)}" x2="32" y2="${dy}" stroke="${c}" stroke-width="1.8" stroke-linecap="round" opacity="0.92"/>`).join("")}
      <polygon points="0,-27 25,17 -25,17" fill="rgba(255,255,255,0.08)" stroke="${foilCol}" stroke-width="1.6"/>
      <polygon points="0,-27 25,17 0,7" fill="${mainCol}" opacity="0.55"/>
      <polygon points="0,-27 -25,17 0,7" fill="${foilCol}" opacity="0.22"/>
      <polygon points="0,-16 14,11 -14,11" fill="none" stroke="#ffffff" stroke-width="0.9" opacity="0.85"/>
      ${star4(0, -27, 5, 1.4, "#fff9e6")}
    `;
  } else if (kind === "tri_star") {
    inner = `
      <ellipse cx="0" cy="4" rx="30" ry="11" fill="none" stroke="${foilCol}" stroke-width="1.2" transform="rotate(-14)"/>
      <ellipse cx="0" cy="4" rx="25" ry="8" fill="none" stroke="${mainCol}" stroke-width="0.8" opacity="0.7" transform="rotate(12)"/>
      <polygon points="-5,-24 19,15 -24,15" fill="rgba(255,255,255,0.1)" stroke="#ffffff" stroke-width="1.4"/>
      <polygon points="8,-18 25,11 -8,11" fill="${mainCol}" fill-opacity="0.72" stroke="${foilCol}" stroke-width="1.2"/>
      ${star4(-5, -24, 6.5, 1.8, "#ffffff", foilCol)}
      ${star4(23, -10, 4.2, 1.2, foilCol)}
      ${star4(-22, 16, 3.6, 1.0, "#ffffff")}
    `;
  } else if (kind === "crosshair") {
    inner = `
      <polygon points="0,-27 27,0 0,27 -27,0" fill="none" stroke="${foilCol}" stroke-width="1.4"/>
      <polygon points="0,-21 21,0 0,21 -21,0" fill="${mainCol}" fill-opacity="0.24" stroke="#ffffff" stroke-width="0.8"/>
      <circle cx="0" cy="0" r="12" fill="none" stroke="#ffffff" stroke-width="1.4"/>
      <circle cx="0" cy="0" r="7" fill="none" stroke="${foilCol}" stroke-width="0.7" stroke-dasharray="2 2"/>
      <path d="M-32,0 L-15,0 M15,0 L32,0 M0,-32 L0,-15 M0,15 L0,32" stroke="${mainCol}" stroke-width="2" stroke-linecap="round"/>
      <path d="M-26,-9 L-19,-4 L-26,1 M26,-9 L19,-4 L26,1" fill="none" stroke="${foilCol}" stroke-width="1.2"/>
      ${star4(0, 0, 5.5, 1.6, "#fff8e8", mainCol)}
    `;
  } else if (kind === "compass") {
    inner = `
      <path d="M-20,-18 A26,26 0 1,0 20,18 A21,21 0 1,1 -20,-18 Z" fill="${foilCol}" opacity="0.28"/>
      <circle cx="0" cy="0" r="24" fill="none" stroke="${foilCol}" stroke-width="1" stroke-dasharray="1.5 2.5"/>
      <polygon points="0,-30 5,-5 30,0 5,5 0,30 -5,5 -30,0 -5,-5" fill="url(#${uid}-metal)" stroke="#ffffff" stroke-width="0.9"/>
      <polygon points="0,-18 14,-14 6,0 14,14 0,18 -14,14 -6,0 -14,-14" fill="${mainCol}" fill-opacity="0.45" stroke="${foilCol}" stroke-width="0.7"/>
      <circle cx="0" cy="0" r="4" fill="#fff9e6" stroke="${mainCol}" stroke-width="1"/>
    `;
  } else if (kind === "constellation") {
    const pts: readonly [number, number][] = [[-20, 12], [-11, -15], [3, -4], [19, -20], [21, 9], [-2, 21], [-22, -4]];
    const lines = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [1, 6], [2, 5]]
      .map(([a, b]) => `<line x1="${pts[a][0]}" y1="${pts[a][1]}" x2="${pts[b][0]}" y2="${pts[b][1]}" stroke="${foilCol}" stroke-width="0.95" opacity="0.8"/>`)
      .join("");
    const stars = pts.map(([x, y], i) => star4(x, y, i === 3 || i === 1 ? 6.5 : 4.2, 1.3, "#fff9e6", mainCol)).join("");
    inner = `
      <circle cx="0" cy="0" r="27" fill="none" stroke="${foilCol}" stroke-width="0.75" opacity="0.45" stroke-dasharray="3 3"/>
      <ellipse cx="0" cy="0" rx="27" ry="11" fill="none" stroke="${mainCol}" stroke-width="0.8" opacity="0.6" transform="rotate(-24)"/>
      ${lines}${stars}
    `;
  } else {
    inner = `
      <g stroke-linecap="round">
        <line x1="-22" y1="20" x2="20" y2="-22" stroke="${foilCol}" stroke-width="3.2"/>
        <line x1="-22" y1="20" x2="20" y2="-22" stroke="#ffffff" stroke-width="1.1"/>
        <line x1="22" y1="20" x2="-20" y2="-22" stroke="${foilCol}" stroke-width="3.2"/>
        <line x1="22" y1="20" x2="-20" y2="-22" stroke="#ffffff" stroke-width="1.1"/>
      </g>
      <path d="M-21,9 L-24,-11 L-11,-1 L0,-19 L11,-1 L24,-11 L21,9 Z" fill="url(#${uid}-metal)" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round"/>
      <rect x="-21" y="11" width="42" height="5.5" rx="2.5" fill="${foilCol}" stroke="#16150f" stroke-width="0.7"/>
      <circle cx="-11" cy="13.7" r="1.4" fill="${mainCol}"/>
      <circle cx="0" cy="13.7" r="1.8" fill="#ffffff"/>
      <circle cx="11" cy="13.7" r="1.4" fill="${mainCol}"/>
      ${star4(0, -23, 7, 2.0, "#fff8d6", mainCol)}
      ${star4(-24, -14, 3.6, 1.0, "#ffffff")}
      ${star4(24, -14, 3.6, 1.0, "#ffffff")}
    `;
  }
  return `<g transform="translate(${cx},${cy}) scale(${scale})">${inner}</g>`;
}

export interface RenderPackSvgOptions {
  uid: string;
  rarity: CollectibleRarity;
  baseHex?: string;
  accentHex?: string;
  foilHex?: string;
  crest?: CollectibleEmblemKind;
  /** Optional raw SVG inner markup replacing the default center emblem inside the medallion. */
  emblemSvg?: string;
  topTag?: string;
  title: string;
  subtitle?: string;
  tierPillLabel?: string;
  countLabel?: string;
  /** Suppress the perforated tear line and notches when rendering a split tear-strip layer. */
  splitTearStrip?: boolean;
  /**
   * The language of the tier's built-in pack name, printed when tierPillLabel is not given: a built-in
   * locale or a tag that resolves to one. Without it the name is the Chinese one (TCRN-DS-STORY-191).
   */
  locale?: TcrnLocale | string;
}

const CJK_SANS_STACK = "Hanken Grotesk, Noto Sans SC, Noto Sans JP, Noto Sans KR, sans-serif";
const CJK_SERIF_STACK = '"Source Serif 4", "Noto Serif SC", "Noto Serif JP", "Noto Serif KR", serif';

/** Renders a 240x346 pillowed metallic-foil booster pack with 40-tooth crimps, brushed grain, and Guilloché rosette. */
export function renderCollectiblePackSvg({
  uid,
  rarity,
  baseHex = "#133c3b",
  accentHex = "#5cb5aa",
  foilHex = "#e8d5a3",
  crest = "radio",
  emblemSvg,
  topTag = "SERIES I",
  title,
  subtitle = "",
  tierPillLabel,
  countLabel = "1 CARD",
  splitTearStrip = false,
  locale
}: RenderPackSvgOptions): string {
  const t = tcrnCollectibleTierSpecs[rarity];
  const isUR = rarity === "ur";
  const isSSR = rarity === "ssr";
  const isSR = rarity === "sr";
  const pillText = tierPillLabel ?? tierDefaultsFor(rarity, locale).packName;
  const pillW = Math.max(68, Math.min(134, Math.round(estVisualUnits(pillText) * 11 + 24)));
  const pillX = (120 - pillW / 2).toFixed(1);
  const titleUnits = estVisualUnits(title);
  const titleFontSize = titleUnits <= 10.5 ? 15.2 : titleUnits <= 12.5 ? 13.4 : titleUnits <= 15.0 ? 11.8 : 10.4;
  const subUnits = estVisualUnits(subtitle);
  const subFontSize = subUnits <= 16 ? 9.4 : 8.4;

  const teeth = 40;
  const step = 240 / teeth;
  const polyTop: string[] = [];
  for (let i = 0; i <= teeth; i++) polyTop.push(`${(i * step).toFixed(1)},${i % 2 === 0 ? 0 : 3.5}`);
  const polyBot: string[] = [];
  for (let i = teeth; i >= 0; i--) polyBot.push(`${(i * step).toFixed(1)},${i % 2 === 0 ? 346 : 342.5}`);
  const pouchPath = `M${polyTop.join(" L")} L240,342.5 L${polyBot.join(" L")} L0,3.5 Z`;

  const g1 = guillochePath(120, 152, 57, 19, 20, 180);
  const g2 = guillochePath(120, 152, 48, 12, 16, 150);
  const foilMetalStop1 = isUR ? "#f5d896" : isSSR ? "#fae6a8" : isSR ? "#eef1f8" : rarity === "r" ? "#d9c28a" : "#dcd8ce";
  const foilMetalStop2 = isUR ? "#d94b6b" : isSSR ? "#b57e1b" : isSR ? "#8b94ad" : rarity === "r" ? "#6d9bbd" : "#8b8d87";

  const crimpRibs = Array.from({ length: 48 }, (_, i) => {
    const x = i * 5;
    return (
      `<rect x="${x}" y="0" width="2" height="23" fill="#ffffff" opacity="0.22"/><rect x="${x + 2.5}" y="0" width="2" height="23" fill="#000000" opacity="0.28"/>` +
      `<rect x="${x}" y="323" width="2" height="23" fill="#ffffff" opacity="0.22"/><rect x="${x + 2.5}" y="323" width="2" height="23" fill="#000000" opacity="0.28"/>`
    );
  }).join("");

  return `<svg viewBox="0 0 240 346" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" style="display:block" role="img" aria-label="${escapeXml(title)}">
    <defs>
      <clipPath id="${uid}-clip"><path d="${pouchPath}"/></clipPath>
      <linearGradient id="${uid}-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${baseHex}"/>
        <stop offset="46%" stop-color="${t.deep}"/>
        <stop offset="78%" stop-color="${baseHex}"/>
        <stop offset="100%" stop-color="#111318"/>
      </linearGradient>
      <linearGradient id="${uid}-metal" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${foilMetalStop1}"/>
        <stop offset="50%" stop-color="${accentHex}"/>
        <stop offset="100%" stop-color="${foilMetalStop2}"/>
      </linearGradient>
      <linearGradient id="${uid}-pillow" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#000000" stop-opacity="0.44"/>
        <stop offset="10%" stop-color="#ffffff" stop-opacity="0.06"/>
        <stop offset="22%" stop-color="#ffffff" stop-opacity="0.28"/>
        <stop offset="34%" stop-color="#ffffff" stop-opacity="0.05"/>
        <stop offset="55%" stop-color="#000000" stop-opacity="0.06"/>
        <stop offset="82%" stop-color="#ffffff" stop-opacity="0.14"/>
        <stop offset="93%" stop-color="#000000" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="0.46"/>
      </linearGradient>
      <linearGradient id="${uid}-prism" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#e3567a" stop-opacity="0.28"/>
        <stop offset="28%" stop-color="#f7dc8d" stop-opacity="0.26"/>
        <stop offset="56%" stop-color="#5cccb8" stop-opacity="0.24"/>
        <stop offset="82%" stop-color="#9a7ee0" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="#f07898" stop-opacity="0.24"/>
      </linearGradient>
      <radialGradient id="${uid}-spot" cx="50%" cy="44%" r="54%">
        <stop offset="0%" stop-color="${accentHex}" stop-opacity="0.32"/>
        <stop offset="65%" stop-color="${t.mid}" stop-opacity="0.08"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
      </radialGradient>
      <filter id="${uid}-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.03 0.78" numOctaves="2" seed="7" result="n"/>
        <feColorMatrix type="saturate" values="0" in="n" result="g"/>
      </filter>
    </defs>
    <g clip-path="url(#${uid}-clip)">
      <rect width="240" height="346" fill="url(#${uid}-bg)"/>
      <rect width="240" height="346" fill="url(#${uid}-spot)"/>
      ${isUR ? `<rect width="240" height="346" fill="url(#${uid}-prism)"/>` : ""}
      <rect width="240" height="346" filter="url(#${uid}-grain)" opacity="0.09" style="mix-blend-mode:overlay"/>
      ${rarity !== "n" ? `<g opacity="${isUR ? 0.22 : 0.12}" stroke="${foilHex}" stroke-width="0.6">${Array.from({ length: 18 }, (_, i) => `<line x1="${i * 22 - 80}" y1="24" x2="${i * 22 + 120}" y2="322"/>`).join("")}</g>` : ""}
      <path d="M18,52 L28,44 L212,44 L222,52 L222,304 L212,312 L28,312 L18,304 Z" fill="none" stroke="${foilMetalStop1}" stroke-width="${isUR || isSSR ? 1.5 : 1}" opacity="0.82"/>
      <path d="M22,55 L30,48 L210,48 L218,55 L218,301 L210,308 L30,308 L22,301 Z" fill="none" stroke="${accentHex}" stroke-width="0.65" opacity="0.65"/>
      <text x="30" y="61" fill="${foilHex}" font-family="IBM Plex Mono, monospace" font-size="8.5" font-weight="600" letter-spacing="0.9">${escapeXml(topTag)}</text>
      <text x="210" y="61" text-anchor="end" fill="#ffffff" font-family="IBM Plex Mono, ${CJK_SANS_STACK}" font-size="8.5" font-weight="700" letter-spacing="0.5">${t.code} · ${escapeXml(countLabel)}</text>
      <line x1="28" y1="67" x2="212" y2="67" stroke="${foilMetalStop1}" stroke-width="0.6" opacity="0.5"/>
      <path d="${g1}" fill="none" stroke="${foilMetalStop1}" stroke-width="0.55" opacity="0.46"/>
      <path d="${g2}" fill="none" stroke="${accentHex}" stroke-width="0.5" opacity="0.52"/>
      ${renderDialTicksSvg(120, 152, 54, 58, 48, 4, foilMetalStop1, 0.72)}
      <circle cx="120" cy="152" r="52" fill="none" stroke="${foilMetalStop1}" stroke-width="0.85" opacity="0.65"/>
      <circle cx="120" cy="152" r="45" fill="#12141a" fill-opacity="0.88" stroke="url(#${uid}-metal)" stroke-width="${isUR ? 2.2 : 1.5}"/>
      <circle cx="120" cy="152" r="40" fill="none" stroke="${foilHex}" stroke-width="0.6" opacity="0.55"/>
      ${emblemSvg ?? renderCollectibleEmblemSvg(crest, 120, 152, 1.0, accentHex, foilMetalStop1, uid)}
      ${rarity !== "n" ? `${star4(34, 84, 5, 1.4, foilMetalStop1)}${star4(206, 84, 5, 1.4, foilMetalStop1)}${star4(34, 218, 5, 1.4, foilMetalStop1)}${star4(206, 218, 5, 1.4, foilMetalStop1)}` : ""}
      <rect x="26" y="232" width="188" height="68" rx="5" fill="#141411" fill-opacity="0.86" stroke="${foilMetalStop1}" stroke-width="${isUR || isSSR ? 1.35 : 0.9}"/>
      <rect x="29.5" y="235.5" width="181" height="61" rx="3" fill="none" stroke="${accentHex}" stroke-width="0.55" opacity="0.7"/>
      <rect x="${pillX}" y="223" width="${pillW}" height="17" rx="8.5" fill="${t.deep}" stroke="${foilMetalStop1}" stroke-width="1"/>
      <text x="120" y="234.5" text-anchor="middle" fill="#fffaf0" font-family="${CJK_SANS_STACK}" font-size="9" font-weight="700" letter-spacing="0.7">${escapeXml(pillText)}</text>
      <text x="120" y="261" text-anchor="middle" fill="#f7f4ec" font-family="${escapeXml(CJK_SERIF_STACK)}" font-size="${titleFontSize}" font-weight="700" letter-spacing="0.4">${escapeXml(title)}</text>
      <line x1="56" y1="270" x2="184" y2="270" stroke="${foilMetalStop1}" stroke-width="0.55" opacity="0.5"/>
      <text x="120" y="285" text-anchor="middle" fill="${foilHex}" font-family="${CJK_SANS_STACK}" font-size="${subFontSize}" letter-spacing="0.35">${escapeXml(subtitle)}</text>
      <rect x="0" y="0" width="240" height="23" fill="${t.deep}" opacity="0.55"/>
      <rect x="0" y="323" width="240" height="23" fill="${t.deep}" opacity="0.55"/>
      ${crimpRibs}
      <line x1="0" y1="23" x2="240" y2="23" stroke="#ffffff" stroke-width="0.8" opacity="0.45"/>
      <line x1="0" y1="24.5" x2="240" y2="24.5" stroke="#000000" stroke-width="1.2" opacity="0.55"/>
      <line x1="0" y1="322" x2="240" y2="322" stroke="#000000" stroke-width="1.2" opacity="0.55"/>
      <line x1="0" y1="323.5" x2="240" y2="323.5" stroke="#ffffff" stroke-width="0.8" opacity="0.42"/>
      ${!splitTearStrip ? `<line x1="12" y1="35" x2="228" y2="35" stroke="${foilMetalStop1}" stroke-width="0.9" stroke-dasharray="4 3" opacity="0.8"/><polygon points="0,31.5 8,35 0,38.5" fill="#141411"/><polygon points="240,31.5 232,35 240,38.5" fill="#141411"/>` : ""}
      <rect width="240" height="346" fill="url(#${uid}-pillow)" pointer-events="none"/>
    </g>
  </svg>`;
}

export interface RenderEnvelopeSvgOptions {
  uid: string;
  rarity?: CollectibleRarity;
  topTag?: string;
  title?: string;
  subtitle?: string;
  pillLabel?: string;
  countLabel?: string;
  crest?: CollectibleEmblemKind;
  emblemSvg?: string;
  palette?: { bg?: string; flap?: string; gold?: string; wax?: string };
}

/** Renders a 240x346 wax-sealed celestial archival gift envelope. */
export function renderCollectibleEnvelopeSvg({
  uid,
  rarity = "ssr",
  topTag = "GIFT SEAL",
  title = "火漆礼封",
  subtitle = "拆开赠卡封缄",
  pillLabel = "GIFT SEAL",
  countLabel = "1 CARD",
  crest = "compass",
  emblemSvg,
  palette
}: RenderEnvelopeSvgOptions): string {
  const t = tcrnCollectibleTierSpecs[rarity];
  const pillW = Math.max(76, Math.min(132, Math.round(estVisualUnits(pillLabel) * 11 + 24)));
  const pillX = (120 - pillW / 2).toFixed(1);
  const gSeal = guillochePath(120, 146, 44, 15, 14, 150);
  const bg0 = palette?.bg ?? "#1c3c4a";
  const flap0 = palette?.flap ?? "#275060";
  const gold1 = palette?.gold ?? "#e8c474";
  const wax1 = palette?.wax ?? "#9c213a";

  return `<svg viewBox="0 0 240 346" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" style="display:block" role="img" aria-label="${escapeXml(title)}">
    <defs>
      <clipPath id="${uid}-env"><rect x="6" y="6" width="228" height="334" rx="14"/></clipPath>
      <linearGradient id="${uid}-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bg0}"/><stop offset="52%" stop-color="#132934"/><stop offset="100%" stop-color="#0e1b24"/>
      </linearGradient>
      <linearGradient id="${uid}-flap" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="${flap0}"/><stop offset="100%" stop-color="#173340"/>
      </linearGradient>
      <linearGradient id="${uid}-gold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fff0c2"/><stop offset="48%" stop-color="${gold1}"/><stop offset="100%" stop-color="#b88836"/>
      </linearGradient>
      <radialGradient id="${uid}-wax" cx="38%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#d94b66"/><stop offset="55%" stop-color="${wax1}"/><stop offset="100%" stop-color="#5c0f21"/>
      </radialGradient>
      <linearGradient id="${uid}-metal" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fff2c8"/><stop offset="50%" stop-color="${gold1}"/><stop offset="100%" stop-color="#9e742b"/>
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="236" height="342" rx="17" fill="#efeeea" stroke="rgba(22,21,15,0.22)" stroke-width="1.2"/>
    <g clip-path="url(#${uid}-env)">
      <rect x="6" y="6" width="228" height="334" fill="url(#${uid}-bg)"/>
      <polygon points="6,340 120,210 234,340" fill="#1a3846" opacity="0.55"/>
      <line x1="6" y1="340" x2="120" y2="210" stroke="${gold1}" stroke-width="0.7" opacity="0.35"/>
      <line x1="234" y1="340" x2="120" y2="210" stroke="${gold1}" stroke-width="0.7" opacity="0.35"/>
      <rect x="115.5" y="6" width="9" height="334" fill="url(#${uid}-gold)" opacity="0.22"/>
      <line x1="115.5" y1="6" x2="115.5" y2="340" stroke="#f5e3b0" stroke-width="0.6" opacity="0.55"/>
      <line x1="124.5" y1="6" x2="124.5" y2="340" stroke="#f5e3b0" stroke-width="0.6" opacity="0.55"/>
      <path d="M6,6 H234 V46 L120,148 L6,46 Z" fill="url(#${uid}-flap)" stroke="url(#${uid}-gold)" stroke-width="1.3"/>
      <path d="M12,12 H228 V44 L120,140 L12,44 Z" fill="none" stroke="#f5e3b0" stroke-width="0.6" opacity="0.55"/>
      <line x1="16" y1="35" x2="224" y2="35" stroke="#f5e3b0" stroke-width="0.9" stroke-dasharray="4 3" opacity="0.72"/>
      <text x="20" y="27" fill="#f5e3b0" font-family="IBM Plex Mono, monospace" font-size="8.2" font-weight="600" letter-spacing="0.9">${escapeXml(topTag)}</text>
      <text x="220" y="27" text-anchor="end" fill="#ffffff" font-family="IBM Plex Mono, ${CJK_SANS_STACK}" font-size="8.2" font-weight="700">${t.code} · ${escapeXml(countLabel)}</text>
      <path d="${gSeal}" fill="none" stroke="#f5e3b0" stroke-width="0.55" opacity="0.48"/>
      ${renderDialTicksSvg(120, 146, 36, 40, 36, 3, "#f5e3b0", 0.65)}
      <circle cx="120" cy="146" r="32" fill="#470b18" opacity="0.55" transform="translate(0,2.5)"/>
      <circle cx="120" cy="146" r="31" fill="url(#${uid}-wax)" stroke="#f5d896" stroke-width="1.2"/>
      <circle cx="120" cy="146" r="25" fill="none" stroke="#f7e2b2" stroke-width="0.85" stroke-dasharray="2 2" opacity="0.8"/>
      ${emblemSvg ?? renderCollectibleEmblemSvg(crest, 120, 146, 0.66, "#f7dc8d", "#fff6dc", uid)}
      <rect x="24" y="232" width="192" height="72" rx="7" fill="#121e26" fill-opacity="0.9" stroke="url(#${uid}-gold)" stroke-width="1.2"/>
      <rect x="28" y="236" width="184" height="64" rx="4.5" fill="none" stroke="#569ca1" stroke-width="0.6" opacity="0.7"/>
      <rect x="${pillX}" y="223" width="${pillW}" height="17" rx="8.5" fill="#7c1830" stroke="#f5d896" stroke-width="1"/>
      <text x="120" y="234.5" text-anchor="middle" fill="#fffaf0" font-family="${CJK_SANS_STACK}" font-size="9" font-weight="700" letter-spacing="0.6">${escapeXml(pillLabel)}</text>
      <text x="120" y="262" text-anchor="middle" fill="#fff8e8" font-family="${escapeXml(CJK_SERIF_STACK)}" font-size="15" font-weight="700" letter-spacing="0.4">${escapeXml(title)}</text>
      <line x1="56" y1="271" x2="184" y2="271" stroke="#f5d896" stroke-width="0.55" opacity="0.5"/>
      <text x="120" y="287" text-anchor="middle" fill="#d8eff0" font-family="${CJK_SANS_STACK}" font-size="9.5" letter-spacing="0.35">${escapeXml(subtitle)}</text>
      ${star4(26, 318, 4.5, 1.3, "#f5d896")}
      ${star4(214, 318, 4.5, 1.3, "#f5d896")}
      <line x1="38" y1="318" x2="202" y2="318" stroke="#f5d896" stroke-width="0.6" opacity="0.42"/>
    </g>
  </svg>`;
}

export function renderBackingDefsSvg(spec: CollectibleBackingSpec, pid: string): string {
  const { bg, ink, style } = spec;
  if (style === "opal") {
    return `<linearGradient id="${pid}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f2e2f8"/><stop offset="33%" stop-color="#d8eef8"/>
      <stop offset="66%" stop-color="#dcf5ea"/><stop offset="100%" stop-color="#f9ead4"/>
    </linearGradient>`;
  }
  if (style === "linen") {
    return `<pattern id="${pid}" width="12" height="12" patternUnits="userSpaceOnUse">
      <rect width="12" height="12" fill="${bg}"/>
      <path d="M0,3 H12 M0,9 H12 M3,0 V12 M9,0 V12" stroke="${ink}" stroke-width="0.55" opacity="0.45"/>
    </pattern>`;
  }
  if (style === "draft_grid") {
    return `<pattern id="${pid}" width="20" height="20" patternUnits="userSpaceOnUse">
      <rect width="20" height="20" fill="${bg}"/>
      <path d="M0,0 H20 V20" fill="none" stroke="${ink}" stroke-width="0.7" opacity="0.7"/>
      <path d="M10,0 V20 M0,10 H20" fill="none" stroke="${ink}" stroke-width="0.35" opacity="0.45"/>
    </pattern>`;
  }
  if (style === "herringbone") {
    return `<pattern id="${pid}" width="16" height="16" patternUnits="userSpaceOnUse">
      <rect width="16" height="16" fill="${bg}"/>
      <path d="M0,8 L8,0 L16,8 M0,16 L8,8 L16,16" fill="none" stroke="${ink}" stroke-width="0.9" opacity="0.65"/>
    </pattern>`;
  }
  if (style === "tartan") {
    return `<pattern id="${pid}" width="28" height="28" patternUnits="userSpaceOnUse">
      <rect width="28" height="28" fill="${bg}"/>
      <rect x="0" y="0" width="8" height="28" fill="${ink}" opacity="0.16"/>
      <rect x="0" y="0" width="28" height="8" fill="${ink}" opacity="0.16"/>
      <path d="M4,0 V28 M0,4 H28 M18,0 V28 M0,18 H28" stroke="${ink}" stroke-width="0.7" opacity="0.55"/>
    </pattern>`;
  }
  if (style === "seigaiha") {
    return `<pattern id="${pid}" width="28" height="14" patternUnits="userSpaceOnUse">
      <rect width="28" height="14" fill="${bg}"/>
      <g fill="none" stroke="${ink}" stroke-width="0.8" opacity="0.65">
        <circle cx="14" cy="14" r="13"/><circle cx="14" cy="14" r="9"/><circle cx="14" cy="14" r="5"/>
        <circle cx="0" cy="7" r="13"/><circle cx="0" cy="7" r="9"/><circle cx="28" cy="7" r="13"/><circle cx="28" cy="7" r="9"/>
      </g>
    </pattern>`;
  }
  if (style === "asanoha") {
    return `<pattern id="${pid}" width="24" height="24" patternUnits="userSpaceOnUse">
      <rect width="24" height="24" fill="${bg}"/>
      <path d="M12,0 L24,12 L12,24 L0,12 Z M12,0 V24 M0,12 H24 M0,0 L24,24 M24,0 L0,24" fill="none" stroke="${ink}" stroke-width="0.65" opacity="0.58"/>
    </pattern>`;
  }
  if (style === "music_staff") {
    return `<pattern id="${pid}" width="48" height="44" patternUnits="userSpaceOnUse">
      <rect width="48" height="44" fill="${bg}"/>
      <g stroke="${ink}" stroke-width="0.6" opacity="0.65">
        <line x1="0" y1="10" x2="48" y2="10"/><line x1="0" y1="15" x2="48" y2="15"/>
        <line x1="0" y1="20" x2="48" y2="20"/><line x1="0" y1="25" x2="48" y2="25"/><line x1="0" y1="30" x2="48" y2="30"/>
      </g>
      <circle cx="16" cy="20" r="2.2" fill="${ink}" opacity="0.55"/><line x1="18" y1="20" x2="18" y2="9" stroke="${ink}" stroke-width="0.8" opacity="0.55"/>
    </pattern>`;
  }
  if (style === "hex_mesh") {
    return `<pattern id="${pid}" width="24" height="20.8" patternUnits="userSpaceOnUse">
      <rect width="24" height="20.8" fill="${bg}"/>
      <polygon points="6,0 18,0 24,10.4 18,20.8 6,20.8 0,10.4" fill="none" stroke="${ink}" stroke-width="0.8" opacity="0.6"/>
    </pattern>`;
  }
  if (style === "gothic_lattice" || style === "damask") {
    return `<pattern id="${pid}" width="26" height="26" patternUnits="userSpaceOnUse">
      <rect width="26" height="26" fill="${bg}"/>
      <path d="M13,1 Q19,13 13,25 Q7,13 13,1 Z M1,13 Q13,19 25,13 Q13,7 1,13 Z" fill="none" stroke="${ink}" stroke-width="0.8" opacity="0.65"/>
      <circle cx="13" cy="13" r="2" fill="${ink}" opacity="0.5"/>
    </pattern>`;
  }
  if (style === "circuit") {
    return `<pattern id="${pid}" width="32" height="32" patternUnits="userSpaceOnUse">
      <rect width="32" height="32" fill="${bg}"/>
      <path d="M0,8 H10 L16,14 H32 M16,0 V8 L22,14 V32 M4,32 V22 L10,16" fill="none" stroke="${ink}" stroke-width="0.85" opacity="0.65"/>
      <circle cx="16" cy="14" r="2" fill="${ink}" opacity="0.8"/><circle cx="10" cy="16" r="1.6" fill="${ink}" opacity="0.7"/>
    </pattern>`;
  }
  if (style === "star_chart" || style === "gold_dust") {
    return `<pattern id="${pid}" width="36" height="36" patternUnits="userSpaceOnUse">
      <rect width="36" height="36" fill="${bg}"/>
      ${star4(10, 12, 4, 1.1, ink)}${star4(28, 26, 3, 0.9, ink)}
      <circle cx="26" cy="8" r="1.1" fill="${ink}" opacity="0.75"/>
      <circle cx="8" cy="29" r="0.9" fill="${ink}" opacity="0.65"/>
      <line x1="10" y1="12" x2="26" y2="8" stroke="${ink}" stroke-width="0.4" opacity="0.35"/>
    </pattern>`;
  }
  if (style === "cross_weave") {
    return `<pattern id="${pid}" width="20" height="20" patternUnits="userSpaceOnUse">
      <rect width="20" height="20" fill="${bg}"/>
      <path d="M10,6 V14 M6,10 H14" stroke="${ink}" stroke-width="1.2" opacity="0.62" stroke-linecap="round"/>
    </pattern>`;
  }
  return `<pattern id="${pid}" width="24" height="24" patternUnits="userSpaceOnUse">
    <rect width="24" height="24" fill="${bg}"/>
    <circle cx="12" cy="12" r="9" fill="none" stroke="${ink}" stroke-width="0.7" opacity="0.58"/>
    <circle cx="0" cy="0" r="9" fill="none" stroke="${ink}" stroke-width="0.5" opacity="0.42"/>
    <circle cx="24" cy="24" r="9" fill="none" stroke="${ink}" stroke-width="0.5" opacity="0.42"/>
  </pattern>`;
}

export interface RenderCardFrameSvgOptions {
  uid: string;
  rarity: CollectibleRarity;
  backingSpec?: CollectibleBackingSpec;
  title: string;
  edition?: string;
  metaLine?: string;
  serial?: string;
  /** Optional raw SVG inner markup rendered inside the 297x158 upper scene viewport. */
  sceneSvg?: string;
  /** Optional image URL/data-URI rendered inside the 297x158 upper scene viewport (pixel-crisp). */
  sceneImageHref?: string;
  /** Leave the 297x158 scene viewport transparent so a React node / canvas slot can render beneath or above. */
  transparentSceneWindow?: boolean;
  snapshot?: readonly [{ label: string; value: string }, { label: string; value: string }, { label: string; value: string }];
  quoteLabel?: string;
  quote?: string;
  /** Optional quotation delimiters (e.g. ["「", "」"] for CJK or ['"', '"'] for EN). Omit or null for raw quote. */
  quoteBrackets?: readonly [string, string] | null;
  statLabels?: readonly [string, string, string, string, string, string];
  stats?: readonly [number, number, number, number, number, number];
  tagLabel?: string;
  tags?: readonly [string, string][];
  /** Trailing dark counter pill label (e.g. "更多 4"). Omit or pass "" to hide the pill (e.g. when count is 0). */
  moreLabel?: string;
  /**
   * The language of the tier's demo trait tags, printed when tags is not given: a built-in locale or a
   * tag that resolves to one. Without it the tags are the Chinese ones (TCRN-DS-STORY-191).
   */
  locale?: TcrnLocale | string;
}

/** Renders an architecturally distinct 323x646 (strict 1:2) collectible card frame with cotton paper tooth. */
export function renderCollectibleCardFrameSvg({
  uid,
  rarity,
  backingSpec = tcrnCollectibleBackingSpecs[0],
  title,
  edition = "Edition I",
  metaLine = "Series I · Archival Press · 1:2 Specimen",
  serial = "NO. 000420101",
  sceneSvg,
  sceneImageHref,
  transparentSceneWindow = false,
  snapshot = [
    { label: "EDITION", value: "Vol. 01" },
    { label: "FINISH", value: "Foil" },
    { label: "PAPER", value: "Cotton" }
  ],
  quoteLabel = "ARCHIVAL NOTE",
  quote = "Cotton cardstock with metallic foil.",
  quoteBrackets = null,
  statLabels = ["A", "B", "C", "D", "E", "F"],
  stats,
  tagLabel = "TRAITS",
  tags,
  moreLabel,
  locale
}: RenderCardFrameSvgOptions): string {
  const t = tcrnCollectibleTierSpecs[rarity];
  const finalStats = stats ?? t.demoStats;
  const finalTags = tags ?? tierDefaultsFor(rarity, locale).demoTags;
  const resolvedMoreLabel = moreLabel !== undefined ? moreLabel : t.demoMore > 0 ? `+${t.demoMore}` : "";
  const isUR = rarity === "ur";
  const isSSR = rarity === "ssr";
  const isSR = rarity === "sr";
  const isR = rarity === "r";
  const avg = Math.round(finalStats.reduce((a, b) => a + b, 0) / 6);

  const rcx = 161.5;
  const rcy = 492;
  const rMax = 50;
  const radarPoly = finalStats
    .map((v, i) => {
      const a = (i * Math.PI) / 3;
      const rr = (v / 100) * rMax;
      return `${(rcx + rr * Math.sin(a)).toFixed(1)},${(rcy - rr * Math.cos(a)).toFixed(1)}`;
    })
    .join(" ");
  const hexRing = (rr: number) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (i * Math.PI) / 3;
      return `${(rcx + rr * Math.sin(a)).toFixed(1)},${(rcy - rr * Math.cos(a)).toFixed(1)}`;
    }).join(" ");

  let frameOrnaments = "";
  if (isR) {
    frameOrnaments = `
      <rect x="4" y="4" width="315" height="638" rx="12" fill="none" stroke="#c2a05e" stroke-width="1"/>
      ${[[10, 10], [313, 10], [10, 636], [313, 636]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#e8d29b" stroke="#143652" stroke-width="0.9"/>`).join("")}
    `;
  } else if (isSR) {
    frameOrnaments = `
      <path d="M18,5 H305 L318,18 V628 L305,641 H18 L5,628 V18 Z" fill="none" stroke="url(#${uid}-rim)" stroke-width="1.6"/>
      ${[[12, 12], [311, 12], [12, 634], [311, 634]].map(([x, y]) => `<polygon points="${x},${y - 6} ${x + 6},${y} ${x},${y + 6} ${x - 6},${y}" fill="#eef1f8" stroke="#351d52" stroke-width="1"/>`).join("")}
    `;
  } else if (isSSR) {
    frameOrnaments = `
      <rect x="4" y="4" width="315" height="638" rx="12" fill="none" stroke="url(#${uid}-rim)" stroke-width="2.2"/>
      <path d="M22,8 H301 L315,22 V624 L301,638 H22 L8,624 V22 Z" fill="none" stroke="#fff4cc" stroke-width="0.85" opacity="0.88"/>
      <path d="M132,10 Q161.5,0 191,10" fill="none" stroke="#fff4cc" stroke-width="1.3"/>
      ${star4(161.5, 8, 6.5, 1.8, "#fff9e0", "#5c3905")}
      ${[[12, 12], [311, 12], [12, 634], [311, 634]].map(([x, y]) => star4(x, y, 7.5, 2.2, "#fff5cc", "#5c3905")).join("")}
    `;
  } else if (isUR) {
    frameOrnaments = `
      <rect x="3.5" y="3.5" width="316" height="639" rx="13" fill="none" stroke="url(#${uid}-rim)" stroke-width="3.2"/>
      <path d="M24,8 H299 L315,24 V622 L299,638 H24 L8,622 V24 Z" fill="none" stroke="#fff5d6" stroke-width="1"/>
      <path d="M118,12 Q161.5,-2 205,12" fill="#6b152c" stroke="#f7dfb0" stroke-width="1.2"/>
      <path d="M140,11 L147,3 L154,9 L161.5,1 L169,9 L176,3 L183,11 Z" fill="#f7dfb0" stroke="#6b152c" stroke-width="0.7"/>
      ${star4(161.5, 6.5, 5.2, 1.5, "#ffffff", "#6b152c")}
      ${[[13, 13], [310, 13], [13, 633], [310, 633]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.5" fill="#6b152c" stroke="#f7dfb0" stroke-width="1"/>${star4(x, y, 6.2, 1.8, "#fff8e0")}`).join("")}
    `;
  } else {
    frameOrnaments = `
      <rect x="5" y="5" width="313" height="636" rx="11" fill="none" stroke="#b5b0a4" stroke-width="0.9"/>
      <rect x="8.5" y="8.5" width="306" height="629" rx="8.5" fill="none" stroke="#ffffff" stroke-width="0.7" opacity="0.7"/>
    `;
  }

  const headline = edition ? `${title} · ${edition}` : title;
  const formattedQuote = quoteBrackets ? `${quoteBrackets[0]}${quote}${quoteBrackets[1]}` : quote;
  // Allow roughly two Latin characters per full-width glyph in the 255-unit inset.
  const quoteUnits = Array.from(formattedQuote).reduce((width, char) => width + (char.codePointAt(0)! < 256 ? 1 : 2), 0);
  const quoteFit = quoteUnits > 40 ? ' textLength="252" lengthAdjust="spacingAndGlyphs"' : "";

  const defaultSceneInner = `
    <rect x="0" y="0" width="297" height="158" rx="6" fill="url(#${uid}-sky)"/>
    <rect x="18" y="34" width="54" height="58" fill="#3a5247"/>
    <rect x="26" y="46" width="12" height="16" fill="#f5d996"/>
    <rect x="48" y="46" width="12" height="16" fill="#f5d996"/>
    <rect x="224" y="42" width="56" height="50" fill="#364e44"/>
    <rect x="236" y="54" width="14" height="14" fill="#f5d996"/>
    <rect x="40" y="106" width="217" height="24" rx="2" fill="#cab380"/>
    <rect x="40" y="128" width="217" height="5" fill="#9e895c"/>
    <ellipse cx="148.5" cy="122" rx="18" ry="4" fill="#000000" opacity="0.25"/>
    <g transform="translate(132, 66) scale(3.3)" shape-rendering="crispEdges">
      <rect x="2" y="0" width="6" height="1" fill="#242733"/>
      <rect x="1" y="1" width="8" height="3" fill="#b4bac0"/>
      <rect x="6" y="2" width="2" height="2" fill="#a8cf6e"/>
      <rect x="2" y="4" width="6" height="3" fill="#f7cfac"/>
      <rect x="3" y="5" width="1" height="1" fill="#464a52"/>
      <rect x="6" y="5" width="1" height="1" fill="#464a52"/>
      <rect x="2" y="7" width="6" height="5" fill="#f4eee1"/>
      <rect x="3" y="8" width="4" height="2" fill="${t.mid}"/>
      <rect x="3" y="12" width="1" height="3" fill="#3e424a"/>
      <rect x="6" y="12" width="1" height="3" fill="#3e424a"/>
    </g>
  `;

  const sceneBody = transparentSceneWindow
    ? ""
    : sceneSvg
      ? `<g clip-path="url(#${uid}-sceneclip)">${sceneSvg}</g>`
      : sceneImageHref
        ? `<image href="${escapeXml(sceneImageHref)}" x="0" y="0" width="297" height="158" preserveAspectRatio="xMidYMid slice" clip-path="url(#${uid}-sceneclip)" style="image-rendering:pixelated"/>`
        : defaultSceneInner;

  return `<svg viewBox="0 0 323 646" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" style="display:block" role="img" aria-label="${escapeXml(`${t.code} ${title}`)}">
    <defs>
      <clipPath id="${uid}-cardclip"><rect x="0" y="0" width="323" height="646" rx="15"/></clipPath>
      <clipPath id="${uid}-sceneclip"><rect x="0" y="0" width="297" height="158" rx="6"/></clipPath>
      ${transparentSceneWindow ? `<mask id="${uid}-winmask"><rect width="323" height="646" fill="#ffffff"/><rect x="13" y="14" width="297" height="158" rx="6" fill="#000000"/></mask>` : ""}
      ${renderBackingDefsSvg(backingSpec, `${uid}-bpat`)}
      <linearGradient id="${uid}-rim" x1="0%" y1="0%" x2="100%" y2="100%">
        ${isUR
          ? `<stop offset="0%" stop-color="#b83254"/><stop offset="22%" stop-color="#f5d896"/><stop offset="48%" stop-color="#5cccb8"/><stop offset="74%" stop-color="#9678e0"/><stop offset="100%" stop-color="#e36284"/>`
          : isSSR
            ? `<stop offset="0%" stop-color="#7a4e08"/><stop offset="28%" stop-color="#f6e09d"/><stop offset="56%" stop-color="#b37c19"/><stop offset="82%" stop-color="#fae6a8"/><stop offset="100%" stop-color="#6e4708"/>`
            : isSR
              ? `<stop offset="0%" stop-color="#4e2e78"/><stop offset="35%" stop-color="#eef1f8"/><stop offset="65%" stop-color="#8763b5"/><stop offset="100%" stop-color="#dfe4f0"/>`
              : isR
                ? `<stop offset="0%" stop-color="#143652"/><stop offset="50%" stop-color="#6aa3c9"/><stop offset="100%" stop-color="#143652"/>`
                : `<stop offset="0%" stop-color="#c9c4b8"/><stop offset="100%" stop-color="#a8a397"/>`}
      </linearGradient>
      <linearGradient id="${uid}-sky" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#223e3a"/><stop offset="62%" stop-color="#5b8b73"/><stop offset="62%" stop-color="#476652"/><stop offset="100%" stop-color="#354f40"/>
      </linearGradient>
      <filter id="${uid}-paper">
        <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="2" seed="11"/>
        <feColorMatrix type="saturate" values="0"/>
      </filter>
    </defs>
    <g clip-path="url(#${uid}-cardclip)">
      <rect width="323" height="646" fill="url(#${uid}-bpat)"${transparentSceneWindow ? ` mask="url(#${uid}-winmask)"` : ""}/>
      <rect width="323" height="646" filter="url(#${uid}-paper)" opacity="0.065" style="mix-blend-mode:multiply"${transparentSceneWindow ? ` mask="url(#${uid}-winmask)"` : ""}/>
      <rect x="0" y="0" width="323" height="646" rx="15" fill="none" stroke="url(#${uid}-rim)" stroke-width="${isUR ? 14 : isSSR ? 12 : 10}"/>
      <rect x="0.75" y="0.75" width="321.5" height="644.5" rx="14.5" fill="none" stroke="${t.deep}" stroke-width="1.5"/>
      ${frameOrnaments}
      <g transform="translate(13, 14)">
        <rect x="-1.5" y="-1.5" width="300" height="161" rx="7" fill="${transparentSceneWindow ? "none" : t.deep}" stroke="${t.deep}" stroke-width="${transparentSceneWindow ? 2 : 0}"/>
        ${sceneBody}
        ${serial ? `<rect x="7" y="135" width="118" height="17" rx="3.5" fill="#141411" fill-opacity="0.82"/><text x="13" y="146.5" fill="#f4f1e8" font-family="IBM Plex Mono, monospace" font-size="9.5" font-weight="600" letter-spacing="0.4">${escapeXml(serial)}</text>` : ""}
      </g>
      <g transform="translate(13, 181)">
        <rect x="0" y="0" width="297" height="451" rx="10" fill="${t.surface}" fill-opacity="0.96" stroke="${t.edge}" stroke-width="1.2"/>
        <rect x="3" y="3" width="291" height="445" rx="7.5" fill="none" stroke="${t.deep}" stroke-opacity="0.09" stroke-width="0.8"/>
        <rect x="12" y="12" width="38" height="22" rx="4.5" fill="${t.deep}" stroke="${t.edge}" stroke-width="0.9"/>
        <text x="31" y="26.5" text-anchor="middle" fill="#fffaf0" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="700">${t.code}</text>
        <text x="57" y="27.5" fill="#16150f" font-family="${escapeXml(CJK_SERIF_STACK)}" font-size="15" font-weight="700"${Array.from(headline).length > 11 ? ' textLength="174" lengthAdjust="spacingAndGlyphs"' : ""}>${escapeXml(headline)}</text>
        <text x="285" y="29" text-anchor="end" fill="#16150f" font-family="IBM Plex Mono, monospace" font-size="22" font-weight="700">${avg}</text>
        <line x1="12" y1="42" x2="285" y2="42" stroke="#16150f" stroke-opacity="0.12" stroke-width="0.9"/>
        <text x="12" y="57" fill="#4f4c43" font-family="${CJK_SANS_STACK}" font-size="10.2">${escapeXml(metaLine)}</text>
        <rect x="12" y="67" width="273" height="48" rx="6" fill="#16150f" fill-opacity="0.048"/>
        <line x1="103" y1="75" x2="103" y2="107" stroke="#16150f" stroke-opacity="0.1"/>
        <line x1="194" y1="75" x2="194" y2="107" stroke="#16150f" stroke-opacity="0.1"/>
        <text x="20" y="83" fill="#6b675d" font-family="${CJK_SANS_STACK}" font-size="9.2">${escapeXml(snapshot[0].label)}</text>
        <text x="20" y="103" fill="#16150f" font-family="${CJK_SANS_STACK}" font-size="12.5" font-weight="700">${escapeXml(snapshot[0].value)}</text>
        <text x="111" y="83" fill="#6b675d" font-family="${CJK_SANS_STACK}" font-size="9.2">${escapeXml(snapshot[1].label)}</text>
        <text x="111" y="103" fill="#16150f" font-family="${CJK_SANS_STACK}" font-size="12.5" font-weight="700">${escapeXml(snapshot[1].value)}</text>
        <text x="202" y="83" fill="#6b675d" font-family="${CJK_SANS_STACK}" font-size="9.2">${escapeXml(snapshot[2].label)}</text>
        <text x="202" y="103" fill="#16150f" font-family="${CJK_SANS_STACK}" font-size="12.5" font-weight="700">${escapeXml(snapshot[2].value)}</text>
        <rect x="12" y="124" width="273" height="48" rx="6" fill="#ffffff" fill-opacity="0.82" stroke="#16150f" stroke-opacity="0.08"/>
        <text x="21" y="143" fill="#6b675d" font-family="${CJK_SANS_STACK}" font-size="9.2" font-weight="700">${escapeXml(quoteLabel)}</text>
        <text x="21" y="162" fill="#16150f" font-family="${escapeXml(CJK_SERIF_STACK)}" font-size="11.2"${quoteFit}>${escapeXml(formattedQuote)}</text>
        <g transform="translate(-13, -181)">
          <polygon points="${hexRing(50)}" fill="none" stroke="#16150f" stroke-opacity="0.14" stroke-width="0.9"/>
          <polygon points="${hexRing(34)}" fill="none" stroke="#16150f" stroke-opacity="0.1" stroke-width="0.7"/>
          <polygon points="${hexRing(17)}" fill="none" stroke="#16150f" stroke-opacity="0.08" stroke-width="0.6"/>
          ${Array.from({ length: 6 }, (_, i) => {
            const a = (i * Math.PI) / 3;
            const x2 = (rcx + 50 * Math.sin(a)).toFixed(1);
            const y2 = (rcy - 50 * Math.cos(a)).toFixed(1);
            const lx = (rcx + 69 * Math.sin(a)).toFixed(1);
            const ly = (rcy - 67 * Math.cos(a) + 3).toFixed(1);
            return `<line x1="${rcx}" y1="${rcy}" x2="${x2}" y2="${y2}" stroke="#16150f" stroke-opacity="0.09" stroke-width="0.7"/>
              <text x="${lx}" y="${ly}" text-anchor="middle" fill="#4f4c43" font-family="IBM Plex Mono, ${CJK_SANS_STACK}" font-size="10" font-weight="600">${escapeXml(statLabels[i])} ${finalStats[i]}</text>`;
          }).join("")}
          <polygon points="${radarPoly}" fill="${t.mid}" fill-opacity="0.24" stroke="${t.deep}" stroke-width="1.6"/>
          ${finalStats.map((v, i) => {
            const a = (i * Math.PI) / 3;
            const rr = (v / 100) * rMax;
            return `<circle cx="${(rcx + rr * Math.sin(a)).toFixed(1)}" cy="${(rcy - rr * Math.cos(a)).toFixed(1)}" r="2.6" fill="${t.deep}" stroke="#ffffff" stroke-width="0.9"/>`;
          }).join("")}
        </g>
        <line x1="12" y1="404" x2="285" y2="404" stroke="#16150f" stroke-opacity="0.12" stroke-width="0.9"/>
        <text x="12" y="431" fill="#4f4c43" font-family="${CJK_SANS_STACK}" font-size="10" font-weight="700">${escapeXml(tagLabel)}</text>
        ${finalTags.slice(0, 2).map(([tr, nm], idx) => {
          const x = 48 + idx * 94;
          return `<rect x="${x}" y="416" width="88" height="23" rx="4.5" fill="#ffffff" stroke="${t.edge}" stroke-width="1"/>
            <text x="${x + 6}" y="431" fill="${t.deep}" font-family="IBM Plex Mono, ${CJK_SANS_STACK}" font-size="9.2" font-weight="700">${escapeXml(tr)} ${escapeXml(nm.slice(0, 5))}</text>`;
        }).join("")}
        ${resolvedMoreLabel ? `<rect x="239" y="416" width="46" height="23" rx="4.5" fill="#16150f"/><text x="262" y="431" text-anchor="middle" fill="#f4f1e8" font-family="${CJK_SANS_STACK}" font-size="9.5" font-weight="700">${escapeXml(resolvedMoreLabel)}</text>` : ""}
      </g>
    </g>
  </svg>`;
}

/** Renders a banknote-grade 4-way mirror-symmetric 323x646 (1:2) engraved card back. */
export function renderCollectibleCardBackSvg(spec: CollectibleCardBackSpec, uid: string): string {
  const { bg, mid, hi, crest, holo } = spec;
  const gOuter = guillochePath(161.5, 323, 98, 28, 34, 220);
  const gInner = guillochePath(161.5, 323, 76, 19, 22, 160);

  const cornerFleuron = `
    <g stroke="${hi}" fill="none" stroke-width="1.1">
      <path d="M16,44 L16,24 Q16,16 24,16 L44,16"/>
      <path d="M23,54 L23,29 Q23,23 29,23 L54,23" stroke-width="0.75" opacity="0.75"/>
      <polygon points="29,29 36,22 43,29 36,36" fill="${mid}" fill-opacity="0.55" stroke="${hi}" stroke-width="0.9"/>
      <circle cx="36" cy="29" r="2.2" fill="${hi}"/>
    </g>
  `;

  const pediment = `
    <g stroke="${hi}" fill="none">
      <path d="M74,23 Q161.5,86 249,23" stroke-width="1.1" opacity="0.75"/>
      <path d="M96,23 Q161.5,68 227,23" stroke-width="0.65" opacity="0.55"/>
      <polygon points="161.5,42 174,64 161.5,86 149,64" fill="${mid}" fill-opacity="0.45" stroke="${hi}" stroke-width="1"/>
      ${star4(161.5, 64, 8, 2.2, hi)}
      ${star4(114, 52, 4.5, 1.3, hi)}
      ${star4(209, 52, 4.5, 1.3, hi)}
      <line x1="60" y1="112" x2="263" y2="112" stroke-width="0.65" opacity="0.45"/>
      <circle cx="161.5" cy="112" r="3" fill="${hi}"/>
    </g>
  `;

  return `<svg viewBox="0 0 323 646" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" style="display:block" role="img" aria-label="${escapeXml(spec.nameEn)}">
    <defs>
      <clipPath id="${uid}-bc"><rect x="0" y="0" width="323" height="646" rx="15"/></clipPath>
      <radialGradient id="${uid}-bg" cx="50%" cy="50%" r="64%">
        <stop offset="0%" stop-color="${mid}"/><stop offset="56%" stop-color="${bg}"/><stop offset="100%" stop-color="#0e1014"/>
      </radialGradient>
      <linearGradient id="${uid}-metal" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${hi}"/><stop offset="50%" stop-color="${mid}"/><stop offset="100%" stop-color="${hi}"/>
      </linearGradient>
      <linearGradient id="${uid}-holo" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#e3567a" stop-opacity="0.22"/><stop offset="35%" stop-color="#f7dc8d" stop-opacity="0.22"/>
        <stop offset="70%" stop-color="#5cccb8" stop-opacity="0.22"/><stop offset="100%" stop-color="#9a7ee0" stop-opacity="0.22"/>
      </linearGradient>
      <pattern id="${uid}-diamond" width="18" height="18" patternUnits="userSpaceOnUse">
        <path d="M9,0 L18,9 L9,18 L0,9 Z" fill="none" stroke="${hi}" stroke-width="0.45" opacity="0.16"/>
      </pattern>
    </defs>
    <g clip-path="url(#${uid}-bc)">
      <rect width="323" height="646" fill="#efeeea"/>
      <rect x="7" y="7" width="309" height="632" rx="10" fill="url(#${uid}-bg)"/>
      <rect x="7" y="7" width="309" height="632" rx="10" fill="url(#${uid}-diamond)"/>
      ${holo ? `<rect x="7" y="7" width="309" height="632" rx="10" fill="url(#${uid}-holo)"/>` : ""}
      <rect x="13" y="13" width="297" height="620" rx="7" fill="none" stroke="${hi}" stroke-width="1.6"/>
      <rect x="19" y="19" width="285" height="608" rx="4.5" fill="none" stroke="${hi}" stroke-width="0.65" opacity="0.72"/>
      <rect x="27" y="27" width="269" height="592" rx="3" fill="none" stroke="${mid}" stroke-width="0.75" opacity="0.8"/>
      ${cornerFleuron}
      <g transform="translate(323,0) scale(-1,1)">${cornerFleuron}</g>
      <g transform="translate(0,646) scale(1,-1)">${cornerFleuron}</g>
      <g transform="translate(323,646) scale(-1,-1)">${cornerFleuron}</g>
      ${pediment}
      <g transform="translate(0,646) scale(1,-1)">${pediment}</g>
      <line x1="161.5" y1="88" x2="161.5" y2="558" stroke="${hi}" stroke-width="0.6" opacity="0.4"/>
      <circle cx="161.5" cy="323" r="118" fill="none" stroke="${hi}" stroke-width="0.75" opacity="0.5" stroke-dasharray="2 3"/>
      <circle cx="161.5" cy="323" r="108" fill="${bg}" fill-opacity="0.72" stroke="${hi}" stroke-width="1.35"/>
      <path d="${gOuter}" fill="none" stroke="${hi}" stroke-width="0.65" opacity="0.58"/>
      <path d="${gInner}" fill="none" stroke="${mid}" stroke-width="0.6" opacity="0.65"/>
      ${renderDialTicksSvg(161.5, 323, 86, 94, 60, 5, hi, 0.78)}
      <circle cx="161.5" cy="323" r="78" fill="#101218" fill-opacity="0.88" stroke="url(#${uid}-metal)" stroke-width="2"/>
      <circle cx="161.5" cy="323" r="71" fill="none" stroke="${hi}" stroke-width="0.65" opacity="0.6"/>
      ${renderCollectibleEmblemSvg(crest, 161.5, 323, 1.55, mid, hi, uid)}
      <rect x="0.75" y="0.75" width="321.5" height="644.5" rx="14.5" fill="none" stroke="rgba(22,21,15,0.28)" stroke-width="1.5"/>
    </g>
  </svg>`;
}
