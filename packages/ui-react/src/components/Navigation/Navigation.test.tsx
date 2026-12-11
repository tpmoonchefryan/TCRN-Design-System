import test from "node:test";
import assert from "node:assert/strict";
import { act, useState, type ReactNode } from "react";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Tabs,
  ModuleTabs,
  SectionTabs,
  SegmentedNav,
  Pagination,
  NumberedPagination,
  Breadcrumb,
  ProductLauncher,
  ProductSwitcher,
  ProductShell,
  ProductShellSearch,
  ShellBrandLockup,
  ShellLocaleMenu,
  ShellThemeMenu,
  ShellThemeToggle,
  SideNavCollapseButton,
  SkipLink,
  SideNav,
  NavGroup,
  NavItem,
  ProductLogo,
  ProductLockup,
  TcrnBrandMark,
  tcrnComponentCss,
  tcrnAdoptedProductMarks,
  tcrnProductLogoRegistry,
  tcrnProductMarkIds,
  tcrnProductMarkSvg,
  tcrnProductTagline,
  productShellCopyFor,
  readPreferenceCookieValues,
  useProductShellController,
  type ProductShellControllerConfig,
  type ProductShellNavGroup,
  type ProductShellProps,
  type ProductShellRequestPreferences,
  type ShellThemeMode
} from "./Navigation.js";
import { tcrnProductMarks } from "./product-marks.generated.js";
import { shellMenuPresentationContext } from "./ShellMenu.js";
import { tcrnShellCopyFor } from "./shell-copy.js";
import * as shellSegments from "../../styles/shell.css.js";
import * as shellIntroSegments from "../../styles/shell-intro.css.js";
import * as shellSheetSegments from "../../styles/shell-sheet.css.js";
import { PageHeader, StagePipeline, TocRail, ViewTabs } from "../DataDisplay/DomainDisplay.js";
import { TableToolbar } from "../DataDisplay/DataDisplay.js";
import { ClipboardCopyButton } from "../Clipboard/index.js";
import { EnvironmentBanner, StatusBadge, StatusSummaryPanel } from "../Feedback/index.js";
import { Icon } from "../Icon/index.js";
import { createResolvedTokenMap, createTokenMap } from "@tcrn/ui-tokens";
import { presentCopyState, tcrnSupportedLocales } from "@tcrn/ui-copy-state";
import { createDomInteractionHarness } from "../../test/dom-harness.js";
import { JSDOM } from "jsdom";

test("tabs use honest segmented navigation semantics", () => {
  const html = renderToStaticMarkup(<ModuleTabs items={[{ id: "overview", label: "Overview", selected: true }, { id: "proof", label: "Proof" }]} />);
  assert.match(html, /data-tab-semantics="segmented-navigation"/);
  assert.match(html, /aria-current="page"/);
  assert.match(html, /data-selected="true"/);
  assert.doesNotMatch(html, /role="tab"/);
  assert.doesNotMatch(html, /role="tablist"/);

  const segmented = renderToStaticMarkup(<SegmentedNav items={[{ id: "queue", label: "Queue", selected: true }, { id: "history", label: "History" }]} />);
  assert.match(segmented, /tcrn-segmented-nav/);
  assert.match(segmented, /data-tab-semantics="segmented-navigation"/);
  assert.doesNotMatch(segmented, /role="tab"/);

  const local = renderToStaticMarkup(<SectionTabs label="Settings sections" items={[{ id: "general", label: "General", selected: true }]} />);
  assert.match(local, /aria-label="Settings sections"/);
});

test("breadcrumb separates route segments without concatenating labels", () => {
  const html = renderToStaticMarkup(
    <Breadcrumb items={[{ id: "root", label: "TCRN" }, { id: "components", label: "Components", selected: true }]} />
  );
  assert.match(html, /class="tcrn-breadcrumb"/);
  assert.match(html, /data-icon-name="chevron-right"/);
  assert.match(html, /class="[^"]*tcrn-breadcrumb__separator/);
  assert.match(html, /aria-current="page">Components</);
  assert.doesNotMatch(html, /TCRNComponents/);
});

test("pagination only renders a truthful cursor range", () => {
  assert.equal(renderToStaticMarkup(<Pagination label="分页" />), "");
  assert.equal(renderToStaticMarkup(<Pagination label="分页" shown={10} total={10} nextHref="/next" />), "");

  const html = renderToStaticMarkup(
    <Pagination label="分页" shown={50} total={137} prevHref="/prev" nextHref="/next" locale="zh-CN" />,
  );
  assert.match(html, /class="tcrn-pagination"/);
  assert.match(html, /显示 <b>50<\/b> 条，共 <b>137<\/b> 条/);
  assert.match(html, /class="tcrn-link tcrn-pagination__prev" href="\/prev">上一页<\/a>/);
  assert.match(html, /class="tcrn-link tcrn-pagination__next" href="\/next">下一页<\/a>/);
  assert.doesNotMatch(html, /pageCount|第\s*\d+\s*页/u);

  const noNext = renderToStaticMarkup(<Pagination label="Pagination" shown={1} total={2} />);
  assert.doesNotMatch(noNext, /tcrn-pagination__next/);
});

// TCRN-DS-STORY-190: the page numbers a bar shows, with an asterisk on the current one.
const numberedPages = (html: string) => [...html.matchAll(/<li( class="tcrn-numbered-pagination__gap" aria-hidden="true")?>(.*?)<\/li>/g)]
  .map(([, gap, inner]) => gap ? "…" : `${/<span class="tcrn-button__label">([^<]+)</.exec(inner)?.[1]}${/aria-current="page"/.test(inner) ? "*" : ""}`).join(" ");
const numbered = (props: Partial<Parameters<typeof NumberedPagination>[0]> = {}) =>
  renderToStaticMarkup(<NumberedPagination label="结算单分页" page={4} total={137} pageSize={20} onChange={() => {}} {...props} />);

test("STORY-190 NumberedPagination shows the range, the page-size choice and button page numbers with the current one marked", () => {
  const html = numbered({ pageSizeOptions: [10, 20, 50, 100], locale: "zh-CN" });
  assert.match(html, /^<nav class="tcrn-numbered-pagination" aria-label="结算单分页" data-page-count="7">/);
  assert.match(html, /<span class="tcrn-numbered-pagination__range">第 <b>61–80<\/b> 条，共 <b>137<\/b> 条<\/span>/);
  assert.match(html, /<label for="([^"]+)">每页<\/label><span class="tcrn-select-wrap"><select id="\1"[^>]*class="tcrn-select tcrn-select--sm">/);
  assert.deepEqual([...html.matchAll(/<option value="(\d+)"( selected="")?>([^<]+)<\/option>/g)].map(([, value, selected, text]) => `${value}${selected ? "*" : ""}:${text}`),
    ["10:10 条", "20*:20 条", "50:50 条", "100:100 条"]);
  assert.equal(numberedPages(html), "1 2 3 4* 5 6 7");
  assert.match(html, /<button type="button" aria-label="第 4 页" title="第 4 页" aria-current="page" class="tcrn-button tcrn-button--quiet tcrn-button--sm tcrn-numbered-pagination__page"><span class="tcrn-button__label">4<\/span><\/button>/);
  // Previous and next are buttons with their arrows; neither is disabled on a middle page.
  assert.match(html, /<button type="button" data-numbered-pagination-step="previous" title="上一页" class="[^"]*tcrn-numbered-pagination__step"><svg[^>]*data-icon-name="chevron-left"[^>]*>.*?<\/svg><span class="tcrn-button__label">上一页<\/span><\/button>/);
  assert.match(html, /data-numbered-pagination-step="next" title="下一页" class="[^"]*"><span class="tcrn-button__label">下一页<\/span><svg[^>]*data-icon-name="chevron-right"/);
  assert.doesNotMatch(html, /disabled|aria-busy|aria-disabled/);
  assert.match(html, /<span class="tcrn-live-region" role="status"><\/span><\/nav>$/);
  // Without pageSizeOptions there is no choice.
  assert.doesNotMatch(numbered(), /<select|<label/);
});

test("STORY-190 NumberedPagination keeps the first and last page and one on each side, and an ellipsis only for two or more pages", () => {
  const many = (page: number) => numbered({ page, total: 1286, pageSize: 20, locale: "zh-CN" });
  assert.equal(numberedPages(many(1)), "1* 2 3 4 5 … 65");
  assert.equal(numberedPages(many(33)), "1 … 32 33* 34 … 65");
  assert.equal(numberedPages(many(65)), "1 … 61 62 63 64 65*");
  assert.match(many(33), /第 <b>641–660<\/b> 条，共 <b>1,286<\/b> 条/);
  assert.match(many(65), /第 <b>1,281–1,286<\/b> 条/);
  assert.equal(numberedPages(numbered({ page: 5, total: 160 })), "1 … 4 5* 6 7 8");
  assert.equal(numberedPages(numbered({ page: 4, total: 160 })), "1 2 3 4* 5 … 8");
  assert.equal(numberedPages(numbered({ page: 2, total: 50 })), "1 2* 3");
  // The ellipsis is not announced.
  assert.match(many(33), /<li class="tcrn-numbered-pagination__gap" aria-hidden="true">…<\/li>/);
});

test("STORY-190 at the first and last page previous and next stay, disabled with their reason; one page shows only the count; none renders nothing", () => {
  const first = numbered({ page: 1, locale: "zh-CN" });
  assert.match(first, /<button type="button" data-numbered-pagination-step="previous" disabled="" title="上一页 — 已经是第一页" aria-describedby="([^"]+)" data-disabled-reason="已经是第一页"[^>]*>.*?<span id="\1" class="tcrn-sr-only">已经是第一页<\/span><\/button>/);
  assert.doesNotMatch(first, /data-numbered-pagination-step="next" disabled/);
  assert.match(first, /第 <b>1–20<\/b> 条/);
  const last = numbered({ page: 7, locale: "zh-CN" });
  assert.match(last, /data-numbered-pagination-step="next" disabled="" title="下一页 — 已经是最后一页"/);
  assert.match(last, /第 <b>121–137<\/b> 条，共 <b>137<\/b> 条/);
  // A page past the end is shown as the last page.
  assert.equal(numberedPages(numbered({ page: 12 })), "1 2 3 4 5 6 7*");

  const single = numbered({ page: 1, total: 8, pageSizeOptions: [20, 50], locale: "zh-CN" });
  assert.match(single, /data-page-count="1"/);
  assert.match(single, /<span class="tcrn-numbered-pagination__range">共 <b>8<\/b> 条<\/span>/);
  assert.match(single, /<select/);
  assert.doesNotMatch(single, /tcrn-numbered-pagination__controls|<button/);
  assert.equal(numbered({ total: 0 }), "");
  assert.equal(numbered({ total: Number.NaN }), "");
});

test("STORY-190 getPageHref renders the numbers, previous and next as links, and loading makes them wait without leaving the Tab order", () => {
  const links = numbered({ getPageHref: (page, size) => `?page=${page}&pageSize=${size}`, locale: "en" });
  assert.match(links, /<a href="\?page=4&amp;pageSize=20" aria-label="Page 4" aria-current="page" title="Page 4" class="tcrn-link-button tcrn-link-button--quiet tcrn-link-button--sm tcrn-numbered-pagination__page">/);
  assert.match(links, /<a data-numbered-pagination-step="previous" href="\?page=3&amp;pageSize=20"/);
  assert.match(links, /<a data-numbered-pagination-step="next" href="\?page=5&amp;pageSize=20"/);
  assert.doesNotMatch(links, /<button/);
  // At an end the disabled step stays a button: a link cannot be disabled.
  assert.match(numbered({ page: 7, getPageHref: (page) => `?page=${page}` }), /<button type="button" data-numbered-pagination-step="next" disabled=""/);

  const loading = numbered({ loading: true, pageSizeOptions: [20, 50], getPageHref: (page) => `?page=${page}`, locale: "en" });
  assert.match(loading, /^<nav class="tcrn-numbered-pagination" aria-label="结算单分页" aria-busy="true" data-page-count="7">/);
  const reason = /<span id="([^"]+)" class="tcrn-sr-only">Loading<\/span>/.exec(loading)?.[1];
  assert.ok(reason, "one hidden reason for the waiting controls");
  assert.doesNotMatch(loading, /<a /, "while loading the controls are buttons");
  assert.equal((loading.match(new RegExp(`aria-disabled="true" aria-describedby="${reason}"`, "g")) ?? []).length, 9, "previous, seven numbers and next wait");
  assert.doesNotMatch(loading, / disabled=""/, "nothing leaves the Tab order");
  assert.match(loading, /aria-label="Page 4" title="Page 4 — Loading" aria-current="page"/);
  assert.match(loading, /<select[^>]*>/);
  assert.doesNotMatch(/<select[^>]*>/.exec(loading)?.[0] ?? "", /disabled/);
});

test("STORY-190 NumberedPagination speaks the five built-in languages and groups counts for each", () => {
  const read = (locale: string) => {
    const html = numbered({ page: 33, total: 1286, pageSize: 20, pageSizeOptions: [20], locale });
    return {
      range: /<span class="tcrn-numbered-pagination__range">(.*?)<\/span><span/.exec(html)?.[1]?.replace(/<\/?b>/g, ""),
      perPage: /<label[^>]*>([^<]+)<\/label>/.exec(html)?.[1],
      option: /<option[^>]*>([^<]+)<\/option>/.exec(html)?.[1],
      page: /aria-label="([^"]+)" title="[^"]+" aria-current="page"/.exec(html)?.[1],
      steps: [...html.matchAll(/data-numbered-pagination-step="\w+" title="([^"]+)"/g)].map((match) => match[1]),
    };
  };
  assert.deepEqual(read("zh-CN"), { range: "第 641–660 条，共 1,286 条", perPage: "每页", option: "20 条", page: "第 33 页", steps: ["上一页", "下一页"] });
  assert.deepEqual(read("en"), { range: "641–660 of 1,286", perPage: "Per page", option: "20", page: "Page 33", steps: ["Previous", "Next"] });
  assert.deepEqual(read("ja"), { range: "1,286 件中 641–660 件", perPage: "表示件数", option: "20 件", page: "33 ページ", steps: ["前へ", "次へ"] });
  assert.deepEqual(read("ko"), { range: "전체 1,286개 중 641–660번째", perPage: "페이지당", option: "20개", page: "33페이지", steps: ["이전", "다음"] });
  assert.deepEqual(read("fr"), { range: "641–660 sur 1\u202f286", perPage: "Par page", option: "20", page: "Page 33", steps: ["Précédent", "Suivant"] });
  assert.match(numbered({ page: 1, total: 8, locale: "en" }), /<b>8<\/b> in total/);
  assert.match(numbered({ page: 1, total: 1, locale: "fr" }), /<b>1<\/b> au total/);
});

