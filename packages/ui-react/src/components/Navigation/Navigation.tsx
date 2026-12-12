import type {
  AnchorHTMLAttributes,
  FocusEvent,
  FormEvent,
  HTMLAttributes,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  CSSProperties,
  ReactNode,
  RefObject,
  SVGAttributes
} from "react";
import { isValidElement, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Button, IconButton, LinkButton, type IconButtonProps } from "../Button/index.js";
// PageHeader is the paper's first row (TCRN-DS-SUB-129). DomainDisplay imports Breadcrumb from here for
// that header's trail (TCRN-DS-SUB-124); both sides use the other only inside function bodies.
import { PageHeader, type PageHeaderBreadcrumb, type PageHeaderProps } from "../DataDisplay/DomainDisplay.js";
import { SearchInput, Select, type SearchInputProps } from "../Form/index.js";
import { Icon, type IconName } from "../Icon/index.js";
import {
  parseAcceptLanguageHeader,
  resolveBrowserTcrnLocale,
  resolveTcrnLocale,
  tcrnSupportedLocales,
  type ResolveBrowserLocaleOptions,
  type TcrnLocale
} from "@tcrn/ui-copy-state";
import { tcrnTokens } from "@tcrn/ui-tokens";
import { cx, inheritedLocaleContext, mergeIds, requiredText, resolveDocumentLocale, useInheritedLocale } from "../../utils.js";
import { tcrnProductMarks, tcrnProductMarkViewBox, tcrnProductMarkWordmark, type TcrnProductMark } from "./product-marks.generated.js";
import { tcrnAdoptedProductMarks } from "./adopted-product-marks.js";
// The lookup of a mark by its product key and the mark's own id, shared with the brand button and
// the intro (TCRN-DS-SUB-212).
import { productMark, productMarkIdOf, tcrnProductMarkIds, tcrnRegisteredProductMarks, type TcrnProductMarkId } from "./product-mark-id.js";
export { tcrnAdoptedProductMarks, tcrnProductMarkIds, tcrnProductMarks, tcrnRegisteredProductMarks };
export type { TcrnProductMark, TcrnProductMarkId };
// The shell parts and Navigation.tsx import each other; what this module takes from them is used
// inside function bodies only, never evaluated when the module loads (C-4).
import { ShellBrandButton } from "./ShellBrandButton.js";
import { ShellDropdown } from "./ShellDropdown.js";
import {
  ShellMenu,
  shellMenuMaxDepth,
  useShellMenuPresentation,
  useShellTransientLayer,
  type ShellMenuCrumb,
  type ShellMenuGroup,
  type ShellMenuItem,
  type ShellMenuOpenChangeReason,
  type ShellMenuSearchProvider
} from "./ShellMenu.js";
import { ShellPins, shellPinsMax, type ShellPinItem } from "./ShellPins.js";
import {
  productShellLocaleContext,
  tcrnShellCopyFor,
  tcrnShellLandmarkName,
  useProductShellLocale,
  useTcrnShellCopy,
  type ProductShellChromeCopy,
  type ProductShellCopy,
  type ProductShellLocaleDefinition
} from "./shell-copy.js";
export type { ProductShellChromeCopy, ProductShellCopy, ProductShellLocaleDefinition, TcrnShellCopy } from "./shell-copy.js";

/**
 * The shell's own words about itself, in every supported locale.
 *
 * Every one of these was an English literal in a parameter default, and they are
 * the shell's most load-bearing strings: the skip link is the first thing a
 * keyboard user reaches on any page, and the theme, collapse and locale controls
 * are icon-only, so their labels are the *entire* accessible name — a
 * screen-reader user on a translated page had nothing else to go on.
 *
 * `ShellLocaleMenu`'s trigger label is the sharpest case: the one control whose
 * job is to change language was the control that could not say so in the reader's
 * language.
 */

const shellChromeLabels: Record<TcrnLocale, ProductShellChromeCopy> = {
  "zh-CN": {
    switchToLight: "切换到日间模式",
    switchToDark: "切换到夜间模式",
    switchToHalloween: "切换到万圣节主题",
    language: "语言",
    collapseSideNav: "收起侧边导航",
    expandSideNav: "展开侧边导航",
    showNavigation: "显示导航",
    hideNavigation: "隐藏导航",
    breadcrumb: "面包屑导航",
    searchShell: "检索产品外壳",
    searchPlaceholder: "检索",
    searchResults: "检索结果",
    searchEmpty: "没有结果",
    currentLocation: "当前位置",
    shellWorkspace: "产品外壳工作区",
    skipToContent: "跳到主要内容",
    skipToShellContent: "跳到外壳内容",
    navItemUnavailable: "该导航项在此路由下不可用",
    moduleSections: "模块分区",
    sectionNavigation: "分区导航",
    productLauncher: "产品启动器",
    productSwitcher: "产品切换器",
    brandHomeOf: (productName) => `${productName}首页`,
    shellControlsOf: (moduleName) => `${moduleName}外壳控件`,
    pinToStrip: (label) => `固定到顶带：${label}`,
    unpinFromStrip: (label) => `从顶带取下：${label}`
  },
  en: {
    switchToLight: "Switch to light mode",
    switchToDark: "Switch to dark mode",
    switchToHalloween: "Switch to Halloween mode",
    language: "Language",
    collapseSideNav: "Collapse side navigation",
    expandSideNav: "Expand side navigation",
    showNavigation: "Show navigation",
    hideNavigation: "Hide navigation",
    breadcrumb: "Breadcrumb",
    searchShell: "Search product shell",
    searchPlaceholder: "Search",
    searchResults: "Search results",
    searchEmpty: "No results",
    currentLocation: "Current location",
    shellWorkspace: "Product shell workspace",
    skipToContent: "Skip to main content",
    skipToShellContent: "Skip to shell content",
    navItemUnavailable: "Navigation item unavailable in this route",
    moduleSections: "Module sections",
    sectionNavigation: "Section navigation",
    productLauncher: "Product launcher",
    productSwitcher: "Product switcher",
    brandHomeOf: (productName) => `${productName} home`,
    shellControlsOf: (moduleName) => `${moduleName} shell controls`,
    pinToStrip: (label) => `Pin to top bar: ${label}`,
    unpinFromStrip: (label) => `Unpin from top bar: ${label}`
  },
  ja: {
    switchToLight: "ライトモードに切り替え",
    switchToDark: "ダークモードに切り替え",
    switchToHalloween: "ハロウィンモードに切り替え",
    language: "言語",
    collapseSideNav: "サイドナビゲーションを折りたたむ",
    expandSideNav: "サイドナビゲーションを展開する",
    showNavigation: "ナビゲーションを表示する",
    hideNavigation: "ナビゲーションを隠す",
    breadcrumb: "パンくずリスト",
    searchShell: "製品シェルを検索",
    searchPlaceholder: "検索",
    searchResults: "検索結果",
    searchEmpty: "結果はありません",
    currentLocation: "現在の位置",
    shellWorkspace: "製品シェルのワークスペース",
    skipToContent: "本文へスキップ",
    skipToShellContent: "シェルの本文へスキップ",
    navItemUnavailable: "このルートではこのナビゲーション項目を使用できません",
    moduleSections: "モジュールのセクション",
    sectionNavigation: "セクションのナビゲーション",
    productLauncher: "製品ランチャー",
    productSwitcher: "製品の切り替え",
    brandHomeOf: (productName) => `${productName}のホーム`,
    shellControlsOf: (moduleName) => `${moduleName}のシェル操作`,
    pinToStrip: (label) => `トップバーに固定：${label}`,
    unpinFromStrip: (label) => `トップバーから外す：${label}`
  },
  ko: {
    switchToLight: "라이트 모드로 전환",
    switchToDark: "다크 모드로 전환",
    switchToHalloween: "할로윈 모드로 전환",
    language: "언어",
    collapseSideNav: "사이드 내비게이션 접기",
    expandSideNav: "사이드 내비게이션 펼치기",
    showNavigation: "내비게이션 표시",
    hideNavigation: "내비게이션 숨기기",
    breadcrumb: "이동 경로",
    searchShell: "제품 셸 검색",
    searchPlaceholder: "검색",
    searchResults: "검색 결과",
    searchEmpty: "결과 없음",
    currentLocation: "현재 위치",
    shellWorkspace: "제품 셸 작업 공간",
    skipToContent: "본문으로 이동",
    skipToShellContent: "셸 본문으로 이동",
    navItemUnavailable: "이 경로에서는 이 내비게이션 항목을 사용할 수 없습니다",
    moduleSections: "모듈 섹션",
    sectionNavigation: "섹션 내비게이션",
    productLauncher: "제품 실행기",
    productSwitcher: "제품 전환기",
    brandHomeOf: (productName) => `${productName} 홈`,
    shellControlsOf: (moduleName) => `${moduleName} 셸 컨트롤`,
    pinToStrip: (label) => `상단 바에 고정: ${label}`,
    unpinFromStrip: (label) => `상단 바에서 해제: ${label}`
  },
  fr: {
    switchToLight: "Passer en mode clair",
    switchToDark: "Passer en mode sombre",
    switchToHalloween: "Passer en mode Halloween",
    language: "Langue",
    collapseSideNav: "Replier la navigation latérale",
    expandSideNav: "Déplier la navigation latérale",
    showNavigation: "Afficher la navigation",
    hideNavigation: "Masquer la navigation",
    breadcrumb: "Fil d’Ariane",
    searchShell: "Rechercher dans la coque produit",
    searchPlaceholder: "Rechercher",
    searchResults: "Résultats de recherche",
    searchEmpty: "Aucun résultat",
    currentLocation: "Emplacement actuel",
    shellWorkspace: "Espace de travail de la coque produit",
    skipToContent: "Aller au contenu principal",
    skipToShellContent: "Aller au contenu de la coque",
    navItemUnavailable: "Élément de navigation indisponible sur cette route",
    moduleSections: "Sections du module",
    sectionNavigation: "Navigation des sections",
    productLauncher: "Lanceur de produits",
    productSwitcher: "Sélecteur de produit",
    brandHomeOf: (productName) => `Accueil : ${productName}`,
    shellControlsOf: (moduleName) => `Commandes de la coque : ${moduleName}`,
    pinToStrip: (label) => `Épingler à la barre supérieure : ${label}`,
    unpinFromStrip: (label) => `Retirer de la barre supérieure : ${label}`
  }
};

/** The shell chrome labels for the reader's language. */
function chromeLabels(locale: TcrnLocale | string | undefined): ProductShellChromeCopy {
  return shellChromeLabels[resolveDocumentLocale(locale)];
}

/** The complete built-in shell copy; products can reuse it for an explicit locale mapping. */
export function productShellCopyFor(locale: TcrnLocale): ProductShellCopy {
  if (!(tcrnSupportedLocales as readonly string[]).includes(locale)) {
    throw new RangeError(`ProductShell: "${locale}" requires an explicit complete product copy.`);
  }
  return {
    shell: { ...tcrnShellCopyFor(locale) },
    chrome: { ...chromeLabels(locale) },
    productTagline: (productId) => tcrnProductTagline(productId, locale)
  };
}

/**
 * A part's chrome copy: the product copy of the shell it sits in, or else the built-in copy in the
 * part's own locale or, without one, in the language of that shell (TCRN-DS-STORY-193).
 */
function useShellChromeCopy(locale?: string): ProductShellChromeCopy {
  const inheritedLocale = useInheritedLocale(locale);
  return useProductShellLocale(locale)?.copy.chrome ?? chromeLabels(inheritedLocale);
}

export interface NavItem {
  id: string;
  label: string;
  selected?: boolean;
  /** Optional leading icon rendered inside the tab item. */
  icon?: ReactNode;
  /** Optional trailing count/status badge rendered inside the tab item. */
  badge?: ReactNode;
}

export interface TopBarProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  productName: ReactNode;
  moduleName: ReactNode;
  actions?: ReactNode;
  brandProps?: HTMLAttributes<HTMLDivElement>;
}

/**
 * @deprecated Since 4.0.0 (TCRN-DS-SUB-125): the shell is the top band. Use ProductShell, whose band
 * holds the brand button, the pins and the cluster. Its visual rules are outside the published stylesheet; removed
 * in 4.1 (docs/migration-4.0.md).
 */
export function TopBar({ productName, moduleName, actions, brandProps, className, ...rest }: TopBarProps) {
  return (
    <header {...rest} className={cx("tcrn-top-bar", className)}>
      <div {...brandProps} className={cx("tcrn-top-bar__brand", brandProps?.className)}>{productName}</div>
      <div className="tcrn-top-bar__module">{moduleName}</div>
      <div className="tcrn-top-bar__actions">{actions}</div>
    </header>
  );
}

/**
 * The four renditions every product mark ships in: `color` (its own tones), `mono`
 * (one ink, currentColor unless another is given), `tile-tint` (the colour mark on
 * its pale tint, for the side rail and application icons) and `tile-deep` (the mark
 * in white on its deep tone, for favicons and dark places).
 */
export const tcrnProductMarkVariants = ["color", "mono", "tile-tint", "tile-deep"] as const;
export type TcrnProductMarkVariant = (typeof tcrnProductMarkVariants)[number];

const productMarkGrid=Number(tcrnProductMarkViewBox.split(" ")[2]);

function inkedProductMarkBody(mark: TcrnProductMark, ink: string): string {
  return ink === "currentColor" ? mark.inkBody : mark.inkBody.replaceAll("currentColor", ink);
}

/** The children of one rendition's `<svg>`, shared by the component and the file export. */
function productMarkBody(mark: TcrnProductMark, variant: TcrnProductMarkVariant, ink = "currentColor"): string {
  switch (variant) {
    case "mono":
      return inkedProductMarkBody(mark, ink);
    case "tile-tint":
      return mark.tileTintBody;
    case "tile-deep":
      return mark.tileDeepBody;
    default:
      return mark.colorBody;
  }
}

function escapeSvgAttribute(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("\"", "&quot;").replaceAll("<", "&lt;");
}

export interface TcrnProductMarkSvgOptions {
  /** The single ink of the `mono` rendition; currentColor when omitted. */
  ink?: string;
  /** Rendered width and height in px; the grid size (48) when omitted. */
  size?: number;
}

/**
 * One rendition of a registered product mark as a standalone SVG file, for the
 * places that serve a file rather than mount a component: favicons, application
 * icons, an about page. Child geometry is normalized from published 04-brand SVG markup;
 * this serialization is not claimed to be byte-identical to a Site HTML element.
 */
export function tcrnProductMarkSvg(
  productId: TcrnProductMarkId,
  variant: TcrnProductMarkVariant = "color",
  options: TcrnProductMarkSvgOptions = {}
): string {
  const mark = productMark(productId);
  const size = options.size ?? productMarkGrid;
  const body = productMarkBody(mark, variant, options.ink ?? "currentColor");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${tcrnProductMarkViewBox}" width="${size}" height="${size}" role="img" aria-label="${escapeSvgAttribute(mark.name)}">${body}</svg>\n`;
}

export interface TcrnBrandMarkProps extends Omit<SVGAttributes<SVGSVGElement>, "children"> {
  productId: TcrnProductMarkId;
  alt?: string;
  locale?: TcrnLocale|string;
  variant?: TcrnProductMarkVariant;
}
/** Only a registered formal product mark is renderable; there is no default image or URL path. */
export function TcrnBrandMark({alt, locale: _locale, productId, variant="color", className, ...props}:TcrnBrandMarkProps) {
  const mark=productMark(productId);
  return <svg {...props} className={cx("tcrn-brand-mark",className)} viewBox={tcrnProductMarkViewBox} role="img" aria-label={requiredText(alt,mark.name)} focusable="false" data-component-source="@tcrn/ui-react" data-brand-asset={`tcrn-product-mark-${productId}`} data-tcrn-brand-mark="registered" data-brand-asset-registration="design-system" data-product-mark={productId} data-product-mark-variant={variant} dangerouslySetInnerHTML={{__html:productMarkBody(mark,variant)}} />;
}

const tmsMark = productMark("tms");
const einzbernMark = productMark("einzbern");
const manaOrchestrateMark = productMark("mana-orchestrate");
const designSystemMark = productMark("design-system");
const voxwardMark = productMark("voxward");
const platformMark = productMark("platform");

/**
 * The registered product lockups.
 *
 * `lineOne` is the wordmark and stays Latin in every locale — it is the product's
 * name, and a translated name is a different product. `lineTwo` is a descriptive
 * tagline, which is copy: it says what the product *is*, and a reader who cannot
 * read it learns nothing from it. So the taglines carry all five locales while
 * the wordmarks carry none, and the distinction is the point — "brand identity"
 * has distinct visible-name and tagline roles in the published 04 board.
 *
 * The four products with a registered mark take their names, wordmark face and
 * taglines from the design contract (product-marks.generated.ts). A TCRN product
 * (`wordmark: "sans"`) is TCRN in ink plus a suffix in the product's deep colour;
 * Einzbern and Mana Orchestrate (`wordmark: "serif"`) are whole names in ink with
 * the byline. Only the four published product identities are registered.
 *
 * `alt` combines the two and follows the tagline, because a screen-reader user on
 * a ja route should hear the shell's brand the way a sighted reader sees it.
 */
export const tcrnProductLogoRegistry = {
  "design-system": {
    productId: "design-system",
    assetId: "tcrn-design-system-two-line",
    markId: "design-system",
    wordmark: designSystemMark.font,
    lineOne: designSystemMark.name,
    lineOneBase: designSystemMark.word,
    lineOneSuffix: designSystemMark.suffix ?? null,
    suffixClassName: "tcrn-brand-wordmark__suffix--design-system",
    byline: null,
    lineTwo: designSystemMark.taglines,
    alt: designSystemMark.name
  },
  tms: {
    productId: "tms",
    assetId: "tcrn-tms-two-line",
    markId: "tms",
    wordmark: tmsMark.font,
    lineOne: tmsMark.name,
    lineOneBase: tmsMark.word,
    lineOneSuffix: tmsMark.suffix ?? null,
    suffixClassName: "tcrn-brand-wordmark__suffix--tms",
    byline: null,
    lineTwo: tmsMark.taglines,
    alt: tmsMark.name
  },
  einzbern: {
    productId: "einzbern",
    assetId: "tcrn-einzbern-two-line",
    markId: "einzbern",
    wordmark: einzbernMark.font,
    lineOne: einzbernMark.name,
    lineOneBase: einzbernMark.word,
    lineOneSuffix: einzbernMark.suffix ?? null,
    suffixClassName: null,
    byline: tcrnProductMarkWordmark.serif.byline,
    lineTwo: einzbernMark.taglines,
    alt: einzbernMark.name
  },
  "mana-orchestrate": {
    productId: "mana-orchestrate",
    assetId: "tcrn-mana-orchestrate-two-line",
    markId: "mana-orchestrate",
    wordmark: manaOrchestrateMark.font,
    lineOne: manaOrchestrateMark.name,
    lineOneBase: manaOrchestrateMark.word,
    lineOneSuffix: manaOrchestrateMark.suffix ?? null,
    suffixClassName: null,
    byline: tcrnProductMarkWordmark.serif.byline,
    lineTwo: manaOrchestrateMark.taglines,
    alt: manaOrchestrateMark.name
  },
  voxward: {
    productId: "voxward",
    assetId: "tcrn-voxward-two-line",
    markId: "voxward",
    wordmark: voxwardMark.font,
    lineOne: voxwardMark.name,
    lineOneBase: voxwardMark.word,
    lineOneSuffix: voxwardMark.suffix ?? null,
    suffixClassName: "tcrn-brand-wordmark__suffix--voxward",
    byline: null,
    lineTwo: voxwardMark.taglines,
    alt: voxwardMark.name
  },
  platform: {
    productId: "platform",
    assetId: "tcrn-platform-two-line",
    markId: "platform",
    wordmark: platformMark.font,
    lineOne: platformMark.name,
    lineOneBase: platformMark.word,
    lineOneSuffix: platformMark.suffix ?? null,
    suffixClassName: "tcrn-brand-wordmark__suffix--platform",
    byline: null,
    lineTwo: platformMark.taglines,
    alt: platformMark.name
  }
} as const;

