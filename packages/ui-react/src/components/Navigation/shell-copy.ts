// Visible and accessible copy of the top-band shell parts (TCRN-DS-INIT-016, C-10): one table,
// five locales from one source (the locales of tcrnSupportedLocales). The shell parts read it
// through tcrnShellCopyFor(); a part that needs a new string adds its key in all five locales.
//
// TCRN-DS-SUB-114: the brand button's name, which says what pressing it does to the full menu
// and names the product (07a board: "展开导航 · TCRN TMS" closed, "收起导航 · TCRN TMS" open).
// TCRN-DS-SUB-115: the name of the pinned items group in the top band (07a board: "固定项").
// TCRN-DS-SUB-116: the full menu's name ("导航"), its search placeholder and the label of the
// current position in its bottom bar ("当前位置"). The board's placeholder names the TMS objects
// ("搜索页面、艺人、合约"); the built-in one is product-neutral and a product may pass its own.
// TCRN-DS-SUB-117: the full menu's extra group narrower than 1024, where the band shows no pinned
// items and the menu lists them all ("已固定").
// TCRN-DS-SUB-118: the drop-down's search placeholder, which names the pinned entry ("搜索合约").
// TCRN-DS-SUB-119: the top-right cluster of ProductShell (07a board: the bell "通知 · 3 条未读" and the
// avatar "林晓 · 账户、切换产品、主题与语言") and its avatar menu: the account, the product switcher,
// and the theme and language, which moved there from the old top bar (decomposition problem 14).
// TCRN-DS-SUB-126: the Sheet's two lists, 760 wide and narrower (07a board, screen A8: the pinned
// entries under "固定项 · 4", then every group under "全部").
// TCRN-DS-SUB-148: an instance's landmark names, so that two shells on one page (the documentation
// shell and a shell in its paper) say their pinned items and their trails apart: the instance's
// name, then the landmark's own.
// TCRN-DS-SUB-184: the instance's name reaches every named landmark of the shell (the band, the
// pinned items, the full menu and its bottom bar, the Sheet, the drop-downs, the avatar menu and its
// product switcher, the content region and the trail), always through landmarkOf.
import { createContext, useContext } from "react";
import type { TcrnProductLogoId } from "./Navigation.js";
import type { TcrnLocale } from "@tcrn/ui-copy-state";
import { resolveDocumentLocale, useInheritedLocale } from "../../utils.js";

export interface TcrnShellCopy {
  /** Brand button name while the full menu is closed: pressing it opens the navigation. */
  openNavigationOf: (productName: string) => string;
  /** Brand button name while the full menu is open: pressing it closes the navigation. */
  closeNavigationOf: (productName: string) => string;
  /** Name of the pinned items group in the top band. */
  pinnedItems: string;
  /** Name of the right-aligned backoffice pinned items group in the top band (STORY-157). */
  backofficePinnedItems?: string;
  /** Screen-reader hint for pinned or menu links that open in a new window (STORY-157). */
  opensInNewWindow?: string;
  /** Default disabled reason when a shell pin or nav item is unavailable in the current role/route (STORY-157). */
  navItemUnavailable?: string;
  /** Name of the full menu (the dialog the brand button opens). */
  navigation: string;
  /** Placeholder of the full menu's search. */
  searchNavigation: string;
  /** Label of the current position in the full menu's bottom bar; also the name of that trail. */
  currentPosition: string;
  /** Title of the full menu's group of pinned items, shown narrower than 1024. */
  pinnedGroup: string;
  /** Placeholder of a drop-down's search, which searches the pinned entry's part of the menu. */
  searchWithin: (name: string) => string;
  /** Name of the avatar menu, and of the avatar when no account is given. */
  account: string;
  /** Avatar name: the reader and what the menu holds. */
  accountMenuOf: (name: string) => string;
  /** Name and heading of the avatar menu's product switcher. */
  switchProduct: string;
  /** Name of the avatar menu's theme and language controls. */
  themeAndLanguage: string;
  /** Heading of the avatar menu's user preferences section. */
  userPreferences?: string;
  /** Accessible and visible label for the theme dropdown inside user preferences. */
  themeLabel?: string;
  /** Accessible and visible label for the language dropdown inside user preferences. */
  languageLabel?: string;
  /** Theme dropdown option label for light mode. */
  themeOptionLight?: string;
  /** Theme dropdown option label for dark mode. */
  themeOptionDark?: string;
  /** Theme dropdown option label for seasonal halloween mode. */
  themeOptionHalloween?: string;
  /** Bell name, with the unread count when there is one. */
  notificationsOf: (unread: number) => string;
  /** Title of the Sheet's list of pinned entries, with their count. */
  pinnedItemsOf: (count: number) => string;
  /** Title of the Sheet's list of every group. */
  allNavigation: string;
  /** A landmark's name in one shell of several on a page: the shell's name, then the landmark's. */
  landmarkOf: (prefix: string, name: string) => string;
}