test("STORY-190 the numbered pagination stylesheet stacks the bar at 720px and marks the current page with the button's own selected pair", () => {
  const start = tcrnComponentCss.indexOf(".tcrn-numbered-pagination {");
  assert.ok(start > 0);
  const css = tcrnComponentCss.slice(start, tcrnComponentCss.indexOf("@container tcrn-numbered-pagination", start) + 700);
  assert.match(css, /container: tcrn-numbered-pagination \/ inline-size;/);
  assert.match(css, /\.tcrn-numbered-pagination__page\[aria-current="page"\] \{\s*--tcrn-pair-fill: var\(--tcrn-pair-fill-s\);\s*--tcrn-pair-ink: var\(--tcrn-pair-ink-s\);\s*--tcrn-pair-edge: var\(--tcrn-pair-edge-s\);\s*--tcrn-pair-weight: 600;/);
  assert.match(css, /\.tcrn-numbered-pagination__page\[aria-current="page"\]:where\(:focus-visible, \[data-tcrn-preview-state="focus"\]\) \{\s*--tcrn-pair-edge: var\(--tcrn-pair-edge-f\);/);
  assert.match(css, /@container tcrn-numbered-pagination \(max-width: 720px\) \{\s*\.tcrn-numbered-pagination__bar \{\s*flex-direction: column;/);
  assert.match(css, /\.tcrn-numbered-pagination__step \.tcrn-button__label \{\s*position: absolute;/);
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b|rgba?\(/i);
});

// The href is the whole capability, and until this test existed it was unasserted:
// every breadcrumb check in this repository read the nav element, the separator, or
// the aria-current span, so `Breadcrumb` could have gone back to rendering inert
// spans and the full gate suite would have stayed green. That is the shape of the
// defect a consumer reported — a trail that says where you are and offers no way to
// leave — surviving as a component that passes its own tests.
test("breadcrumb ancestors are links and the current page is not", () => {
  const html = renderToStaticMarkup(
    <Breadcrumb
      items={[
        { id: "projects", label: "Design System", href: "/work-items?project=ds" },
        { id: "epic", label: "EPIC-030", href: "/work-items/TCRN-AOS-EPIC-030" },
        { id: "story", label: "STORY-104", selected: true }
      ]}
    />
  );
  assert.match(html, /<a class="tcrn-breadcrumb__crumb" href="\/work-items\?project=ds" title="Design System">Design System<\/a>/);
  assert.match(html, /<a class="tcrn-breadcrumb__crumb" href="\/work-items\/TCRN-AOS-EPIC-030" title="EPIC-030">EPIC-030<\/a>/);
  // The crumb the reader is standing on stays inert with aria-current, which is what
  // tells a screen-reader user which end of the trail they are at. A link here would
  // be a link to the page they are already on.
  assert.match(html, /<b class="tcrn-breadcrumb__crumb" title="STORY-104" aria-current="page">STORY-104<\/b>/);
  assert.equal((html.match(/<a /g) ?? []).length, 2);

  // `selected` outranks `href`, so a consumer that supplies both — the natural
  // mistake when the trail is built by mapping over ancestors — still gets an inert
  // current crumb rather than a self-link.
  const bothHtml = renderToStaticMarkup(
    <Breadcrumb items={[{ id: "here", label: "Here", href: "/here", selected: true }]} />
  );
  assert.doesNotMatch(bothHtml, /<a /);
  assert.match(bothHtml, /aria-current="page">Here</);

  // A trail with no hrefs at all is still legal markup — the component cannot know
  // whether a route has ancestors — so the rule that a drilled-down route must carry
  // them is enforced where the route is known: the consumer's own way-back gate.
  const inertHtml = renderToStaticMarkup(
    <Breadcrumb items={[{ id: "a", label: "A" }, { id: "b", label: "B", selected: true }]} />
  );
  assert.doesNotMatch(inertHtml, /<a /);
});

test("side navigation primitives render package-backed hierarchy and disabled reasons", () => {
  const html = renderToStaticMarkup(
    <>
      <SkipLink href="#content">Skip to content</SkipLink>
      <SideNav label="Component navigation">
        <NavGroup label="Components" selected>
          <NavItem href="#navigation" iconName="panel-left-open" selected>Navigation</NavItem>
          <NavItem href="#governance">Welcome and governance</NavItem>
          <NavItem href="#proof" iconName="alert-triangle" disabled disabledReason="Requires proof route">Proof</NavItem>
        </NavGroup>
      </SideNav>
    </>
  );
  assert.match(html, /class="tcrn-skip-link"/);
  assert.match(html, /class="tcrn-side-nav"/);
  assert.match(html, /data-navigation-primitive="side-nav"/);
  assert.match(html, /class="tcrn-nav-group"/);
  assert.match(html, /data-navigation-primitive="nav-group"/);
  assert.match(html, /class="tcrn-nav-item"/);
  assert.match(html, /aria-current="page"/);
  assert.match(html, /data-nav-item-has-icon="true"/);
  assert.match(html, /data-nav-item-has-icon="false"/);
  assert.match(html, /data-icon-name="panel-left-open"/);
  assert.match(html, /aria-disabled="true"/);
  assert.match(html, /data-disabled-reason="Requires proof route"/);
  assert.match(html, /title="Requires proof route"/);
  assert.match(html, /tabindex="-1"/);
  assert.doesNotMatch(html, /href="#proof"/);
  assert.match(html, /class="tcrn-nav-item__disabled-reason"/);
  assert.match(html, />Requires proof route</);
  const describedBy = html.match(/aria-describedby="([^"]+)"/)?.[1];
  assert.ok(describedBy);
  const reasonElement = html.match(/<span id="([^"]+)" class="tcrn-nav-item__disabled-reason">Requires proof route<\/span>/);
  assert.ok(reasonElement);
  assert.equal(describedBy, reasonElement[1]);
  assert.doesNotMatch(html, /tcrn-sr-only[^>]*>Requires proof route/);
  assert.doesNotMatch(html, /role="tab"/);
});



// Composition one (O-1, TCRN-DS-SUB-090): the shell geometry comes from the shell tokens, the
// rail sits on the canvas colour with no right edge, and above the mobile breakpoint the rail
// guide column is 16 / 48 and the workspace is a sheet 12 from the shell edges.


// The five-locale taglines of STORY-127, as the story states them. The registry
// takes them from the design contract; asserting the story's own words here is what
// catches the contract and the story drifting apart.
const storyTaglines = {
  tms: { "zh-CN": "艺人管理系统", en: "Talent Management System", ja: "タレントマネジメントシステム", ko: "탤런트 관리 시스템", fr: "Système de gestion des talents" },
  einzbern: { "zh-CN": "项目记忆引擎", en: "Project memory engine", ja: "プロジェクト記憶エンジン", ko: "프로젝트 메모리 엔진", fr: "Moteur de mémoire de projet" },
  "mana-orchestrate": { "zh-CN": "项目记忆助手", en: "Project memory assistant", ja: "プロジェクト記憶アシスタント", ko: "프로젝트 메모리 어시스턴트", fr: "Assistant mémoire de projet" },
  "design-system": { "zh-CN": "设计系统", en: "Design System", ja: "デザインシステム", ko: "디자인 시스템", fr: "Système de design" }
} as const;



test("Einzbern and Mana Orchestrate are whole serif names with the byline and no host name", () => {
  assert.equal(tcrnProductLogoRegistry.einzbern.lineOne, "Einzbern");
  assert.equal(tcrnProductLogoRegistry["mana-orchestrate"].lineOne, "Mana Orchestrate");
  for (const productId of ["tms", "einzbern", "mana-orchestrate", "design-system", "voxward", "platform"] as const) {
    const entry = tcrnProductLogoRegistry[productId], serif = productId === "einzbern" || productId === "mana-orchestrate";
    assert.equal(entry.wordmark, serif ? "serif" : "sans");
    if (serif) { assert.equal(entry.byline, "by TCRN");assert.equal(entry.lineOneSuffix, null); }
    for (const locale of ["zh-CN", "en", "ja", "ko", "fr"] as const) for (const scale of ["lockup", "rail"] as const) {
      const html = renderToStaticMarkup(<ProductLockup productId={productId} locale={locale} scale={scale} />), dom = new JSDOM(html);
      try {
        const root = dom.window.document.querySelector('.tcrn-product-logo'), tagline = tcrnProductTagline(productId, locale);
        assert.ok(root?.classList.contains("tcrn-brand-lockup"));
        assert.equal(root?.classList.contains("tcrn-product-logo--serif"), serif);
        assert.equal(root?.classList.contains("tcrn-product-logo--rail"), scale === "rail");
        assert.equal(root?.getAttribute("data-product-id"), productId);
        assert.equal(root?.getAttribute("data-product-wordmark"), entry.wordmark);
        assert.equal(root?.getAttribute("role"), "img");
        assert.equal(root?.getAttribute("aria-label"), `${entry.lineOne} ${tagline}`);
        const line = root?.querySelector('.tcrn-product-logo__line-one');
        assert.equal(line?.textContent, entry.lineOne);assert.equal(line?.getAttribute("title"), entry.lineOne);
        assert.equal(root?.querySelector('.tcrn-product-logo__line-one-base')?.textContent, entry.lineOneBase);
        assert.equal(root?.querySelector('.tcrn-product-logo__line-one-suffix')?.textContent ?? null, entry.lineOneSuffix);
        assert.equal(root?.querySelector('.tcrn-product-logo__line-two')?.textContent, tagline);
        assert.equal(root?.querySelector('.tcrn-product-logo__line-two')?.getAttribute("title"), tagline);
        assert.equal(root?.querySelector('.tcrn-product-logo__byline')?.textContent ?? null, scale === "lockup" ? entry.byline : null);
        assert.ok(root?.querySelector(`svg.tcrn-brand-mark[data-product-mark="${productId}"]`));
        assert.doesNotMatch(html, /Claude|Codex/i);
        if (productId === "mana-orchestrate" && locale === "ja") assert.equal(tagline, "プロジェクト記憶アシスタント");
      } finally { dom.window.close(); }
    }
  }
  assert.doesNotMatch(JSON.stringify(tcrnProductLogoRegistry), /Claude|Codex/i);
});


const shellLocales = [
  { locale: "en", nativeName: "English" },
  { locale: "zh-CN", nativeName: "简体中文" }
];

const shellNavGroups: ProductShellNavGroup[] = [
  {
    id: "talent",
    label: "Talent",
    items: [
      { id: "roster", label: "Roster", href: "/roster", iconName: "users", selected: true },
      {
        id: "contracts",
        label: "Contracts",
        iconName: "layers",
        children: [
          { id: "contracts-active", label: "Active", href: "/contracts/active" },
          { id: "contracts-drafts", label: "Drafts", href: "/contracts/drafts" }
        ]
      }
    ]
  },
  { id: "finance", label: "Finance", items: [{ id: "statements", label: "Statements", href: "/statements", iconName: "database" }] }
];

test("STORY-140 GWT2 product shell renders one shell: the band, the cluster and the paper, with no side rail", () => {
  const html = renderToStaticMarkup(
    <ProductShell
      productName="TCRN TMS"
      moduleName="Talent"
      brandProductId="tms"
      currentRouteLabel="Roster"
      pageHeader={{ title: "Roster" }}
      currentRouteLabelKey="story.roster.title"
      navGroups={shellNavGroups}
      pinnedIds={["roster", "contracts"]}
      onPinnedChange={() => undefined}
      notifications={{ unread: 3 }}
      account={{ name: "Lin Xiao" }}
      locales={shellLocales}
      currentLocale="en"
      currentTheme="dark"
    >
      <section>Fixture-safe roster content</section>
    </ProductShell>
  );

  assert.match(html, /^<div data-shell="" class="tcrn-product-shell" data-state="closed"/);
  assert.match(html, /data-package-backed-product-shell-boundary="top-band-shell-v2"/);
  assert.match(html, /data-product-shell-pattern="top-band"/);
  assert.match(html, /data-product-shell-theme="dark"/);
  assert.match(html, /data-product-shell-current-route-label-key="story.roster.title"/);
  assert.match(html, /<header class="tcrn-shell-strip" aria-label="Talent shell controls" data-shell-strip=""/);
  // In the band: the brand button, the pinned items, the cluster; then the paper.
  const brand = html.indexOf("data-shell-brand=");
  const pins = html.indexOf("data-pins=");
  const cluster = html.indexOf("data-cluster=");
  const paper = html.indexOf("data-paper=");
  assert.ok(brand > -1 && brand < pins && pins < cluster && cluster < paper, "brand, pins, cluster, paper");
  assert.match(html, /data-logo="tms"/);
  assert.match(html, /aria-controls="[^"]*-menu"/, "the brand button controls the full menu");
  // The current page's pin is the current link; a pinned submenu opens its drop-down.
  assert.match(html, /<span class="tcrn-shell-pins__pin" data-pin="roster"><a class="tcrn-shell-pins__item" href="\/roster" aria-current="page">/);
  assert.match(html, /data-pin="contracts"><button type="button" class="tcrn-shell-pins__item" aria-haspopup="dialog" aria-expanded="false" aria-controls="[^"]*-drop-contracts"/);
  assert.match(html, /aria-label="Notifications · 3 unread" data-shell-bell=""/);
  assert.match(html, /class="tcrn-shell-bell__dot" aria-hidden="true"/);
  assert.match(html, /aria-label="Lin Xiao · Account, switch product, theme and language" aria-haspopup="dialog" aria-expanded="false"/);
  assert.match(html, /<span aria-hidden="true">L<\/span>/);
  assert.match(html, /<div class="tcrn-product-shell__paper" data-paper="" data-product-shell-region="paper"><main id="product-shell-content" class="tcrn-product-shell__main" data-product-shell-region="content" aria-label="Product shell workspace" tabindex="0">/);
  assert.match(html, /Fixture-safe roster content/);
  // One shell: no side rail, no collapse control, no drawer toggle, no top bar; closed layers render nothing.
  for (const retired of [
    "tcrn-product-shell__sidebar",
    "tcrn-side-nav",
    "data-side-nav-toggle",
    "tcrn-shell-mobile-nav-toggle",
    "tcrn-product-shell__workspace",
    "tcrn-top-bar",
    "data-product-shell-collapsed",
    "data-panel="
  ]) {
    assert.equal(html.includes(retired), false, `${retired} is not in the shell`);
  }
});

test("STORY-146 GWT1 the page header is required and is the paper's first row", () => {
  const html = renderToStaticMarkup(
    <ProductShell
      productName="TCRN TMS"
      moduleName="Talent"
      brandProductId="tms"
      currentRouteLabel="Roster"
      pageHeader={{ title: "Roster", description: "24 people · 3 to invite" }}
      navGroups={shellNavGroups}
      locales={shellLocales}
      currentLocale="en"
    >
      <section>Fixture-safe roster content</section>
    </ProductShell>
  );
  // Inspect element membership/attributes instead of class or SVG serialization order.
  const dom = new JSDOM(html);
  try {
    const content = dom.window.document.querySelector('[data-paper] > [data-product-shell-region="content"]');
    const header = content?.firstElementChild;
    assert.ok(header?.matches('header.tcrn-page-header[data-pattern="page-header"][data-density="compact"]'));
    assert.equal(content?.querySelectorAll('[data-pattern="page-header"]').length, 1);
    assert.equal(header?.nextElementSibling?.textContent, "Fixture-safe roster content");
    const title = header?.querySelector('h1.tcrn-page-header__title');
    assert.equal(title?.textContent, "Roster");assert.equal(title?.getAttribute("title"), "Roster");
    assert.ok(title?.classList.contains("tcrn-heading--2"));
    assert.equal(header?.querySelector('.tcrn-page-header__description')?.textContent, "24 people · 3 to invite");
    const trail = header?.querySelector('nav.tcrn-breadcrumb[aria-label="Breadcrumbs"]');
    assert.ok(trail);assert.deepEqual([...trail.querySelectorAll('.tcrn-breadcrumb__crumb')].map(el => [el.textContent, el.getAttribute('title')]), [["Talent", "Talent"], ["Roster", "Roster"]]);
    assert.equal(trail.querySelector('[aria-current="page"]')?.tagName, "B");
    assert.equal(trail.querySelector('[aria-current="page"] a'), null);
    assert.ok(trail.querySelector('svg[data-icon-name="chevron-right"]'));
  } finally { dom.window.close(); }
  // The consumer's own trail and language win over the shell's.
  const own = renderToStaticMarkup(
    <ProductShell
      productName="TCRN TMS"
      moduleName="Talent"
      brandProductId="tms"
      currentRouteLabel="Active"
      pageHeader={{ title: "Active", locale: "fr", breadcrumbs: [{ id: "contracts", label: "Contracts", href: "/contracts" }, { id: "active", label: "Active" }] }}
      navGroups={shellNavGroups}
      locales={shellLocales}
      currentLocale="en"
    >
      <section>Fixture-safe contract content</section>
    </ProductShell>
  );
  assert.match(own, /aria-label="Fil d’Ariane"><span class="tcrn-breadcrumb__item"><a class="tcrn-breadcrumb__crumb" href="\/contracts" title="Contracts">Contracts<\/a>/);
  assert.match(own, /<b class="tcrn-breadcrumb__crumb" title="Active" aria-current="page">Active<\/b>/);
  assert.equal(own.includes('title="Talent"'), false, "the derived trail is not added to the consumer's");

  // Type level: a shell page without a page header, or with one without a title, does not compile.
  const missing = (
    // @ts-expect-error the page header is required
    <ProductShell productName="TCRN TMS" moduleName="Talent" brandProductId="tms" currentRouteLabel="Roster" navGroups={[]} locales={shellLocales} currentLocale="en">
      <div>content</div>
    </ProductShell>
  );
  assert.ok(missing);
  const untitled: Pick<ProductShellProps, "pageHeader"> = {
    // @ts-expect-error a page header has a title
    pageHeader: { description: "No title" }
  };
  assert.ok(untitled);
});











test("product shell puts the product's own controls in the cluster, before the bell and the avatar", () => {
  const html = renderToStaticMarkup(
    <ProductShell
      productName="TCRN TMS"
      moduleName="Talent"
      brandProductId="tms"
      currentRouteLabel="Roster"
      pageHeader={{ title: "Roster" }}
      navGroups={shellNavGroups}
      locales={shellLocales}
      currentLocale="en"
      notifications={{}}
      headerActions={<button type="button" data-product-header-action="workspace">Workspace</button>}
    >
      <div>content</div>
    </ProductShell>
  );
  assert.match(html, /data-product-shell-header-actions="present"/);
  const cluster = html.indexOf("data-cluster=");
  const actions = html.indexOf('data-product-header-action="workspace"');
  const bell = html.indexOf("data-shell-bell=");
  const avatar = html.indexOf("data-shell-avatar=");
  assert.ok(cluster > -1 && cluster < actions && actions < bell && bell < avatar, "the shell's own controls stay rightmost");
  assert.match(html, /aria-label="Notifications" data-shell-bell=""/);
  assert.equal(html.includes("tcrn-shell-bell__dot"), false, "nothing unread, no dot");
  assert.match(html, /aria-label="Account" aria-haspopup="dialog"/, "without an account the avatar names its menu");

  const bare = renderToStaticMarkup(
    <ProductShell productName="TCRN TMS" moduleName="Talent" brandProductId="tms" currentRouteLabel="Roster" pageHeader={{ title: "Roster" }} navGroups={[]} locales={shellLocales} currentLocale="en">
      <div>content</div>
    </ProductShell>
  );
  assert.match(bare, /data-product-shell-header-actions="absent"/);
  assert.equal(bare.includes("data-shell-bell"), false, "without notifications the cluster is the avatar alone");
  assert.equal(bare.includes("data-pins"), false, "nothing pinned, no pinned items");
  assert.match(bare, /data-shell-avatar=""/);
});

test("STORY-140 GWT4 the avatar menu switches products and holds the theme and the language; the full menu lists no products", () => {
  const html = renderToStaticMarkup(
    <ProductShell
      productName="TCRN TMS"
      moduleName="Talent"
      brandProductId="tms"
      currentRouteLabel="Roster"
      pageHeader={{ title: "Roster" }}
      navGroups={shellNavGroups}
      locales={shellLocales}
      currentLocale="en"
      account={{ name: "Lin Xiao", initials: "LX" }}
      products={[
        { id: "tms", label: "TCRN TMS", href: "/tms", current: true },
        { id: "einzbern", label: "Einzbern", href: "/einzbern" }
      ]}
      accountMenuOpen
      menuOpen
    >
      <div>content</div>
    </ProductShell>
  );
  assert.match(html, /data-state="expanded"/);
  assert.match(html, />LX<\/span>/);
  const accountStart = html.indexOf('data-panel="account"');
  const accountEnd = html.indexOf("</section>", accountStart);
  assert.ok(accountStart > -1 && accountEnd > accountStart, "the avatar menu is open");
  const account = html.slice(accountStart, accountEnd);
  assert.match(account, /aria-label="Switch product" data-shell-products=""/);
  const current = /<a[^>]*data-shell-product="tms"[^>]*>/.exec(account);
  assert.ok(current, "the current product is listed");
  assert.match(current[0], /aria-current="page"/);
  assert.match(account, /data-shell-product="einzbern"/);
  assert.match(account, /data-theme-toggle="true"/);
  assert.match(account, /data-locale-menu-toggle/);
  const menu = html.slice(html.indexOf('data-panel="expanded"'));
  assert.ok(menu.length > 0 && html.includes('data-panel="expanded"'), "the full menu is open");
  assert.equal(menu.includes("data-shell-product"), false, "the full menu and its lockup carry no product list");
  assert.equal(menu.includes('href="/einzbern"'), false);
  assert.equal(html.includes("data-side-nav-toggle"), false, "no collapse control, open or closed");
});





test("product shell search stays hidden when compact at rest", () => {
  const html = renderToStaticMarkup(
    <ProductShellSearch
      label="Search"
      placeholder="Search modules"
      query=""
      expanded={false}
      results={[{ id: "work", title: "Work", href: "/work" }]}
    />
  );

  assert.match(html, /data-search-expanded="false"/);
  assert.match(html, /data-search-results-visible="false"/);
  assert.match(html, /data-product-shell-search-results="true" hidden=""/);
});

test("search keeps the field and query while empty status changes to real options and back", async () => {
  const harness = createDomInteractionHarness();
  const events: string[] = [];
  function Search() {
    const [query, setQuery] = useState("");
    const [expanded, setExpanded] = useState(false);
    return <ProductShellSearch locale="en" query={query} expanded={expanded}
      results={query === "work" ? [{ id: "work", title: "Work", href: "#work" }] : []}
      onQueryChange={(next) => { events.push(`query:${next}`); setQuery(next); }}
      onExpandedChange={(next, reason) => { events.push(`expanded:${next}:${reason}`); setExpanded(next); }}
      onDismiss={(reason) => events.push(`dismiss:${reason}`)} />;
  }
  try {
    await harness.render(<Search />);
    const input = harness.document.querySelector<HTMLInputElement>("input");
    assert.ok(input);
    const listbox = harness.document.querySelector<HTMLElement>('[role="listbox"]');
    const status = harness.document.querySelector<HTMLElement>('[role="status"]');
    assert.ok(listbox && status);
    await focusElement(harness, input);
    assert.equal(input.getAttribute("aria-expanded"), "false");
    assert.equal(status.hidden, false);
    await updateInputValue(harness, input, "work");
    assert.equal(input.getAttribute("aria-expanded"), "true");
    assert.equal(listbox.hidden, false);
    assert.equal(listbox.querySelectorAll('[role="option"]').length, 1);
    assert.equal(status.hidden, true);
    await updateInputValue(harness, input, "zz");
    assert.equal(input.value, "zz");
    assert.equal(input.getAttribute("aria-expanded"), "false");
    assert.equal(listbox.hidden, true);
    assert.equal(status.hidden, false);
    assert.equal(status.textContent, "No results");
    assert.equal(harness.document.activeElement, input, "empty results keep editing focus");
    await harness.dispatchKeydown(input, "Escape");
    assert.equal(status.hidden, true);
    assert.equal(input.value, "zz", "dismissal preserves the typed query");
    assert.ok(events.includes("query:work") && events.includes("query:zz"));
    assert.ok(events.includes("expanded:false:escape") && events.includes("dismiss:escape"));
  } finally {
    await harness.cleanup();
  }
});

interface ProductShellSemanticFixtureProps {
  events: string[];
}

function ProductShellSemanticFixture({ events }: ProductShellSemanticFixtureProps) {
  const [theme, setTheme] = useState<ShellThemeMode>("light");
  const [locale, setLocale] = useState("en");
  const [localeMenuOpen, setLocaleMenuOpen] = useState(false);
  const [pinnedIds, setPinnedIds] = useState<readonly string[]>(["roster", "contracts"]);

  return (
    <ProductShell
      productName="TCRN TMS"
      moduleName="Talent"
      brandProductId="tms"
      currentRouteLabel="Roster"
      pageHeader={{ title: "Roster" }}
      navGroups={shellNavGroups}
      locales={shellLocales}
      currentLocale={locale}
      currentTheme={theme}
      localeMenuOpen={localeMenuOpen}
      account={{ name: "Lin Xiao" }}
      products={[{ id: "tms", label: "TCRN TMS", href: "/tms", current: true }]}
      pinnedIds={pinnedIds}
      onPinnedChange={(id, pinned) => {
        events.push(`pin:${id}:${pinned}`);
        setPinnedIds((current) => (pinned ? [...current, id] : current.filter((entry) => entry !== id)));
      }}
      onMenuOpenChange={(open, reason) => events.push(`menu:${open}:${reason}`)}
      onOpenPinChange={(id) => events.push(`drop:${id ?? "none"}`)}
      onAccountMenuOpenChange={(open) => events.push(`account:${open}`)}
      onThemeChange={(nextTheme) => {
        events.push(`theme:${nextTheme}`);
        setTheme(nextTheme);
      }}
      onLocaleMenuOpenChange={(nextOpen, reason) => {
        events.push(`locale-open:${nextOpen}:${reason}`);
        setLocaleMenuOpen(nextOpen);
      }}
      onLocaleChange={(nextLocale) => {
        events.push(`locale:${nextLocale}`);
        setLocale(nextLocale);
      }}
      onSearchQueryChange={(nextQuery) => events.push(`search-query:${nextQuery}`)}
    >
      <section>Fixture-safe roster content</section>
    </ProductShell>
  );
}

function ProductShellControllerFixture({ events }: ProductShellSemanticFixtureProps) {
  const controller = useProductShellController({
    searchRecords: [{ id: "work", title: "Work", meta: "Registered shell entry", href: "/work" }],
    onThemeChange: (theme) => events.push(`controller-theme:${theme}`),
    onLocaleMenuOpenChange: (open, reason) => events.push(`controller-locale-open:${open}:${reason}`),
    onLocaleChange: (locale) => events.push(`controller-locale:${locale}`),
    onSearchQueryChange: (query) => events.push(`controller-search-query:${query}`),
    onSearchExpandedChange: (expanded, reason) => events.push(`controller-search-expanded:${expanded}:${reason}`),
    onSearchDismiss: (reason) => events.push(`controller-search-dismiss:${reason}`),
    onSearchResultActivate: (result, event) => {
      event.preventDefault();
      events.push(`controller-search-result:${result.id}`);
    }
  });

  return (
    <section>
      <ShellThemeToggle {...controller.shellThemeToggleProps} />
      <ShellLocaleMenu
        locales={[
          { locale: "en", nativeName: "English" },
          { locale: "zh-CN", nativeName: "简体中文" }
        ]}
        {...controller.shellLocaleMenuProps}
      />
      <ProductShellSearch label="Search bundle" placeholder="Search bundle" {...controller.productShellSearchProps} />
    </section>
  );
}

async function flushReactUpdates() {
  await act(async () => {
    await Promise.resolve();
  });
}

async function focusElement(harness: ReturnType<typeof createDomInteractionHarness>, element: HTMLElement) {
  await act(async () => {
    element.focus();
    element.dispatchEvent(new harness.window.FocusEvent("focusin", { bubbles: true }));
  });
}

async function updateInputValue(harness: ReturnType<typeof createDomInteractionHarness>, input: HTMLInputElement, value: string) {
  await act(async () => {
    const valueSetter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), "value")?.set;
    valueSetter?.call(input, value);
    input.dispatchEvent(new harness.window.Event("input", { bubbles: true, cancelable: true }));
    input.dispatchEvent(new harness.window.Event("change", { bubbles: true, cancelable: true }));
  });
}

async function dispatchMouseDown(harness: ReturnType<typeof createDomInteractionHarness>, target: Element | Document) {
  await act(async () => {
    target.dispatchEvent(new harness.window.MouseEvent("mousedown", { bubbles: true, cancelable: true }));
  });
}

test("product shell keeps one layer open: the full menu, a drop-down or the avatar menu", async () => {
  const harness = createDomInteractionHarness({ shellContainerWidth: 1240 });
  const events: string[] = [];
  try {
    await harness.render(<ProductShellSemanticFixture events={events} />);

    const shell = harness.document.querySelector(".tcrn-product-shell");
    assert.ok(shell instanceof harness.window.HTMLElement);
    assert.equal(shell.getAttribute("data-product-shell-semantic-api"), "menu-pins-theme-locale");
    assert.equal(shell.getAttribute("data-state"), "closed");

    const brand = harness.document.querySelector("[data-shell-brand]");
    assert.ok(brand instanceof harness.window.HTMLButtonElement);
    await harness.dispatchClick(brand);
    assert.ok(events.includes("menu:true:trigger"));
    assert.equal(shell.getAttribute("data-state"), "expanded");
    assert.ok(harness.document.querySelector('[data-panel="expanded"]'));
    assert.equal(harness.document.querySelector("[data-side-nav-toggle]"), null, "the full menu has no collapse control");

    const search = harness.document.querySelector('[data-shell-search] input[type="search"]');
    assert.ok(search instanceof harness.window.HTMLInputElement);
    await updateInputValue(harness, search, "roster");
    assert.ok(events.includes("search-query:roster"));

    const contracts = harness.document.querySelector('[data-pin="contracts"] button');
    assert.ok(contracts instanceof harness.window.HTMLButtonElement);
    await harness.dispatchClick(contracts);
    assert.ok(events.includes("drop:contracts"));
    assert.ok(events.includes("menu:false:trigger"), "opening a drop-down closes the full menu");
    assert.equal(shell.getAttribute("data-state"), "drop");
    assert.ok(harness.document.querySelector('[data-panel="drop"]'));
    assert.equal(harness.document.querySelector('[data-panel="expanded"]'), null);

    const avatar = harness.document.querySelector("[data-shell-avatar]");
    assert.ok(avatar instanceof harness.window.HTMLButtonElement);
    await harness.dispatchClick(avatar);
    assert.ok(events.includes("account:true"));
    assert.ok(events.includes("drop:none"), "opening the avatar menu closes the drop-down");
    assert.equal(shell.getAttribute("data-state"), "closed");
    assert.ok(harness.document.querySelector('[data-panel="account"] [data-shell-product="tms"]'));

    const themeButton = harness.document.querySelector("[data-panel='account'] [data-theme-toggle='true']");
    assert.ok(themeButton instanceof harness.window.HTMLButtonElement);
    await harness.dispatchClick(themeButton);
    assert.ok(events.includes("theme:dark"));
    assert.equal(shell.getAttribute("data-product-shell-theme"), "dark");

    const localeTrigger = harness.document.querySelector("[data-panel='account'] [data-locale-menu-toggle]");
    assert.ok(localeTrigger instanceof harness.window.HTMLButtonElement);
    await harness.dispatchClick(localeTrigger);
    assert.ok(events.includes("locale-open:true:trigger"));
    const localeOption = harness.document.querySelector("[data-locale-option='zh-CN']");
    assert.ok(localeOption instanceof harness.window.HTMLButtonElement);
    await harness.dispatchClick(localeOption);
    await flushReactUpdates();
    assert.ok(events.includes("locale:zh-CN"));
    assert.ok(harness.document.querySelector('[data-panel="account"]'), "choosing a language keeps the avatar menu open");

    await harness.dispatchKeydown(harness.document, "Escape");
    assert.ok(events.includes("account:false"));
    assert.equal(harness.document.querySelector('[data-panel="account"]'), null);
    assert.equal(harness.document.activeElement, avatar, "Esc returns focus to the avatar");
  } finally {
    await harness.cleanup();
  }
});

test("product shell controller returns ready prop bundles for registered shell controls", async () => {
  const harness = createDomInteractionHarness();
  const events: string[] = [];
  try {
    await harness.render(<ProductShellControllerFixture events={events} />);

    assert.equal(harness.document.querySelector("[data-side-nav-toggle]"), null, "the controller offers no collapse control");

    const themeButton = harness.document.querySelector("[data-theme-toggle='true']");
    assert.ok(themeButton instanceof harness.window.HTMLButtonElement);
    await harness.dispatchClick(themeButton);
    assert.ok(events.includes("controller-theme:dark"));
    assert.equal(themeButton.getAttribute("data-current-theme"), "dark");

    const localeTrigger = harness.document.querySelector("[data-locale-menu-toggle]");
    assert.ok(localeTrigger instanceof harness.window.HTMLButtonElement);
    await harness.dispatchClick(localeTrigger);
    assert.ok(events.includes("controller-locale-open:true:trigger"));

    const localeOption = harness.document.querySelector("[data-locale-option='zh-CN']");
    assert.ok(localeOption instanceof harness.window.HTMLButtonElement);
    await harness.dispatchClick(localeOption);
    await flushReactUpdates();
    assert.ok(events.includes("controller-locale:zh-CN"));
    assert.ok(events.includes("controller-locale-open:false:selection"));
    assert.equal(harness.document.activeElement, localeTrigger);

    const searchInput = harness.document.querySelector(".tcrn-product-shell-search input");
    assert.ok(searchInput instanceof harness.window.HTMLInputElement);
    await focusElement(harness, searchInput);
    await updateInputValue(harness, searchInput, "work");
    assert.ok(events.includes("controller-search-expanded:true:focus"));
    assert.ok(events.includes("controller-search-query:work"));

    const searchResult = harness.document.querySelector("[data-search-result]");
    assert.ok(searchResult instanceof harness.window.HTMLAnchorElement);
    await harness.dispatchClick(searchResult);
    assert.ok(events.includes("controller-search-result:work"));

    await dispatchMouseDown(harness, harness.document.body);
    assert.ok(events.includes("controller-search-dismiss:outside-pointer"));
  } finally {
    await harness.cleanup();
  }
});

/** A block that carries its own theme, as a sample's night block does, with the toggle that switches it. */
function ThemeBlockFixture({ fixture, initialTheme }: { fixture: string; initialTheme: ShellThemeMode }) {
  const [theme, setTheme] = useState<ShellThemeMode>(initialTheme);
  return (
    <div data-tcrn-theme={theme} data-fixture={fixture}>
      <ShellThemeToggle locale="en" currentTheme={theme} onThemeChange={setTheme} />
    </div>
  );
}



test("shell chrome says its own words in the reader's language", () => {
  // The shell's most load-bearing strings, and the ones with the least visible
  // evidence that they were wrong: three of these controls are icon-only, so the
  // label is the entire accessible name, and the skip link is the first thing a
  // keyboard user reaches on any page in the product.
  const zh = renderToStaticMarkup(
    <>
      <ShellThemeToggle locale="zh-CN" currentTheme="light" />
      <ShellLocaleMenu currentLocale="zh-CN" locales={[{ locale: "zh-CN", nativeName: "简体中文" }]} />
      <SideNavCollapseButton locale="zh-CN" collapsed={false} controls="nav" />
      <Breadcrumb locale="zh-CN" items={[{ id: "root", label: "TCRN" }]} />
      <ProductShellSearch locale="zh-CN" />
      <ProductLauncher locale="zh-CN" items={[{ id: "aos", label: "AOS" }]} />
      <ProductSwitcher locale="zh-CN" items={[{ id: "tms", label: "TMS" }]} />
      <ModuleTabs locale="zh-CN" items={[{ id: "overview", label: "概览" }]} />
      <SectionTabs locale="zh-CN" items={[{ id: "detail", label: "详情" }]} />
      <TcrnBrandMark productId="tms" locale="zh-CN" />
      <NavItem locale="zh-CN" disabled>受限模块</NavItem>
      <ShellBrandLockup productId="tms" locale="zh-CN" />
    </>
  );
  for (const name of [
    "切换到夜间模式", "语言", "收起侧边导航", "面包屑导航", "检索产品外壳", "检索结果",
    "产品启动器", "产品切换器", "模块分区", "分区导航", "TCRN TMS"
  ]) {
    assert.match(zh, new RegExp(`(aria-label|title|alt)="${name}"`), `${name} is the zh-CN name`);
  }
  assert.match(zh, /aria-label="TCRN TMS 艺人管理系统"/);
  assert.match(zh, /placeholder="检索"/);
  assert.match(zh, />没有结果</);
  assert.match(zh, />该导航项在此路由下不可用</);
  assert.match(zh, /<b class="tcrn-product-logo__line-one" title="TCRN TMS"><span class="tcrn-product-logo__line-one-base">TCRN<\/span> <em[^>]*>TMS<\/em><\/b>/);
  assert.match(zh, /<small class="tcrn-product-logo__line-two" title="艺人管理系统">艺人管理系统<\/small>/);
  for (const englishDefault of [
    "Switch to dark mode", "Collapse side navigation", "Breadcrumb", "Search product shell",
    "Search results", "No results", "Product launcher", "Product switcher", "Module sections",
    "Section navigation", "TCRN brand mark", "Navigation item unavailable in this route",
    'placeholder="Search"', ">Language<", ">Product<", ">Product shell<"
  ]) {
    assert.equal(zh.includes(englishDefault), false, `${englishDefault} is not shipped into a zh-CN page`);
  }

  // The locale menu takes no `locale` prop: `currentLocale` already *is* the
  // language its trigger should speak, so a consumer who wired the menu at all has
  // already supplied the answer. This was the sharpest case of the defect — the one
  // control whose job is to change language could not say so in the reader's
  // language.
  const jaMenu = renderToStaticMarkup(<ShellLocaleMenu currentLocale="ja" locales={[{ locale: "ja", nativeName: "日本語" }]} />);
  assert.match(jaMenu, /aria-label="言語"/);
  assert.equal(jaMenu.includes('aria-label="Language"'), false, "the locale menu speaks the locale it is set to");

  // The shell resolves from the `currentLocale` it already requires, and hands it
  // to every child that resolves a default of its own — the nested-locale bug is
  // the shell rendering in one language while its own controls answer in another.
  const zhShell = renderToStaticMarkup(
    <ProductShell
      productName="TCRN TMS"
      moduleName="运营驾驶舱"
      brandProductId="tms"
      currentRouteLabel="驾驶舱"
      pageHeader={{ title: "驾驶舱" }}
      currentLocale="zh-CN"
      locales={[{ locale: "zh-CN", nativeName: "简体中文" }]}
      navGroups={[{ id: "registered", label: "已登记入口", items: [{ id: "cockpit", label: "驾驶舱", href: "/cockpit", selected: true }] }]}
      notifications={{ unread: 2 }}
      menuOpen
      accountMenuOpen
    >
      <div>内容</div>
    </ProductShell>
  );
  assert.match(zhShell, />跳到主要内容</);
  assert.match(zhShell, /aria-label="产品外壳工作区"/);
  assert.match(zhShell, />当前位置</);
  // Composed per locale: welding " shell controls" onto a name the consumer
  // supplied yields a string in neither language.
  assert.match(zhShell, /aria-label="运营驾驶舱外壳控件"/);
  // Forwarded to the children that carry defaults of their own. The theme toggle
  // names the mode it would switch *to*, and the shell defaults to light.
  assert.match(zhShell, /aria-label="收起导航 · [^"]+"/);
  assert.match(zhShell, /aria-label="切换到夜间模式"/);
  assert.match(zhShell, /aria-label="通知 · 2 条未读"/);
  assert.match(zhShell, /aria-label="账户"/);
  assert.match(zhShell, /aria-label="语言"/);
  assert.match(zhShell, /placeholder="搜索页面与内容"/);
  // The page header's trail is named in the shell's language and walks the current position.
  assert.match(zhShell, /<nav class="tcrn-breadcrumb" aria-label="面包屑导航">/);
  assert.match(zhShell, /title="已登记入口">已登记入口<\/span>/);
  for (const englishDefault of [
    "Skip to main content", "Product shell workspace", ">Current location<", " shell controls\"",
    "Switch to dark mode", "Close navigation", "Notifications", "\"Account\"", "Search pages and content", "\"Breadcrumbs\""
  ]) {
    assert.equal(zhShell.includes(englishDefault), false, `${englishDefault} is not shipped into a zh-CN shell`);
  }

  // Two more locales, and no locale at all falls back to zh-CN when no browser/document language is present.
  assert.match(renderToStaticMarkup(<ShellThemeToggle locale="fr" currentTheme="dark" />), /aria-label="Passer en mode clair"/);
  assert.match(renderToStaticMarkup(<Breadcrumb locale="ko" items={[{ id: "root", label: "TCRN" }]} />), /aria-label="이동 경로"/);
  assert.match(renderToStaticMarkup(<Breadcrumb locale="en" items={[{ id: "root", label: "TCRN" }]} />), /aria-label="Breadcrumb"/);
  assert.match(renderToStaticMarkup(<Breadcrumb items={[{ id: "root", label: "TCRN" }]} />), /aria-label="面包屑导航"/);
  assert.match(renderToStaticMarkup(<Breadcrumb locale="en-US" items={[{ id: "root", label: "TCRN" }]} />), /aria-label="Breadcrumb"/);
  assert.match(renderToStaticMarkup(<Breadcrumb locale="ja-JP" items={[{ id: "root", label: "TCRN" }]} />), /aria-label="パンくずリスト"/);
  // And a caller's own label still wins over the built-in.
  assert.match(
    renderToStaticMarkup(<Breadcrumb locale="zh-CN" label="调用方自己的名字" items={[{ id: "root", label: "TCRN" }]} />),
    /aria-label="调用方自己的名字"/
  );
});

/**
 * A shell is told its language once, by `currentLocale`, and the navigation components inside it
 * that have no `locale` of their own speak it too (TCRN-DS-STORY-193). They used to ask the
 * document, and the server has no document: an English shell rendered its pagination in the zh-CN
 * fallback, and a browser reading <html lang="en"> hydrated it in English.
 *
 * Each part is rendered twice in the same shell at the same place, once without a locale and once
 * with the locale it should speak, so the two markups are equal only when every part spoke it.
 */
test("STORY-193 the navigation components inside a shell speak its currentLocale on the server when they have no locale of their own; an explicit locale keeps its own (TCRN-DS-STORY-193)", () => {
  const groups: ProductShellNavGroup[] = [{ id: "talent", label: "Talent", items: [{ id: "customers", label: "Customers", href: "/customers", selected: true }] }];
  const shell = (currentLocale: string, children: ReactNode, props: Partial<ProductShellProps> = {}) => renderToStaticMarkup(
    <ProductShell
      productName="TCRN TMS"
      moduleName="Talent"
      brandProductId="tms"
      currentRouteLabel="Customers"
      pageHeader={{ title: "Customers" }}
      currentLocale={currentLocale}
      locales={[{ locale: currentLocale, nativeName: currentLocale }]}
      navGroups={groups}
      menuShortcut={false}
      {...props}
    >
      {children}
    </ProductShell>
  );
  // Every part of this module with built-in strings, none given a label that would hide them.
  const parts = (locale?: string) => (
    <>
      <Pagination label="Customer pages" shown={20} total={137} prevHref="?page=1" nextHref="?page=3" locale={locale} />
      <Breadcrumb items={[{ id: "customers", label: "Customers", href: "/customers" }, { id: "hoshino", label: "Hoshino", selected: true }]} locale={locale} />
      <SegmentedNav items={[{ id: "queue", label: "Queue", selected: true }]} locale={locale} />
      <ModuleTabs items={[{ id: "overview", label: "Overview", selected: true }]} locale={locale} />
      <SectionTabs items={[{ id: "detail", label: "Detail", selected: true }]} locale={locale} />
      <NavGroup label="Reports" onPinnedChange={() => undefined} locale={locale}>
        <NavItem disabled onPinnedChange={() => undefined} locale={locale}>Daily</NavItem>
      </NavGroup>
      <ProductShellSearch expanded query="zzz" locale={locale} />
      <ShellThemeToggle currentTheme="light" locale={locale} />
      <ShellThemeMenu currentTheme="light" locale={locale} />
      <ProductLockup productId="tms" locale={locale} />
    </>
  );

  // AC-LOCALE: an English shell holds no Chinese on the server, and every part reads as if given "en".
  const english = shell("en", parts());
  assert.equal(english, shell("en", parts("en")));
  assert.doesNotMatch(english, /\p{Script=Han}/u);
  assert.match(english, /Showing <b>20<\/b> of <b>137<\/b>/);
  assert.match(english, />Previous<\/a>/);
  assert.match(english, /aria-label="Breadcrumb"/);
  assert.match(english, />Navigation item unavailable in this route</);
  assert.match(english, /aria-label="Switch to dark mode"/);
  // Every built-in locale, and region and script tags, which name their language (TCRN-DS-KB-050).
  for (const locale of tcrnSupportedLocales) assert.equal(shell(locale, parts()), shell(locale, parts(locale)), locale);
  for (const [tag, locale] of [["en-US", "en"], ["en-GB", "en"], ["ja-JP", "ja"], ["ko-KR", "ko"], ["fr-FR", "fr"], ["zh-Hans", "zh-CN"]] as const) {
    assert.equal(shell(tag, parts()), shell(tag, parts(locale)), tag);
  }
  // The product's own controls in the cluster and the banner sit inside the shell too.
  const japanese = shell("ja", <p>Content</p>, {
    headerActions: <ShellThemeToggle currentTheme="light" />,
    topBanner: <Pagination label="Banner pages" shown={1} total={2} nextHref="?page=2" />
  });
  assert.match(japanese, /aria-label="ダークモードに切り替え"/);
  assert.match(japanese, />次へ<\/a>/);

  // An explicit locale keeps its own language inside the shell, exactly as outside one.
  for (const locale of ["fr", "zh-CN", "ja-JP"]) {
    const own = <Pagination label="Pages" shown={20} total={137} nextHref="?page=2" locale={locale} />;
    assert.ok(shell("en", own).includes(renderToStaticMarkup(own)), locale);
  }
  const ownBreadcrumb = <Breadcrumb locale="ko" items={[{ id: "root", label: "TCRN" }]} />;
  assert.ok(shell("en", ownBreadcrumb).includes(renderToStaticMarkup(ownBreadcrumb)));

  // Shells nest, and the nearest one's language wins.
  const pages = (label: string, locale?: string) => <Pagination label={label} shown={20} total={137} nextHref="?page=2" locale={locale} />;
  const nested = shell("en", (
    <>
      {pages("Outer pages")}
      <ProductShell productName="TCRN TMS" moduleName="Inner" brandProductId="tms" currentRouteLabel="Customers" pageHeader={{ title: "Inner" }}
        currentLocale="fr" locales={[{ locale: "fr", nativeName: "Français" }]} navGroups={groups} menuShortcut={false}
        contentRole="region" contentId="inner-content" landmarkLabel="Inner">
        {pages("Inner pages")}
      </ProductShell>
    </>
  ));
  assert.ok(nested.includes(renderToStaticMarkup(pages("Outer pages", "en"))));
  assert.ok(nested.includes(renderToStaticMarkup(pages("Inner pages", "fr"))));

  // With product copy, the language is the definition's `lang`: a product id says nothing about it.
  const productLocale = { locale: "tenant_fr", lang: "fr", copy: productShellCopyFor("fr") };
  const product = shell("tenant_fr", pages("Product pages"), { localeDefinition: productLocale, locales: [{ locale: "tenant_fr", lang: "fr", nativeName: "Français" }] });
  assert.ok(product.includes(renderToStaticMarkup(pages("Product pages", "fr"))));
  assert.match(product, /lang="fr"/);

  // Outside a shell nothing changes: the server has no document, so the parts speak the zh-CN fallback.
  assert.equal(renderToStaticMarkup(parts()), renderToStaticMarkup(parts("zh-CN")));

  // The other families with built-in strings read the shell's language the same way.
  const others = (locale?: string) => (
    <>
      <ClipboardCopyButton text="PRJ-2026-0412" ariaLabel="Copy project code" locale={locale} />
      <StatusBadge state={{ state: "unknown" }} locale={locale} />
      <EnvironmentBanner label="Staging" locale={locale} />
      <StagePipeline stages={[{ id: "draft", label: "Draft", state: { state: "review_required" }, owner: "Hoshino", references: ["PRJ-1"] }]} locale={locale} />
      <TableToolbar label="Customers" controlsId="customers" searchLabel="Find customers" filterOptions={[{ id: "active", label: "Active" }]} locale={locale} />
      <PageHeader title="Notes" breadcrumbs={[{ id: "customers", label: "Customers", href: "/customers" }, { id: "notes", label: "Notes" }]} locale={locale} />
      <ViewTabs tabs={[{ id: "all", label: "All", current: true }]} locale={locale} />
    </>
  );
  assert.doesNotMatch(shell("en", others()), /\p{Script=Han}/u);
  for (const locale of tcrnSupportedLocales) assert.equal(shell(locale, others()), shell(locale, others(locale)), `others ${locale}`);
  for (const [tag, locale] of [["en-US", "en"], ["ja-JP", "ja"]] as const) assert.equal(shell(tag, others()), shell(tag, others(locale)), `others ${tag}`);
  assert.equal(renderToStaticMarkup(others()), renderToStaticMarkup(others("zh-CN")));
  // StatusSummaryPanel has no locale prop: the name that replaces an empty label follows the shell too.
  const summary = <StatusSummaryPanel state={{ ...presentCopyState({ state: "unknown" }, "en"), label: "" }} />;
  assert.match(shell("en", summary), /<h3[^>]*>Unknown<\/h3>/);
  assert.doesNotMatch(shell("en", summary), /\p{Script=Han}/u);
  assert.match(renderToStaticMarkup(summary), /<h3[^>]*>未知<\/h3>/);
});

/**
 * The controller's stored preferences have to be readable during the render that
 * produces the first paint.
 *
 * This runs under `renderToStaticMarkup` with no `window` and no `document`, which
 * is the server. Before this, the only store the controller read was
 * `window.localStorage`, so on this path every stored preference was invisible and
 * the shell rendered its default — the English light-mode flash a consumer
 * reported, produced here rather than in their code. They worked around it by
 * reading cookies themselves; the workaround is the evidence, so the assertion is
 * that the shell now needs no such workaround.
 */
test("product shell controller reads preferences from the request cookie during server render", () => {
  const readings: Array<Record<string, unknown>> = [];
  const cookieKeys = {
    themeKey: "tcrn-theme",
    localeKey: "tcrn-locale"
  };

  function ServerControllerFixture({ cookie, acceptLanguage }: { cookie?: string; acceptLanguage?: string }) {
    const controller = useProductShellController({
      productId: "tms",
      themeStorageKey: "tcrn-theme",
      localeStorageKey: "tcrn-locale",
      // The parse happens on the consumer's server; only narrowed display values
      // cross the package boundary. The raw Cookie header stays outside on purpose.
      // The pins are the product backend's, passed beside the cookie values.
      requestPreferences: {
        ...readPreferenceCookieValues(cookie, cookieKeys),
        acceptLanguage,
        pins: cookie ? ["roster"] : undefined
      }
    });
    readings.push({
      pins: controller.pins,
      theme: controller.theme,
      locale: controller.locale
    });
    return <span>{`${controller.theme}/${controller.locale}/${controller.pins.join(",") || "none"}`}</span>;
  }

  const withCookie = renderToStaticMarkup(
    <ServerControllerFixture cookie="tcrn-theme=dark; tcrn-locale=zh-CN; tcrn-side-nav-collapsed=true" />
  );
  assert.match(withCookie, /dark\/zh-CN\/roster/);
  assert.deepEqual(readings[0], { pins: ["roster"], theme: "dark", locale: "zh-CN" });

  // No cookie and no Accept-Language falls back deterministically to zh-CN (never server OS locale).
  const withoutCookie = renderToStaticMarkup(<ServerControllerFixture />);
  assert.match(withoutCookie, /light\/zh-CN\/none/);

  // Browser Accept-Language selects the first supported locale, or falls back to zh-CN when unsupported.
  const fromAcceptJapanese = renderToStaticMarkup(<ServerControllerFixture acceptLanguage="de-DE, ja-JP;q=0.9, en-US;q=0.8" />);
  assert.match(fromAcceptJapanese, /light\/ja\/none/);
  const fromAcceptUnsupported = renderToStaticMarkup(<ServerControllerFixture acceptLanguage="de-DE, es-ES;q=0.8" />);
  assert.match(fromAcceptUnsupported, /light\/zh-CN\/none/);

  // Explicit cookie preference still outranks Accept-Language.
  const cookieWins = renderToStaticMarkup(
    <ServerControllerFixture cookie="tcrn-locale=fr" acceptLanguage="en-US,en;q=0.9" />
  );
  assert.match(cookieWins, /light\/fr\/roster/);

  // A cookie naming a preference the shell does not govern changes nothing, and one
  // whose value cannot be percent-decoded is discarded rather than thrown out of the
  // render — a cookie header is attacker-reachable input.
  const unrelated = renderToStaticMarkup(
    <ServerControllerFixture cookie="unrelated=dark; tcrn-locale=%E0%A4%A; tcrn-theme=dark" />
  );
  assert.match(unrelated, /dark\/zh-CN\/roster/);

  // The parser narrows to undefined, never to a default: garbage must not outrank
  // the product's own fallback, and an off-contract locale is garbage even when it
  // is a real language tag.
  assert.deepEqual(
    readPreferenceCookieValues("tcrn-theme=blue; tcrn-locale=de-DE; tcrn-side-nav-collapsed=yes", cookieKeys),
    { theme: undefined, locale: undefined }
  );
  assert.deepEqual(
    readPreferenceCookieValues(undefined, cookieKeys),
    { theme: undefined, locale: undefined }
  );
});

function PinsControllerFixture({ events, productId, initialPins }: { events: string[]; productId: string; initialPins?: readonly string[] }) {
  const controller = useProductShellController({
    productId,
    initialPins,
    onPinsChange: (pins) => events.push(`pins:${pins.join(",")}`)
  });
  return (
    <ProductShell
      productName="TCRN TMS"
      moduleName="Talent"
      brandProductId="tms"
      currentRouteLabel="Roster"
      pageHeader={{ title: "Roster" }}
      navGroups={pinGroups}
      locales={shellLocales}
      {...controller.productShellControlProps}
    >
      <button type="button" data-move-first="" onClick={() => controller.movePin("g7", 0)}>
        Move
      </button>
    </ProductShell>
  );
}

// Seven pinnable groups, each a link-free group with one page under it.
const pinGroups: ProductShellNavGroup[] = ["g1", "g2", "g3", "g4", "g5", "g6", "g7"].map((id) => ({
  id,
  label: id.toUpperCase(),
  items: [{ id: `${id}-page`, label: `${id.toUpperCase()} page`, href: `/${id}` }]
}));

test("STORY-140 GWT3 pinning a seventh entry keeps it in the preference while the band shows six, and a drag's order persists", async () => {
  const harness = createDomInteractionHarness({ shellContainerWidth: 1240 });
  const events: string[] = [];
  try {
    harness.window.localStorage.clear();
    await harness.render(<PinsControllerFixture events={events} productId="tms" initialPins={["g1", "g2", "g3", "g4", "g5", "g6"]} />);
    assert.equal(harness.document.querySelectorAll("[data-pins] [data-pin]").length, 6);

    // Pin the seventh from the full menu: the preference keeps it, the band still shows six.
    const brand = harness.document.querySelector("[data-shell-brand]");
    assert.ok(brand instanceof harness.window.HTMLButtonElement);
    await harness.dispatchClick(brand);
    const pin = harness.document.querySelector('[data-panel="expanded"] [data-shell-group] [aria-label$="G7"][data-pin-button]');
    assert.ok(pin instanceof harness.window.HTMLButtonElement, "the seventh group has a pin in the full menu");
    await harness.dispatchClick(pin);
    assert.equal(pin.getAttribute("aria-pressed"), "true", "G7 has the pinned marker in the full menu while it is absent from the band");
    assert.equal(events[events.length - 1], "pins:g1,g2,g3,g4,g5,g6,g7");
    assert.equal(harness.window.localStorage.getItem("tcrn-shell-pins:tms"), JSON.stringify(["g1", "g2", "g3", "g4", "g5", "g6", "g7"]));
    assert.deepEqual(
      [...harness.document.querySelectorAll("[data-pins] [data-pin]")].map((element) => element.getAttribute("data-pin")),
      ["g1", "g2", "g3", "g4", "g5", "g6"]
    );
    assert.ok(harness.document.querySelector('[data-shell-pinned-group] [data-shell-row]'), "the menu lists the pinned entries");

    // The end of a drag: the order is saved to the local fallback and told to the product.
    const move = harness.document.querySelector("[data-move-first]");
    assert.ok(move instanceof harness.window.HTMLButtonElement);
    await harness.dispatchClick(move);
    assert.equal(events[events.length - 1], "pins:g7,g1,g2,g3,g4,g5,g6");
    assert.equal(harness.window.localStorage.getItem("tcrn-shell-pins:tms"), JSON.stringify(["g7", "g1", "g2", "g3", "g4", "g5", "g6"]));
    assert.deepEqual(
      [...harness.document.querySelectorAll("[data-pins] [data-pin]")].map((element) => element.getAttribute("data-pin")),
      ["g7", "g1", "g2", "g3", "g4", "g5"]
    );
  } finally {
    await harness.cleanup();
  }
});

test("pins are read back per product: the server preference first, then that product's local fallback", async () => {
  const harness = createDomInteractionHarness();
  try {
    harness.window.localStorage.clear();
    harness.window.localStorage.setItem("tcrn-shell-pins:tms", JSON.stringify(["g2", "g1"]));
    harness.window.localStorage.setItem("tcrn-shell-pins:einzbern", "not a list");
    const readings: Record<string, readonly string[]> = {};
    function Reader({ productId, pins }: { productId: string; pins?: readonly string[] }) {
      readings[`${productId}:${pins ? "server" : "local"}`] = useProductShellController({ productId, requestPreferences: { pins } }).pins;
      return null;
    }
    await harness.render(
      <>
        <Reader productId="tms" />
        <Reader productId="tms" pins={["g3"]} />
        <Reader productId="einzbern" />
      </>
    );
    assert.deepEqual(readings["tms:local"], ["g2", "g1"]);
    assert.deepEqual(readings["tms:server"], ["g3"], "the product's backend outranks the local copy");
    assert.deepEqual(readings["einzbern:local"], [], "another product's key, and a garbage value is no preference");
    assert.equal(harness.document.cookie.includes("pins"), false, "pins never go into a cookie");
  } finally {
    await harness.cleanup();
  }
});

// Type-level only: each retired prop is an error, so a line here that compiles again fails the build.
test("STORY-140 GWT5 the side rail, collapse and pinned-open props are rejected by the types", () => {
  const base: ProductShellProps = {
    productName: "TCRN TMS",
    moduleName: "Talent",
    brandProductId: "tms",
    currentRouteLabel: "Roster",
    pageHeader: { title: "Roster" },
    navGroups: [],
    locales: shellLocales,
    currentLocale: "en",
    children: null
  };
  const retired: ProductShellProps[] = [
    // @ts-expect-error the shell has no side rail
    { ...base, sidebar: true },
    // @ts-expect-error the rail's collapsed state is retired
    { ...base, collapsed: true },
    // @ts-expect-error the collapsed state is no longer stored
    { ...base, collapsedStorageKey: "tcrn-side-nav-collapsed" },
    // @ts-expect-error there is nothing to collapse
    { ...base, onCollapsedChange: () => undefined },
    // @ts-expect-error there is no collapse control to disable
    { ...base, sideNavCollapseDisabledReason: "Pinned open" },
    // @ts-expect-error the mobile drawer went with the rail
    { ...base, mobileNavExpanded: true },
    // @ts-expect-error the mobile drawer went with the rail
    { ...base, onMobileNavExpandedChange: () => undefined },
    // @ts-expect-error the rail's navigation id and name went with it
    { ...base, navId: "tcrn-product-shell-side-nav" },
    // @ts-expect-error the rail's navigation id and name went with it
    { ...base, navLabel: "Modules" },
    // @ts-expect-error the rail's brand link went with it
    { ...base, brandHref: "/" },
    // @ts-expect-error products pass their key, not brand copy
    { ...base, brandSuffix: "Design team" },
    // @ts-expect-error the top bar's search field is the full menu's search
    { ...base, search: {} }
  ];
  assert.equal(retired.length, 12);
  const config: ProductShellControllerConfig[] = [
    // @ts-expect-error the controller keeps no collapsed state
    { initialCollapsed: true },
    // @ts-expect-error the controller keeps no collapsed state
    { collapsedStorageKey: "tcrn-side-nav-collapsed" },
    // @ts-expect-error the controller keeps no collapsed state
    { onCollapsedChange: () => undefined }
  ];
  assert.equal(config.length, 3);
  // @ts-expect-error a request carries no collapsed preference
  const request: ProductShellRequestPreferences = { collapsed: true };
  assert.ok(request);
  // @ts-expect-error the cookie reader has no collapsed key
  assert.deepEqual(readPreferenceCookieValues("tcrn-side-nav-collapsed=true", { collapsedKey: "tcrn-side-nav-collapsed" }), { theme: undefined, locale: undefined });
});


// TCRN-DS-STORY-092 batch 2. This repository already had three tab-shaped
// components and none of them implements the ARIA tab pattern; these assertions
// are what separates this one from those.






// TCRN-DS-STORY-093. The three tab-shaped navs rendered buttons with no handler at
// all: a consumer could wire nothing to them and the markup looked complete. That
// is the "renders an empty nav" shape INIT-011 named, surviving because every test
// read the aria-current attribute and none asked whether a click did anything.
test("STORY-093 a segmented nav renders an activation handler when the consumer supplies one", () => {
  const wired = renderToStaticMarkup(
    <SegmentedNav onSelect={() => {}} items={[{ id: "a", label: "A", selected: true }, { id: "b", label: "B" }]} />
  );
  // renderToStaticMarkup drops handlers, so the observable is that the element is a
  // real button in both cases and the type surface accepts the handler — the DOM
  // harness exercises the click itself.
  assert.equal((wired.match(/<button/g) ?? []).length, 2);
  assert.match(wired, /aria-current="page"/);
  const bare = renderToStaticMarkup(
    <SegmentedNav items={[{ id: "a", label: "A" }]} />
  );
  // Omitting the handler stays legal: ProductLauncher and ProductSwitcher share the
  // item type and do not select, so onSelect is optional rather than required.
  assert.match(bare, /<button/);
});

// TCRN-DS-SUB-124 (STORY-143 GWT2). Five tab-shaped forms grew up apart and said "selected" three
// ways. They now render one block in three variants, and the family has one selected structure:
// the shared ink wash (day 6% / night 7%) and the strong weight, with nothing added on top.


// TCRN-DS-SUB-125 (STORY-143 GWT3). The table of contents is the page's own: it sits in the paper,
// after the page header, and the shell around it has no resident side rail of any kind.
test("STORY-143 GWT3 the TocRail sits in the paper and the shell has no resident side rail", () => {
  const html = renderToStaticMarkup(
    <ProductShell
      productName="TCRN Design System"
      moduleName="Components"
      brandProductId="design-system"
      currentRouteLabel="Navigation shell"
      pageHeader={{ title: "Navigation shell" }}
      navGroups={[]}
      locales={shellLocales}
      currentLocale="en"
    >
      <TocRail label="On this page" items={[{ id: "a", label: "Bands", href: "#a", current: true }, { id: "b", label: "Pins", href: "#b" }]} />
    </ProductShell>
  );
  const paper = html.indexOf("data-paper=");
  const toc = html.indexOf('class="tcrn-toc-rail');
  assert.ok(paper > 0 && toc > paper, "the TocRail is inside the paper");
  assert.ok(toc > html.indexOf('data-pattern="page-header"'), "after the page header, as page content");
  assert.ok(html.indexOf("data-shell-strip") < paper, "the band comes before the paper and holds no TocRail");
  assert.equal(html.match(/<aside /g)?.length, 1, "the only aside is the page's TocRail");
  for (const rail of ["tcrn-side-nav", "tcrn-product-shell__sidebar", "data-side-nav-toggle", "tcrn-shell-mobile-nav-toggle", "tcrn-top-bar"]) {
    assert.equal(html.includes(rail), false, `${rail} is not in the shell`);
  }
});

// R2-11 (TCRN-DS-SUB-156): the separator is the shell.crumb-icon token. Icon takes a number, so the
// component reads the number from the token table and writes no 11 of its own.
test("STORY-143 the breadcrumb separator is the shell.crumb-icon token, read from the token table (TCRN-DS-SUB-156)", () => {
  const size = Number.parseFloat(createTokenMap()["--tcrn-shell-crumb-icon"] ?? "");
  assert.equal(size, 11, "the board's 11 chevron");
  const html = renderToStaticMarkup(<Breadcrumb items={[{ id: "talent", label: "Talent", href: "/talent" }, { id: "roster", label: "Roster", selected: true }]} />);
  assert.match(html, new RegExp(`<svg [^>]*width="${size}" height="${size}"[^>]*class="tcrn-icon tcrn-breadcrumb__separator"`));
  const source = readFileSync(new URL("../../../src/components/Navigation/Navigation.tsx", import.meta.url), "utf8");
  const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
  const separator = /<Icon name="chevron-right" size=\{([^}]*)\} className="tcrn-breadcrumb__separator" \/>/.exec(code);
  assert.ok(separator, "the separator icon");
  assert.doesNotMatch(separator[1] ?? "", /\d/, "the size is not a number written in the component");
  assert.match(code, /variable === "--tcrn-shell-crumb-icon"/);
});