export type TcrnProductLogoId = keyof typeof tcrnProductLogoRegistry;
export type TcrnProductLogoAssetId = (typeof tcrnProductLogoRegistry)[TcrnProductLogoId]["assetId"];

export function getTcrnProductLogoAsset(productId: TcrnProductLogoId) {
  return tcrnProductLogoRegistry[productId];
}

/** The registered tagline for `productId`, in the reader's language. */
export function tcrnProductTagline(productId: TcrnProductLogoId, locale?: string): string {
  return tcrnProductLogoRegistry[productId].lineTwo[resolveTcrnLocale(locale)];
}

export interface ProductLogoProps extends HTMLAttributes<HTMLDivElement> {
  productId:TcrnProductLogoId;
  markVariant?:TcrnProductMarkVariant;
  locale?:string;
}
/** Published 04 A: the product symbol alone. Wordmark/tagline composition belongs to ProductLockup. */
export function ProductLogo({productId,markVariant="color",locale:_locale,className,...props}:ProductLogoProps) {
 const asset=getTcrnProductLogoAsset(productId);if(!asset)throw new Error(`Unregistered product logo ${productId}`);
 return <div {...props} className={cx("tcrn-product-symbol",className)} role="img" aria-label={asset.lineOne} data-component-source="@tcrn/ui-react" data-registered-product-logo="@tcrn/ui-react/ProductLogo" data-product-id={productId}><TcrnBrandMark productId={asset.markId} variant={markVariant} aria-hidden="true" data-logo={productMarkIdOf(asset.markId)}/></div>;
}
function RegisteredProductLockup({productId,markVariant="color",scale="lockup",locale,className,...props}:ProductLockupProps) {
  const asset=getTcrnProductLogoAsset(productId);
  if(!asset) throw new Error(`Unregistered product logo ${productId}`);
  const shellLocale = useProductShellLocale(locale);
  const inheritedLocale = useInheritedLocale(locale);
  const tagline = shellLocale ? shellLocale.copy.productTagline(productId) : tcrnProductTagline(productId, inheritedLocale);
  return <div {...props} className={cx("tcrn-product-logo",scale==="rail"&&"tcrn-product-logo--rail",asset.wordmark==="serif"&&"tcrn-product-logo--serif",className)} role="img" aria-label={`${asset.lineOne} ${tagline}`} data-component-source="@tcrn/ui-react" data-registered-product-logo="@tcrn/ui-react/ProductLogo" data-product-id={asset.productId} data-product-logo-asset-id={asset.assetId} data-product-wordmark={asset.wordmark}>
    <TcrnBrandMark productId={asset.markId} variant={markVariant} aria-hidden="true" data-logo={productMarkIdOf(asset.markId)} />
    <span className="tcrn-product-logo__copy" aria-hidden="true"><b className="tcrn-product-logo__line-one" title={asset.lineOne}><span className="tcrn-product-logo__line-one-base">{asset.lineOneBase}</span>{asset.lineOneSuffix ? <> <em className={cx("tcrn-product-logo__line-one-suffix",asset.suffixClassName??undefined)}>{asset.lineOneSuffix}</em></> : null}</b><small className="tcrn-product-logo__line-two" title={tagline}>{tagline}</small>{scale==="lockup"&&asset.byline?<span className="tcrn-product-logo__byline">{asset.byline}</span>:null}</span>
  </div>;
}
export type ProductLockupFirstLineScale="rail"|"lockup";
export interface ProductLockupProps extends ProductLogoProps { firstLine?:ProductLockupFirstLineScale;scale?:"lockup"|"rail" }
export function ProductLockup({productId,markVariant,locale,firstLine,scale,className,...props}:ProductLockupProps) {
  const asset=getTcrnProductLogoAsset(productId);
  if(!asset) throw new Error(`Unregistered product lockup ${productId}`);
  if(!firstLine) return <RegisteredProductLockup {...props} productId={productId} markVariant={markVariant} locale={locale} scale={scale} className={cx("tcrn-brand-lockup",className)} />;
  return <div {...props} className={cx("tcrn-brand-lockup","tcrn-brand-lockup--line",firstLine==="rail"&&"tcrn-brand-lockup--line-rail",asset.wordmark==="serif"&&"tcrn-brand-lockup--line-serif",className)} role="img" aria-label={asset.lineOne} data-component-source="@tcrn/ui-react" data-brand-lockup="line" data-lockup={firstLine==="rail"?"lkr-line":"lk-line"} data-product-id={productId}>
    <TcrnBrandMark productId={asset.markId} variant="color" aria-hidden="true" data-logo={productMarkIdOf(asset.markId)} />
    <span className="tcrn-brand-lockup__line" aria-hidden="true"><b className="tcrn-brand-lockup__word" title={asset.lineOne}>{asset.lineOneBase}{asset.lineOneSuffix?<> <em className={cx("tcrn-brand-lockup__suffix",asset.suffixClassName??undefined)}>{asset.lineOneSuffix}</em></>:null}</b></span>
  </div>;
}
export interface ShellBrandLockupProps extends Omit<ProductLockupProps,"firstLine"> {}
/** Published menu decoration. The product key supplies all names and assets. */
export function ShellBrandLockup({productId,locale,className,...props}:ShellBrandLockupProps) {
  return <ProductLockup {...props} productId={productId} locale={locale} scale="rail" markVariant="color" className={cx("tcrn-shell-brand-lockup",className)} />;
}

export type SeasonalShellThemeMode = "halloween";
export type ShellThemeMode = "light" | "dark" | SeasonalShellThemeMode;
export type ProductShellLocaleMenuChangeReason = "trigger" | "selection" | "outside-pointer" | "escape" | "controller";
export type ProductShellSearchDismissReason = "blur" | "outside-pointer" | "tab" | "escape" | "result-activate" | "controller";
export type ProductShellSearchExpandedChangeReason = "focus" | "input" | ProductShellSearchDismissReason;

const defaultShellThemes: readonly ShellThemeMode[] = ["light", "dark"];
const validShellThemeSet = new Set<string>(["light", "dark", "halloween"]);

export interface ShellSeasonalThemeOptions {
  /** Opt-in seasonal themes appended after light and dark (for example `["halloween"]`). */
  seasonalThemes?: readonly SeasonalShellThemeMode[] | undefined;
  /** Explicit ordered list of enabled themes; defaults to `["light", "dark"]`. */
  availableThemes?: readonly ShellThemeMode[] | undefined;
}

export function resolveEnabledShellThemes(options?: ShellSeasonalThemeOptions): readonly ShellThemeMode[] {
  if (options?.availableThemes && options.availableThemes.length > 0) {
    const filtered = [...new Set(options.availableThemes.filter((mode): mode is ShellThemeMode => validShellThemeSet.has(mode)))];
    if (filtered.length > 0) return filtered;
  }
  if (options?.seasonalThemes && options.seasonalThemes.length > 0) {
    const seasonal = options.seasonalThemes.filter((mode): mode is SeasonalShellThemeMode => mode === "halloween");
    if (seasonal.length > 0) return [...new Set<ShellThemeMode>(["light", "dark", ...seasonal])];
  }
  return defaultShellThemes;
}

function normalizeShellTheme(theme: string | undefined, enabledThemes: readonly ShellThemeMode[]): ShellThemeMode {
  if (theme && (enabledThemes as readonly string[]).includes(theme)) return theme as ShellThemeMode;
  if (theme === "dark" && enabledThemes.includes("dark")) return "dark";
  return enabledThemes.includes("light") ? "light" : (enabledThemes[0] ?? "light");
}

export interface ShellThemeToggleProps extends Omit<IconButtonProps, "ariaLabel" | "icon" | "iconName" | "children">, ShellSeasonalThemeOptions {
  currentTheme: ShellThemeMode;
  lightLabel?: string;
  darkLabel?: string;
  halloweenLabel?: string;
  /** Which language the built-in labels are said in; defaults to the page's own. */
  locale?: TcrnLocale | string;
  onThemeChange?: (nextTheme: ShellThemeMode) => void;
}

export function ShellThemeToggle({
  currentTheme,
  lightLabel,
  darkLabel,
  halloweenLabel,
  seasonalThemes,
  availableThemes,
  locale,
  onThemeChange,
  className,
  onClick,
  ...props
}: ShellThemeToggleProps) {
  // Icon-only, so this label is the entire accessible name — there is no visible
  // text a reader could fall back on when it is in the wrong language.
  const labels = useShellChromeCopy(locale);
  const fallbackLabels = chromeLabels(useInheritedLocale(locale));
  const enabledThemes = resolveEnabledShellThemes({ seasonalThemes, availableThemes });
  const hasHalloween = enabledThemes.includes("halloween");
  const resolvedLightLabel = lightLabel ?? labels.switchToLight;
  const resolvedDarkLabel = darkLabel ?? labels.switchToDark;
  const resolvedHalloweenLabel = halloweenLabel ?? labels.switchToHalloween ?? fallbackLabels.switchToHalloween ?? "Switch to Halloween mode";
  const normalizedTheme = normalizeShellTheme(currentTheme, enabledThemes);
  const currentIndex = enabledThemes.indexOf(normalizedTheme);
  const nextTheme: ShellThemeMode = enabledThemes[(currentIndex + 1) % enabledThemes.length] ?? "light";
  const nextLabel = nextTheme === "light" ? resolvedLightLabel : nextTheme === "halloween" ? resolvedHalloweenLabel : resolvedDarkLabel;
  const handleClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented) {
      onThemeChange?.(nextTheme);
    }
  };

  return (
    <IconButton
      {...props}
      onClick={handleClick}
      ariaLabel={nextLabel}
      title={nextLabel}
      className={cx("tcrn-shell-theme-toggle", className)}
      data-shell-control="theme-toggle"
      data-package-backed-shell-control="theme-toggle"
      data-theme-toggle="true"
      data-current-theme={normalizedTheme}
      data-theme-next={nextTheme}
      data-theme-transition-contract="whole-page-view-transition-or-token-wash"
      icon={
        <>
          <span className="tcrn-shell-theme-toggle__icon" data-theme-icon="light">
            <Icon name="sun" />
          </span>
          <span className="tcrn-shell-theme-toggle__icon" data-theme-icon="dark">
            <Icon name="moon" />
          </span>
          {hasHalloween ? (
            <span className="tcrn-shell-theme-toggle__icon" data-theme-icon="halloween">
              <Icon name="palette" />
            </span>
          ) : null}
        </>
      }
    />
  );
}

export interface ShellLocaleOption {
  locale: string;
  /** BCP 47 language tag when the product locale id uses another vocabulary. */
  lang?: string;
  nativeName: string;
}

export interface ShellLocaleMenuProps extends HTMLAttributes<HTMLDivElement> {
  locales: readonly ShellLocaleOption[];
  currentLocale: string;
  label?: string;
  open?: boolean;
  /** Optional compact density for narrow mobile headers. */
  compact?: boolean;
  menuId?: string;
  triggerId?: string;
  onOpenChange?: (open: boolean, reason: ProductShellLocaleMenuChangeReason) => void;
  onLocaleChange?: (locale: string) => void;
}