export const tcrnShellCopy: Readonly<Record<TcrnLocale, TcrnShellCopy>> = {
  "zh-CN": {
    openNavigationOf: (productName) => `展开导航 · ${productName}`,
    closeNavigationOf: (productName) => `收起导航 · ${productName}`,
    pinnedItems: "固定项",
    backofficePinnedItems: "后台固定项",
    opensInNewWindow: "在新窗口打开",
    navItemUnavailable: "当前角色或路由下无权访问该入口",
    navigation: "导航",
    searchNavigation: "搜索页面与内容",
    currentPosition: "当前位置",
    pinnedGroup: "已固定",
    searchWithin: (name) => `搜索${name}`,
    account: "账户",
    accountMenuOf: (name) => `${name} · 账户、切换产品、主题与语言`,
    switchProduct: "切换产品",
    themeAndLanguage: "主题与语言",
    userPreferences: "用户偏好",
    themeLabel: "主题",
    languageLabel: "语言",
    themeOptionLight: "浅色",
    themeOptionDark: "深色",
    themeOptionHalloween: "万圣节",
    notificationsOf: (unread) => (unread > 0 ? `通知 · ${unread} 条未读` : "通知"),
    pinnedItemsOf: (count) => `固定项 · ${count}`,
    allNavigation: "全部",
    landmarkOf: (prefix, name) => `${prefix} · ${name}`
  },
  en: {
    openNavigationOf: (productName) => `Open navigation · ${productName}`,
    closeNavigationOf: (productName) => `Close navigation · ${productName}`,
    pinnedItems: "Pinned items",
    backofficePinnedItems: "Backoffice pinned items",
    opensInNewWindow: "Opens in a new window",
    navItemUnavailable: "Navigation item unavailable for this role or route",
    navigation: "Navigation",
    searchNavigation: "Search pages and content",
    currentPosition: "Current location",
    pinnedGroup: "Pinned",
    searchWithin: (name) => `Search ${name}`,
    account: "Account",
    accountMenuOf: (name) => `${name} · Account, switch product, theme and language`,
    switchProduct: "Switch product",
    themeAndLanguage: "Theme and language",
    userPreferences: "User preferences",
    themeLabel: "Theme",
    languageLabel: "Language",
    themeOptionLight: "Light",
    themeOptionDark: "Dark",
    themeOptionHalloween: "Halloween",
    notificationsOf: (unread) => (unread > 0 ? `Notifications · ${unread} unread` : "Notifications"),
    pinnedItemsOf: (count) => `Pinned items · ${count}`,
    allNavigation: "All",
    landmarkOf: (prefix, name) => `${prefix} · ${name}`
  },
  ja: {
    openNavigationOf: (productName) => `ナビゲーションを開く · ${productName}`,
    closeNavigationOf: (productName) => `ナビゲーションを閉じる · ${productName}`,
    pinnedItems: "固定した項目",
    backofficePinnedItems: "管理固定項目",
    opensInNewWindow: "新しいウィンドウで開く",
    navItemUnavailable: "現在の権限またはルートではこの項目を利用できません",
    navigation: "ナビゲーション",
    searchNavigation: "ページとコンテンツを検索",
    currentPosition: "現在の位置",
    pinnedGroup: "固定済み",
    searchWithin: (name) => `${name}を検索`,
    account: "アカウント",
    accountMenuOf: (name) => `${name} · アカウント、プロダクトの切り替え、テーマと言語`,
    switchProduct: "プロダクトを切り替え",
    themeAndLanguage: "テーマと言語",
    userPreferences: "ユーザー設定",
    themeLabel: "テーマ",
    languageLabel: "言語",
    themeOptionLight: "ライト",
    themeOptionDark: "ダーク",
    themeOptionHalloween: "ハロウィン",
    notificationsOf: (unread) => (unread > 0 ? `通知 · 未読 ${unread} 件` : "通知"),
    pinnedItemsOf: (count) => `固定した項目 · ${count}`,
    allNavigation: "すべて",
    landmarkOf: (prefix, name) => `${prefix} · ${name}`
  },
  ko: {
    openNavigationOf: (productName) => `내비게이션 열기 · ${productName}`,
    closeNavigationOf: (productName) => `내비게이션 닫기 · ${productName}`,
    pinnedItems: "고정한 항목",
    backofficePinnedItems: "관리 고정 항목",
    opensInNewWindow: "새 창에서 열기",
    navItemUnavailable: "현재 역할이나 경로에서는 이 항목을 사용할 수 없습니다",
    navigation: "내비게이션",
    searchNavigation: "페이지와 콘텐츠 검색",
    currentPosition: "현재 위치",
    pinnedGroup: "고정됨",
    searchWithin: (name) => `${name} 검색`,
    account: "계정",
    accountMenuOf: (name) => `${name} · 계정, 제품 전환, 테마와 언어`,
    switchProduct: "제품 전환",
    themeAndLanguage: "테마와 언어",
    userPreferences: "사용자 환경설정",
    themeLabel: "테마",
    languageLabel: "언어",
    themeOptionLight: "라이트",
    themeOptionDark: "다크",
    themeOptionHalloween: "할로윈",
    notificationsOf: (unread) => (unread > 0 ? `알림 · 읽지 않음 ${unread}개` : "알림"),
    pinnedItemsOf: (count) => `고정한 항목 · ${count}`,
    allNavigation: "전체",
    landmarkOf: (prefix, name) => `${prefix} · ${name}`
  },
  fr: {
    openNavigationOf: (productName) => `Ouvrir la navigation · ${productName}`,
    closeNavigationOf: (productName) => `Fermer la navigation · ${productName}`,
    pinnedItems: "Éléments épinglés",
    backofficePinnedItems: "Éléments d’administration épinglés",
    opensInNewWindow: "Ouvre dans une nouvelle fenêtre",
    navItemUnavailable: "Élément indisponible pour ce rôle ou cette route",
    navigation: "Navigation",
    searchNavigation: "Rechercher des pages et des contenus",
    currentPosition: "Emplacement actuel",
    pinnedGroup: "Épinglés",
    searchWithin: (name) => `Rechercher dans ${name}`,
    account: "Compte",
    accountMenuOf: (name) => `${name} · Compte, changer de produit, thème et langue`,
    switchProduct: "Changer de produit",
    themeAndLanguage: "Thème et langue",
    userPreferences: "Préférences utilisateur",
    themeLabel: "Thème",
    languageLabel: "Langue",
    themeOptionLight: "Clair",
    themeOptionDark: "Sombre",
    themeOptionHalloween: "Halloween",
    notificationsOf: (unread) => (unread > 0 ? `Notifications · ${unread} non lues` : "Notifications"),
    pinnedItemsOf: (count) => `Éléments épinglés · ${count}`,
    allNavigation: "Tout",
    landmarkOf: (prefix, name) => `${prefix} · ${name}`
  }
};