// TCRN-DS-SUB-124 (STORY-143 GWT4). The breadcrumb is the page header's first row, and it keeps to
// one line at every width, 390 included: crumbs give way with an ellipsis and carry a title.


// TCRN-DS-SUB-123 (STORY-142): the pin of a menu row. Grouping, item and sub-menu rows can all
// be pinned; the pin is a real button beside the link (a link cannot hold one), says its state
// through aria-pressed and names the row in its label, in the reader's language.
const pinNames = {
  "zh-CN": ["固定到顶带：合约", "从顶带取下：合约"],
  en: ["Pin to top bar: 合约", "Unpin from top bar: 合约"],
  ja: ["トップバーに固定：合約", "トップバーから外す：合約"],
  ko: ["상단 바에 고정: 계약", "상단 바에서 해제: 계약"],
  fr: ["Épingler à la barre supérieure : Contrats", "Retirer de la barre supérieure : Contrats"]
} as const;

test("STORY-142 GWT2 a pinnable row's pin is a pressed-state button named after the row", () => {
  const noop = () => {};
  const html = renderToStaticMarkup(
    <SideNav label="菜单">
      <NavGroup label="业务" locale="zh-CN" onPinnedChange={noop}>
        <NavItem href="#contracts" iconName="layers" locale="zh-CN" selected pinned onPinnedChange={noop}>合约</NavItem>
        <NavItem href="#week" depth={1} locale="zh-CN" onPinnedChange={noop}>本周</NavItem>
        <NavItem href="#plain" locale="zh-CN">只读</NavItem>
      </NavGroup>
    </SideNav>
  );
  const pins = [...html.matchAll(/<button type="button" class="tcrn-nav-pin"([^>]*)>/g)].map((match) => match[1]);
  assert.equal(pins.length, 3, "the group row, the item row and the sub-menu row each carry one pin");
  assert.match(pins[0], /aria-pressed="false" aria-label="固定到顶带：业务"/);
  assert.match(pins[1], /aria-pressed="true" aria-label="从顶带取下：合约"/);
  assert.match(pins[2], /aria-pressed="false" aria-label="固定到顶带：本周"/);
  for (const pin of pins) assert.match(pin, /data-pin-button=""/);
  // The pin is the link's sibling inside the row, never inside the link.
  assert.match(html, /<div class="tcrn-nav-item-row" data-navigation-primitive="nav-item-row" data-nav-pinnable="true" data-selected="true"><a [^>]*class="tcrn-nav-item"[^>]*>[\s\S]*?<\/a><button type="button" class="tcrn-nav-pin"/);
  for (const link of html.match(/<a [\s\S]*?<\/a>/g) ?? []) assert.doesNotMatch(link, /<button/);
  // The glyph is the roster pin at 16; the slot is the pin button itself.
  assert.equal((html.match(/data-icon-name="pin"/g) ?? []).length, 3);
  assert.match(html, /<svg[^>]*width="16" height="16"[^>]*data-icon-name="pin"/);
  // A row without onPinnedChange keeps today's markup: no row, no pin.
  const plain = renderToStaticMarkup(<NavItem href="#plain">Plain</NavItem>);
  assert.match(plain, /^<a /);
  assert.doesNotMatch(plain, /tcrn-nav-pin|tcrn-nav-item-row/);
  const plainGroup = renderToStaticMarkup(<NavGroup label="Plain"><span /></NavGroup>);
  assert.match(plainGroup, /<div class="tcrn-nav-group__label"><span class="tcrn-nav-group__label-text" title="Plain">Plain<\/span><\/div>/);

  // Five locales from the shell copy table; omitting locale falls back to zh-CN.
  for (const [locale, [pin, unpin]] of Object.entries(pinNames)) {
    const name = pin.slice(Math.max(pin.lastIndexOf("："), pin.lastIndexOf(": ")) + 1).trim();
    const off = renderToStaticMarkup(<NavItem locale={locale} onPinnedChange={noop}>{name}</NavItem>);
    const on = renderToStaticMarkup(<NavItem locale={locale} pinned onPinnedChange={noop}>{name}</NavItem>);
    assert.match(off, new RegExp(`aria-pressed="false" aria-label="${pin}"`), `${locale} pin`);
    assert.match(on, new RegExp(`aria-pressed="true" aria-label="${unpin}"`), `${locale} unpin`);
  }
  assert.match(renderToStaticMarkup(<NavItem onPinnedChange={noop}>合约</NavItem>), /aria-label="固定到顶带：合约"/);
  // Children that are not plain text name the row through pinLabel.
  const labelled = renderToStaticMarkup(
    <NavItem locale="zh-CN" pinLabel="排期" onPinnedChange={noop}><span>排期</span><span>3</span></NavItem>
  );
  assert.match(labelled, /aria-label="固定到顶带：排期"/);
  const groupLabelled = renderToStaticMarkup(<NavGroup label="Ops" pinLabel="运营" locale="zh-CN" onPinnedChange={noop}><span /></NavGroup>);
  assert.match(groupLabelled, /aria-label="固定到顶带：运营"/);
  assert.match(groupLabelled, /<span class="tcrn-nav-group__label-text" title="Ops">Ops<\/span>/);
});