export function ShellLocaleMenu({
  locales,
  currentLocale,
  // The one control whose job is to change language was the one that could not
  // say so in the reader's language. It needs no `locale` prop: `currentLocale`
  // already *is* the language this menu should speak, so a consumer who wires the
  // menu at all has already supplied the answer.
  label,
  open = false,
  compact = false,
  menuId,
  triggerId,
  onOpenChange,
  onLocaleChange,
  className,
  ...props
}: ShellLocaleMenuProps) {
  const shellLocale = useProductShellLocale(currentLocale);
  const current = locales.find((entry) => entry.locale === currentLocale) ?? (shellLocale ? undefined : locales[0]);
  const currentName = requiredText(current?.nativeName, currentLocale);
  const chrome = useShellChromeCopy(currentLocale);
  const resolvedLabel = label ?? chrome.language;
  const generatedMenuId = useId();
  const resolvedMenuId = menuId ?? generatedMenuId;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const requestOpenChange = useCallback((nextOpen: boolean, reason: ProductShellLocaleMenuChangeReason, focusTrigger = false) => {
    onOpenChange?.(nextOpen, reason);
    if (!nextOpen && focusTrigger) {
      triggerRef.current?.focus();
    }
  }, [onOpenChange]);

  useEffect(() => {
    if (!open) return undefined;
    const ownerDocument = rootRef.current?.ownerDocument ?? document;
    const handleMouseDown = (event: MouseEvent) => {
      const target = event.target instanceof Node ? event.target : null;
      if (target && !rootRef.current?.contains(target)) {
        requestOpenChange(false, "outside-pointer");
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      const focused = ownerDocument.activeElement;
      if (focused && focused !== ownerDocument.body && !rootRef.current?.contains(focused)) return;
      event.preventDefault();
      requestOpenChange(false, "escape", true);
    };
    ownerDocument.addEventListener("mousedown", handleMouseDown);
    // The locale list can sit inside the product account dialog. It owns the first Escape.
    ownerDocument.addEventListener("keydown", handleKeyDown, true);
    return () => {
      ownerDocument.removeEventListener("mousedown", handleMouseDown);
      ownerDocument.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [open, requestOpenChange]);

  const handleTriggerClick = () => {
    requestOpenChange(!open, "trigger");
  };

  const handleLocaleSelect = (locale: string) => {
    onLocaleChange?.(locale);
    requestOpenChange(false, "selection", true);
  };

  return (
    <div
      {...props}
      ref={rootRef}
      className={cx("tcrn-shell-locale-menu", compact && "tcrn-shell-locale-menu--compact", className)}
      data-shell-control="locale-menu"
      data-package-backed-shell-control="locale-menu"
      data-locale-control="native-name-menu"
      data-locale-menu-open={open ? "true" : "false"}
      data-locale-dismissal-contract="selection-outside-pointer-escape-focus-return"
      data-locale-semantic-api="onOpenChange-onLocaleChange"
    >
      <button
        ref={triggerRef}
        id={triggerId}
        className="tcrn-shell-locale-menu__trigger"
        type="button"
        onClick={handleTriggerClick}
        data-locale-menu-toggle
        aria-haspopup="listbox"
        aria-expanded={open ? "true" : "false"}
        aria-controls={resolvedMenuId}
        aria-label={resolvedLabel}
        title={resolvedLabel}
      >
        <Icon name="globe-2" />
        <span className="tcrn-shell-locale-menu__current" data-locale-current data-locale-current-name lang={current?.lang ?? shellLocale?.lang ?? current?.locale}>{currentName}</span>
        <Icon name="chevron-down" className="tcrn-shell-locale-menu__chevron" />
      </button>
      <div id={resolvedMenuId} className="tcrn-shell-locale-menu__panel" role="listbox" aria-label={resolvedLabel} data-locale-menu hidden={!open} aria-hidden={!open || undefined}>
        {locales.map((entry) => (
          <button key={entry.locale}
            className="tcrn-shell-locale-menu__option"
            type="button"
            role="option"
            disabled={!open}
            lang={entry.lang ?? (entry.locale === shellLocale?.locale ? shellLocale.lang : entry.locale)}
            onClick={() => handleLocaleSelect(entry.locale)}
            data-locale={entry.locale}
            data-locale-name={entry.nativeName}
            data-locale-option={entry.locale}
            data-locale-menu-option
            aria-current={entry.locale === currentLocale ? "true" : undefined}
            aria-selected={entry.locale === currentLocale ? "true" : "false"}
          >
            <span className="tcrn-shell-locale-menu__name">{entry.nativeName}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export interface ShellThemeMenuProps extends HTMLAttributes<HTMLDivElement>, ShellSeasonalThemeOptions {
  currentTheme: ShellThemeMode;
  locale?: TcrnLocale | string;
  label?: string;
  open?: boolean;
  defaultOpen?: boolean;
  menuId?: string;
  triggerId?: string;
  onOpenChange?: (open: boolean, reason: ProductShellLocaleMenuChangeReason) => void;
  onThemeChange?: (nextTheme: ShellThemeMode) => void;
}

/**
 * Dropdown selector for shell visual themes (light / dark and opted-in seasonal themes),
 * supporting both controlled (`open`/`onOpenChange`) and uncontrolled state.
 */
export function ShellThemeMenu({
  currentTheme,
  seasonalThemes,
  availableThemes,
  locale,
  label,
  open,
  defaultOpen = false,
  menuId,
  triggerId,
  onOpenChange,
  onThemeChange,
  className,
  ...props
}: ShellThemeMenuProps) {
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : ownOpen;
  const copy = useTcrnShellCopy(locale);
  const baseCopy = tcrnShellCopyFor(useInheritedLocale(locale));
  const resolvedLabel = label ?? copy.themeLabel ?? baseCopy.themeLabel ?? "Theme";
  const enabledThemes = resolveEnabledShellThemes({ seasonalThemes, availableThemes });
  const normalizedTheme = normalizeShellTheme(currentTheme, enabledThemes);
  const generatedMenuId = useId();
  const resolvedMenuId = menuId ?? generatedMenuId;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const labelForTheme = (mode: ShellThemeMode): string => {
    if (mode === "light") return copy.themeOptionLight ?? baseCopy.themeOptionLight ?? "Light";
    if (mode === "halloween") return copy.themeOptionHalloween ?? baseCopy.themeOptionHalloween ?? "Halloween";
    return copy.themeOptionDark ?? baseCopy.themeOptionDark ?? "Dark";
  };

  const iconName = normalizedTheme === "light" ? "sun" : normalizedTheme === "halloween" ? "palette" : "moon";

  const requestOpenChange = useCallback(
    (nextOpen: boolean, reason: ProductShellLocaleMenuChangeReason, focusTrigger = false) => {
      if (!isControlled) setOwnOpen(nextOpen);
      onOpenChange?.(nextOpen, reason);
      if (!nextOpen && focusTrigger) {
        triggerRef.current?.focus();
      }
    },
    [isControlled, onOpenChange]
  );

  useEffect(() => {
    if (!isOpen) return undefined;
    const ownerDocument = rootRef.current?.ownerDocument ?? document;
    const handleMouseDown = (event: MouseEvent) => {
      const target = event.target instanceof Node ? event.target : null;
      if (target && !rootRef.current?.contains(target)) {
        requestOpenChange(false, "outside-pointer");
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      const focused = ownerDocument.activeElement;
      if (focused && focused !== ownerDocument.body && !rootRef.current?.contains(focused)) return;
      event.preventDefault();
      requestOpenChange(false, "escape", true);
    };
    ownerDocument.addEventListener("mousedown", handleMouseDown);
    ownerDocument.addEventListener("keydown", handleKeyDown, true);
    return () => {
      ownerDocument.removeEventListener("mousedown", handleMouseDown);
      ownerDocument.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [isOpen, requestOpenChange]);

  const handleThemeSelect = (mode: ShellThemeMode) => {
    if (mode !== normalizedTheme) {
      onThemeChange?.(mode);
    }
    requestOpenChange(false, "selection", true);
  };

  return (
    <div
      {...props}
      ref={rootRef}
      className={cx("tcrn-shell-theme-menu", className)}
      data-shell-control="theme-menu"
      data-theme-menu-open={isOpen ? "true" : "false"}
      data-current-theme={normalizedTheme}
    >
      <button
        ref={triggerRef}
        id={triggerId}
        className="tcrn-shell-theme-menu__trigger"
        type="button"
        onClick={() => requestOpenChange(!isOpen, "trigger")}
        data-theme-menu-toggle
        aria-haspopup="listbox"
        aria-expanded={isOpen ? "true" : "false"}
        aria-controls={resolvedMenuId}
        aria-label={resolvedLabel}
        title={resolvedLabel}
      >
        <Icon name={iconName} />
        <span className="tcrn-shell-theme-menu__current" data-theme-current="">{labelForTheme(normalizedTheme)}</span>
        <Icon name="chevron-down" className="tcrn-shell-theme-menu__chevron" />
      </button>
      <div
        id={resolvedMenuId}
        className="tcrn-shell-theme-menu__panel"
        role="listbox"
        aria-label={resolvedLabel}
        data-theme-menu=""
        hidden={!isOpen}
        aria-hidden={!isOpen || undefined}
      >
        {enabledThemes.map((mode) => (
          <button
            key={mode}
            className="tcrn-shell-theme-menu__option"
            type="button"
            role="option"
            disabled={!isOpen}
            onClick={() => handleThemeSelect(mode)}
            data-theme-option={mode}
            data-theme-menu-option=""
            aria-current={mode === normalizedTheme ? "true" : undefined}
            aria-selected={mode === normalizedTheme ? "true" : "false"}
          >
            <span className="tcrn-shell-theme-menu__name">{labelForTheme(mode)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export interface SideNavCollapseButtonProps extends Omit<IconButtonProps, "ariaLabel" | "icon" | "iconName" | "children"> {
  collapsed: boolean;
  controls: string;
  expandedLabel?: string;
  collapsedLabel?: string;
  /** Which language the two built-in labels are said in; defaults to the page's own. */
  locale?: TcrnLocale | string;
  disabledReason?: string;
  persistedKey?: string;
  onCollapsedChange?: (collapsed: boolean) => void;
}

/**
 * @deprecated Since 4.0.0 (TCRN-DS-SUB-125): there is no side rail left to collapse; the full menu
 * opens from ProductShell's brand button. Its visual rules are outside the published stylesheet; removed in 4.1.
 */
export function SideNavCollapseButton({
  collapsed,
  controls,
  expandedLabel,
  collapsedLabel,
  locale,
  disabledReason,
  persistedKey,
  onCollapsedChange,
  className,
  onClick,
  onKeyDown,
  ...props
}: SideNavCollapseButtonProps) {
  const disabled = props.disabled ?? Boolean(disabledReason);
  // Icon-only, like the theme toggle: the label is the whole accessible name.
  const chrome = useShellChromeCopy(locale);
  const label = disabledReason
    ?? (collapsed ? collapsedLabel ?? chrome.expandSideNav : expandedLabel ?? chrome.collapseSideNav);
  const handleClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!disabled && !event.defaultPrevented) {
      onCollapsedChange?.(!collapsed);
    }
  };
  const handleKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    if (disabled || event.defaultPrevented) {
      return;
    }
    if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
      event.preventDefault();
      onCollapsedChange?.(!collapsed);
    }
  };

  return (
    <IconButton
      {...props}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      disabled={disabled}
      disabledReason={disabledReason}
      aria-disabled={disabled ? true : undefined}
      ariaLabel={label}
      title={label}
      aria-controls={controls}
      aria-expanded={collapsed ? "false" : "true"}
      className={cx("tcrn-shell-side-nav-toggle", className)}
      data-shell-control="side-nav-collapse"
      data-package-backed-shell-control="side-nav-collapse"
      data-side-nav-toggle="true"
      data-side-nav-collapsed={String(collapsed)}
      data-side-nav-action={disabled ? "disabled" : "toggle"}
      data-side-nav-keyboard-activation="enter-space"
      data-side-nav-disabled-reason={disabledReason}
      data-side-nav-persisted-key={persistedKey}
      data-side-nav-semantic-api="onCollapsedChange"
      icon={
        <>
          <span className="tcrn-shell-side-nav-toggle__icon" data-side-nav-icon="collapse">
            <Icon name="chevron-left" />
          </span>
          <span className="tcrn-shell-side-nav-toggle__icon" data-side-nav-icon="expand">
            <Icon name="chevron-right" />
          </span>
        </>
      }
    />
  );
}

export interface MobileNavToggleProps extends Omit<IconButtonProps, "ariaLabel" | "icon" | "iconName" | "children"> {
  expanded: boolean;
  controls: string;
  /** Which language the two built-in labels are said in; defaults to the page's own. */
  locale?: TcrnLocale | string;
  onExpandedChange?: (expanded: boolean) => void;
}

/**
 * Show or hide the navigation, below the mobile breakpoint only.
 *
 * A separate control from `SideNavCollapseButton` on purpose. That one narrows
 * the desktop rail to icons and stays hidden here, because a width collapse in
 * a full-width stacked layout is a control that does nothing — which the
 * responsive standard forbids. This one shows and hides the navigation itself,
 * which is a different question, and the one nobody had answered: the shell had
 * two destinations when the rail's mobile policy was written and has eleven now,
 * so "no width-collapse affordance" had quietly come to mean "no way to put the
 * navigation away at all".
 *
 * The glyph is a menu, not a chevron pair: a chevron says a thing will move, and
 * on this viewport the navigation appears and disappears.
 *
 * @deprecated Since 4.0.0 (TCRN-DS-SUB-125): on a phone ProductShell's brand button opens the full
 * menu as a Sheet, so there is no separate navigation toggle. Its rules moved to
 * the published stylesheet; removed in 4.1.
 */
export function MobileNavToggle({
  expanded,
  controls,
  locale,
  onExpandedChange,
  className,
  onClick,
  ...props
}: MobileNavToggleProps) {
  // Icon-only, so this label is the whole accessible name.
  const chrome = useShellChromeCopy(locale);
  const label = expanded ? chrome.hideNavigation : chrome.showNavigation;
  const handleClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented) onExpandedChange?.(!expanded);
  };
  return (
    <IconButton
      {...props}
      onClick={handleClick}
      ariaLabel={label}
      title={label}
      aria-controls={controls}
      aria-expanded={expanded ? "true" : "false"}
      className={cx("tcrn-shell-mobile-nav-toggle", className)}
      data-shell-control="mobile-nav-toggle"
      data-package-backed-shell-control="mobile-nav-toggle"
      data-mobile-nav-toggle="true"
      data-mobile-nav-expanded={String(expanded)}
      data-mobile-nav-semantic-api="onExpandedChange"
      icon={<Icon name="menu" />}
    />
  );
}

export interface ProductLauncherProps {
  items: NavItem[];
  /**
   * Which language the built-in nav label is said in; defaults to the page's own.
   *
   * These five navs render only their items, so the label is the entire name
   * their landmark has — and it was a literal in the JSX with no prop behind it,
   * so a localized consumer could not override it either.
   */
  locale?: TcrnLocale | string;
}

function LauncherItems({ items }: ProductLauncherProps) {
  return (
    <>
      {items.map((item) => (
        <button key={item.id} type="button" aria-current={item.selected ? "page" : undefined} data-selected={item.selected ? "true" : undefined}>
          {item.label}
        </button>
      ))}
    </>
  );
}

/**
 * @deprecated Since 4.0.0 (TCRN-DS-SUB-125): products are switched from the avatar menu; pass
 * ProductShell its products. Its visual rules are outside the published stylesheet; removed in 4.1.
 */
export function ProductLauncher({ items, locale }: ProductLauncherProps) {
  const chrome = useShellChromeCopy(locale);
  return (
    <nav className="tcrn-product-launcher" aria-label={chrome.productLauncher}>
      <LauncherItems items={items} />
    </nav>
  );
}

/**
 * @deprecated Since 4.0.0 (TCRN-DS-SUB-125): products are switched from the avatar menu; pass
 * ProductShell its products. Its visual rules are outside the published stylesheet; removed in 4.1.
 */
export function ProductSwitcher({ items, locale }: ProductLauncherProps) {
  const chrome = useShellChromeCopy(locale);
  return (
    <nav className="tcrn-product-switcher" aria-label={chrome.productSwitcher}>
      <LauncherItems items={items} />
    </nav>
  );
}

/**
 * One crumb. `NavItem` plus the ancestor's address.
 *
 * Breadcrumb takes its own item type rather than gaining an `href` on the shared
 * `NavItem`: five other components read that type (ProductLauncher,
 * ProductSwitcher, ModuleTabs, SectionTabs, SegmentedNav) and none of them wants
 * a link. Widening the shared type to fix one component would have offered an
 * href on five surfaces that ignore it, which is a worse contract than a
 * slightly larger type surface.
 */
export interface BreadcrumbItem extends NavItem {
  /**
   * Where this ancestor lives. Omit for the current page — the last crumb is
   * where the reader already is, so a link to it is a link to nowhere.
   */
  href?: string;
}

// The separator chevron is the shell.crumb-icon token, 11 on the board (TCRN-DS-SUB-156). Icon
// takes its size as a number, so the number is read from the token table rather than restated
// here: a token change moves every trail's separator with it.
function breadcrumbSeparatorPixels(): number {
  const token = tcrnTokens.find((entry) => entry.variable === "--tcrn-shell-crumb-icon");
  const pixels = token && /^\d+(?:\.\d+)?px$/.test(token.value) ? Number.parseFloat(token.value) : Number.NaN;
  if (!Number.isFinite(pixels)) {
    throw new Error("Breadcrumb: --tcrn-shell-crumb-icon is missing from @tcrn/ui-tokens or is not a pixel length.");
  }
  return pixels;
}

const breadcrumbSeparatorSize = breadcrumbSeparatorPixels();

export interface BreadcrumbProps {
  items: readonly BreadcrumbItem[];
  /** Accessible name for the trail. Omit it and the reader's language is used. */
  label?: string;
  /** Which language the built-in label is said in; defaults to the page's own. */
  locale?: TcrnLocale | string;
}

/**
 * The ancestor trail, and the product's way back. It is also the page header's first row:
 * PageHeader renders this component for its trail (TCRN-DS-SUB-124, STORY-143 GWT4; 07b board
 * .ts-crumbs and section D row 面包屑), so there is one trail in the system, not two.
 *
 * Every crumb used to render as an inert `<span>`, which made the component
 * decorative: it told you where you were and offered no way to leave. A
 * consumer reported that the only way back from a drilled-down page was the
 * browser's own back button — true of every page in their product, because this
 * was the component they were using for the job.
 *
 * A crumb with an `href` is a link. The current page is inert, which is the point:
 * `aria-current="page"` plus no link is what tells a screen-reader user which end
 * of the trail they are standing on. It is set as a `b` in the ink and weight of the
 * board's current crumb.
 *
 * The trail stays on one line at every width: the separators (the board's 11 chevron, the
 * shell.crumb-icon token) keep their size, a crumb that does not fit gives way and ends in an
 * ellipsis, and every crumb carries its label as a title.
 */
export function Breadcrumb({ items, label, locale }: BreadcrumbProps) {
  const chrome = useShellChromeCopy(locale);
  return (
    <nav className="tcrn-breadcrumb" aria-label={label ?? chrome.breadcrumb}>
      {items.map((item, index) => (
        <span key={item.id} className="tcrn-breadcrumb__item">
          {index > 0 ? <Icon name="chevron-right" size={breadcrumbSeparatorSize} className="tcrn-breadcrumb__separator" /> : null}
          {item.selected ? (
            <b className="tcrn-breadcrumb__crumb" title={item.label} aria-current="page">{item.label}</b>
          ) : item.href ? (
            <a className="tcrn-breadcrumb__crumb" href={item.href} title={item.label}>{item.label}</a>
          ) : (
            <span className="tcrn-breadcrumb__crumb" title={item.label}>{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

/**
 * The Tabs family (TCRN-DS-SUB-124, STORY-143 GWT2). Five tab-shaped forms grew up
 * separately — this component, ModuleTabs, SectionTabs, SegmentedNav and ViewTabs — and
 * said "selected" three different ways (a bottom edge here, a track fill there, a fill
 * without weight elsewhere). They are now one block, `tcrn-tabs`, in three variants:
 *
 * - `tcrn-tabs--panel`: this component, the ARIA tab pattern that swaps a panel;
 * - `tcrn-tabs--nav`: ModuleTabs, SectionTabs and ViewTabs, navigation between pages or
 *   views (`aria-current`);
 * - `tcrn-tabs--segmented`: SegmentedNav, a few stable peer views.
 *
 * Every variant renders the same tab, `tcrn-tabs__tab` with its label in
 * `tcrn-tabs__label`, marks the chosen one with `data-selected="true"` and says so one
 * way: the shared ink wash (day 6% / night 7%) and the strong weight, nothing added on top. The old names stay
 * exported as the family's variant exports, and their old root class stays on the root
 * through 4.0.x as a hook without rules.
 */
export type TabsVariant = "panel" | "nav" | "segmented";

/**
 * The ARIA tab pattern, with the keyboard behaviour that makes it one.
 *
 * The nav variants below render buttons or links with `aria-current`, which is correct
 * for navigation that changes the page. A tab does not change the page: it swaps a
 * panel, and the contract for that is `role="tablist"` / `role="tab"` /
 * `role="tabpanel"` plus `aria-controls` and `aria-selected`. Announcing "2 of 4
 * selected" instead of "link, current page" is the whole difference to a screen reader.
 *
 * The keyboard half is what hand-rolled tabs drop. Arrow keys move between tabs,
 * Home and End jump to the ends, and only the selected tab is in the tab order —
 * `tabIndex={-1}` on the rest. Without that, tabbing through a four-tab strip
 * costs four stops before reaching the content the tabs exist to reveal.
 *
 * Tabs switch panels on one page; they do not navigate between pages (SegmentedNav,
 * ProductShell and links do). A strip wider than its parent scrolls sideways inside
 * its own box instead of widening the page, and keeps the selected or focused tab in
 * view there (TCRN-DS-STORY-191).
 */
export interface TabItem {
  id: string;
  label: ReactNode;
  /** A short count or status after the label, such as the rows in its panel; rendered only when not empty. */
  badge?: ReactNode;
  disabled?: boolean;
  /**
   * Why a disabled tab is unavailable: it follows the label in the tab's title and is the tab's
   * accessible description, as on Button. Prefer keeping the tab enabled and saying why in its panel.
   */
  disabledReason?: string;
}

export interface TabsProps {
  items: TabItem[];
  /** The `id` of the selected tab. */
  selectedId: string;
  onSelect: (id: string) => void;
  /** Accessible name for the tab strip. */
  label: string;
  /** Rendered inside the panel for the selected tab. */
  children?: ReactNode;
}

export function Tabs({ items, selectedId, onSelect, label, children }: TabsProps) {
  const instanceId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const panelId = `${instanceId}-tabpanel`;
  const tabIdOf = (id: string) => `${instanceId}-tab-${id}`;
  const tabOf = (id: string) => Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>('button[role="tab"]') ?? []).find(button=>button.dataset.tabId===id);
  const activate = (id: string) => {
    onSelect(id);
    tabOf(id)?.focus();
  };
  // A strip wider than its parent scrolls inside its own box. The selected tab, and a tab that
  // takes focus, move into view there, past the inset that keeps the focus ring and underline
  // visible; the page itself is not scrolled.
  const reveal = (tab: HTMLElement | null | undefined) => {
    const scroller = scrollerRef.current;
    if (!tab || !scroller) return;
    const box = scroller.getBoundingClientRect();
    const target = tab.getBoundingClientRect();
    const style = getComputedStyle(scroller);
    const start = box.left + (parseFloat(style.paddingLeft) || 0);
    const end = box.right - (parseFloat(style.paddingRight) || 0);
    const delta = target.left < start || target.width > end - start ? target.left - start : target.right > end ? target.right - end : 0;
    if (delta !== 0) scroller.scrollLeft += delta;
  };
  useEffect(() => {
    reveal(tabOf(selectedId));
    const list = listRef.current, scroller = scrollerRef.current;
    if (!list || !scroller || typeof ResizeObserver === "undefined") return;
    // The strip and its tabs change size late, as web fonts swap in or the parent resizes: the
    // selected tab stays in view.
    const observer = new ResizeObserver(() => reveal(tabOf(selectedId)));
    observer.observe(list);
    observer.observe(scroller);
    return () => observer.disconnect();
  }, [selectedId]);
  const enabled = items.filter((item) => !item.disabled);
  // When selectedId names no enabled tab, the first enabled one keeps the strip's single Tab
  // stop; the selection stays as given.
  const stopId = enabled.some((item) => item.id === selectedId) ? selectedId : enabled[0]?.id;
  const reasonOf = (item: TabItem) => (item.disabled ? item.disabledReason?.trim() || undefined : undefined);
  const move = (delta: number) => {
    if (enabled.length === 0) return;
    const at = enabled.findIndex((item) => item.id === selectedId);
    // Wrapping is the documented behaviour: a reader holding ArrowRight expects to
    // come round rather than to stop at a wall with no feedback.
    const next = enabled[(((at < 0 ? 0 : at) + delta) % enabled.length + enabled.length) % enabled.length];
    if (next) activate(next.id);
  };
  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") { event.preventDefault(); move(1); }
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") { event.preventDefault(); move(-1); }
    else if (event.key === "Home") { event.preventDefault(); if (enabled[0]) activate(enabled[0].id); }
    else if (event.key === "End") { event.preventDefault(); const last = enabled[enabled.length - 1]; if (last) activate(last.id); }
  };
  return (
    <div className="tcrn-tabs tcrn-tabs--panel" data-tabs="true">
      <div className="tcrn-tabs__scroller" ref={scrollerRef}>
        <div className="tcrn-tabs__list" ref={listRef} role="tablist" aria-label={label} onKeyDown={onKeyDown}>
          {items.map((item) => {
            const selected = item.id === selectedId;
            const reason = reasonOf(item);
            const text = typeof item.label === "string" ? item.label : undefined;
            return (
              <button key={item.id} type="button"
                id={tabIdOf(item.id)}
                data-tab-id={item.id}
                role="tab"
                className="tcrn-tabs__tab"
                data-selected={selected ? "true" : undefined}
                aria-selected={selected}
                aria-controls={panelId}
                aria-describedby={reason ? `${tabIdOf(item.id)}-reason` : undefined}
                disabled={item.disabled}
                tabIndex={item.id === stopId ? 0 : -1}
                title={reason ? (text ? `${text} — ${reason}` : reason) : text}
                onClick={() => onSelect(item.id)}
                onFocus={(event) => reveal(event.currentTarget)}
              >
                <span className="tcrn-tabs__label">{item.label}</span>
                {item.badge !== undefined && item.badge !== null && item.badge !== "" ? (
                  <span className="tcrn-tabs__badge">{item.badge}</span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
      {items.map((item) => {
        const reason = reasonOf(item);
        // Outside the tablist, which owns only tabs; a hidden element still gives its text as a description.
        return reason ? <span key={item.id} id={`${tabIdOf(item.id)}-reason`} hidden>{reason}</span> : null;
      })}
      <div className="tcrn-tabs__panel" role="tabpanel" id={panelId}
        aria-labelledby={items.some((item) => item.id === selectedId) ? tabIdOf(selectedId) : undefined} tabIndex={0}>
        {children}
      </div>
    </div>
  );
}

/** The Tabs family's nav variant for a module's sections (root hook `tcrn-module-tabs` through 4.0.x). */
export function ModuleTabs({ items, locale, label, onSelect }: SelectableNavProps) {
  const chrome = useShellChromeCopy(locale);
  return <TabList items={items} label={label ?? chrome.moduleSections} onSelect={onSelect} variant="nav" legacyClassName="tcrn-module-tabs" />;
}

/** The Tabs family's nav variant for a page's sections (root hook `tcrn-section-tabs` through 4.0.x). */
export function SectionTabs({ items, locale, label, onSelect }: SelectableNavProps) {
  const chrome = useShellChromeCopy(locale);
  return <TabList items={items} label={label ?? chrome.sectionNavigation} onSelect={onSelect} variant="nav" legacyClassName="tcrn-section-tabs" />;
}

/** The Tabs family's segmented variant (root hook `tcrn-segmented-nav` through 4.0.x). */
export function SegmentedNav({ items, locale, label, onSelect }: SelectableNavProps) {
  const chrome = useShellChromeCopy(locale);
  return <TabList items={items} label={label ?? chrome.sectionNavigation} onSelect={onSelect} variant="segmented" legacyClassName="tcrn-segmented-nav" />;
}

/**
 * The five navs above share `ProductLauncherProps`, and only three of them
 * select anything — so the handler goes on its own type rather than the shared
 * one, the same call Breadcrumb made when it needed an href. Widening the shared
 * type would offer an `onSelect` to ProductLauncher and ProductSwitcher, which
 * do not select.
 */
export interface SelectableNavProps extends ProductLauncherProps {
  /** Optional accessible name for a local navigation instance. */
  label?: string;
  /** Called with the item's `id`. Omit for a nav the consumer wires another way. */
  onSelect?: (id: string) => void;
}

interface TabListProps {
  items: NavItem[];
  label: string;
  onSelect?: (id: string) => void;
  variant: Exclude<TabsVariant, "panel">;
  legacyClassName: string;
}

function TabList({ items, label, onSelect, variant, legacyClassName }: TabListProps) {
  return (
    <nav className={cx("tcrn-tabs", `tcrn-tabs--${variant}`, legacyClassName)} aria-label={label} data-tab-semantics="segmented-navigation">
      {items.map((item) => (
        <button key={item.id} type="button"
          className="tcrn-tabs__tab"
          title={item.label}
          aria-current={item.selected ? "page" : undefined}
          data-selected={item.selected ? "true" : undefined}
          onClick={onSelect ? () => onSelect(item.id) : undefined}
        >
          {item.icon ? <span className="tcrn-tabs__icon" aria-hidden="true">{item.icon}</span> : null}
          <span className="tcrn-tabs__label">{item.label}</span>
          {item.badge !== undefined && item.badge !== null && item.badge !== "" ? (
            <span className="tcrn-tabs__badge">{item.badge}</span>
          ) : null}
        </button>
      ))}
    </nav>
  );
}

export interface SideNavProps extends HTMLAttributes<HTMLElement> {
  label: string;
  children: ReactNode;
}

/**
 * @deprecated Since 4.0.0 (TCRN-DS-SUB-125): the top-band shell has no resident side rail. Give
 * ProductShell the navigation as its menu model (navGroups); NavGroup and NavItem rows render in the
 * full menu and the drop-downs. Its visual rules are outside the published stylesheet; removed in 4.1.
 */
export function SideNav({ label, className, children, ...props }: SideNavProps) {
  return (
    <nav {...props} aria-label={label} className={cx("tcrn-side-nav", className)} data-navigation-primitive="side-nav">
      {children}
    </nav>
  );
}

/**
 * The pin of a NavItem or NavGroup row (TCRN-DS-SUB-123, MIN-20261013-SHELL D6: the pin
 * replaces draft one's star). Pinning puts the row's destination or group in the top band.
 *
 * Both components take the same three props and render the pin only when
 * `onPinnedChange` is given, so a row that cannot be pinned keeps its markup. A pinnable
 * row keeps a 24 slot (the shell pin-button token) whether the pin shows or not: the pin
 * is shown with opacity (row hover, focus inside the row, or pinned), never with display,
 * so the row's text box is the same width at rest and on hover.
 */
export interface NavPinProps {
  /** Whether the row is pinned to the top band; the pin's aria-pressed. */
  pinned?: boolean;
  /** Called with the requested state when the pin is pressed. Without it there is no pin. */
  onPinnedChange?: (pinned: boolean) => void;
  /**
   * The row's name inside the pin's accessible name ("Pin to top bar: {pinLabel}").
   * Defaults to the group label, or to the item's text when its children are a string;
   * give it when a NavItem's children are not plain text.
   */
  pinLabel?: string;
}

interface NavPinButtonProps {
  pinned: boolean;
  label: string;
  locale?: TcrnLocale | string;
  onPinnedChange: (pinned: boolean) => void;
}

function NavPinButton({ pinned, label, locale, onPinnedChange }: NavPinButtonProps) {
  const chrome = useShellChromeCopy(locale);
  return (
    <button
      type="button"
      className="tcrn-nav-pin"
      aria-pressed={pinned}
      aria-label={pinned ? chrome.unpinFromStrip(label) : chrome.pinToStrip(label)}
      data-pin-button=""
      data-navigation-primitive="nav-pin"
      onClick={() => onPinnedChange(!pinned)}
    >
      <Icon name="pin" />
    </button>
  );
}

function navItemText(children: ReactNode): string | undefined {
  return typeof children === "string" || typeof children === "number" ? String(children) : undefined;
}

/**
 * The words of a label's content: its text, or the text inside its markup (elements' children, in
 * order, white space collapsed), so a label written as markup still has a title; undefined when
 * the content holds no text.
 */
function navItemLabelText(children: ReactNode): string | undefined {
  const parts: string[] = [];
  const collect = (node: ReactNode): void => {
    if (typeof node === "string" || typeof node === "number") parts.push(String(node));
    else if (Array.isArray(node)) for (const child of node) collect(child);
    else if (isValidElement<{ children?: ReactNode }>(node)) collect(node.props.children);
  };
  collect(children);
  const text = parts.join("").replace(/\s+/g, " ").trim();
  return text || undefined;
}

export interface NavGroupProps extends HTMLAttributes<HTMLDivElement>, NavPinProps {
  label: string;
  selected?: boolean;
  /** Which language the built-in pin name is said in; defaults to the page's own. */
  locale?: TcrnLocale | string;
  /**
   * What the group holds, said to a screen reader with its title row (aria-describedby to a
   * .tcrn-sr-only element after the row); nothing is drawn, and without it the markup is unchanged
   * (TCRN-DS-SUB-147).
   */
  description?: string;
  children: ReactNode;
}

/**
 * A titled group of nav items whose first child is the title row (.tcrn-nav-group__label). Props
 * it does not name — the C-5 hooks data-shell-group and data-shell-col among them — land on the
 * group element, so the group hook sits on the column whose own child is the title row, which is
 * where the shell gates read the group's title (TCRN-DS-SUB-152).
 */
export function NavGroup({ label, selected = false, pinned = false, onPinnedChange, pinLabel, locale, description, className, children, ...props }: NavGroupProps) {
  const titleRow = (describedBy?: string) =>
    onPinnedChange ? (
      <div className="tcrn-nav-group__label" data-nav-pinnable="true" aria-describedby={describedBy}>
        <span className="tcrn-nav-group__label-text" title={label}>
          {label}
        </span>
        <NavPinButton pinned={pinned} label={pinLabel ?? label} locale={locale} onPinnedChange={onPinnedChange} />
      </div>
    ) : (
      // The title row is one line that ends in an ellipsis when it is too long, so its text
      // carries the whole label as its title (C7; TCRN-DS-SUB-154).
      <div className="tcrn-nav-group__label" aria-describedby={describedBy}>
        <span className="tcrn-nav-group__label-text" title={label}>
          {label}
        </span>
      </div>
    );
  const trimmedDescription = description?.trim();
  return (
    <div
      {...props}
      className={cx("tcrn-nav-group", className)}
      data-selected={selected ? "true" : undefined}
      data-navigation-primitive="nav-group"
    >
      {trimmedDescription ? <NavDescribed description={trimmedDescription} render={titleRow} /> : titleRow()}
      <div className="tcrn-nav-group__items">{children}</div>
    </div>
  );
}

/**
 * A row and its description: the row (rendered by `render` with the description's id for its
 * aria-describedby) and, after it, the description in a .tcrn-sr-only element, which draws nothing.
 * Only a described row renders this, so an id is made only where one is needed.
 */
function NavDescribed({ description, render }: { description: string; render: (descriptionId: string) => ReactNode }) {
  const descriptionId = useId();
  return (
    <>
      {render(descriptionId)}
      <span id={descriptionId} className="tcrn-sr-only">
        {description}
      </span>
    </>
  );
}

const navExternalIconSize = (() => {
  const token = tcrnTokens.find((candidate) => candidate.variable === "--tcrn-shell-chevron");
  const pixels = token && /^\d+(?:\.\d+)?px$/.test(token.value) ? Number.parseFloat(token.value) : 12;
  return Number.isFinite(pixels) ? pixels : 12;
})();

export interface NavItemProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children">, NavPinProps {
  selected?: boolean;
  disabled?: boolean;
  disabledReason?: string;
  /** External/secondary window link indicator and target attributes (STORY-157). */
  external?: boolean;
  /** Which language the built-in disabled reason and pin name are said in; defaults to the page's own. */
  locale?: TcrnLocale | string;
  iconName?: IconName;
  /** Data-owned nesting depth used to derive the item's visual inset. */
  depth?: number;
  children: ReactNode;
}

export function NavItem({
  selected = false,
  disabled = false,
  disabledReason,
  external = false,
  locale,
  iconName,
  depth = 0,
  pinned = false,
  onPinnedChange,
  pinLabel,
  className,
  style,
  children,
  href = "#",
  onClick,
  ...props
}: NavItemProps) {
  // Rendered visibly, in the `title`, and as the item's description — so when it
  // falls back it says one English sentence in three places at once.
  const chrome = useShellChromeCopy(locale);
  const normalizedReason = disabled ? requiredText(disabledReason, chrome.navItemUnavailable) : undefined;
  const disabledReasonId = useId();
  const ariaDescribedBy = mergeIds(props["aria-describedby"], normalizedReason ? disabledReasonId : undefined);
  const resolvedDepth = Number.isInteger(depth) && depth >= 0 ? depth : 0;
  const navStyle = { ...style, "--tcrn-nav-item-depth": resolvedDepth } as CSSProperties;
  // Every item's label is one line that ends in an ellipsis (base.css.ts), so whenever it holds
  // text it carries that text as its title, pinnable or not, in the full menu or out of it: the
  // label's own words, or the title the row was given when the label holds none (C7;
  // TCRN-DS-SUB-154, TCRN-DS-SUB-192).
  const labelTitle = navItemLabelText(children) ?? (typeof props.title === "string" && props.title.trim() ? props.title : undefined);
  // The row's guide-column hooks (C-5; TCRN-DS-SUB-152): the icon says where the guide column's
  // icon starts (data-guide="prail") and the label where its text starts (data-text="prail"), so
  // the shell gates read the 16 / 48 guide column and the row text off the part itself.
  const link = (
    <a
      {...props}
      href={disabled ? undefined : href}
      target={!disabled && external ? (props.target ?? "_blank") : props.target}
      rel={!disabled && external ? (props.rel ?? "noopener noreferrer") : props.rel}
      aria-current={selected ? "page" : undefined}
      aria-disabled={disabled ? true : undefined}
      aria-describedby={ariaDescribedBy}
      data-selected={selected ? "true" : undefined}
      data-external={external ? "true" : undefined}
      data-disabled-reason={normalizedReason}
      tabIndex={disabled ? -1 : props.tabIndex}
      title={normalizedReason ?? props.title}
      onClick={(event) => {
        if (disabled) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
      className={cx("tcrn-nav-item", className)}
      style={navStyle}
      data-navigation-primitive="nav-item"
      data-nav-item-has-icon={iconName ? "true" : "false"}
      data-nav-depth={resolvedDepth}
    >
      {iconName ? <Icon name={iconName} data-guide="prail" /> : null}
      <span className="tcrn-nav-item__content">
        <span className="tcrn-nav-item__label" title={labelTitle} data-text="prail">
          {children}
          {external ? <Icon name="external-link" size={navExternalIconSize} className="tcrn-nav-item__external" /> : null}
        </span>
        {normalizedReason ? (
          <span id={disabledReasonId} className="tcrn-nav-item__disabled-reason">
            {normalizedReason}
          </span>
        ) : null}
      </span>
    </a>
  );
  if (!onPinnedChange) return link;
  // A link cannot hold a button, so a pinnable item is a row of two siblings: the link and
  // its pin. The row paints the item's fill and ink, so hovering the pin keeps the row lit.
  const pinName = pinLabel ?? navItemText(children) ?? props["aria-label"] ?? "";
  return (
    <div
      className="tcrn-nav-item-row"
      data-navigation-primitive="nav-item-row"
      data-nav-pinnable="true"
      data-selected={selected ? "true" : undefined}
    >
      {link}
      <NavPinButton pinned={pinned} label={pinName} locale={locale} onPinnedChange={onPinnedChange} />
    </div>
  );
}

export interface SkipLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  children: ReactNode;
}

export function SkipLink({ href = "#content", className, children, ...props }: SkipLinkProps) {
  return (
    <a {...props} href={href} className={cx("tcrn-skip-link", className)}>
      {children}
    </a>
  );
}

export interface ProductShellSearchResult {
  id: string;
  title: string;
  titleKey?: string;
  meta?: string;
  metaKey?: string;
  href: string;
  selected?: boolean;
}

export interface ProductShellSearchProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "results"> {
  label?: string;
  placeholder?: string;
  /** Which language the four built-in strings are said in; defaults to the page's own. */
  locale?: TcrnLocale | string;
  shortcut?: SearchInputProps["shortcut"];
  query?: string;
  expanded?: boolean;
  results?: readonly ProductShellSearchResult[];
  resultsLabel?: string;
  emptyLabel?: string;
  onQueryChange?: (query: string) => void;
  onExpandedChange?: (expanded: boolean, reason: ProductShellSearchExpandedChangeReason) => void;
  onDismiss?: (reason: ProductShellSearchDismissReason) => void;
  onResultActivate?: (result: ProductShellSearchResult, event: ReactMouseEvent<HTMLAnchorElement>) => void;
  inputProps?: Omit<SearchInputProps, "type" | "placeholder" | "shortcut" | "value" | "defaultValue" | "onChange" | "onInput" | "onFocus" | "onBlur" | "onKeyDown">;
  "data-product-shell-search-label-key"?: string;
  "data-product-shell-search-results-label-key"?: string;
  "data-product-shell-search-empty-label-key"?: string;
}

export function ProductShellSearch({
  label,
  placeholder,
  locale,
  shortcut = "auto",
  query = "",
  expanded = false,
  results = [],
  resultsLabel,
  emptyLabel,
  onQueryChange,
  onExpandedChange,
  onDismiss,
  onResultActivate,
  inputProps,
  className,
  ...props
}: ProductShellSearchProps) {
  const resultsId = useId();
  const emptyId = `${resultsId}-empty`;
  const rootRef = useRef<HTMLDivElement>(null);
  const isExpanded = expanded;
  const hasResults = results.length > 0;
  // The placeholder and the empty-state line are the two visible ones here; the
  // other two are the names a screen-reader user hears for the field and its
  // result list.
  const chrome = useShellChromeCopy(locale);
  const resolvedLabel = label ?? chrome.searchShell;
  const resolvedPlaceholder = placeholder ?? chrome.searchPlaceholder;
  const resolvedResultsLabel = resultsLabel ?? chrome.searchResults;
  const resolvedEmptyLabel = emptyLabel ?? chrome.searchEmpty;

  const requestExpandedChange = useCallback((nextExpanded: boolean, reason: ProductShellSearchExpandedChangeReason) => {
    onExpandedChange?.(nextExpanded, reason);
  }, [onExpandedChange]);

  const dismissSearch = useCallback((reason: ProductShellSearchDismissReason) => {
    requestExpandedChange(false, reason);
    onDismiss?.(reason);
  }, [onDismiss, requestExpandedChange]);

  useEffect(() => {
    if (!isExpanded) return undefined;
    const ownerDocument = rootRef.current?.ownerDocument ?? document;
    const handleMouseDown = (event: MouseEvent) => {
      const target = event.target instanceof Node ? event.target : null;
      if (target && !rootRef.current?.contains(target)) {
        dismissSearch("outside-pointer");
      }
    };
    ownerDocument.addEventListener("mousedown", handleMouseDown);
    return () => {
      ownerDocument.removeEventListener("mousedown", handleMouseDown);
    };
  }, [dismissSearch, isExpanded]);

  const handleFocus = () => {
    requestExpandedChange(true, "focus");
  };

  const handleInput = (event: FormEvent<HTMLInputElement>) => {
    onQueryChange?.(event.currentTarget.value);
    requestExpandedChange(true, "input");
  };

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    const nextTarget = event.relatedTarget instanceof Node ? event.relatedTarget : null;
    if (!nextTarget || !rootRef.current?.contains(nextTarget)) {
      dismissSearch("blur");
    }
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      dismissSearch("escape");
      event.currentTarget.blur();
    }
    if (event.key === "Tab") {
      dismissSearch("tab");
    }
  };

  const handleResultActivate = (result: ProductShellSearchResult, event: ReactMouseEvent<HTMLAnchorElement>) => {
    onResultActivate?.(result, event);
    if (!event.defaultPrevented) {
      dismissSearch("result-activate");
    }
  };

  return (
    <div
      {...props}
      ref={rootRef}
      className={cx("tcrn-product-shell-search", className)}
      data-shell-control="product-shell-search"
      data-package-backed-shell-control="product-shell-search"
      data-search-expanded={isExpanded ? "true" : "false"}
      data-search-results-visible={isExpanded && hasResults ? "true" : "false"}
      data-search-dismissal-contract="blur-outside-pointer-tab-escape"
      data-search-semantic-api="onQueryChange-onExpandedChange-onDismiss-onResultActivate"
      onPointerDown={(event) => {
        props.onPointerDown?.(event);
        if (event.defaultPrevented || event.button !== 0) return;
        const target = event.target instanceof Element ? event.target : null;
        const carrier = target?.closest(".tcrn-search-input");
        const input = carrier?.querySelector("input");
        // Padding, icon and decorative hint keep the whole search operable. A
        // pointer on the native input keeps its own caret/selection/editing path.
        if (carrier?.parentElement !== event.currentTarget || !input || input.disabled || target === input) return;
        event.preventDefault();
        input.focus();
      }}
    >
      <SearchInput
        {...inputProps}
        role="combobox"
        aria-label={resolvedLabel}
        aria-controls={resultsId}
        aria-expanded={isExpanded && hasResults ? "true" : "false"}
        aria-describedby={[inputProps?.["aria-describedby"], isExpanded && !hasResults ? emptyId : undefined].filter(Boolean).join(" ") || undefined}
        aria-haspopup="listbox"
        aria-autocomplete="list"
        placeholder={resolvedPlaceholder}
        shortcut={shortcut}
        value={query}
        readOnly={inputProps?.readOnly ?? !onQueryChange}
        onFocus={handleFocus}
        onInput={handleInput}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
      />
      <div
        id={resultsId}
        className="tcrn-product-shell-search__results"
        role="listbox"
        aria-label={resolvedResultsLabel}
        data-product-shell-search-results
        hidden={!isExpanded || !hasResults}
      >
        {results.map((result) => (
          <a key={result.id}
            className="tcrn-product-shell-search__result"
            href={result.href}
            title={result.meta ? `${result.title} — ${result.meta}` : result.title}
            role="option"
            onClick={(event) => handleResultActivate(result, event)}
            aria-selected={result.selected ? "true" : undefined}
            data-search-result
            data-selected={result.selected ? "true" : undefined}
            data-search-result-title-key={result.titleKey}
            data-search-result-meta-key={result.metaKey}
          >
            <strong>{result.title}</strong>
            {result.meta ? <span>{result.meta}</span> : null}
          </a>
        ))}
      </div>
      <div
        id={emptyId}
        className="tcrn-product-shell-search__results"
        role="status"
        data-product-shell-search-empty
        hidden={!isExpanded || hasResults}
      >
        {/* The visible no-match status is separate from the collapsed option popup. It is
            descriptive text, never a selectable result (TCRN-DS-SUB-154). */}
        <span className="tcrn-product-shell-search__empty">{resolvedEmptyLabel}</span>
      </div>
    </div>
  );
}

/**
 * An entry of the product's menu model below the groups (C-7): a ShellMenuItem plus what a
 * product already passed — a key into its own dictionary and the flag of the current page. An
 * item's children are the third level, theirs the fourth and last; a row with children opens
 * them instead of navigating, so its `href` may be left out.
 */
export interface ProductShellNavItem extends ShellMenuItem {
  labelKey?: string;
  /** The current page: the shell derives the selected row, the selected pin and the current position from it. */
  selected?: boolean;
  children?: readonly ProductShellNavItem[];
}

/**
 * A group of the product's menu model (C-7): a ShellMenuGroup, one column of the full menu. The
 * keys and the section label are the product's own metadata for its dictionary; the shell does
 * not render them. The description (ShellMenuGroup's) is said with the group's row to a screen
 * reader and draws nothing (TCRN-DS-SUB-147).
 */
export interface ProductShellNavGroup extends ShellMenuGroup {
  labelKey?: string;
  descriptionKey?: string;
  sectionLabel?: string;
  sectionLabelKey?: string;
  selected?: boolean;
  items: readonly ProductShellNavItem[];
}

/** Why the full menu opens or closes: a shell control (the brand button, another layer), ⌘K or Ctrl+K, Esc, a press outside, a choice. */
export type ProductShellMenuChangeReason = "trigger" | ShellMenuOpenChangeReason;

/** The signed-in reader the 28 avatar of the top-right cluster stands for. */
export interface ProductShellAccount {
  name: string;
  /** What the avatar shows; the first character of the name when omitted. */
  initials?: string;
}

/** One product of the avatar menu's product switcher. */
export interface ProductShellProduct {
  id: string;
  label: string;
  href: string;
  /** The product this shell belongs to: aria-current="page", the 6% wash and weight 600. */
  current?: boolean;
}

/** The bell of the top-right cluster; without it the cluster is the avatar alone. */
export interface ProductShellNotifications {
  /** Unread notifications: more than none shows the dot and is said in the bell's name. */
  unread?: number;
  onOpen?: () => void;
}

export interface ProductShellProps extends HTMLAttributes<HTMLDivElement>, ShellSeasonalThemeOptions {
  productName: string;
  moduleName: string;
  /** The product key: the brand button's mark and wordmark and the full menu's lockup, from logos2 as they are. */
  brandProductId: TcrnProductMarkId;
  /** Name of the current page, the current position's last step when no menu entry is selected. */
  currentRouteLabel: string;
  currentRouteLabelKey?: string;
  /** The menu model: groups → items → children → children (C-7). */
  navGroups: readonly ProductShellNavGroup[];
  /** Optional right-aligned backoffice nav groups included in the menu model and pinned right group (STORY-157). */
  rightNavGroups?: readonly ProductShellNavGroup[];
  /** Explicit right-aligned backoffice pin items rendered before the right account cluster (STORY-157). */
  rightNavItems?: readonly ShellPinItem[];
  /** Ids of right-aligned backoffice entries from `navGroups` / `rightNavGroups` (STORY-157). */
  rightPinnedIds?: readonly string[];
  /** Reorder handler for the right-aligned backoffice pinned group (STORY-157). */
  onRightPinsReorder?: (orderedIds: readonly string[]) => void;
  /**
   * Optional full-width environment banner mounted between the top strip and `.tcrn-product-shell__paper`
   * with `var(--tcrn-space-3)` horizontal inset alignment; omitted or null keeps the 2-row shell grid at 0px impact (STORY-158).
   */
  topBanner?: ReactNode;
  locales: readonly ShellLocaleOption[];
  /**
   * The shell's language, given once. The shell says its own strings in it, and so does every
   * component inside it that has built-in strings and is not given a `locale` — Pagination,
   * PageHeader, StatusBadge, ClipboardCopyButton and the rest — on the server as in the browser, so
   * the page hydrates in one language (TCRN-DS-STORY-193). With `localeDefinition` it is the language
   * of the definition's `lang`. A component given a `locale` keeps it.
   */
  currentLocale: string;
  /** Complete product-owned copy and BCP 47 tag for currentLocale; scoped to this shell. */
  localeDefinition?: ProductShellLocaleDefinition | undefined;
  /**
   * The page's header, the paper's first row: the trail, the title and the page's actions (07b
   * board, section E, "PageHeader 必有"). Required, so a shell page without one does not type-check.
   * An omitted trail is the current position in `navGroups` (group › … › page); an omitted locale is
   * `currentLocale`; an omitted heading level is 1, the page's own title (TCRN-DS-SUB-163) — a shell
   * shown inside another page's paper gives 2.
   */
  pageHeader: PageHeaderProps;
  /** The page below its header. */
  children: ReactNode;
  currentTheme?: ShellThemeMode;
  localeMenuOpen?: boolean;
  /**
   * Product-owned controls for the top-right cluster, before the bell and the avatar, which stay
   * rightmost so their position does not move as products add controls. Omitting it renders the
   * cluster without them.
   */
  headerActions?: ReactNode;
  /** The signed-in reader; the avatar shows their initials. */
  account?: ProductShellAccount;
  /** The products the avatar menu switches between; the full menu and the lockup carry no product list. */
  products?: readonly ProductShellProduct[];
  notifications?: ProductShellNotifications;
  /** Ids of the pinned groups, items and children in the reader's order; the band shows the first six. */
  pinnedIds?: readonly string[];
  /** Pins or unpins an entry; without it the menu rows have no pin. */
  onPinnedChange?: (id: string, pinned: boolean) => void;
  /**
   * Takes the pins' new order, every id of `pinnedIds` in it, when the reader moves a pinned item
   * in the band: a drag that ends with it in a new place, or Alt+← / Alt+→ on it (TCRN-DS-SUB-149).
   * useProductShellController's productShellControlProps connect it to movePin, which keeps the
   * order in the pins preference (the product's backend through onPinsChange; never a cookie).
   * Without it the pinned items do not move.
   */
  onPinsReorder?: (orderedIds: readonly string[]) => void;
  /** Whether the full menu is open; the shell keeps its own state when omitted. */
  menuOpen?: boolean;
  /**
   * Whether ⌘K / Ctrl+K opens this shell's full menu: the key is registered on the document, once
   * per shell, so a page with several shells lets one of them have it and passes false to the
   * others. On by default (ShellMenu's `shortcut`; TCRN-DS-SUB-185).
   */
  menuShortcut?: boolean;
  onMenuOpenChange?: (open: boolean, reason: ProductShellMenuChangeReason) => void;
  /** The pinned item whose drop-down is open; the shell keeps its own state when omitted. */
  openPinId?: string | null;
  onOpenPinChange?: (id: string | null) => void;
  /** Whether the open full menu or pin drop-down takes focus. Defaults to true. */
  focusNavigationOnOpen?: boolean;
  /** The scroll frame that clips pin drop-down cascades, when the shell is embedded. */
  dropdownBoundaryRef?: RefObject<HTMLElement | null>;
  /**
   * Static states for documentation, by menu row or group id (data-tcrn-preview-state), passed to
   * the full menu and the drop-downs; a drop-down row marked "open" starts with its next level open.
   */
  previewStates?: Readonly<Record<string, string>>;
  /** Whether the avatar menu is open; the shell keeps its own state when omitted. */
  accountMenuOpen?: boolean;
  onAccountMenuOpenChange?: (open: boolean) => void;
  /** Placeholder of the full menu's search. */
  searchPlaceholder?: string;
  /** The full menu's search provider (whole-site targets); the menu model is searched when omitted. */
  searchProvider?: ShellMenuSearchProvider | undefined;
  onSearchQueryChange?: (query: string) => void;
  /**
   * A name for this shell, which tells its landmarks from another shell's on the same page (axe
   * landmark-unique): every named landmark of the shell — the band, the pinned items, the full menu
   * (panel or Sheet) and its bottom bar's trail, the drop-downs, the avatar menu and its product
   * switcher, the content landmark and the page header's trail — is named "{landmarkLabel} · {name}"
   * in the reader's language. A `contentLabel` or a page header's own `landmarkLabel` is used as it
   * is given. Omitted, they keep the built-in names (TCRN-DS-SUB-148, TCRN-DS-SUB-184).
   */
  landmarkLabel?: string;
  /** The full menu's query, for a product that holds it; the menu keeps its own when omitted (ShellMenu's `query`). */
  menuQuery?: string;
  /** The query the full menu's own starts from, such as a page rendered with a query typed (ShellMenu's `defaultQuery`). */
  defaultMenuQuery?: string;
  /** Asks to change the full menu's query: as it is typed, and to empty when the menu closes (ShellMenu's `onQueryChange`). */
  onMenuQueryChange?: (query: string) => void;
  /** How theme selection renders inside the avatar menu: dropdown menu when >2 themes or explicitly "menu". */
  themeControl?: "auto" | "toggle" | "menu";
  onThemeChange?: (theme: ShellThemeMode) => void;
  onLocaleMenuOpenChange?: (open: boolean, reason: ProductShellLocaleMenuChangeReason) => void;
  onLocaleChange?: (locale: string) => void;
  /**
   * The id of the content element, the target of the skip link; "product-shell-content" when omitted.
   * A page with several shells gives each its own.
   */
  contentId?: string;
  /**
   * The landmark of the content element: "main" when omitted. The content is then the page's one main
   * landmark and the skip link lands on it, so a page built from a ProductShell needs no `main` of its
   * own and must not add one. Pass "region" when the page already has a main — a shell shown inside
   * another page's paper, or the second shell on a page — so that the content is a `section` named by
   * `contentLabel` (or `landmarkLabel`) and not a second main (TCRN-DS-STORY-194).
   */
  contentRole?: "main" | "region";
  contentLabel?: string;
  /**
   * The skip link's text. Without it the shell copy says where the link lands: `skipToContent`, the
   * main content, with the default `contentRole` (TCRN-DS-STORY-193), and `skipToShellContent`, this
   * shell's own content, with contentRole="region"; a product copy without `skipToShellContent` uses
   * its `skipToContent` there (TCRN-DS-STORY-191).
   */
  skipLinkLabel?: string;
}

/** A pinned entry the menu model holds: its ShellPins item, its drop-down source and the level of the drop-down's rows. */
interface ProductShellPinTarget {
  pin: ShellPinItem;
  source: ShellMenuGroup | ShellMenuItem | null;
  level: number;
  /** Ids of the entries under it: a pin is selected when the current page sits in its menu. */
  holds: ReadonlySet<string>;
}

function productShellEntryIds(entries: readonly ShellMenuItem[], into: Set<string>, level: number): Set<string> {
  for (const entry of entries) {
    into.add(entry.id);
    if (entry.children && level < shellMenuMaxDepth) productShellEntryIds(entry.children, into, level + 1);
  }
  return into;
}

function productShellFindEntry(groups: readonly ProductShellNavGroup[], id: string, forcedAlign?: "start" | "end"): ProductShellPinTarget | null {
  for (const group of groups) {
    const groupAlign = forcedAlign ?? group.align;
    if (group.id === id) {
      const source = group.items.length > 0 ? group : null;
      return {
        pin: {
          id,
          label: group.label,
          hasMenu: source !== null,
          align: groupAlign,
          disabled: group.disabled,
          disabledReason: group.disabledReason
        },
        source,
        level: 2,
        holds: productShellEntryIds(group.items, new Set(), 2)
      };
    }
    const visit = (entries: readonly ProductShellNavItem[], level: number, inheritedDisabled?: boolean, inheritedReason?: string): ProductShellPinTarget | null => {
      for (const entry of entries) {
        const disabled = entry.disabled ?? inheritedDisabled;
        const disabledReason = entry.disabledReason ?? inheritedReason;
        const next = level < shellMenuMaxDepth && (entry.children?.length ?? 0) > 0 ? (entry.children ?? []) : [];
        if (entry.id === id) {
          const source = next.length > 0 ? entry : null;
          return {
            pin: {
              id,
              label: entry.label,
              href: entry.href,
              hasMenu: source !== null,
              align: forcedAlign ?? entry.align ?? groupAlign,
              external: entry.external,
              disabled,
              disabledReason
            },
            source,
            level: level + 1,
            holds: productShellEntryIds(next, new Set(), level + 1)
          };
        }
        const found = visit(next, level + 1, disabled, disabledReason);
        if (found) return found;
      }
      return null;
    };
    const found = visit(group.items, 2, group.disabled, group.disabledReason);
    if (found) return found;
  }
  return null;
}

/** The selected entry of the menu model and the current position down to it (group › … › page). */
function productShellSelection(groups: readonly ProductShellNavGroup[]): { id: string; path: ShellMenuCrumb[] } | null {
  for (const group of groups) {
    const visit = (entries: readonly ProductShellNavItem[], path: ShellMenuCrumb[], level: number): { id: string; path: ShellMenuCrumb[] } | null => {
      for (const entry of entries) {
        const step: ShellMenuCrumb = entry.href ? { label: entry.label, href: entry.href } : { label: entry.label };
        if (entry.selected) return { id: entry.id, path: [...path, step] };
        if (entry.children && level < shellMenuMaxDepth) {
          const found = visit(entry.children, [...path, step], level + 1);
          if (found) return found;
        }
      }
      return null;
    };
    const found = visit(group.items, [{ label: group.label }], 2);
    if (found) return found;
  }
  return null;
}

function productShellInitials(account: ProductShellAccount): string {
  return account.initials ?? Array.from(account.name.trim())[0] ?? "";
}

/**
 * The product shell: the top band and the paper (TCRN-DS-SUB-119; 07a board, section A; 07b board,
 * section D rows "顶带高" and "纸"). There is one shell and no side rail. The band is the strip-h
 * token high with no fill and no rule: the brand button (which opens the full menu, ShellMenu),
 * the pinned items (ShellPins; a pinned group or submenu opens its drop-down, ShellDropdown) and
 * the top-right cluster — the product's own controls, the bell and the avatar, whose menu holds
 * the product switcher, the theme and the language. The paper holds the page: space-3 from the
 * shell's sides and bottom, under the band, with the paper radius and shadow s1. Its first row is
 * the page header (`pageHeader`, required: TCRN-DS-SUB-129), then the page. That content is the
 * page's `main` landmark and the skip link's target; a page that already has its own `main`
 * passes `contentRole="region"` (TCRN-DS-STORY-194). One layer is open at a time: opening the
 * full menu, a drop-down or the avatar menu closes the other two. The phone presentation is the
 * full menu's own (C-7); the shell has no branch for it.
 */
export function ProductShell(props: ProductShellProps) {
  const definition = props.localeDefinition;
  if (definition && definition.locale !== props.currentLocale) {
    throw new Error(`ProductShell: copy for "${definition.locale}" cannot render locale "${props.currentLocale}".`);
  }
  // Every shell owns its scope, including a legacy shell nested inside a custom product locale. Its
  // language reaches the components inside it that have no `locale` of their own: the language of
  // the product copy, or currentLocale's (TCRN-DS-STORY-193).
  return (
    <productShellLocaleContext.Provider value={definition}>
      <inheritedLocaleContext.Provider value={resolveTcrnLocale(definition?.lang ?? props.currentLocale)}>
        <ProductShellContent {...props} />
      </inheritedLocaleContext.Provider>
    </productShellLocaleContext.Provider>
  );
}

function ProductShellContent({
  productName,
  moduleName,
  brandProductId,
  currentRouteLabel,
  currentRouteLabelKey,
  navGroups,
  rightNavGroups,
  rightNavItems,
  rightPinnedIds = [],
  onRightPinsReorder,
  topBanner,
  seasonalThemes,
  availableThemes,
  locales,
  currentLocale,
  localeDefinition,
  pageHeader,
  children,
  currentTheme = "light",
  themeControl = "auto",
  localeMenuOpen = false,
  headerActions,
  account,
  products,
  notifications,
  pinnedIds = [],
  onPinnedChange,
  onPinsReorder,
  menuOpen,
  menuShortcut = true,
  onMenuOpenChange,
  openPinId,
  onOpenPinChange,
  focusNavigationOnOpen,
  dropdownBoundaryRef,
  previewStates,
  accountMenuOpen,
  onAccountMenuOpenChange,
  searchPlaceholder,
  searchProvider,
  onSearchQueryChange,
  menuQuery,
  defaultMenuQuery,
  onMenuQueryChange,
  landmarkLabel,
  onThemeChange,
  onLocaleMenuOpenChange,
  onLocaleChange,
  contentId = "product-shell-content",
  contentRole = "main",
  contentLabel,
  skipLinkLabel,
  className,
  ...props
}: ProductShellProps) {
  // The content is the page's main landmark unless the page has one already and says so with
  // contentRole="region"; either way the skip link's target is this element.
  const ContentElement = contentRole === "main" ? "main" : "section";
  // Like `ShellLocaleMenu`, this needs no `locale` prop: `currentLocale` is required here, so the
  // shell already knows the reader's language and a second way to say it could only disagree.
  const chrome = useShellChromeCopy(currentLocale);
  const copy = useTcrnShellCopy(currentLocale);
  const baseCopy = tcrnShellCopyFor(currentLocale);
  const userPreferencesLabel = copy.userPreferences ?? baseCopy.userPreferences ?? copy.themeAndLanguage;
  const themePrefLabel = copy.themeLabel ?? baseCopy.themeLabel ?? "Theme";
  const languagePrefLabel = copy.languageLabel ?? chrome.language;
  // Every named landmark goes through one composition: the shell's name, then the landmark's own.
  const landmarkName = (name: string) => tcrnShellLandmarkName(currentLocale, landmarkLabel, name, copy);
  const resolvedContentLabel = contentLabel ?? landmarkName(chrome.shellWorkspace);
  // The built-in text names where the link lands: the page's main content, or this shell's own
  // content when it is a region (TCRN-DS-STORY-191).
  const resolvedSkipLinkLabel = skipLinkLabel
    ?? (contentRole === "region" ? chrome.skipToShellContent ?? chrome.skipToContent : chrome.skipToContent);
  const baseId = useId();
  const menuId = `${baseId}-menu`;
  const accountId = `${baseId}-account`;
  const dropIdOf = (id: string) => `${baseId}-drop-${id}`;
  const brandRef = useRef<HTMLButtonElement>(null);
  const avatarRef = useRef<HTMLButtonElement>(null);
  const accountRef = useRef<HTMLElement>(null);
  const [ownMenuOpen, setOwnMenuOpen] = useState(false);
  const [ownOpenPin, setOwnOpenPin] = useState<string | null>(null);
  const [ownAccountOpen, setOwnAccountOpen] = useState(false);
  const shownMenuOpen = menuOpen ?? ownMenuOpen;
  const shownOpenPin = openPinId === undefined ? ownOpenPin : openPinId;
  const shownAccountOpen = accountMenuOpen ?? ownAccountOpen;

  const closeLayers = (keep: "menu" | "pin" | "account") => {
    if (keep !== "menu" && shownMenuOpen) {
      setOwnMenuOpen(false);
      onMenuOpenChange?.(false, "trigger");
    }
    if (keep !== "pin" && shownOpenPin !== null) {
      setOwnOpenPin(null);
      onOpenPinChange?.(null);
    }
    if (keep !== "account" && shownAccountOpen) {
      setOwnAccountOpen(false);
      onAccountMenuOpenChange?.(false);
    }
  };
  const changeMenu = (open: boolean, reason: ProductShellMenuChangeReason) => {
    if (open) closeLayers("menu");
    setOwnMenuOpen(open);
    onMenuOpenChange?.(open, reason);
  };
  const changeOpenPin = (id: string | null) => {
    if (id !== null) closeLayers("pin");
    setOwnOpenPin(id);
    onOpenPinChange?.(id);
  };
  const changeAccount = (open: boolean) => {
    if (open) closeLayers("account");
    setOwnAccountOpen(open);
    onAccountMenuOpenChange?.(open);
  };

  useShellTransientLayer({
    open: shownAccountOpen,
    layerRef: accountRef,
    triggerRef: avatarRef,
    onClose: () => changeAccount(false)
  });

  const allNavGroups = useMemo(
    () => (rightNavGroups && rightNavGroups.length > 0
      ? [...navGroups, ...rightNavGroups.map((group) => (group.align ? group : { ...group, align: "end" as const }))]
      : navGroups),
    [navGroups, rightNavGroups]
  );

  const rawPinTargets = pinnedIds
    .map((id) => productShellFindEntry(allNavGroups, id))
    .filter((target): target is ProductShellPinTarget => target !== null);

  const leftPinTargets = rawPinTargets.filter((target) => target.pin.align !== "end");
  const rightTargetMap = new Map<string, ProductShellPinTarget>();
  for (const target of rawPinTargets) {
    if (target.pin.align === "end") rightTargetMap.set(target.pin.id, target);
  }
  for (const id of rightPinnedIds) {
    if (rightTargetMap.has(id)) continue;
    const found = productShellFindEntry(allNavGroups, id, "end");
    if (found) rightTargetMap.set(id, found);
  }
  if (rightNavItems) {
    for (const item of rightNavItems) {
      if (item.align === "start") continue;
      const existing = productShellFindEntry(allNavGroups, item.id, "end");
      rightTargetMap.set(item.id, {
        pin: { ...existing?.pin, ...item, align: "end" },
        source: item.hasMenu === false ? null : (existing?.source ?? null),
        level: existing?.level ?? 2,
        holds: existing?.holds ?? new Set()
      });
    }
  }
  const rightPinTargets = [...rightTargetMap.values()];

  const leftPinItems = leftPinTargets.map((target) => target.pin);
  const rightPinItems = rightPinTargets.map((target) => target.pin);
  const allPinItems = rightPinItems.length > 0 ? [...leftPinItems, ...rightPinItems] : leftPinItems;

  // The band moves the entries the menu model holds; an id it does not hold keeps its place.
  const reorderPins = onPinsReorder
    ? (ordered: readonly string[]) => {
        const moved = new Set(ordered);
        const queue = [...ordered];
        onPinsReorder(pinnedIds.map((id) => (moved.has(id) ? (queue.shift() ?? id) : id)));
      }
    : undefined;
  const reorderRightPins = onRightPinsReorder
    ? (ordered: readonly string[]) => {
        const baseOrder = rightPinnedIds.length > 0 ? rightPinnedIds : rightPinItems.map((item) => item.id);
        const moved = new Set(ordered);
        const queue = [...ordered];
        onRightPinsReorder(baseOrder.map((id) => (moved.has(id) ? (queue.shift() ?? id) : id)));
      }
    : undefined;
  const shownLeftTargets = leftPinTargets.slice(0, shellPinsMax());
  const shownRightTargets = rightPinTargets.slice(0, shellPinsMax());
  const shownTargets = shownRightTargets.length > 0 ? [...shownLeftTargets, ...shownRightTargets] : shownLeftTargets;
  const selection = productShellSelection(allNavGroups);
  const selectedId = selection?.id ?? null;
  const selectedPin = selectedId === null
    ? undefined
    : shownTargets.find((target) => !target.pin.disabled && target.pin.id === selectedId)
      ?? shownTargets.find((target) => !target.pin.disabled && target.holds.has(selectedId));
  const openTarget = shownOpenPin === null ? undefined : shownTargets.find((target) => !target.pin.disabled && target.pin.id === shownOpenPin && target.source);
  const currentPath: readonly ShellMenuCrumb[] = selection?.path ?? [{ label: currentRouteLabel }];
  // The page header's trail defaults to the current position; its last step, the page, is no link.
  const currentTrail: readonly PageHeaderBreadcrumb[] = currentPath.map((step, index) => (
    step.href && index < currentPath.length - 1 ? { id: `${baseId}-crumb-${index}`, label: step.label, href: step.href } : { id: `${baseId}-crumb-${index}`, label: step.label }
  ));
  // The full menu shows as the panel or, 390 wide and narrower, as the Sheet; ShellMenu picks the
  // same presentation from the same context and viewport, and the root reports it: an open Sheet
  // is data-state="sheet" (C-5; TCRN-DS-SUB-159).
  const shellRef = useRef<HTMLDivElement>(null);
  const menuPresentation = useShellMenuPresentation(undefined, shellRef);
  const state = shownMenuOpen ? (menuPresentation === "sheet" ? "sheet" : "expanded") : openTarget ? "drop" : "closed";
  const unread = notifications?.unread ?? 0;
  const hasTopBanner = topBanner !== undefined && topBanner !== null && topBanner !== false;
  const enabledThemes = resolveEnabledShellThemes({ seasonalThemes, availableThemes });
  const useThemeMenu = themeControl === "menu" || (themeControl !== "toggle" && enabledThemes.length > 2);
  const explicitDataTheme = (props as Record<string, unknown>)["data-tcrn-theme"] as string | undefined;
  const rootDataTheme = explicitDataTheme ?? (currentTheme === "halloween" || enabledThemes.includes("halloween") ? currentTheme : undefined);

  return (
    <div
      // data-shell names the shell for the measurement; a consumer may give it a value.
      data-shell=""
      {...props}
      ref={shellRef}
      className={cx("tcrn-product-shell", className)}
      data-state={state}
      lang={localeDefinition?.lang ?? props.lang ?? resolveTcrnLocale(currentLocale)}
      data-current-locale={currentLocale}
      data-package-backed-product-shell-boundary="top-band-shell-v2"
      data-product-shell-pattern="top-band"
      data-product-shell-theme={currentTheme}
      data-tcrn-theme={rootDataTheme}
      data-product-shell-top-banner={hasTopBanner ? "present" : undefined}
      data-product-shell-effect-boundary="ds-owned-tokens-motion-focus"
      data-product-shell-consumer-scope="ia-data-route-labels-content-callbacks"
      data-product-shell-semantic-api="menu-pins-theme-locale"
      data-product-shell-header-actions={headerActions ? "present" : "absent"}
      data-product-shell-current-route-label-key={currentRouteLabelKey}
    >
      <svg className="tcrn-shell-grain" aria-hidden="true"><filter id={`${baseId}-grain`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter={`url(#${baseId}-grain)`}/></svg>
      <SkipLink href={`#${contentId}`}>{resolvedSkipLinkLabel}</SkipLink>
      {/* Composed per locale: the module name is the consumer's own. */}
      <header className="tcrn-shell-strip" aria-label={landmarkName(chrome.shellControlsOf(moduleName))} data-shell-strip="" data-product-shell-region="strip">
        <ShellBrandButton
          ref={brandRef}
          productId={brandProductId}
          expanded={shownMenuOpen}
          aria-controls={menuId}
          locale={currentLocale}
          onClick={() => changeMenu(!shownMenuOpen, "trigger")}
        />
        <ShellPins
          items={leftPinItems}
          selectedId={selectedPin?.pin.id ?? null}
          openId={openTarget?.pin.id ?? null}
          onOpenChange={changeOpenPin}
          menuIdOf={dropIdOf}
          locale={currentLocale}
          landmarkLabel={landmarkLabel}
          onPinsReorder={reorderPins}
        />
        {rightPinItems.length > 0 ? (
          <>
            <ShellPins
              align="end"
              items={rightPinItems}
              selectedId={selectedPin?.pin.id ?? null}
              openId={openTarget?.pin.id ?? null}
              onOpenChange={changeOpenPin}
              menuIdOf={dropIdOf}
              locale={currentLocale}
              landmarkLabel={landmarkLabel}
              onPinsReorder={reorderRightPins}
            />
            <span className="tcrn-shell-strip__divider" aria-hidden="true" data-shell-strip-divider="" />
          </>
        ) : null}
        <div className="tcrn-shell-cluster" data-cluster="">
          {headerActions ? (
            <div className="tcrn-product-shell__header-actions" data-product-shell-region="header-actions">
              {headerActions}
            </div>
          ) : null}
          {notifications ? (
            <button type="button" className="tcrn-shell-bell" aria-label={copy.notificationsOf(unread)} data-shell-bell="" onClick={notifications.onOpen}>
              <Icon name="bell" size="lg" />
              {unread > 0 ? <i className="tcrn-shell-bell__dot" aria-hidden="true" /> : null}
            </button>
          ) : null}
          <div className="tcrn-shell-account" data-shell-account="">
            <button
              ref={avatarRef}
              type="button"
              className="tcrn-shell-avatar"
              aria-label={account ? copy.accountMenuOf(account.name) : copy.account}
              aria-haspopup="dialog"
              aria-expanded={shownAccountOpen}
              aria-controls={accountId}
              data-shell-avatar=""
              onClick={() => changeAccount(!shownAccountOpen)}
            >
              {account ? <span aria-hidden="true">{productShellInitials(account)}</span> : <Icon name="users" size="sm" />}
            </button>
            {shownAccountOpen ? (
              <section
                ref={accountRef}
                id={accountId}
                className="tcrn-shell-account__panel"
                role="dialog"
                aria-modal="false"
                aria-label={landmarkName(copy.account)}
                data-panel="account"
              >
                {account ? (
                  <p className="tcrn-shell-account__who">
                    <b title={account.name}>{account.name}</b>
                    <span title={productName}>{productName}</span>
                  </p>
                ) : null}
                {products && products.length > 0 ? (
                  <nav className="tcrn-shell-account__products" aria-label={landmarkName(copy.switchProduct)} data-shell-products="">
                    <span className="tcrn-shell-account__heading" aria-hidden="true">
                      {copy.switchProduct}
                    </span>
                    {products.map((product) => (
                      <NavItem key={product.id}
                        href={product.href}
                        selected={product.current}
                        locale={currentLocale}
                        title={product.label}
                        data-shell-product={product.id}
                      >
                        {product.label}
                      </NavItem>
                    ))}
                  </nav>
                ) : null}
                <div className="tcrn-shell-account__prefs" role="group" aria-label={userPreferencesLabel} data-shell-preferences="">
                  <span className="tcrn-shell-account__heading" aria-hidden="true">
                    {userPreferencesLabel}
                  </span>
                  {useThemeMenu ? (
                    <div className="tcrn-shell-account__prefs-list" data-shell-preferences-layout="menu">
                      <div className="tcrn-shell-account__pref-item">
                        <span className="tcrn-shell-account__pref-label">{themePrefLabel}</span>
                        <ShellThemeMenu
                          currentTheme={currentTheme}
                          seasonalThemes={seasonalThemes}
                          availableThemes={availableThemes}
                          locale={currentLocale}
                          label={themePrefLabel}
                          onThemeChange={onThemeChange}
                        />
                      </div>
                      <div className="tcrn-shell-account__pref-item">
                        <span className="tcrn-shell-account__pref-label">{languagePrefLabel}</span>
                        <ShellLocaleMenu
                          locales={locales}
                          currentLocale={currentLocale}
                          open={localeMenuOpen}
                          onOpenChange={onLocaleMenuOpenChange}
                          onLocaleChange={onLocaleChange}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="tcrn-shell-account__prefs-row" data-shell-preferences-layout="toggle">
                      <ShellThemeToggle
                        currentTheme={currentTheme}
                        seasonalThemes={seasonalThemes}
                        availableThemes={availableThemes}
                        locale={currentLocale}
                        onThemeChange={onThemeChange}
                      />
                      <ShellLocaleMenu
                        locales={locales}
                        currentLocale={currentLocale}
                        open={localeMenuOpen}
                        onOpenChange={onLocaleMenuOpenChange}
                        onLocaleChange={onLocaleChange}
                      />
                    </div>
                  )}
                </div>
              </section>
            ) : null}
          </div>
        </div>
      </header>
      {hasTopBanner ? (
        <div className="tcrn-product-shell__top-banner" data-top-banner="" data-product-shell-region="top-banner">
          {topBanner}
        </div>
      ) : null}
      <ShellMenu
        presentation={menuPresentation}
        id={menuId}
        open={shownMenuOpen}
        focusOnOpen={focusNavigationOnOpen}
        onOpenChange={changeMenu}
        triggerRef={brandRef}
        productId={brandProductId}
        groups={allNavGroups}
        selectedId={selectedId}
        currentPath={currentPath}
        pinnedIds={pinnedIds}
        onPinnedChange={onPinnedChange}
        pinnedItems={allPinItems}
        searchPlaceholder={searchPlaceholder}
        searchProvider={searchProvider}
        onSearchQueryChange={onSearchQueryChange}
        query={menuQuery}
        defaultQuery={defaultMenuQuery}
        onQueryChange={onMenuQueryChange}
        shortcut={menuShortcut}
        locale={currentLocale}
        previewStates={previewStates}
        landmarkLabel={landmarkLabel}
      />
      {shownTargets.map((target) =>
        target.source ? (
          <ShellDropdown key={target.pin.id}
            id={dropIdOf(target.pin.id)}
            source={target.source}
            level={target.level}
            open={openTarget === target}
            focusOnOpen={focusNavigationOnOpen}
            cascadeBoundaryRef={dropdownBoundaryRef}
            onOpenChange={(open) => {
              if (!open) changeOpenPin(null);
            }}
            selectedId={selectedId}
            pinnedIds={pinnedIds}
            onPinnedChange={onPinnedChange}
            locale={currentLocale}
            previewStates={previewStates}
            landmarkLabel={landmarkLabel}
          />
        ) : null
      )}
      <div className="tcrn-product-shell__paper" data-paper="" data-product-shell-region="paper">
        {/* The paper scrolls inside this region, so it takes keyboard focus to be scrolled
            (axe scrollable-region-focusable; TCRN-DS-SUB-146); its name is the aria-label and
            its focus ring the shell's focus-visible rule. */}
        <ContentElement id={contentId} className="tcrn-product-shell__main" data-product-shell-region="content" aria-label={resolvedContentLabel} tabIndex={0}>
          <PageHeader
            {...pageHeader}
            breadcrumbs={pageHeader.breadcrumbs ?? currentTrail}
            locale={pageHeader.locale ?? currentLocale}
            headingLevel={pageHeader.headingLevel ?? 1}
            landmarkLabel={pageHeader.landmarkLabel ?? landmarkLabel}
          />
          {children}
        </ContentElement>
      </div>
    </div>
  );
}

/**
 * The preferences a request may carry, already parsed and narrowed: the two display
 * preferences of the preference cookies (theme and locale, which
 * `readPreferenceCookieValues` reads) and the reader's pinned items in this product.
 *
 * Each field is either a value in its own domain or absent. Absent means "the
 * request did not state this preference", so the controller's `initial*` fallback
 * stands — which is why garbage narrows to `undefined` here rather than to a
 * default: a cookie that cannot be trusted must not outrank the product's own
 * fallback.
 *
 * The pins are not a cookie preference. They are a server preference per user and
 * per product that follows the reader across devices, so the product's backend keeps
 * them and passes them here; the package defines only how they are read and written,
 * and keeps a local copy as the fallback. The order is the reader's: groups, items
 * and submenus can be pinned, the band shows the first --tcrn-shell-pins-max (6) and
 * the full menu marks the rest as pinned.
 */
export { parseAcceptLanguageHeader, resolveBrowserTcrnLocale };
export type { ResolveBrowserLocaleOptions };

export interface ProductShellRequestPreferences<Locale extends string = TcrnLocale> {
  theme?: ShellThemeMode | undefined;
  locale?: Locale | undefined;
  /**
   * Optional raw HTTP `Accept-Language` header used when no explicit preference or `initialLocale` is supplied.
   * Pass the same value to the hydrating client, or the server's language and the browser's can differ.
   */
  acceptLanguage?: string | undefined;
  pins?: readonly string[] | undefined;
}

export interface ProductShellControllerConfig<Locale extends string = TcrnLocale> extends ShellSeasonalThemeOptions {
  initialTheme?: ShellThemeMode;
  initialLocale?: string;
  /** Exact product locale ids and complete copy. Omitted, the original five-locale resolver is used. */
  localeDefinitions?: readonly ProductShellLocaleDefinition<Locale>[];
  /** Pinned ids when neither the request nor the local fallback has any. */
  initialPins?: readonly string[];
  /** The product the pins belong to: the local fallback keeps each product's pins under its own key. */
  productId?: string;
  themeStorageKey?: string;
  localeStorageKey?: string;
  /** Key of the pins' local fallback (the browser's own store, never a cookie); `tcrn-shell-pins:<productId>` when omitted. */
  pinsStorageKey?: string;
  /**
   * The request's stored preferences, for a server-rendered product.
   *
   * There is no `document` on the server, so without this the shell's stored
   * preferences are unreadable exactly where reading them matters — during the
   * render that produces the first paint. Passing them is what lets the first bytes
   * already carry the reader's theme and locale instead of correcting to them after
   * hydration; a client-only product omits this and loses nothing.
   *
   * Parsed values, deliberately not the raw `Cookie` header. An earlier shape of
   * this prop took the whole header, which handed the design system every cookie
   * the consumer's requests carry — including any future session credential — when
   * all it may hold is two display preferences. `readPreferenceCookieValues`
   * does the narrowing on the consumer's server, so what crosses the package
   * boundary from the cookie is exactly the two values this controller governs.
   * The pins never travel in a cookie: the product's backend passes them as `pins`.
   * `acceptLanguage` is the one raw header it takes: the request's language list,
   * which carries no credential.
   *
   * A query parameter still outranks this. The product resolves that itself and
   * passes the winner as `initialTheme`/`initialLocale`, because only the product
   * knows its own URL vocabulary.
   */
  // Explicitly `| undefined`: a request with no preference cookies is the ordinary
  // first-visit case, not a caller who forgot the argument. A consumer compiled
  // with `exactOptionalPropertyTypes` would otherwise have to spread the prop
  // conditionally to say the one thing it most often needs to say.
  requestPreferences?: ProductShellRequestPreferences<NoInfer<Locale>> | undefined;
  searchRecords?: readonly ProductShellSearchResult[];
  searchLimit?: number;
  /** Told the pins after every change, in order, for the product's backend to keep. */
  onPinsChange?: (pins: readonly string[]) => void;
  onThemeChange?: (theme: ShellThemeMode) => void;
  onLocaleMenuOpenChange?: (open: boolean, reason: ProductShellLocaleMenuChangeReason) => void;
  onLocaleChange?: (locale: string) => void;
  onSearchQueryChange?: (query: string) => void;
  onSearchExpandedChange?: (expanded: boolean, reason: ProductShellSearchExpandedChangeReason) => void;
  onSearchDismiss?: (reason: ProductShellSearchDismissReason) => void;
  onSearchResultActivate?: (result: ProductShellSearchResult, event: ReactMouseEvent<HTMLAnchorElement>) => void;
}

export function useProductShellController<Locale extends string = TcrnLocale>({
  initialTheme = "light",
  seasonalThemes,
  availableThemes,
  initialLocale,
  localeDefinitions,
  initialPins,
  productId,
  themeStorageKey,
  localeStorageKey,
  pinsStorageKey,
  requestPreferences,
  searchRecords = [],
  searchLimit = 8,
  onPinsChange,
  onThemeChange,
  onLocaleMenuOpenChange,
  onLocaleChange,
  onSearchQueryChange,
  onSearchExpandedChange,
  onSearchDismiss,
  onSearchResultActivate
}: ProductShellControllerConfig<Locale> = {}) {
  const enabledThemes = useMemo(
    () => resolveEnabledShellThemes({ seasonalThemes, availableThemes }),
    [availableThemes, seasonalThemes]
  );
  // The product's backend is the store of record for the pins; the local copy, kept per product,
  // answers only when the request carries none.
  const pinsKey = pinsStorageKey ?? (productId ? `tcrn-shell-pins:${productId}` : undefined);
  const [pins, setPinsState] = useState<readonly string[]>(
    () => requestPreferences?.pins ?? readStoredPins(pinsKey) ?? initialPins ?? []);
  const pinsRef = useRef(pins);
  const [theme, setThemeState] = useState<ShellThemeMode>(
    () => readStoredTheme(themeStorageKey, initialTheme, requestPreferences?.theme, enabledThemes));
  const [locale, setLocaleState] = useState<Locale>(
    () => readStoredLocale(localeStorageKey, initialLocale, requestPreferences?.locale, localeDefinitions, requestPreferences?.acceptLanguage));
  const localeDefinition = localeDefinitions?.find((definition) => definition.locale === locale);
  if (localeDefinitions && !localeDefinition) throw new RangeError(`ProductShell: no copy is defined for locale "${locale}".`);
  const [localeMenuOpen, setLocaleMenuOpenState] = useState(false);
  const [searchQuery, setSearchQueryState] = useState("");
  const [searchExpanded, setSearchExpandedState] = useState(false);

  // Every change goes to the local fallback and to the product, which keeps the server
  // preference. Ids are unique and the order is the reader's; nothing is dropped past the
  // sixth, which the band does not show and the full menu marks as pinned.
  const setPins = useCallback((nextPins: readonly string[]) => {
    const unique = [...new Set(nextPins)];
    pinsRef.current = unique;
    setPinsState(unique);
    writeStoredPins(pinsKey, unique);
    onPinsChange?.(unique);
  }, [onPinsChange, pinsKey]);

  /** Pins an entry (a group, an item or a submenu) at the end of the order, or unpins it. */
  const setPinned = useCallback((id: string, pinned: boolean) => {
    const current = pinsRef.current;
    if (pinned === current.includes(id)) return;
    setPins(pinned ? [...current, id] : current.filter((entry) => entry !== id));
  }, [setPins]);

  /** Moves a pin to a new place in the order: where a drag in the band or the menu ends. */
  const movePin = useCallback((id: string, toIndex: number) => {
    const current = pinsRef.current;
    const from = current.indexOf(id);
    if (from < 0) return;
    const rest = current.filter((entry) => entry !== id);
    const to = Math.max(0, Math.min(Math.trunc(toIndex), rest.length));
    if (to === from) return;
    setPins([...rest.slice(0, to), id, ...rest.slice(to)]);
  }, [setPins]);

  /**
   * Takes a new order of the pins (ProductShell's onPinsReorder: a drag in the band, Alt+← or
   * Alt+→): the one entry that moved goes to its place through movePin. An order that moved more
   * than one entry is kept as given; ids it leaves out stay after it (TCRN-DS-SUB-149).
   */
  const reorderPins = useCallback((orderedIds: readonly string[]) => {
    const current = pinsRef.current;
    const next = [...new Set(orderedIds.filter((id) => current.includes(id))), ...current.filter((id) => !orderedIds.includes(id))];
    const first = next.findIndex((id, index) => id !== current[index]);
    if (first < 0) return;
    let last = next.length - 1;
    while (last > first && next[last] === current[last]) last -= 1;
    const forward = current[first];
    const back = current[last];
    if (forward !== undefined && next[last] === forward && next.slice(first, last).every((id, index) => id === current[first + 1 + index])) {
      movePin(forward, last);
      return;
    }
    if (back !== undefined && next[first] === back && next.slice(first + 1, last + 1).every((id, index) => id === current[first + index])) {
      movePin(back, first);
      return;
    }
    setPins(next);
  }, [movePin, setPins]);

  const setTheme = useCallback((nextTheme: ShellThemeMode) => {
    const resolvedTheme = normalizeShellTheme(nextTheme, enabledThemes);
    const update = () => {
      setThemeState(resolvedTheme);
      writeStoredString(themeStorageKey, resolvedTheme);
      onThemeChange?.(resolvedTheme);
    };
    const viewTransitionDocument = typeof document === "undefined"
      ? undefined
      : document as Document & { startViewTransition?: (callback: () => void) => { finished?: Promise<unknown> } };
    if (viewTransitionDocument?.startViewTransition) {
      viewTransitionDocument.startViewTransition(update);
      return;
    }
    update();
  }, [enabledThemes, onThemeChange, themeStorageKey]);

  // Stored and selected values cross the same boundary: a product catalogue uses exact ids;
  // without one the original five-language resolver keeps its existing behaviour.
  const setLocale = useCallback((nextLocale: string) => {
    const resolvedLocale = resolveProductShellLocale(nextLocale, localeDefinitions);
    setLocaleState(resolvedLocale);
    writeStoredString(localeStorageKey, resolvedLocale);
    onLocaleChange?.(resolvedLocale);
  }, [localeDefinitions, localeStorageKey, onLocaleChange]);

  const setLocaleMenuOpen = useCallback((nextOpen: boolean, reason: ProductShellLocaleMenuChangeReason = "controller") => {
    setLocaleMenuOpenState(nextOpen);
    onLocaleMenuOpenChange?.(nextOpen, reason);
  }, [onLocaleMenuOpenChange]);

  const setSearchQuery = useCallback((nextQuery: string) => {
    setSearchQueryState(nextQuery);
    onSearchQueryChange?.(nextQuery);
  }, [onSearchQueryChange]);

  const setSearchExpanded = useCallback((nextExpanded: boolean, reason: ProductShellSearchExpandedChangeReason = "controller") => {
    setSearchExpandedState(nextExpanded);
    onSearchExpandedChange?.(nextExpanded, reason);
  }, [onSearchExpandedChange]);

  const collapseSearch = useCallback((reason: ProductShellSearchDismissReason = "controller") => {
    setSearchExpanded(false, reason);
    onSearchDismiss?.(reason);
  }, [onSearchDismiss, setSearchExpanded]);

  // The records are the whole-site targets; the full menu asks for the results of what is typed in
  // its search. Without records the menu searches its own model.
  const searchProvider = useCallback<ShellMenuSearchProvider>((query) => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return [];
    return searchRecords
      .filter((record) => `${record.title} ${record.meta ?? ""}`.toLowerCase().includes(normalizedQuery))
      .slice(0, searchLimit);
  }, [searchLimit, searchRecords]);

  const searchResults = useMemo(() => searchProvider(searchQuery, []), [searchProvider, searchQuery]);

  const toggleTheme = useCallback(() => {
    const currentIndex = enabledThemes.indexOf(normalizeShellTheme(theme, enabledThemes));
    const next = enabledThemes[(currentIndex + 1) % enabledThemes.length] ?? "light";
    setTheme(next);
  }, [enabledThemes, setTheme, theme]);

  const openLocaleMenu = useCallback(() => {
    setLocaleMenuOpen(true, "controller");
  }, [setLocaleMenuOpen]);

  const closeLocaleMenu = useCallback(() => {
    setLocaleMenuOpen(false, "controller");
  }, [setLocaleMenuOpen]);

  const handleSearchResultActivate = useCallback((result: ProductShellSearchResult, event: ReactMouseEvent<HTMLAnchorElement>) => {
    onSearchResultActivate?.(result, event);
  }, [onSearchResultActivate]);

  const productShellSearchProps: ProductShellSearchProps = {
    ...(localeDefinition ? {
      label: localeDefinition.copy.chrome.searchShell,
      placeholder: localeDefinition.copy.chrome.searchPlaceholder,
      resultsLabel: localeDefinition.copy.chrome.searchResults,
      emptyLabel: localeDefinition.copy.chrome.searchEmpty
    } : {}),
    query: searchQuery,
    expanded: searchExpanded,
    results: searchResults,
    onQueryChange: setSearchQuery,
    onExpandedChange: setSearchExpanded,
    onDismiss: collapseSearch,
    onResultActivate: handleSearchResultActivate
  };

  const shellLocaleMenuProps = {
    ...(localeDefinition ? { label: localeDefinition.copy.chrome.language } : {}),
    currentLocale: locale,
    open: localeMenuOpen,
    onOpenChange: setLocaleMenuOpen,
    onLocaleChange: setLocale
  };

  const shellThemeToggleProps = {
    ...(localeDefinition ? {
      lightLabel: localeDefinition.copy.chrome.switchToLight,
      darkLabel: localeDefinition.copy.chrome.switchToDark,
      ...(localeDefinition.copy.chrome.switchToHalloween ? { halloweenLabel: localeDefinition.copy.chrome.switchToHalloween } : {})
    } : {}),
    ...(seasonalThemes ? { seasonalThemes } : {}),
    ...(availableThemes ? { availableThemes } : {}),
    currentTheme: theme,
    onThemeChange: setTheme
  };

  // What ProductShell takes from the controller. The shell's search is the full menu's: it asks the
  // provider for the results of the query typed there.
  const productShellControlProps = {
    currentTheme: theme,
    ...(seasonalThemes ? { seasonalThemes } : {}),
    ...(availableThemes ? { availableThemes } : {}),
    currentLocale: locale,
    ...(localeDefinition ? { localeDefinition } : {}),
    localeMenuOpen,
    onThemeChange: setTheme,
    onLocaleMenuOpenChange: setLocaleMenuOpen,
    onLocaleChange: setLocale,
    onSearchQueryChange: setSearchQuery,
    ...(searchRecords.length > 0 ? { searchProvider } : {}),
    pinnedIds: pins,
    onPinnedChange: setPinned,
    onPinsReorder: reorderPins
  } satisfies Partial<ProductShellProps>;

  return {
    pins,
    setPins,
    setPinned,
    movePin,
    reorderPins,
    theme,
    setTheme,
    toggleTheme,
    locale,
    setLocale,
    localeMenuOpen,
    setLocaleMenuOpen,
    openLocaleMenu,
    closeLocaleMenu,
    searchQuery,
    setSearchQuery,
    searchExpanded,
    setSearchExpanded,
    collapseSearch,
    searchResults,
    shellThemeToggleProps,
    shellLocaleMenuProps,
    productShellSearchProps,
    productShellControlProps,
    productShellStateProps: {
      currentTheme: theme,
      currentLocale: locale,
      localeDefinition,
      localeMenuOpen,
      pinnedIds: pins
    }
  };
}

/**
 * How long a stored preference outlives the session it was chosen in.
 *
 * A session cookie would be cleared on browser close, and the flash the consumer
 * reported would come back on the next visit — the same defect, just less often,
 * which is the hardest kind to notice. A year is long enough that a returning
 * reader never re-chooses and short enough to expire on an abandoned device.
 */
const preferenceCookieMaxAgeSeconds = 60 * 60 * 24 * 365;

/**
 * A preference, from whichever store can answer where this runs.
 *
 * This used to read `window.localStorage` and nothing else, which made the shell's
 * own persistence unusable by a server-rendered product: the server cannot read
 * that store, so the first paint went out in the default and corrected itself after
 * hydration. A consumer reported exactly that — every page flashing English
 * light-mode before settling — and worked around it by reading cookies themselves
 * and passing the result in through `initialTheme`/`initialLocale`, leaving the
 * shell's `themeStorageKey`/`localeStorageKey` unused. That workaround is the
 * evidence the defect was here: the reference implementation was the thing teaching
 * the shape.
 *
 * `localStorage` wins where both can answer because it is the store the browser
 * cannot drop on its own — a cookie can expire or be cleared by a privacy setting
 * while site storage stays, and in that case the cookie's absence is not a choice
 * the reader made. On the server there is only the cookie.
 */
function readStoredPreference(key: string | undefined): string | null {
  if (!key) return null;
  if (typeof window !== "undefined") {
    const fromBrowserStore = window.localStorage.getItem(key);
    if (fromBrowserStore !== null) return fromBrowserStore;
  }
  return readCookiePreference(key, readDocumentCookieHeader());
}

/**
 * The pins' local fallback: the browser's own store and never a cookie, because the
 * request carries display preferences only. A stored value that is not a list of ids
 * is no preference.
 */
function readStoredPins(key: string | undefined): readonly string[] | undefined {
  if (!key || typeof window === "undefined") return undefined;
  const stored = window.localStorage.getItem(key);
  if (stored === null) return undefined;
  try {
    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) && parsed.every((entry) => typeof entry === "string") ? parsed : undefined;
  } catch {
    return undefined;
  }
}

function writeStoredPins(key: string | undefined, pins: readonly string[]) {
  if (!key || typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(pins));
}

function readStoredTheme(
  key: string | undefined,
  fallback: ShellThemeMode,
  requestValue?: ShellThemeMode,
  enabledThemes: readonly ShellThemeMode[] = defaultShellThemes
): ShellThemeMode {
  const value = readStoredPreference(key);
  if (value !== null) {
    if ((enabledThemes as readonly string[]).includes(value)) return value as ShellThemeMode;
    return normalizeShellTheme(requestValue ?? fallback, enabledThemes);
  }
  return normalizeShellTheme(requestValue ?? fallback, enabledThemes);
}

/**
 * Locale is the one preference whose stored value is attacker-writable and lands
 * somewhere that matters: it becomes `<html lang>` and the dictionary index. The
 * theme reader narrows to its own domain (`dark`/`light`); this one narrows
 * through the locale contract, so a consumer
 * that does not re-resolve it downstream inherits a supported locale regardless
 * of what the store said.
 */
function resolveProductShellLocale<Locale extends string>(value: string, definitions?: readonly ProductShellLocaleDefinition<Locale>[]): Locale {
  if (!definitions) return resolveTcrnLocale(value) as Locale;
  const definition = definitions.find((entry) => entry.locale === value);
  if (!definition) throw new RangeError(`ProductShell: no copy is defined for locale "${value}".`);
  return definition.locale;
}

function readStoredLocale<Locale extends string>(
  key: string | undefined,
  fallback: string | undefined,
  requestValue?: Locale,
  definitions?: readonly ProductShellLocaleDefinition<Locale>[],
  acceptLanguage?: string
): Locale {
  const value = readStoredPreference(key);
  if (definitions) {
    // A stale browser preference cannot replace the product's valid request or initial locale.
    const stored = definitions.find((entry) => entry.locale === value);
    if (stored) return stored.locale;
    if (requestValue !== undefined) return resolveProductShellLocale(requestValue, definitions);
    if (fallback !== undefined) return resolveProductShellLocale(fallback, definitions);
    return resolveBrowserTcrnLocale(acceptLanguage, { localeDefinitions: definitions });
  }
  if (value !== null) return resolveTcrnLocale(value) as Locale;
  if (requestValue !== undefined) return requestValue;
  if (fallback !== undefined) return resolveTcrnLocale(fallback) as Locale;
  return resolveBrowserTcrnLocale(acceptLanguage) as Locale;
}

/**
 * The server-side half of preference transport: the raw `Cookie` header goes in,
 * two narrowed values (theme and locale) come out, and nothing else crosses into
 * the shell. The pins are not read here: they are the product's server preference
 * and reach the controller as `requestPreferences.pins`.
 *
 * Narrowing to `undefined` rather than to a default is deliberate: an absent or
 * garbage cookie means "the request stated no preference", and the product's own
 * `initial*` fallback must win. `resolveTcrnLocale` would coerce garbage to a
 * real locale and silently outrank that fallback, so membership is checked
 * instead. A consumer calls this once in its request handler and passes the
 * result as `requestPreferences`.
 */
export function readPreferenceCookieValues<Locale extends string = TcrnLocale>(
  cookieHeader: string | undefined,
  keys: {
    themeKey?: string | undefined;
    localeKey?: string | undefined;
    localeDefinitions?: readonly ProductShellLocaleDefinition<Locale>[];
    seasonalThemes?: readonly SeasonalShellThemeMode[];
    availableThemes?: readonly ShellThemeMode[];
  }
): ProductShellRequestPreferences<Locale> {
  const header = cookieHeader ?? "";
  const themeValue = keys.themeKey ? readCookiePreference(keys.themeKey, header) : null;
  const localeValue = keys.localeKey ? readCookiePreference(keys.localeKey, header) : null;
  const enabledThemes = resolveEnabledShellThemes({ seasonalThemes: keys.seasonalThemes, availableThemes: keys.availableThemes });
  const supportedLocales: readonly string[] = keys.localeDefinitions?.map((definition) => definition.locale) ?? tcrnSupportedLocales;
  return {
    theme: themeValue !== null && (enabledThemes as readonly string[]).includes(themeValue) ? (themeValue as ShellThemeMode) : undefined,
    locale: localeValue !== null && supportedLocales.includes(localeValue)
      ? (localeValue as Locale)
      : undefined
  };
}

/**
 * Both stores, because writing only one is the defect in either direction.
 *
 * `localStorage` alone leaves the server blind, which is where the flash came from.
 * A cookie alone is lost to a privacy setting that keeps site storage but clears
 * cookies. Neither contains the other, so a change writes both and
 * `readStoredPreference` states which wins.
 */
function writeStoredString(key: string | undefined, value: string) {
  if (!key || typeof window === "undefined") return;
  window.localStorage.setItem(key, value);
  writeCookiePreference(key, value);
}

function readDocumentCookieHeader(): string {
  if (typeof document === "undefined") return "";
  return document.cookie;
}

function readCookiePreference(name: string, header: string): string | null {
  if (!header) return null;
  for (const pair of header.split(";")) {
    const separator = pair.indexOf("=");
    if (separator < 0) continue;
    if (pair.slice(0, separator).trim() !== name) continue;
    // A cookie header is attacker-reachable input and a malformed percent-escape
    // throws out of `decodeURIComponent`. A preference that cannot be decoded is no
    // preference — not an exception thrown while rendering the shell.
    try {
      return decodeURIComponent(pair.slice(separator + 1).trim());
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * `SameSite=Lax`, and `Secure` follows the page's own protocol.
 *
 * `Lax` keeps the cookie off cross-site subrequests. `Secure` is set whenever the
 * page itself was served over HTTPS — "never set it, because the plain-HTTP local
 * service would drop it" was a false choice between the two hosts: on HTTPS an
 * unmarked preference cookie can be read and rewritten by an on-path attacker,
 * and rewriting the locale rewrites a server-side render branch. Conditioning on
 * the protocol serves both hosts, and deliberately not `HttpOnly`: the client
 * half of this store is read from `document.cookie` by design.
 */
function writeCookiePreference(name: string, value: string) {
  if (typeof document === "undefined") return;
  const secure =
    typeof location !== "undefined" && location.protocol === "https:" ? "; secure" : "";
  document.cookie =
    `${name}=${encodeURIComponent(value)}; path=/; max-age=${preferenceCookieMaxAgeSeconds}; samesite=lax${secure}`;
}

interface PaginationLabels {
  previous: string;
  next: string;
  range: (shown: number, total: number) => ReactNode;
}

const paginationLabels: Record<TcrnLocale, PaginationLabels> = {
  "zh-CN": {
    previous: "上一页",
    next: "下一页",
    range: (shown, total) => <>显示 <b>{shown}</b> 条，共 <b>{total}</b> 条</>,
  },
  en: {
    previous: "Previous",
    next: "Next",
    range: (shown, total) => <>Showing <b>{shown}</b> of <b>{total}</b></>,
  },
  ja: {
    previous: "前へ",
    next: "次へ",
    range: (shown, total) => <><b>{total}</b> 件中 <b>{shown}</b> 件を表示</>,
  },
  ko: {
    previous: "이전",
    next: "다음",
    range: (shown, total) => <><b>{total}</b>개 중 <b>{shown}</b>개 표시</>,
  },
  fr: {
    previous: "Précédent",
    next: "Suivant",
    range: (shown, total) => <><b>{shown}</b> sur <b>{total}</b></>,
  },
};

export interface PaginationProps {
  label: string;
  shown?: number;
  total?: number;
  nextHref?: string;
  prevHref?: string;
  locale?: TcrnLocale | string;
}

export function Pagination({ label, shown, total, nextHref, prevHref, locale }: PaginationProps) {
  // Before the early return, so that every render calls the same hooks.
  const inheritedLocale = useInheritedLocale(locale);
  // A missing count is not a count of zero. Without product data the component must not
  // manufacture a range, and a complete page must not leave an inert navigation landmark.
  if (typeof shown !== "number" || typeof total !== "number" || shown >= total) return null;

  const copy = paginationLabels[resolveDocumentLocale(inheritedLocale)];
  return (
    <nav className="tcrn-pagination" aria-label={label}>
      <span className="tcrn-pagination__range">{copy.range(shown, total)}</span>
      {prevHref ? <a className="tcrn-link tcrn-pagination__prev" href={prevHref}>{copy.previous}</a> : null}
      {nextHref ? <a className="tcrn-link tcrn-pagination__next" href={nextHref}>{copy.next}</a> : null}
    </nav>
  );
}

/**
 * Paging with page numbers and a page-size choice, for a list whose total is known.
 *
 * Pagination above is a cursor: it says how far the reader has come and links on, and it cannot
 * know page numbers (TCRN-DS-STORY-096). This is the other model, offset paging (TCRN-DS-STORY-190):
 * the product knows the total and the page size, so the bar can say where the reader is, jump to a
 * page and change how many rows a page holds. It keeps no page of its own: page and pageSize come in
 * and onChange gives the next pair. A new page size always starts again at page 1; a new search or
 * filter is the product's state, so the product sets page 1 in the same update.
 *
 * At the ends previous and next stay in place, disabled with their reason, so the bar does not move
 * under a reader who presses repeatedly; when such a press disables the control, focus moves to the
 * current page number. The numbers are the first and last page and one page on each side of the
 * current one; a gap of one page shows that page, a longer one an ellipsis.
 */
interface NumberedPaginationLabels {
  range: (start: string, end: string, total: string) => ReactNode;
  single: (total: string) => ReactNode;
  perPage: string;
  option: (size: string) => string;
  previous: string;
  next: string;
  page: (page: string) => string;
  status: (page: string, count: string) => string;
  firstReason: string;
  lastReason: string;
  loadingReason: string;
}

const numberedPaginationLabels: Record<TcrnLocale, NumberedPaginationLabels> = {
  "zh-CN": {
    range: (start, end, total) => <>第 <b>{start}–{end}</b> 条，共 <b>{total}</b> 条</>,
    single: (total) => <>共 <b>{total}</b> 条</>,
    perPage: "每页",
    option: (size) => `${size} 条`,
    previous: "上一页",
    next: "下一页",
    page: (page) => `第 ${page} 页`,
    status: (page, count) => `第 ${page} 页，共 ${count} 页`,
    firstReason: "已经是第一页",
    lastReason: "已经是最后一页",
    loadingReason: "正在加载",
  },
  en: {
    range: (start, end, total) => <><b>{start}–{end}</b> of <b>{total}</b></>,
    single: (total) => <><b>{total}</b> in total</>,
    perPage: "Per page",
    option: (size) => size,
    previous: "Previous",
    next: "Next",
    page: (page) => `Page ${page}`,
    status: (page, count) => `Page ${page} of ${count}`,
    firstReason: "This is the first page",
    lastReason: "This is the last page",
    loadingReason: "Loading",
  },
  ja: {
    range: (start, end, total) => <><b>{total}</b> 件中 <b>{start}–{end}</b> 件</>,
    single: (total) => <>全 <b>{total}</b> 件</>,
    perPage: "表示件数",
    option: (size) => `${size} 件`,
    previous: "前へ",
    next: "次へ",
    page: (page) => `${page} ページ`,
    status: (page, count) => `${count} ページ中 ${page} ページ目`,
    firstReason: "最初のページです",
    lastReason: "最後のページです",
    loadingReason: "読み込み中です",
  },
  ko: {
    range: (start, end, total) => <>전체 <b>{total}</b>개 중 <b>{start}–{end}</b>번째</>,
    single: (total) => <>전체 <b>{total}</b>개</>,
    perPage: "페이지당",
    option: (size) => `${size}개`,
    previous: "이전",
    next: "다음",
    page: (page) => `${page}페이지`,
    status: (page, count) => `${count}페이지 중 ${page}페이지`,
    firstReason: "첫 페이지입니다",
    lastReason: "마지막 페이지입니다",
    loadingReason: "불러오는 중입니다",
  },
  fr: {
    range: (start, end, total) => <><b>{start}–{end}</b> sur <b>{total}</b></>,
    single: (total) => <><b>{total}</b> au total</>,
    perPage: "Par page",
    option: (size) => size,
    previous: "Précédent",
    next: "Suivant",
    page: (page) => `Page ${page}`,
    status: (page, count) => `Page ${page} sur ${count}`,
    firstReason: "C’est la première page",
    lastReason: "C’est la dernière page",
    loadingReason: "Chargement en cours",
  },
};

// Written out rather than through Intl, so a server render and the browser group a count the same way.
function groupedCount(value: number, locale: TcrnLocale): string {
  return String(Math.trunc(Math.abs(value))).replace(/\B(?=(\d{3})+(?!\d))/g, locale === "fr" ? "\u202f" : ",");
}

type NumberedPaginationItem = number | "gap-start" | "gap-end";

/**
 * The page positions: the first and the last page, the current page and one on each side, at most
 * seven. A gap of one page shows that page; a longer gap is an ellipsis.
 */
function numberedPaginationItems(page: number, count: number): NumberedPaginationItem[] {
  const range = (start: number, end: number) => Array.from({ length: Math.max(end - start + 1, 0) }, (_, index) => start + index);
  const endPages = range(Math.max(count, 2), count);
  // Three middle positions, shifted inward near either end so the bar keeps its seven places.
  const middleStart = Math.max(Math.min(page - 1, count - 4), 3);
  const middleEnd = Math.min(Math.max(page + 1, 5), endPages.length > 0 ? endPages[0]! - 2 : count - 1);
  return [
    1,
    ...(middleStart > 3 ? ["gap-start" as const] : 2 < count - 1 ? [2] : []),
    ...range(middleStart, middleEnd),
    ...(middleEnd < count - 2 ? ["gap-end" as const] : count - 1 > 1 ? [count - 1] : []),
    ...endPages,
  ];
}

export interface NumberedPaginationProps {
  /** Names the navigation landmark, for example "Invoice pages". */
  label: string;
  /** The current page, from 1. */
  page: number;
  /** The number of records in the whole list. With 0 nothing is rendered. */
  total: number;
  pageSize: number;
  /** The page sizes to offer. Without it there is no page-size choice. */
  pageSizeOptions?: readonly number[];
  /** Gives the next page and page size. A new page size always comes with page 1. */
  onChange: (next: { page: number; pageSize: number }) => void;
  /** Renders the page numbers, previous and next as links to these addresses instead of buttons. */
  getPageHref?: (page: number, pageSize: number) => string;
  /** The next page is loading: previous, next and the numbers wait; the page-size choice stays. */
  loading?: boolean;
  locale?: TcrnLocale | string;
}

export function NumberedPagination({ label, page, total, pageSize, pageSizeOptions, onChange, getPageHref, loading = false, locale }: NumberedPaginationProps) {
  // Before the early return, so that every render calls the same hooks.
  const resolvedLocale = resolveDocumentLocale(useInheritedLocale(locale));
  const copy = numberedPaginationLabels[resolvedLocale];
  const sizeId = useId();
  const reasonId = useId();
  const navRef = useRef<HTMLElement>(null);
  const pendingStep = useRef<{ direction: "previous" | "next"; from: number } | null>(null);
  const announced = useRef<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const size = Number.isFinite(pageSize) && pageSize >= 1 ? Math.trunc(pageSize) : 1;
  const count = Number.isFinite(total) && total > 0 ? Math.ceil(total / size) : 0;
  // A page past the end is shown as the last page; the product resets it when its filters change.
  const current = Math.min(Math.max(Number.isFinite(page) ? Math.trunc(page) : 1, 1), Math.max(count, 1));
  const text = (value: number) => groupedCount(value, resolvedLocale);

  // The new page is said once it is shown; the first render says nothing.
  useEffect(() => {
    const shown = count > 1 ? `${current}/${count}` : "";
    if (announced.current === null || announced.current === shown) {
      announced.current = shown;
      return;
    }
    announced.current = shown;
    setAnnouncement(shown ? copy.status(groupedCount(current, resolvedLocale), groupedCount(count, resolvedLocale)) : "");
  }, [current, count, copy, resolvedLocale]);

  // A press on previous or next that reaches the first or last page disables that control; focus
  // then moves to the current page number instead of falling back to the document.
  useEffect(() => {
    const step = pendingStep.current;
    if (!step || step.from === current) return;
    pendingStep.current = null;
    const nav = navRef.current;
    const control = nav?.querySelector<HTMLButtonElement>(`[data-numbered-pagination-step="${step.direction}"]`);
    if (!nav || !control?.disabled) return;
    const active = document.activeElement;
    if (active && active !== document.body && active !== control) return;
    nav.querySelector<HTMLElement>('.tcrn-numbered-pagination__page[aria-current="page"]')?.focus();
  });

  if (count === 0) return null;

  const asLinks = Boolean(getPageHref) && !loading;
  const options = pageSizeOptions && pageSizeOptions.length > 0
    ? (pageSizeOptions.includes(size) ? [...pageSizeOptions] : [...pageSizeOptions, size])
    : null;
  const go = (target: number) => {
    if (!loading && target !== current) onChange({ page: target, pageSize: size });
  };
  const waiting = loading ? { "aria-disabled": true, "aria-describedby": reasonId } : {};

  const step = (direction: "previous" | "next") => {
    const target = direction === "previous" ? current - 1 : current + 1;
    const atEnd = direction === "previous" ? current <= 1 : current >= count;
    const name = direction === "previous" ? copy.previous : copy.next;
    const icon = <Icon name={direction === "previous" ? "chevron-left" : "chevron-right"} size="sm" />;
    const shared = { variant: "secondary" as const, size: "sm" as const, className: "tcrn-numbered-pagination__step", "data-numbered-pagination-step": direction };
    // A pagination inside a form never submits it.
    const button = { type: "button" as const, ...shared };
    if (atEnd) {
      return direction === "previous"
        ? <Button {...button} disabled disabledReason={copy.firstReason}>{icon}{name}</Button>
        : <Button {...button} disabled disabledReason={copy.lastReason}>{name}{icon}</Button>;
    }
    if (asLinks) {
      const href = getPageHref!(target, size);
      return direction === "previous"
        ? <LinkButton {...shared} href={href}>{icon}{name}</LinkButton>
        : <LinkButton {...shared} href={href}>{name}{icon}</LinkButton>;
    }
    const press = () => {
      if (loading) return;
      pendingStep.current = { direction, from: current };
      go(target);
    };
    const title = loading ? `${name} — ${copy.loadingReason}` : undefined;
    return direction === "previous"
      ? <Button {...button} {...waiting} title={title} onClick={press}>{icon}{name}</Button>
      : <Button {...button} {...waiting} title={title} onClick={press}>{name}{icon}</Button>;
  };

  const pages = numberedPaginationItems(current, count).map((item) => {
    if (typeof item === "string") return <li key={item} className="tcrn-numbered-pagination__gap" aria-hidden="true">…</li>;
    const name = copy.page(text(item));
    const marked = item === current ? "page" : undefined;
    return (
      <li key={item}>
        {asLinks ? (
          <LinkButton variant="quiet" size="sm" className="tcrn-numbered-pagination__page" href={getPageHref!(item, size)}
            aria-label={name} title={name} aria-current={marked}
          >{text(item)}</LinkButton>
        ) : (
          <Button type="button" variant="quiet" size="sm" className="tcrn-numbered-pagination__page" {...waiting}
            aria-label={name} title={loading ? `${name} — ${copy.loadingReason}` : name} aria-current={marked} onClick={() => go(item)}
          >{text(item)}</Button>
        )}
      </li>
    );
  });

  return (
    <nav ref={navRef} className="tcrn-numbered-pagination" aria-label={label} aria-busy={loading || undefined} data-page-count={count}>
      <div className="tcrn-numbered-pagination__bar">
        <div className="tcrn-numbered-pagination__summary">
          <span className="tcrn-numbered-pagination__range">
            {count === 1 ? copy.single(text(total)) : copy.range(text((current - 1) * size + 1), text(Math.min(current * size, total)), text(total))}
          </span>
          {options ? (
            <span className="tcrn-numbered-pagination__size">
              <label htmlFor={sizeId}>{copy.perPage}</label>
              <Select id={sizeId} className="tcrn-select--sm" value={String(size)}
                options={options.map((value) => ({ value: String(value), label: copy.option(text(value)) }))}
                onChange={(event) => onChange({ page: 1, pageSize: Number(event.target.value) })}
              />
            </span>
          ) : null}
        </div>
        {count > 1 ? (
          <div className="tcrn-numbered-pagination__controls">
            {step("previous")}
            <ul className="tcrn-numbered-pagination__pages">{pages}</ul>
            {step("next")}
          </div>
        ) : null}
      </div>
      {loading ? <span id={reasonId} className="tcrn-sr-only">{copy.loadingReason}</span> : null}
      <span className="tcrn-live-region" role="status">{announcement}</span>
    </nav>
  );
}

// The component stylesheet is composed in ../../styles/: one module per family, joined in
// cascade order by styles/index.ts. It is re-exported here so the public export and every
// existing import of it from this module keep working.
export { tcrnComponentCss } from "../../styles/index.js";