/** The shell copy for the reader's language (the page's own when no locale is given). */
export function tcrnShellCopyFor(locale?: TcrnLocale | string): TcrnShellCopy {
  return tcrnShellCopy[resolveDocumentLocale(locale)];
}

/**
 * A landmark's name in a shell that may share the page with others (TCRN-DS-SUB-184): with the
 * shell's name (landmarkLabel) it is "{shell} · {name}" in the reader's language, through
 * landmarkOf; without one, or with a blank one, it is the landmark's own name, unchanged.
 */
export function tcrnShellLandmarkName(locale: TcrnLocale | string | undefined, prefix: string | undefined, name: string, copy = tcrnShellCopyFor(locale)): string {
  const shell = prefix?.trim();
  return shell ? copy.landmarkOf(shell, name) : name;
}

export interface ProductShellChromeCopy {
  switchToLight: string;
  switchToDark: string;
  switchToHalloween?: string;
  language: string;
  collapseSideNav: string;
  expandSideNav: string;
  /**
   * The mobile navigation control, which is a different control from the two
   * above and says a different thing.
   *
   * `collapseSideNav`/`expandSideNav` narrow the desktop rail to icons — the
   * destinations stay on screen. Below the mobile breakpoint the rail is not a
   * rail, and the same control would be a no-op, so it is hidden there; this
   * one shows and hides the navigation itself. Reusing either label would tell
   * a screen-reader user the rail is about to narrow when it is about to
   * disappear.
   */
  showNavigation: string;
  hideNavigation: string;
  breadcrumb: string;
  searchShell: string;
  searchPlaceholder: string;
  searchResults: string;
  searchEmpty: string;
  currentLocation: string;
  shellWorkspace: string;
  /** The skip link's text where it lands on the page's main content, the shell's default. */
  skipToContent: string;
  /**
   * The skip link's text where it lands on the shell's own content, a region inside a page that has
   * its own main (contentRole="region"). Without it such a shell uses `skipToContent` (TCRN-DS-STORY-191).
   */
  skipToShellContent?: string;
  /**
   * The five with no prop behind them at all.
   *
   * A bad default at least lets a consumer pass the right string; these were
   * literals inline in the JSX, so a product shipping a ja route had no way to
   * reach them short of forking the component. Two are the only accessible name
   * their nav has.
   */
  navItemUnavailable: string;
  moduleSections: string;
  sectionNavigation: string;
  productLauncher: string;
  productSwitcher: string;
  /**
   * Two names composed from a value the consumer supplied. Concatenating an
   * English word onto a translated product or module name yields a string in
   * neither language, so the composition is per locale.
   */
  brandHomeOf: (productName: string) => string;
  shellControlsOf: (moduleName: string) => string;
  /**
   * The pin control of a NavItem or NavGroup row (TCRN-DS-SUB-123). It is icon-only,
   * so this is its whole accessible name; it says the action and the row it acts on,
   * and the action flips with the pinned state.
   */
  pinToStrip: (label: string) => string;
  unpinFromStrip: (label: string) => string;
}

/** Complete shell copy for a product locale; no partial dictionary or implicit fallback. */
export interface ProductShellCopy {
  shell: TcrnShellCopy;
  chrome: ProductShellChromeCopy;
  productTagline: (productId: TcrnProductLogoId) => string;
}

export interface ProductShellLocaleDefinition<Locale extends string = string> {
  /** Product identifier, preserved in state, preferences and callbacks (for example zh_HANT). */
  locale: Locale;
  /** BCP 47 tag for the rendered subtree (for example zh-Hant). */
  lang: string;
  copy: ProductShellCopy;
}

export const productShellLocaleContext = createContext<ProductShellLocaleDefinition | undefined>(undefined);

/** A component with an explicit different locale keeps its own language. */
export function useProductShellLocale(locale?: string): ProductShellLocaleDefinition | undefined {
  const definition = useContext(productShellLocaleContext);
  return locale === undefined || locale === definition?.locale || locale === definition?.lang ? definition : undefined;
}

export function useTcrnShellCopy(locale?: string): TcrnShellCopy {
  const inheritedLocale = useInheritedLocale(locale);
  return useProductShellLocale(locale)?.copy.shell ?? tcrnShellCopyFor(inheritedLocale);
}