function cssRules(sheet: string) {
  return [...sheet.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/(?:^|\n|\})\s*([^{}@]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({
    selector: selector.trim(),
    body
  }));
}

test("published07 shell search keeps its own ink-2 shortcut through the actual ProductShellSearch carrier", () => {
  const html = renderToStaticMarkup(<ProductShellSearch label="Find docs" shortcut="⌘ K" />);
  const dom = new JSDOM(html);
  try {
    const selector = ".tcrn-product-shell-search .tcrn-search-input__shortcut";
    const shortcut = dom.window.document.querySelector(selector);
    assert.equal(shortcut?.textContent, "⌘ K");
    assert.equal(shortcut?.closest(".tcrn-product-shell-search")?.getAttribute("data-shell-control"), "product-shell-search");
    const rules = cssRules(Object.values(shellSegments).join("\n")).filter(rule => rule.selector === selector);
    assert.equal(rules.length, 1);
    assert.match(rules[0].body, /color: var\(--tcrn-color-ink-2\);/);
    for (const declaration of ["position: static;", "padding: 0;", "border: 0;", "border-radius: 0;", "font-size: 10.5px;", "line-height: 1.5;", "white-space: nowrap;", "transform: none;"]) {
      assert.ok(rules[0].body.includes(declaration), declaration);
    }
    const input = dom.window.document.querySelector("input");
    assert.equal(input?.parentElement, shortcut?.parentElement, "native text and hint share the actual carrier");
    assert.equal(input?.getAttribute("type"), "search");
    assert.equal(input?.getAttribute("role"), "combobox");
    assert.equal(shortcut?.getAttribute("aria-hidden"), "true");
    const sheet = Object.values(shellSegments).join("\n");
    const carrier = cssRules(sheet).find(rule => rule.selector === ".tcrn-product-shell-search .tcrn-search-input");
    assert.match(carrier?.body ?? "", /grid-template-columns: var\(--tcrn-search-input-leading-track\) minmax\(0, 1fr\) auto;/);
    assert.match(carrier?.body ?? "", /--tcrn-search-input-leading-track: var\(--tcrn-icon-size-lg\);/);
    assert.match(carrier?.body ?? "", /--tcrn-search-input-icon-size: var\(--tcrn-icon-size-md\);/);
    const control = cssRules(sheet).find(rule => rule.selector === ".tcrn-product-shell-search .tcrn-search-input .tcrn-search-input__control");
    for (const declaration of ["grid-area: 1 / 2;", "min-inline-size: 0;", "padding: 0;", "font-size: 13px;", "font-weight: 400;", "line-height: 1.5;"]) assert.ok(control?.body.includes(declaration), declaration);
    const dropdown = cssRules(Object.values(shellSegments).join("\n")).find(rule => rule.selector === ".tcrn-shell-dropdown__search .tcrn-search-input__shortcut");
    assert.match(dropdown?.body ?? "", /font-size: 10px;/);
    assert.match(dropdown?.body ?? "", /font-weight: 500;/, "published ts-drop supplies the inherited weight");
  } finally {
    dom.window.close();
  }
});



// The sheet split at its @media (pointer: coarse) blocks: their insides, and the rest of the sheet.
function coarsePointerBlocks(sheet: string) {
  const inside: string[] = [];
  let outside = "";
  let from = 0;
  const opener = /@media \(pointer: coarse\) \{/g;
  for (let match = opener.exec(sheet); match; match = opener.exec(sheet)) {
    let depth = 1;
    let index = match.index + match[0].length;
    for (; index < sheet.length && depth > 0; index += 1) {
      if (sheet[index] === "{") depth += 1;
      else if (sheet[index] === "}") depth -= 1;
    }
    inside.push(sheet.slice(match.index + match[0].length, index - 1));
    outside += sheet.slice(from, match.index);
    from = index;
    opener.lastIndex = index;
  }
  return { inside, outside: outside + sheet.slice(from) };
}

// The parts of a selector list, split at the commas outside parentheses.
function selectorParts(selector: string) {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < selector.length; index += 1) {
    if (selector[index] === "(") depth += 1;
    else if (selector[index] === ")") depth -= 1;
    else if (selector[index] === "," && depth === 0) {
      parts.push(selector.slice(start, index).trim());
      start = index + 1;
    }
  }
  parts.push(selector.slice(start).trim());
  return parts;
}

// A selector with every :<name>(...) dropped, or replaced by its argument.
function functionalPseudo(selector: string, name: string, keepArgument: boolean) {
  const opener = `:${name}(`;
  let text = selector;
  for (let at = text.indexOf(opener); at !== -1; at = text.indexOf(opener)) {
    let depth = 1;
    let index = at + opener.length;
    for (; index < text.length && depth > 0; index += 1) {
      if (text[index] === "(") depth += 1;
      else if (text[index] === ")") depth -= 1;
    }
    text = text.slice(0, at) + (keepArgument ? text.slice(at + opener.length, index - 1) : "") + text.slice(index);
  }
  return text;
}

// The specificity (ids, classes, types) of one selector: :where() weighs nothing, :not() and :is()
// weigh their argument (one argument in the rules read here).
function selectorSpecificity(selector: string): [number, number, number] {
  const text = functionalPseudo(functionalPseudo(functionalPseudo(selector, "where", false), "not", true), "is", true);
  const attributes = (text.match(/\[[^\]]*\]/g) ?? []).length;
  const bare = text.replace(/\[[^\]]*\]/g, "");
  const pseudoElements = (bare.match(/::[\w-]+/g) ?? []).length;
  const pseudoClasses = (bare.replace(/::[\w-]+/g, "").match(/:[\w-]+/g) ?? []).length;
  const ids = (bare.match(/#[\w-]+/g) ?? []).length;
  const classes = (bare.match(/\.[\w-]+/g) ?? []).length;
  const types = (bare.replace(/::?[\w-]+|[.#][\w-]+/g, "").match(/[a-z][\w-]*/gi) ?? []).length;
  return [ids, classes + attributes + pseudoClasses, types + pseudoElements];
}

function notHeavier(a: readonly number[], b: readonly number[]) {
  for (let index = 0; index < a.length; index += 1) {
    if (a[index] !== b[index]) return a[index] < b[index];
  }
  return true;
}

// TCRN-DS-SUB-235 (STORY-142, R6 minutes D5, O-6): touch has no hover, so under a coarse pointer a
// pin that is not pinned stays shown at rest, in its pair's rest ink (ink-3); under a fine pointer
// it stays hidden at rest and shows on hover, focus and when pinned, as before.


function PinFixture({ initial, onNavigate }: { initial: boolean; onNavigate: () => void }) {
  const [pinned, setPinned] = useState(initial);
  return (
    <NavItem href="#contracts" locale="en" pinned={pinned} onPinnedChange={setPinned} onClick={(event) => { event.preventDefault(); onNavigate(); }}>
      Contracts
    </NavItem>
  );
}

test("STORY-142 pressing the pin asks for the other state and does not follow the link", async () => {
  const harness = createDomInteractionHarness();
  try {
    let navigations = 0;
    await harness.render(<PinFixture initial={false} onNavigate={() => { navigations += 1; }} />);
    const pin = harness.document.querySelector("[data-pin-button]");
    assert.ok(pin instanceof harness.window.HTMLButtonElement);
    assert.equal(pin.getAttribute("aria-pressed"), "false");
    await harness.dispatchClick(pin);
    assert.equal(pin.getAttribute("aria-pressed"), "true");
    assert.equal(pin.getAttribute("aria-label"), "Unpin from top bar: Contracts");
    await harness.dispatchClick(pin);
    assert.equal(pin.getAttribute("aria-pressed"), "false");
    assert.equal(navigations, 0, "the pin is not part of the link");
    const link = harness.document.querySelector("a.tcrn-nav-item");
    assert.ok(link);
    await harness.dispatchClick(link);
    assert.equal(navigations, 1);
    assert.equal(link.contains(pin), false);
  } finally {
    await harness.cleanup();
  }
});

test("STORY-144 the shell root reports an open Sheet as data-state=\"sheet\", also on the server (TCRN-DS-SUB-159)", () => {
  const shell = (open: boolean) => (
    <ProductShell
      productName="TCRN TMS"
      moduleName="Talent"
      brandProductId="tms"
      currentRouteLabel="Roster"
      pageHeader={{ title: "Roster" }}
      navGroups={shellNavGroups}
      locales={shellLocales}
      currentLocale="en"
      menuOpen={open}
    >
      <div>content</div>
    </ProductShell>
  );
  // A phone screen rendered on the server sets the Sheet through the presentation context.
  const phone = renderToStaticMarkup(<shellMenuPresentationContext.Provider value="sheet">{shell(true)}</shellMenuPresentationContext.Provider>);
  assert.match(phone, /^<div data-shell="" class="tcrn-product-shell" data-state="sheet"/);
  assert.match(phone, /data-panel="sheet"/);
  const phoneClosed = renderToStaticMarkup(<shellMenuPresentationContext.Provider value="sheet">{shell(false)}</shellMenuPresentationContext.Provider>);
  assert.match(phoneClosed, /^<div data-shell="" class="tcrn-product-shell" data-state="closed"/);
  // The panel keeps "expanded"; the state is a value of the root, not a new prop.
  assert.match(renderToStaticMarkup(shell(true)), /^<div data-shell="" class="tcrn-product-shell" data-state="expanded"/);
  assert.match(renderToStaticMarkup(<shellMenuPresentationContext.Provider value="panel">{shell(true)}</shellMenuPresentationContext.Provider>), /data-state="expanded"/);
});







test("ProductShell hands previewStates to the full menu and the drop-downs (TCRN-DS-SUB-151)", () => {
  const groups: ProductShellNavGroup[] = [
    {
      id: "people",
      label: "People",
      items: [
        { id: "roster", label: "Roster", href: "#roster", selected: true },
        { id: "teams", label: "Teams", href: "#teams" },
        {
          id: "contracts",
          label: "Contracts",
          children: [
            { id: "all-contracts", label: "All contracts", href: "#all-contracts" },
            { id: "templates", label: "Templates", children: [{ id: "signing", label: "Signing contracts", href: "#signing" }] }
          ]
        }
      ]
    }
  ];
  const shell = (options: { menuOpen?: boolean; openPinId?: string; previewStates?: Readonly<Record<string, string>> }) =>
    renderToStaticMarkup(
      <ProductShell
        productName="TCRN TMS"
        moduleName="People"
        brandProductId="tms"
        currentRouteLabel="Roster"
        pageHeader={{ title: "Roster" }}
        navGroups={groups}
        locales={shellLocales}
        currentLocale="en"
        pinnedIds={["contracts"]}
        {...options}
      >
        <div>content</div>
      </ProductShell>
    );
  // The full menu: the Teams row under the pointer, as the documentation shows it.
  const menu = shell({ menuOpen: true, previewStates: { teams: "hover" } });
  assert.match(menu, /<[a-z]+(?=[^>]*title="Teams")(?=[^>]*data-shell-row="")(?=[^>]*data-tcrn-preview-state="hover")[^>]*>/);
  assert.doesNotMatch(menu, /previewstates/i, "the prop does not reach the shell root as an attribute");
  // The drop-down: a row marked "open" starts with its cascade open; without it there is none.
  const drop = shell({ openPinId: "contracts", previewStates: { templates: "open" } });
  assert.match(drop, /data-shell-dropdown=""/);
  assert.match(drop, /<[a-z]+(?=[^>]*title="Templates")(?=[^>]*aria-expanded="true")[^>]*>/);
  assert.match(drop, /data-drop-col="2"/);
  assert.doesNotMatch(shell({ openPinId: "contracts" }), /data-drop-col=/);
});

test("STORY-142 GWT1 STORY-149 GWT1 a row carries the guide-column hooks, and data-shell-group lands on the column that holds the group's title row (TCRN-DS-SUB-152)", () => {
  const noop = () => undefined;
  const html = renderToStaticMarkup(
    <NavGroup label="Talent" data-shell-group="" data-shell-col="">
      <NavItem href="#roster" iconName="users" data-shell-row="">Roster</NavItem>
      <NavItem href="#teams" iconName="users" onPinnedChange={noop} data-shell-row="">Teams</NavItem>
      <NavItem href="#plain" data-shell-row="">Plain</NavItem>
    </NavGroup>
  );
  const { document } = new JSDOM(html).window;
  const group = document.querySelector("[data-shell-group]");
  assert.ok(group && group.matches(".tcrn-nav-group[data-shell-col]"), "the group hook lands on the group's column");
  assert.ok(group.querySelector(":scope > .tcrn-nav-group__label > .tcrn-nav-group__label-text"), "the title row is the column's own child");
  // Every row says where its text starts: on the label, once.
  const rows = [...document.querySelectorAll("[data-shell-row]")];
  assert.equal(rows.length, 3);
  for (const row of rows) {
    const texts = row.querySelectorAll('[data-text="prail"]');
    assert.equal(texts.length, 1);
    assert.ok(texts[0]?.matches(".tcrn-nav-item__label"));
  }
  // A row with an icon says where the guide column's icon starts: on the icon itself.
  const guides = [...document.querySelectorAll('[data-guide="prail"]')];
  assert.equal(guides.length, 2);
  for (const guide of guides) assert.ok(guide.matches("svg.tcrn-icon") && guide.closest("[data-shell-row]"));
  // A pinnable row keeps .tcrn-nav-item-row as its wrapper, the pin beside the link (P2).
  const wrapper = document.querySelector('[data-shell-row][href="#teams"]')?.parentElement;
  assert.ok(wrapper && wrapper.matches(".tcrn-nav-item-row"));
  assert.ok(wrapper.querySelector(":scope > [data-pin-button]"));
});

test("ProductShell hands the held and the default menu query to the full menu, and the groups' descriptions with them (TCRN-DS-SUB-147)", () => {
  const shell = (extra: Partial<ProductShellProps>) =>
    renderToStaticMarkup(
      <ProductShell
        productName="TCRN TMS"
        moduleName="Talent"
        brandProductId="tms"
        currentRouteLabel="Roster"
        pageHeader={{ title: "Roster" }}
        navGroups={shellNavGroups}
        locales={shellLocales}
        currentLocale="en"
        menuOpen
        {...extra}
      >
        <div>content</div>
      </ProductShell>
    );
  const results = (html: string) => {
    const { document } = new JSDOM(html).window;
    return {
      value: document.querySelector<HTMLInputElement>('[data-panel="expanded"] [data-shell-search] input[type="search"]')?.value,
      titles: [...document.querySelectorAll('[data-panel="expanded"] [data-search-result] strong')].map((element) => element.textContent),
      columns: document.querySelectorAll('[data-panel="expanded"] [data-shell-col]').length
    };
  };
  assert.deepEqual(results(shell({})), { value: "", titles: [], columns: 2 });
  assert.deepEqual(results(shell({ defaultMenuQuery: "Contr" })), { value: "Contr", titles: ["Active", "Drafts"], columns: 0 });
  assert.deepEqual(results(shell({ menuQuery: "State", defaultMenuQuery: "Contr", onMenuQueryChange: () => undefined })), { value: "State", titles: ["Statements"], columns: 0 });
  assert.doesNotMatch(shell({ menuQuery: "State", onMenuQueryChange: () => undefined }), /menuquery/i, "the props do not reach the shell root as attributes");
  // A group's description is said with its title row and draws nothing.
  const described = new JSDOM(shell({ navGroups: shellNavGroups.map((group, index) => (index === 1 ? { ...group, description: "Pay and statements" } : group)) })).window.document;
  const title = described.querySelector('[data-panel="expanded"] [data-shell-group]:nth-child(2) > .tcrn-nav-group__label');
  const said = described.getElementById(title?.getAttribute("aria-describedby") ?? "");
  assert.equal(said?.textContent, "Pay and statements");
  assert.ok(said?.matches(".tcrn-sr-only"));
});

test("ProductShell's paper gives the page header's title as the page's h1 unless the page says 2 (TCRN-DS-SUB-163)", () => {
  const shell = (pageHeader: ProductShellProps["pageHeader"]) =>
    renderToStaticMarkup(
      <ProductShell
        productName="TCRN TMS"
        moduleName="Talent"
        brandProductId="tms"
        currentRouteLabel="Roster"
        pageHeader={pageHeader}
        navGroups={shellNavGroups}
        locales={shellLocales}
        currentLocale="en"
      >
        <div>content</div>
      </ProductShell>
    );
  const headings = (html: string) => [...new JSDOM(html).window.document.querySelectorAll("[data-paper] h1, [data-paper] h2")].map((element) => `${element.tagName.toLowerCase()} ${element.className}`);
  // The heading carries the page header's title role (TCRN-DS-SUB-156).
  assert.deepEqual(headings(shell({ title: "Roster" })), ["h1 tcrn-heading tcrn-heading--2 tcrn-page-header__title"]);
  assert.deepEqual(headings(shell({ title: "Roster", headingLevel: 2 })), ["h2 tcrn-heading tcrn-heading--2 tcrn-page-header__title"]);
  assert.deepEqual(headings(shell({ title: "Roster", headingLevel: 1 })), ["h1 tcrn-heading tcrn-heading--2 tcrn-page-header__title"]);
});

test("STORY-147 STORY-140 landmarkLabel names a shell's two navs apart from another shell's on the same page; without it the names stay (TCRN-DS-SUB-148)", () => {
  const shell = (extra: Partial<ProductShellProps>) => (
    <ProductShell
      productName="TCRN TMS"
      moduleName="Talent"
      brandProductId="tms"
      currentRouteLabel="Roster"
      pageHeader={{ title: "Roster" }}
      navGroups={shellNavGroups}
      locales={shellLocales}
      currentLocale="en"
      pinnedIds={["roster", "contracts"]}
      {...extra}
    >
      <div>content</div>
    </ProductShell>
  );
  const navNames = (html: string) => [...new JSDOM(html).window.document.querySelectorAll("nav[data-pins], nav.tcrn-breadcrumb")].map((nav) => nav.getAttribute("aria-label"));
  assert.deepEqual(navNames(renderToStaticMarkup(shell({}))), ["Pinned items", "Breadcrumbs"], "without it the built-in names stay");
  assert.deepEqual(navNames(renderToStaticMarkup(shell({ landmarkLabel: "Docs" }))), ["Docs · Pinned items", "Docs · Breadcrumbs"]);
  assert.deepEqual(navNames(renderToStaticMarkup(shell({ landmarkLabel: "Docs", pageHeader: { title: "Roster", landmarkLabel: "Page" } }))), ["Docs · Pinned items", "Page · Breadcrumbs"]);
  // Two shells on one page: every nav name is its own.
  const both = navNames(renderToStaticMarkup(<>{shell({ landmarkLabel: "Docs" })}{shell({ landmarkLabel: "Example", currentLocale: "zh-CN" })}</>));
  assert.equal(both.length, 4);
  assert.equal(new Set(both).size, 4, both.join(" | "));
  assert.doesNotMatch(renderToStaticMarkup(shell({ landmarkLabel: "Docs" })), /landmarklabel/i, "the prop does not reach the shell root as an attribute");
});

// The landmarks of a page as a reader's tools list them: the elements with a landmark role (a
// section only once it has a name, a header or footer only outside sectioning content) and the
// dialogs, each with its role and its name.
function namedLandmarks(html: string): { role: string; name: string | null }[] {
  const landmarkRoles = new Set(["banner", "navigation", "region", "dialog", "complementary", "main", "contentinfo", "search", "form"]);
  const sectioned = (element: Element) => element.parentElement?.closest("article, aside, main, nav, section") != null;
  const implicitRole = (element: Element): string | null => {
    switch (element.tagName.toLowerCase()) {
      case "header":
        return sectioned(element) ? null : "banner";
      case "nav":
        return "navigation";
      case "aside":
        return "complementary";
      case "main":
        return "main";
      case "footer":
        return sectioned(element) ? null : "contentinfo";
      case "section":
      case "form":
        return element.hasAttribute("aria-label") || element.hasAttribute("aria-labelledby") ? (element.tagName.toLowerCase() === "form" ? "form" : "region") : null;
      default:
        return null;
    }
  };
  return [...new JSDOM(html).window.document.querySelectorAll("header, nav, aside, main, footer, section, form, [role]")]
    .map((element) => ({ role: element.getAttribute("role") ?? implicitRole(element), name: element.getAttribute("aria-label") }))
    .filter((entry): entry is { role: string; name: string | null } => entry.role !== null && landmarkRoles.has(entry.role));
}

test("STORY-140 STORY-147 STORY-143 landmarkLabel names every landmark of a shell, so two shells on a page share none, with the menu, the Sheet, a drop-down or the avatar menu open; without it the names stay (TCRN-DS-SUB-184)", () => {
  const shell = (extra: Partial<ProductShellProps>) => (
    <ProductShell
      productName="TCRN TMS"
      moduleName="Talent"
      brandProductId="tms"
      currentRouteLabel="Roster"
      pageHeader={{ title: "Roster" }}
      navGroups={shellNavGroups}
      locales={shellLocales}
      currentLocale="en"
      pinnedIds={["roster", "contracts"]}
      account={{ name: "Lin Xiao" }}
      products={[
        { id: "tms", label: "TCRN TMS", href: "#tms", current: true },
        { id: "aos", label: "TCRN AOS", href: "#aos" }
      ]}
      {...extra}
    >
      <div>content</div>
    </ProductShell>
  );
  const states: Record<string, Partial<ProductShellProps>> = {
    menu: { menuOpen: true },
    drop: { openPinId: "contracts" },
    account: { accountMenuOpen: true }
  };
  const render = (state: Partial<ProductShellProps>, extra: Partial<ProductShellProps>, presentation: "panel" | "sheet" = "panel") =>
    renderToStaticMarkup(<shellMenuPresentationContext.Provider value={presentation}>{shell({ ...state, ...extra })}</shellMenuPresentationContext.Provider>);
  // Without landmarkLabel every name is the built-in one, word for word as before.
  const names = (html: string) => namedLandmarks(html).map((entry) => `${entry.role} ${entry.name}`);
  assert.deepEqual(names(render(states.menu, {})), [
    "banner Talent shell controls",
    "navigation Pinned items",
    "dialog Navigation",
    "navigation Current location",
    "main Product shell workspace",
    "navigation Breadcrumbs"
  ]);
  assert.deepEqual(names(render(states.menu, {}, "sheet")), [
    "banner Talent shell controls",
    "navigation Pinned items",
    "dialog Navigation",
    "region All",
    "main Product shell workspace",
    "navigation Breadcrumbs"
  ]);
  assert.deepEqual(names(render(states.drop, {})), [
    "banner Talent shell controls",
    "navigation Pinned items",
    "dialog Contracts",
    "main Product shell workspace",
    "navigation Breadcrumbs"
  ]);
  assert.deepEqual(names(render(states.account, {})), [
    "banner Talent shell controls",
    "navigation Pinned items",
    "dialog Account",
    "navigation Switch product",
    "main Product shell workspace",
    "navigation Breadcrumbs"
  ]);
  // With it every name is "{landmarkLabel} · {name}", composed through the shell copy's landmarkOf.
  const copy = tcrnShellCopyFor("en");
  assert.deepEqual(
    names(render(states.menu, { landmarkLabel: "Docs" })),
    ["banner Talent shell controls", "navigation Pinned items", "dialog Navigation", "navigation Current location", "main Product shell workspace", "navigation Breadcrumbs"].map((entry) => {
      const [role, ...name] = entry.split(" ");
      return `${role} ${copy.landmarkOf("Docs", name.join(" "))}`;
    })
  );
  // Two shells on one page that differ in nothing but landmarkLabel (and the second one's content
  // role, since a page has one main): every landmark has a name and no two names are the same, in
  // each state and in the Sheet.
  for (const [label, state] of Object.entries(states)) {
    for (const presentation of ["panel", "sheet"] as const) {
      const both = namedLandmarks(
        renderToStaticMarkup(
          <shellMenuPresentationContext.Provider value={presentation}>
            {shell({ ...state, landmarkLabel: "Docs" })}
            {shell({ ...state, landmarkLabel: "Example", contentRole: "region" })}
          </shellMenuPresentationContext.Provider>
        )
      );
      const named = both.map((entry) => entry.name);
      assert.ok(named.every((name) => name !== null && name.trim() !== ""), `${label} ${presentation}: every landmark is named`);
      assert.equal(new Set(named).size, named.length, `${label} ${presentation}: ${named.join(" | ")}`);
      assert.equal(both.filter((entry) => entry.role === "main").length, 1, `${label} ${presentation}: one main on the page`);
    }
  }
  // In another language the composition is that language's; a given contentLabel stays as given.
  const zh = tcrnShellCopyFor("zh-CN");
  const zhNames = namedLandmarks(render(states.menu, { landmarkLabel: "文档", currentLocale: "zh-CN" })).map((entry) => entry.name);
  assert.ok(zhNames.includes(zh.landmarkOf("文档", zh.navigation)) && zhNames.includes(zh.landmarkOf("文档", zh.currentPosition)), zhNames.join(" | "));
  assert.ok(namedLandmarks(render(states.menu, { landmarkLabel: "Docs", contentLabel: "Roster page" })).some((entry) => entry.role === "main" && entry.name === "Roster page"));
  assert.ok(namedLandmarks(render(states.menu, { landmarkLabel: "Docs", contentLabel: "Roster page", contentRole: "region" })).some((entry) => entry.role === "region" && entry.name === "Roster page"));
  assert.doesNotMatch(render(states.drop, { landmarkLabel: "Docs" }), /landmarklabel/i, "the prop reaches no element as an attribute");
});

test("STORY-194 the shell's content is the page's one main landmark by default and the skip link lands on it; contentRole=\"region\" is the explicit way to keep a region (TCRN-DS-STORY-194)", () => {
  const shell = (extra: Partial<ProductShellProps> = {}) => (
    <ProductShell
      productName="TCRN TMS"
      moduleName="Talent"
      brandProductId="tms"
      currentRouteLabel="Roster"
      pageHeader={{ title: "Roster" }}
      navGroups={shellNavGroups}
      locales={shellLocales}
      currentLocale="en"
      pinnedIds={["roster", "contracts"]}
      account={{ name: "Lin Xiao" }}
      {...extra}
    >
      <div>content</div>
    </ProductShell>
  );
  const inspect = <Result,>(html: string, read: (document: Document) => Result): Result => {
    const dom = new JSDOM(html);
    try {
      return read(dom.window.document);
    } finally {
      dom.window.close();
    }
  };
  const mainsOf = (document: Document) => [...document.querySelectorAll("main, [role='main']")];

  // The page as the shard writes it: a ProductShell with no content role set.
  const html = renderToStaticMarkup(shell());
  inspect(html, (document) => {
    const mains = mainsOf(document);
    assert.equal(mains.length, 1, "one main landmark");
    const main = mains[0]!;
    assert.equal(main.localName, "main");
    assert.equal(main.hasAttribute("role"), false, "the element is the landmark, no role repeats it");
    assert.equal(main.id, "product-shell-content");
    assert.equal(main.getAttribute("data-product-shell-region"), "content");
    assert.equal(main.getAttribute("aria-label"), "Product shell workspace");
    assert.equal(main.getAttribute("tabindex"), "0", "the scrolling content still takes keyboard focus");
    assert.ok(main.firstElementChild?.matches("header.tcrn-page-header"), "the page header is its first row");
    assert.equal(document.querySelectorAll("section[data-product-shell-region='content']").length, 0, "no region section stands in for it");
    // Top level: no ancestor of the main is a landmark (axe landmark-main-is-top-level).
    for (let ancestor = main.parentElement; ancestor; ancestor = ancestor.parentElement) {
      assert.ok(!ancestor.hasAttribute("role") && !["header", "nav", "aside", "section", "form", "footer", "main"].includes(ancestor.localName), `${ancestor.localName} is no landmark`);
    }
    // The skip link is the first link of the page and its target is the main.
    const skip = document.querySelector("a");
    assert.ok(skip?.classList.contains("tcrn-skip-link"), "the skip link comes first");
    assert.equal(skip?.getAttribute("href"), "#product-shell-content");
    assert.equal(document.getElementById("product-shell-content"), main, "the skip link's target is the main");
  });
  // The page header inside the main is no banner: the band's header is the page's only one.
  assert.deepEqual(
    namedLandmarks(html).map((entry) => `${entry.role} ${entry.name}`),
    ["banner Talent shell controls", "navigation Pinned items", "main Product shell workspace", "navigation Breadcrumbs"]
  );
  assert.equal(renderToStaticMarkup(shell({ contentRole: "main" })), html, "main is the default, not another markup");

  // A page that already has its own main says so: the content is a named region, not a second main.
  const region = renderToStaticMarkup(shell({ contentRole: "region" }));
  inspect(region, (document) => {
    assert.equal(mainsOf(document).length, 0);
    const section = document.querySelector("section[data-product-shell-region='content']");
    assert.equal(section?.id, "product-shell-content");
    assert.equal(section?.getAttribute("aria-label"), "Product shell workspace", "named, so it is a region landmark");
    assert.equal(section?.getAttribute("tabindex"), "0");
    assert.equal(document.querySelector("a.tcrn-skip-link")?.getAttribute("href"), "#product-shell-content");
    assert.equal(document.getElementById("product-shell-content"), section, "the skip link still lands on the content");
  });
  assert.ok(namedLandmarks(region).some((entry) => entry.role === "region" && entry.name === "Product shell workspace"));
  assert.ok(!namedLandmarks(region).some((entry) => entry.role === "main"));
  inspect(renderToStaticMarkup(<main id="page-main">{shell({ contentRole: "region" })}</main>), (document) => {
    assert.deepEqual(mainsOf(document).map((main) => main.id), ["page-main"], "the page's own main stays the only one");
  });

  // The page's own id, name and skip link label go with the main.
  inspect(renderToStaticMarkup(shell({ contentId: "orders-content", contentLabel: "Orders", skipLinkLabel: "Skip to orders" })), (document) => {
    const main = mainsOf(document)[0];
    assert.equal(mainsOf(document).length, 1);
    assert.equal(main?.id, "orders-content");
    assert.equal(main?.getAttribute("aria-label"), "Orders");
    const skip = document.querySelector("a.tcrn-skip-link");
    assert.equal(skip?.getAttribute("href"), "#orders-content");
    assert.equal(skip?.textContent, "Skip to orders");
  });

  // Two shells on a page: the first is the main, the second a region; each skip link lands on its own
  // content and no id repeats.
  inspect(
    renderToStaticMarkup(
      <>
        {shell({ landmarkLabel: "Primary", contentId: "primary-content" })}
        {shell({ landmarkLabel: "Example", contentId: "example-content", contentRole: "region" })}
      </>
    ),
    (document) => {
      assert.deepEqual(mainsOf(document).map((main) => main.id), ["primary-content"]);
      assert.deepEqual([...document.querySelectorAll("a.tcrn-skip-link")].map((link) => link.getAttribute("href")), ["#primary-content", "#example-content"]);
      assert.equal(document.getElementById("example-content")?.localName, "section");
      const ids = [...document.querySelectorAll("[id]")].map((element) => element.id);
      assert.equal(new Set(ids).size, ids.length, "no id repeats");
    }
  );

  // One main whatever is open, in the Sheet too, and in every built-in language.
  for (const presentation of ["panel", "sheet"] as const) {
    for (const state of [{ menuOpen: true }, { openPinId: "contracts" }, { accountMenuOpen: true }] as const) {
      const open = renderToStaticMarkup(<shellMenuPresentationContext.Provider value={presentation}>{shell(state)}</shellMenuPresentationContext.Provider>);
      assert.equal(inspect(open, (document) => mainsOf(document).length), 1, `${presentation} ${JSON.stringify(state)}`);
    }
  }
  for (const locale of ["zh-CN", "en", "ja", "ko", "fr"]) {
    inspect(renderToStaticMarkup(shell({ currentLocale: locale })), (document) => {
      const mains = mainsOf(document);
      assert.equal(mains.length, 1, locale);
      assert.equal(document.querySelector("a.tcrn-skip-link")?.getAttribute("href"), "#product-shell-content", locale);
      assert.equal(document.getElementById("product-shell-content"), mains[0], `${locale}: the skip link lands on the main`);
    });
  }
});

/**
 * The skip link lands on the page's main content (TCRN-DS-STORY-194), so its built-in text says it goes
 * there, in every built-in language, instead of naming the shell (TCRN-DS-STORY-193).
 */
test("STORY-193 the skip link's built-in text says it goes to the main content it lands on, in every built-in language (TCRN-DS-STORY-193)", () => {
  const expected: Record<string, string> = {
    "zh-CN": "跳到主要内容",
    en: "Skip to main content",
    ja: "本文へスキップ",
    ko: "본문으로 이동",
    fr: "Aller au contenu principal"
  };
  assert.deepEqual(Object.keys(expected).sort(), [...tcrnSupportedLocales].sort());
  for (const locale of tcrnSupportedLocales) {
    assert.equal(productShellCopyFor(locale).chrome.skipToContent, expected[locale], locale);
    const dom = new JSDOM(renderToStaticMarkup(
      <ProductShell
        productName="TCRN TMS"
        moduleName="Talent"
        brandProductId="tms"
        currentRouteLabel="Customers"
        pageHeader={{ title: "Customers" }}
        currentLocale={locale}
        locales={[{ locale, nativeName: locale }]}
        navGroups={[{ id: "talent", label: "Talent", items: [{ id: "customers", label: "Customers", href: "/customers", selected: true }] }]}
        menuShortcut={false}
      >
        <p>Content</p>
      </ProductShell>
    ));
    try {
      const skip = dom.window.document.querySelector("a.tcrn-skip-link");
      assert.equal(skip?.textContent, expected[locale], locale);
      assert.equal(dom.window.document.querySelector(skip?.getAttribute("href") ?? "")?.localName, "main", `${locale}: it lands on the main`);
    } finally {
      dom.window.close();
    }
  }
});

test("STORY-138 STORY-140 menuShortcut is ProductShell's switch for the full menu's ⌘K: on by default, it reaches no element as an attribute, and the markup is the same either way (TCRN-DS-SUB-185)", () => {
  const shell = (extra: Partial<ProductShellProps>) =>
    renderToStaticMarkup(
      <ProductShell
        productName="TCRN TMS"
        moduleName="Talent"
        brandProductId="tms"
        currentRouteLabel="Roster"
        pageHeader={{ title: "Roster" }}
        navGroups={shellNavGroups}
        locales={shellLocales}
        currentLocale="en"
        menuOpen
        {...extra}
      >
        <div>content</div>
      </ProductShell>
    );
  // The key is registered on the document after mounting (src/test/shell-menu.dom.spec.tsx); the
  // markup, and the menu's ⌘K hint in its search, do not depend on it.
  assert.equal(shell({ menuShortcut: false }), shell({}));
  assert.equal(shell({ menuShortcut: true }), shell({}));
  assert.doesNotMatch(shell({ menuShortcut: false }), /menushortcut/i);
});

test("STORY-145 STORY-149 a measured lockup's data-logo is its mark's id, the logos2 file's name: ds and mana, not the product keys (TCRN-DS-SUB-194)", () => {
  const logoOf = (html: string) => /<svg[^>]*\bdata-logo="([^"]*)"/.exec(html)?.[1] ?? null;
  const expected = { "design-system": "ds", "mana-orchestrate": "mana", tms: "tms", einzbern: "einzbern" } as const;
  for (const [productId, markId] of Object.entries(expected) as [keyof typeof expected, string][]) {
    assert.ok(tcrnProductMarks.some((mark) => mark.id === markId && mark.productId === productId), `${markId} is the mark of ${productId}`);
    for (const firstLine of ["rail", "lockup"] as const) {
      assert.equal(logoOf(renderToStaticMarkup(<ProductLockup productId={productId} firstLine={firstLine} />)), markId, `${productId} first line ${firstLine}`);
    }
    // The bottom bar's lockup, measured through its data-lockup hook, writes the same id.
    assert.equal(logoOf(renderToStaticMarkup(<ProductLockup productId={productId} scale="rail" data-lockup="lkr" />)), markId, `${productId} lockup`);
    // The product key stays where it was: data-product-id on the lockup and data-product-mark on the mark.
    const line = renderToStaticMarkup(<ProductLockup productId={productId} firstLine="rail" />);
    assert.match(line, new RegExp(`data-product-id="${productId}"`));
    assert.match(line, new RegExp(`data-product-mark="${productId}"`));
  }
});



test("published brand identities reject missing keys, AOS and free suffix fallbacks",()=>{
  assert.deepEqual(Object.keys(tcrnProductLogoRegistry).sort(),["design-system","einzbern","mana-orchestrate","platform","tms","voxward"]);
  assert.throws(()=>renderToStaticMarkup(<ProductLogo productId={"aos" as never}/>));
  assert.throws(()=>TcrnBrandMark({} as never));
  assert.throws(()=>ProductLockup({suffix:"TMS"} as never));
  for(const productId of ["tms","einzbern","mana-orchestrate","design-system","voxward","platform"] as const){
    const html=renderToStaticMarkup(<ProductLockup productId={productId} locale="zh-CN"/>);
    assert.match(html,/<svg/);assert.doesNotMatch(html,/<img|tcrn-brand-mark\.svg/);
  }
});
test("published paper Tabs keep ink underline and do not inherit selected-row wash",()=>{
  assert.match(tcrnComponentCss,/tcrn-tabs__tab\[aria-selected="true"\]:after/);
  assert.match(tcrnComponentCss,/height:1px;background:var\(--tcrn-color-rule\)/);
  assert.doesNotMatch(tcrnComponentCss,/\.tcrn-(?:side-nav|setting-row|stamp)\b/);
});

 test("published ProductLogo is the symbol; text belongs to ProductLockup",()=>{
 const symbol=renderToStaticMarkup(<ProductLogo productId="tms"/>),lockup=renderToStaticMarkup(<ProductLockup productId="tms" locale="en"/>);
 assert.match(symbol,/data-product-mark="tms"/);assert.doesNotMatch(symbol,/<b|<small|<em/);
 assert.match(lockup,/tcrn-product-logo__line-one/);assert.match(lockup,/tcrn-product-logo__line-two/);
 });

test("paper Tabs have instance-local IDs and a named shared content panel",()=>{
 const items=[{id:"all",label:"All"},{id:"signed",label:"Signed"}];
 const html=renderToStaticMarkup(<div><Tabs items={items} selectedId="all" onSelect={()=>{}} label="First">One</Tabs><Tabs items={items} selectedId="signed" onSelect={()=>{}} label="Second">Two</Tabs></div>);
 const document=new JSDOM(html).window.document,ids=[...document.querySelectorAll("[id]")].map(el=>el.id);assert.equal(new Set(ids).size,ids.length);
 for(const tabs of document.querySelectorAll(".tcrn-tabs")){const panel=tabs.querySelector('[role="tabpanel"]');assert.ok(panel);const selected=tabs.querySelector('[role="tab"][aria-selected="true"]');assert.ok(selected);assert.equal(panel.getAttribute("aria-labelledby"),selected.id);for(const tab of tabs.querySelectorAll('[role="tab"]'))assert.equal(tab.getAttribute("aria-controls"),panel.id);}
});
test("paper Tabs keyboard selection moves focus and skips disabled choices",async()=>{
 const harness=createDomInteractionHarness();function Fixture(){const [selected,setSelected]=useState("all");return <Tabs items={[{id:"all",label:"All"},{id:"blocked",label:"Unavailable",disabled:true},{id:"signed",label:"Signed"}]} selectedId={selected} onSelect={setSelected} label="Roster">Table</Tabs>;}
 try{await harness.render(<Fixture/>);const first=harness.document.querySelector('[role="tab"][data-tab-id="all"]') as HTMLButtonElement;await act(async()=>{first.focus();first.dispatchEvent(new harness.window.KeyboardEvent("keydown",{key:"ArrowRight",bubbles:true}));});const selected=harness.document.querySelector('[role="tab"][aria-selected="true"]');assert.ok(selected);assert.equal(selected.getAttribute("data-tab-id"),"signed");assert.equal(harness.document.activeElement,selected);assert.equal(selected.getAttribute("tabindex"),"0");assert.equal(first.getAttribute("tabindex"),"-1");}
 finally{await harness.cleanup();}
});

/**
 * TCRN-DS-STORY-191: the strip sits in its own scroll box, a tab may carry a badge, a disabled tab says
 * why in its title and accessible description, and a selection that names no enabled tab still leaves
 * one Tab stop, the first enabled tab.
 */
test("STORY-191 Tabs wrap the strip in its own scroll box, render badges, describe a disabled tab's reason and keep one Tab stop (TCRN-DS-STORY-191)", () => {
  const items = [
    { id: "all", label: "All", badge: "24" },
    { id: "signed", label: "Signed", badge: 0 },
    { id: "trial", label: "Trial", badge: "" },
    { id: "pending", label: "Invited", badge: "3", disabled: true, disabledReason: "  Invitations are not enabled  " },
    { id: "blocked", label: "Blocked", disabled: true }
  ];
  const document = new JSDOM(renderToStaticMarkup(<Tabs label="Roster" items={items} selectedId="all" onSelect={() => {}}>Table</Tabs>)).window.document;
  const root = document.querySelector(".tcrn-tabs.tcrn-tabs--panel");
  assert.ok(root);
  const scroller = root.querySelector(":scope > .tcrn-tabs__scroller");
  assert.ok(scroller, "the strip is in a scroll box");
  const list = scroller.querySelector(':scope > .tcrn-tabs__list[role="tablist"]');
  assert.equal(list?.getAttribute("aria-label"), "Roster");
  // The tablist owns only tabs.
  assert.deepEqual([...(list?.children ?? [])].map((child) => child.getAttribute("role")), ["tab", "tab", "tab", "tab", "tab"]);
  const tab = (id: string) => document.querySelector(`[role="tab"][data-tab-id="${id}"]`) as HTMLButtonElement;
  // A badge renders after the label, 0 included; an empty one is left out.
  assert.deepEqual([...tab("all").children].map((child) => [child.className, child.textContent]), [["tcrn-tabs__label", "All"], ["tcrn-tabs__badge", "24"]]);
  assert.equal(tab("signed").querySelector(".tcrn-tabs__badge")?.textContent, "0");
  assert.equal(tab("trial").querySelector(".tcrn-tabs__badge"), null);
  // A disabled tab's reason follows the label in the title and is its description, from an element
  // outside the tablist that is hidden; without a reason there is neither.
  const pending = tab("pending");
  assert.equal(pending.disabled, true);
  assert.equal(pending.title, "Invited — Invitations are not enabled");
  const reason = document.getElementById(pending.getAttribute("aria-describedby") ?? "");
  assert.ok(reason, "the description exists");
  assert.equal(reason.textContent, "Invitations are not enabled");
  assert.equal(reason.hidden, true);
  assert.equal(reason.closest('[role="tablist"]'), null);
  assert.equal(tab("blocked").getAttribute("aria-describedby"), null);
  assert.equal(tab("blocked").title, "Blocked");
  assert.equal(tab("all").getAttribute("aria-describedby"), null, "an enabled tab has no reason");
  // The selected tab is the one Tab stop and names the panel.
  assert.deepEqual([...document.querySelectorAll('[role="tab"]')].map((element) => element.getAttribute("tabindex")), ["0", "-1", "-1", "-1", "-1"]);
  const panel = document.querySelector('[role="tabpanel"]');
  assert.equal(panel?.getAttribute("aria-labelledby"), tab("all").id);
  // A selection on a disabled tab, or on no tab, leaves the Tab stop on the first enabled tab and the
  // selection as given; a panel whose tab does not exist names no tab.
  for (const selectedId of ["pending", "missing"]) {
    const other = new JSDOM(renderToStaticMarkup(<Tabs label="Roster" items={items} selectedId={selectedId} onSelect={() => {}}>Table</Tabs>)).window.document;
    const stops = [...other.querySelectorAll('[role="tab"]')].filter((element) => element.getAttribute("tabindex") === "0");
    assert.deepEqual(stops.map((element) => element.getAttribute("data-tab-id")), ["all"], selectedId);
    assert.deepEqual([...other.querySelectorAll('[role="tab"][aria-selected="true"]')].map((element) => element.getAttribute("data-tab-id")), selectedId === "missing" ? [] : ["pending"], selectedId);
    const otherPanel = other.querySelector('[role="tabpanel"]');
    assert.equal(otherPanel?.getAttribute("aria-labelledby"), selectedId === "missing" ? null : other.querySelector('[data-tab-id="pending"]')?.id, selectedId);
  }
  // The styles: hover, focus ring, disabled cursor and the scroll box (formal-layout.css.ts).
  assert.match(tcrnComponentCss, /\.tcrn-tabs__scroller\{min-width:0;margin:calc\(var\(--tcrn-space-1\) \* -1\);padding:var\(--tcrn-space-1\);overflow-x:auto;overflow-y:hidden;overscroll-behavior-inline:contain;scrollbar-width:none\}/);
  assert.match(tcrnComponentCss, /\.tcrn-tabs__scroller>\.tcrn-tabs__list\{width:max-content;min-width:100%\}/);
  assert.match(tcrnComponentCss, /\.tcrn-tabs--panel \.tcrn-tabs__tab:where\(:not\(:disabled,\[aria-selected="true"\]\)\):hover\{color:var\(--tcrn-color-ink-2\)\}/);
  assert.match(tcrnComponentCss, /\.tcrn-tabs--panel \.tcrn-tabs__tab:focus-visible,\.tcrn-tabs--panel>\.tcrn-tabs__panel:focus-visible\{outline:2px solid transparent;outline-offset:2px;border-radius:var\(--tcrn-radius-sm\);box-shadow:var\(--tcrn-focus-ring\)\}/);
  assert.match(tcrnComponentCss, /\.tcrn-tabs--panel \.tcrn-tabs__tab:disabled\{cursor:not-allowed\}/);
});

test("STORY-191 Tabs keyboard: arrows wrap, Home and End reach the enabled ends, and a selection on no enabled tab starts from the first (TCRN-DS-STORY-191)", async () => {
  const harness = createDomInteractionHarness();
  const selections: string[] = [];
  function Fixture({ initial }: { initial: string }) {
    const [selected, setSelected] = useState(initial);
    return <Tabs label="Roster" selectedId={selected} onSelect={(id) => { selections.push(id); setSelected(id); }}
      items={[{ id: "blocked-first", label: "Blocked", disabled: true }, { id: "all", label: "All" }, { id: "signed", label: "Signed" }, { id: "trial", label: "Trial" }, { id: "blocked-last", label: "Blocked too", disabled: true }]}>Panel</Tabs>;
  }
  const press = async (key: string) => {
    const target = harness.document.activeElement as HTMLElement;
    await act(async () => { target.dispatchEvent(new harness.window.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })); });
    return (harness.document.activeElement as HTMLElement).getAttribute("data-tab-id");
  };
  try {
    await harness.render(<Fixture initial="missing" />);
    const stop = harness.document.querySelector('[role="tab"][tabindex="0"]') as HTMLButtonElement;
    assert.equal(stop.getAttribute("data-tab-id"), "all", "the first enabled tab is the stop");
    await act(async () => { stop.focus(); });
    assert.equal(await press("ArrowRight"), "signed");
    assert.equal(await press("End"), "trial");
    assert.equal(await press("ArrowRight"), "all", "ArrowRight wraps past the disabled end");
    assert.equal(await press("ArrowLeft"), "trial", "ArrowLeft wraps the other way");
    assert.equal(await press("Home"), "all");
    assert.equal(await press("ArrowDown"), "signed");
    assert.equal(await press("ArrowUp"), "all");
    assert.deepEqual(selections, ["signed", "trial", "all", "trial", "all", "signed", "all"]);
    // Each move selects the focused tab and makes it the one Tab stop.
    assert.deepEqual([...harness.document.querySelectorAll('[role="tab"]')].map((element) => [element.getAttribute("data-tab-id"), element.getAttribute("aria-selected"), element.getAttribute("tabindex")]), [
      ["blocked-first", "false", "-1"], ["all", "true", "0"], ["signed", "false", "-1"], ["trial", "false", "-1"], ["blocked-last", "false", "-1"]
    ]);
    const panel = harness.document.querySelector('[role="tabpanel"]');
    assert.equal(panel?.getAttribute("aria-labelledby"), harness.document.querySelector('[data-tab-id="all"]')?.id);
    assert.equal(panel?.getAttribute("tabindex"), "0");
  } finally {
    await harness.cleanup();
  }
});

/**
 * TCRN-DS-STORY-191 (TCRN-DS-MIN-20261206-INIT018-STORY193 D2): a shell whose content is a region inside
 * a page with its own main lands its skip link on that region, so the built-in text says it goes to the
 * shell's content, in every built-in language. The main shell keeps "main content"; skipLinkLabel wins
 * over both, and a product copy without skipToShellContent uses its skipToContent.
 */
test("STORY-191 a region shell's skip link says it goes to the shell's content, in every built-in language (TCRN-DS-STORY-191)", () => {
  const expected: Record<string, [main: string, region: string]> = {
    "zh-CN": ["跳到主要内容", "跳到外壳内容"],
    en: ["Skip to main content", "Skip to shell content"],
    ja: ["本文へスキップ", "シェルの本文へスキップ"],
    ko: ["본문으로 이동", "셸 본문으로 이동"],
    fr: ["Aller au contenu principal", "Aller au contenu de la coque"]
  };
  assert.deepEqual(Object.keys(expected).sort(), [...tcrnSupportedLocales].sort());
  const shell = (locale: string, extra: Partial<ProductShellProps> = {}) => new JSDOM(renderToStaticMarkup(
    <main id="page-main">
      <ProductShell productName="TCRN TMS" moduleName="Talent" brandProductId="tms" currentRouteLabel="Customers"
        pageHeader={{ title: "Customers" }} currentLocale={locale} locales={[{ locale, nativeName: locale }]}
        navGroups={[{ id: "talent", label: "Talent", items: [{ id: "customers", label: "Customers", href: "/customers", selected: true }] }]}
        menuShortcut={false} contentRole="region" {...extra}>
        <p>Content</p>
      </ProductShell>
    </main>
  )).window.document;
  for (const locale of tcrnSupportedLocales) {
    const [main, region] = expected[locale];
    assert.equal(productShellCopyFor(locale).chrome.skipToShellContent, region, locale);
    assert.equal(productShellCopyFor(locale).chrome.skipToContent, main, locale);
    const document = shell(locale);
    const skip = document.querySelector("a.tcrn-skip-link");
    assert.equal(skip?.textContent, region, locale);
    const target = document.querySelector(skip?.getAttribute("href") ?? "");
    assert.equal(target?.localName, "section", `${locale}: it lands on the shell's region`);
    assert.equal(target?.getAttribute("aria-label") !== null || target?.getAttribute("aria-labelledby") !== null, true, `${locale}: the region is named`);
    assert.equal(document.querySelectorAll("main").length, 1, `${locale}: the page keeps its one main`);
    // The default role keeps the main content text.
    const mainShell = new JSDOM(renderToStaticMarkup(
      <ProductShell productName="TCRN TMS" moduleName="Talent" brandProductId="tms" currentRouteLabel="Customers"
        pageHeader={{ title: "Customers" }} currentLocale={locale} locales={[{ locale, nativeName: locale }]}
        navGroups={[{ id: "talent", label: "Talent", items: [{ id: "customers", label: "Customers", href: "/customers", selected: true }] }]}
        menuShortcut={false}><p>Content</p></ProductShell>
    )).window.document;
    assert.equal(mainShell.querySelector("a.tcrn-skip-link")?.textContent, main, locale);
  }
  // An explicit label wins.
  assert.equal(shell("en", { skipLinkLabel: "Skip to the example" }).querySelector("a.tcrn-skip-link")?.textContent, "Skip to the example");
  // A product copy: its own skipToShellContent, or else its skipToContent, never another language.
  const english = productShellCopyFor("en");
  const { skipToShellContent: _omitted, ...chromeWithout } = english.chrome;
  const withOwn = { ...english, chrome: { ...english.chrome, skipToContent: "Skip to the page", skipToShellContent: "Skip to this workspace" } };
  const without = { ...english, chrome: { ...chromeWithout, skipToContent: "Skip to the page" } };
  for (const [copy, text] of [[withOwn, "Skip to this workspace"], [without, "Skip to the page"]] as const) {
    const document = shell("en_PRODUCT", { localeDefinition: { locale: "en_PRODUCT", lang: "en", copy }, locales: [{ locale: "en_PRODUCT", nativeName: "English" }] });
    assert.equal(document.querySelector("a.tcrn-skip-link")?.textContent, text);
  }
});

test("STORY-156 voxward Option C Acoustic Gate mark, renditions, five-locale taglines and ProductShell registration", () => {
  assert.ok(tcrnProductMarkIds.includes("voxward"));
  const voxward = tcrnAdoptedProductMarks.find((mark) => mark.productId === "voxward");
  assert.ok(voxward);
  assert.equal(voxward.id, "voxward");
  assert.equal(voxward.name, "VoxWard");
  assert.equal(voxward.word, "VoxWard");
  assert.match(voxward.colorBody, /<rect fill="var\(--tcrn-color-acc, #0b6b65\)" height="48" rx="12" width="48"\/>/);
  assert.match(voxward.colorBody, /M10\.5 12\.75L18 12\.75L24 30\.75L30 12\.75L37\.5 12\.75L27\.375 38\.25L20\.625 38\.25Z/);
  assert.match(voxward.colorBody, /M24 9\.75L27\.75 15L24 20\.25L20\.25 15Z/);

  for (const variant of ["color", "mono", "tile-tint", "tile-deep"] as const) {
    const svg = tcrnProductMarkSvg("voxward", variant);
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 48 48" width="48" height="48" role="img" aria-label="VoxWard">/);
    assert.match(svg, /M10\.5 12\.75L18 12\.75L24 30\.75/);
    assert.match(svg, /M24 9\.75L27\.75 15L24 20\.25L20\.25 15Z/);
  }
  const taglines = (["zh-CN", "en", "ja", "ko", "fr"] as const).map((locale) => tcrnProductTagline("voxward", locale));
  assert.equal(taglines.every((text) => text.trim().length > 0), true);
  assert.equal(new Set(taglines).size, 5, "all five locales carry distinct taglines");

  const shellHtml = renderToStaticMarkup(
    <ProductShell
      productName="VoxWard"
      moduleName="审核后台"
      brandProductId="voxward"
      currentRouteLabel="实时队列"
      pageHeader={{ title: "实时队列" }}
      navGroups={[]}
      locales={shellLocales}
      currentLocale="zh-CN"
      menuOpen
    >
      <div>队列内容</div>
    </ProductShell>
  );
  assert.deepEqual([...shellHtml.matchAll(/data-logo="([^"]+)"/g)].map((m) => m[1]), ["voxward", "voxward"]);
});

test("adopted platform Mother Mark Scheme A renditions, five-locale taglines and ProductShell registration", () => {
  assert.ok(tcrnProductMarkIds.includes("platform"));
  const platform = tcrnAdoptedProductMarks.find((mark) => mark.productId === "platform");
  assert.ok(platform);
  assert.equal(platform.id, "platform");
  assert.equal(platform.name, "TCRN Platform");
  assert.equal(platform.word, "TCRN");
  assert.equal(platform.suffix, "Platform");
  assert.match(platform.colorBody, /x="19" y="6"/);
  assert.match(platform.colorBody, /width="36" x="6" y="32"/);

  for (const variant of ["color", "mono", "tile-tint", "tile-deep"] as const) {
    const svg = tcrnProductMarkSvg("platform", variant);
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 48 48" width="48" height="48" role="img" aria-label="TCRN Platform">/);
    assert.match(svg, /x="19" y="6"/);
  }
  const taglines = (["zh-CN", "en", "ja", "ko", "fr"] as const).map((locale) => tcrnProductTagline("platform", locale));
  assert.equal(taglines.every((text) => text.trim().length > 0), true);
  assert.equal(new Set(taglines).size, 5, "all five locales carry distinct taglines");

  const lockupHtml = renderToStaticMarkup(<ProductLockup productId="platform" locale="en" firstLine="rail" />);
  assert.match(lockupHtml, /tcrn-brand-wordmark__suffix--platform/);
  assert.match(lockupHtml, /data-logo="platform"/);
});

test("STORY-157 ProductShell renders right-aligned backoffice pins before cluster with 1x16 line-2 divider, symmetric pin-gap, external and disabled states", () => {
  const voxwardGroups: ProductShellNavGroup[] = [
    {
      id: "front",
      label: "日常业务",
      items: [
        { id: "moderation", label: "审核后台", href: "/moderation", selected: true },
        { id: "blocked", label: "拦截管理", href: "/blocked" },
        { id: "stage", label: "弹幕副屏", href: "/stage", external: true }
      ]
    },
    {
      id: "backoffice",
      label: "后台管理",
      align: "end",
      items: [
        { id: "logs", label: "日志查看器", href: "/logs" },
        { id: "integrations", label: "集成管理", href: "/integrations" },
        { id: "users", label: "用户管理", href: "/users", disabled: true, disabledReason: "需要管理员权限" },
        { id: "settings", label: "系统设置", href: "/settings" }
      ]
    }
  ];

  const html = renderToStaticMarkup(
    <ProductShell
      productName="VoxWard"
      moduleName="审核后台"
      brandProductId="voxward"
      currentRouteLabel="审核后台"
      pageHeader={{ title: "审核后台" }}
      navGroups={voxwardGroups}
      pinnedIds={["moderation", "blocked", "stage", "logs", "integrations", "users", "settings"]}
      account={{ name: "林晓" }}
      locales={shellLocales}
      currentLocale="zh-CN"
    >
      <div>主工作台</div>
    </ProductShell>
  );

  const leftPinsAt = html.indexOf('aria-label="固定项"');
  const rightPinsAt = html.indexOf('aria-label="后台固定项"');
  const dividerAt = html.indexOf("data-shell-strip-divider=");
  const clusterAt = html.indexOf("data-cluster=");
  assert.ok(leftPinsAt > -1 && rightPinsAt > leftPinsAt && dividerAt > rightPinsAt && clusterAt > dividerAt, "left pins -> right pins -> 1x16 divider -> account cluster");
  assert.match(html, /class="tcrn-shell-pins tcrn-shell-pins--end"[^>]*aria-label="后台固定项"[^>]*data-pins=""[^>]*data-pins-align="end"/);
  assert.match(html, /data-pin="stage"><a[^>]*target="_blank"[^>]*rel="noopener noreferrer"[^>]*data-external="true"/);
  assert.match(html, /data-pin="users"><a[^>]*aria-disabled="true"[^>]*data-disabled-reason="需要管理员权限"/);
  assert.doesNotMatch(html, /href="\/users"/);

  // Symmetric internal spacing token (--tcrn-shell-pin-gap), 12px outer padding (--tcrn-space-3), and 1x16 divider (--tcrn-space-4, --tcrn-color-line-2).
  assert.match(shellSegments.shellCss02, /\.tcrn-shell-pins \{\n[^}]*gap: var\(--tcrn-shell-pin-gap\);/);
  assert.doesNotMatch(shellSegments.shellCss05, /\.tcrn-shell-pins--end \{[^}]*gap:/, "right pins inherit the exact same --tcrn-shell-pin-gap token as left pins");
  assert.match(shellSegments.shellCss05, /\.tcrn-shell-strip \{\n[^}]*padding: 0 var\(--tcrn-space-3\);/);
  assert.match(shellSegments.shellCss05, /\.tcrn-shell-strip__divider \{\n {2}flex: 0 0 auto;\n {2}inline-size: 1px;\n {2}block-size: var\(--tcrn-space-4\);\n {2}margin: 0 var\(--tcrn-shell-pin-gap\);\n {2}background: var\(--tcrn-color-line-2\);\n\}/);
  assert.equal(createTokenMap()["--tcrn-space-4"], "16px");
  assert.equal(createTokenMap()["--tcrn-space-3"], "12px");
});

test("STORY-158 topBanner slot preserves 2-row grid when omitted/null and renders between strip and paper with space-3 inset when provided", () => {
  const renderShell = (topBanner?: ReactNode) =>
    renderToStaticMarkup(
      <ProductShell
        productName="VoxWard"
        moduleName="沙盒演练"
        brandProductId="voxward"
        currentRouteLabel="演练工作台"
        pageHeader={{ title: "演练工作台" }}
        navGroups={[]}
        locales={shellLocales}
        currentLocale="zh-CN"
        topBanner={topBanner}
      >
        <div>演练面板</div>
      </ProductShell>
    );

  const withoutBanner = renderShell();
  const withNullBanner = renderShell(null);
  assert.equal(withoutBanner, withNullBanner, "null and undefined topBanner produce identical 2-row shell markup");
  assert.doesNotMatch(withoutBanner, /tcrn-product-shell__top-banner|data-top-banner|data-product-shell-top-banner/);

  const withBanner = renderShell(<div role="region" aria-label="合成演示环境">沙盒控制栏</div>);
  assert.match(withBanner, /data-product-shell-top-banner="present"/);
  const stripEnd = withBanner.indexOf("</header>");
  const bannerAt = withBanner.indexOf('class="tcrn-product-shell__top-banner"');
  const paperAt = withBanner.indexOf('class="tcrn-product-shell__paper"');
  assert.ok(stripEnd > -1 && bannerAt > stripEnd && paperAt > bannerAt, "topBanner sits strictly between strip and paper");
  assert.match(shellSegments.shellCss05, /\.tcrn-product-shell\[data-product-shell-top-banner="present"\] \{\n {2}grid-template-rows: var\(--tcrn-shell-strip-h\) auto minmax\(0, 1fr\);\n\}/);
  assert.match(shellSegments.shellCss05, /\.tcrn-product-shell__top-banner \{\n {2}min-inline-size: 0;\n {2}margin: 0 var\(--tcrn-space-3\) var\(--tcrn-space-2\);\n\}/);
});

test("STORY-158 seasonal theme switching stays strictly 2-state by default and cycles/persists halloween when opted in", async () => {
  // Default cookie parsing rejects seasonal themes when not opted in, and accepts halloween when opted in.
  assert.deepEqual(readPreferenceCookieValues("vw-theme=halloween", { themeKey: "vw-theme" }), { theme: undefined, locale: undefined });
  assert.deepEqual(
    readPreferenceCookieValues("vw-theme=halloween", { themeKey: "vw-theme", seasonalThemes: ["halloween"] }),
    { theme: "halloween", locale: undefined }
  );
  assert.deepEqual(
    readPreferenceCookieValues("vw-theme=halloween", { themeKey: "vw-theme", availableThemes: ["light", "dark", "halloween"] }),
    { theme: "halloween", locale: undefined }
  );

  // Five-locale accessible labels when switching into Halloween.
  for (const locale of ["zh-CN", "en", "ja", "ko", "fr"] as const) {
    const toggleHtml = renderToStaticMarkup(
      <ShellThemeToggle currentTheme="dark" seasonalThemes={["halloween"]} locale={locale} />
    );
    assert.match(toggleHtml, /data-theme-next="halloween"/);
    assert.match(toggleHtml, /data-theme-icon="halloween"/);
  }
  assert.doesNotMatch(renderToStaticMarkup(<ShellThemeToggle currentTheme="dark" locale="en" />), /halloween/);

  const harness = createDomInteractionHarness();
  try {
    harness.window.localStorage.clear();
    const events: string[] = [];

    function DefaultTwoStateFixture() {
      const controller = useProductShellController({
        themeStorageKey: "default-theme",
        onThemeChange: (next) => events.push(`default:${next}`)
      });
      return (
        <div>
          <button type="button" data-force-halloween="" onClick={() => controller.setTheme("halloween")}>Force</button>
          <ShellThemeToggle {...controller.shellThemeToggleProps} />
        </div>
      );
    }

    await harness.render(<DefaultTwoStateFixture />);
    await harness.dispatchClick(harness.document.querySelector("[data-force-halloween]")!);
    assert.deepEqual(events, ["default:light"], "2-state controller rejects unconfigured seasonal theme");
    assert.equal(harness.window.localStorage.getItem("default-theme"), "light");

    function SeasonalOptInFixture() {
      const controller = useProductShellController({
        seasonalThemes: ["halloween"],
        themeStorageKey: "vw-theme",
        onThemeChange: (next) => events.push(`seasonal:${next}`)
      });
      return (
        <ProductShell
          productName="VoxWard"
          moduleName="审核后台"
          brandProductId="voxward"
          currentRouteLabel="队列"
          pageHeader={{ title: "队列" }}
          navGroups={[]}
          locales={shellLocales}
          accountMenuOpen
          {...controller.productShellControlProps}
        >
          <div>内容</div>
        </ProductShell>
      );
    }

    await harness.render(<SeasonalOptInFixture />);
    const shell = () => harness.document.querySelector(".tcrn-product-shell")!;
    const prefsHeading = harness.document.querySelector(".tcrn-shell-account__prefs .tcrn-shell-account__heading");
    assert.equal(prefsHeading?.textContent, "User preferences");
    assert.equal(harness.document.querySelector("button.tcrn-shell-theme-toggle"), null, "3-theme shell uses ShellThemeMenu dropdown by default");
    const menuTrigger = () => harness.document.querySelector("[data-theme-menu-toggle]")!;
    assert.ok(menuTrigger(), "ShellThemeMenu trigger renders for 3 themes");
    assert.equal(shell().getAttribute("data-tcrn-theme"), "light");

    await harness.dispatchClick(menuTrigger());
    await harness.dispatchClick(harness.document.querySelector('[data-theme-option="dark"]')!);
    assert.equal(shell().getAttribute("data-tcrn-theme"), "dark");
    assert.equal(harness.window.localStorage.getItem("vw-theme"), "dark");

    await harness.dispatchClick(menuTrigger());
    await harness.dispatchClick(harness.document.querySelector('[data-theme-option="halloween"]')!);
    assert.equal(shell().getAttribute("data-tcrn-theme"), "halloween");
    assert.equal(shell().getAttribute("data-product-shell-theme"), "halloween");
    assert.equal(harness.window.localStorage.getItem("vw-theme"), "halloween");
    assert.match(harness.document.cookie, /vw-theme=halloween/);

    await harness.dispatchClick(menuTrigger());
    await harness.dispatchClick(harness.document.querySelector('[data-theme-option="light"]')!);
    assert.equal(shell().getAttribute("data-tcrn-theme"), "light");
    assert.deepEqual(events.filter((e) => e.startsWith("seasonal:")), ["seasonal:dark", "seasonal:halloween", "seasonal:light"]);

    // Explicit themeControl="toggle" preserves legacy toggle; themeControl="menu" forces dropdown for 2 themes.
    function ExplicitThemeControlFixture({ themeControl }: { themeControl: "toggle" | "menu" }) {
      const controller = useProductShellController({ seasonalThemes: ["halloween"] });
      return (
        <ProductShell
          productName="VoxWard"
          moduleName="直播工作台"
          brandProductId="voxward"
          currentRouteLabel="队列"
          pageHeader={{ title: "队列" }}
          navGroups={[]}
          locales={shellLocales}
          accountMenuOpen
          themeControl={themeControl}
          {...(themeControl === "menu" ? { seasonalThemes: [] } : {})}
          {...controller.productShellControlProps}
        >
          <div>内容</div>
        </ProductShell>
      );
    }

    await harness.render(<ExplicitThemeControlFixture themeControl="toggle" />);
    assert.ok(harness.document.querySelector("button.tcrn-shell-theme-toggle"), "themeControl=toggle keeps button toggle");
    assert.equal(harness.document.querySelector("[data-theme-menu-toggle]"), null);

    await harness.render(<ExplicitThemeControlFixture themeControl="menu" />);
    assert.ok(harness.document.querySelector("[data-theme-menu-toggle]"), "themeControl=menu renders dropdown even with 2 themes");
    assert.equal(harness.document.querySelector("button.tcrn-shell-theme-toggle"), null);
  } finally {
    await harness.cleanup();
  }
});
