import assert from "node:assert/strict";
import fs, { readFileSync } from "node:fs";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { App } from "./app.js";
import { docsNavigation, docsPinnedNavigation, managerFragment, pageHref, searchDocs } from "./portal-navigation.js";
import { approvedApi } from "./approved-api.js";
import { approvedSource,supportedLocales } from "./approved-source.js";
import { contractStories } from "./contract-stories/kernel.js";
import type { ReleaseRecord, ReleaseStatus } from "./getting-started.js";
const manager = { managerPath: "/docs/index.html" };
const expected=["01-tokens","02-typography","03-icons","04-brand","05-actions","06-inputs","07a-shell-upper","07b-shell-lower"];
test("V3 static registry is the fixed published eight-board set, not an independent old story/API catalogue",()=>{assert.deepEqual(contractStories.map(s=>s.id),expected);assert.equal(approvedApi.length,28);for(const name of ["TcrnBrandMark","StateView","Badge","Field","LineNumberedEditor","Tooltip","Dialog"])assert.ok(!approvedApi.some(a=>a.name===name));assert.equal(approvedSource.site.sourceCommit,"e76b7272d98c0359a57c42d49bf70d64e5b4c2ad");});
test("all five home pages retain machine source identity and current destinations",()=>{for(const locale of supportedLocales){const html=renderToStaticMarkup(createElement(App,{page:"index",locale}));assert.ok(html.includes(`data-published-source="${approvedSource.site.sourceCommit}"`));assert.ok(html.includes(`/${locale}/01-tokens.html`));assert.doesNotMatch(html,/tcrn-brand-mark\.svg|tcrn-aos-two-line|Style Guide|data-brand-asset="tcrn-brand-mark"|portal-footer|Sites v1|source\.html/);}});

test("the five-language search uses current boards and component contracts",()=>{for(const locale of supportedLocales){const hits=searchDocs(locale,"MultiSelect");assert.ok(hits.some(r=>r.id==="api-MultiSelect"&&r.href===`/${locale}/api.html#api-MultiSelect`));
 for(const query of ["Dialog","  ＤｉＡｌＯｇ  "]){const roles=searchDocs(locale,query);assert.deepEqual(roles.map(({id,href})=>({id,href})),["ConfirmActionDialog","Dialog","ShellBrandButton","ShellMenu"].map(name=>({id:`api-${name}`,href:`/${locale}/api.html#api-${name}`})));}
 for(const query of ["StateView","brand-identity","tcrn-brand-mark.svg",approvedSource.site.sourceCommit,""," "])assert.deepEqual(searchDocs(locale,query),[]);
}});


test("direct canvas documents retain current board and API destinations in all locales",()=>{
 for(const locale of supportedLocales){
  const { directory } = docsNavigation(locale, "canvas");
  const destinations = directory.flatMap(group => group.items.map(item => item.href));
  for (const board of approvedSource.boards) {
   assert.equal(destinations.filter(href => href === pageHref(locale, board.slug, "canvas")).length, 1);
  }
  for(const api of approvedApi){const hit=searchDocs(locale,api.name,"canvas").find(r=>r.id===`api-${api.name}`);assert.equal(hit?.href,`${pageHref(locale,api.board,"canvas")}#api-${api.name}`);}
  for(const query of ["Dialog","  ＤｉＡｌＯｇ  "]){const roles=searchDocs(locale,query,"canvas");assert.deepEqual(roles.map(({id,href})=>({id,href})),[...["ConfirmActionDialog","Dialog"].map(name=>({id:`api-${name}`,href:pageHref(locale,"api","canvas",`api-${name}`)})),{id:"api-ShellBrandButton",href:`${pageHref(locale,"07a-shell-upper","canvas")}#api-ShellBrandButton`},{id:"api-ShellMenu",href:`${pageHref(locale,"07b-shell-lower","canvas")}#api-ShellMenu`}]);}
  for(const query of ["StateView","brand-identity","tcrn-brand-mark.svg",approvedSource.site.sourceCommit,""," "])assert.deepEqual(searchDocs(locale,query,"canvas"),[]);
  const html=renderToStaticMarkup(createElement(App,{page:"06-inputs",locale,entry:"canvas"}));
  assert.equal((html.match(/<main\b/g)??[]).length,1);
  assert.ok(html.includes(`lang="${locale}" data-approved-board="06-inputs"`));
  assert.ok(html.includes('data-published-api-reference')&&html.includes('id="api-MultiSelect"'));
  assert.doesNotMatch(html, /id="source"|published-standards--source/);
  assert.doesNotMatch(html,/data-approved-api="Button"/);
 }
});

test("portal routes, topic membership and document paths agree in all three entrypoints and five languages", () => {
  const primary = ["index", "01-tokens", "04-brand", "05-actions", "07a-shell-upper"] as const;
  const categoryIds = ["foundations", "brand", "components", "shell"] as const;
  const chapters = [
    ["01-tokens", "02-typography", "03-icons", "seasonal-halloween"],
    ["04-brand", "brand-tms", "brand-einzbern", "brand-mana-orchestrate", "brand-design-system", "brand-voxward", "brand-platform"],
    ["05-actions", "06-inputs", "feedback-data", "layout-overlays", "public-site", "collectibles", "api"],
    ["07a-shell-upper", "07b-shell-lower", "shell-extended"],
  ];
  const htmlHref = (href: string) => href.replaceAll("&", "&amp;");
  for (const locale of supportedLocales) {
    for (const entry of ["static", "canvas", manager] as const) {
      const nav = docsNavigation(locale, entry);
      const destinations = primary.map(page => pageHref(locale, page, entry));
      assert.deepEqual(nav.categories.map(category => category.id), categoryIds);
      assert.deepEqual(nav.categories.map(category => category.pageId), primary.slice(1));
      assert.deepEqual(nav.cards.map(card => card.chapters.map(chapter => chapter.id)), chapters);
      assert.deepEqual(nav.cards.map(card => card.href), destinations.slice(1));
      assert.deepEqual(nav.directory.map(group => group.id), ["portal", ...categoryIds]);
      assert.deepEqual(nav.directory.map(group => group.items.map(item => item.id)), [
        ["index", "getting-started", "adopted-components"],
        ["01-tokens", "02-typography", "03-icons", "seasonal-halloween"],
        ["04-brand", "brand-tms", "brand-einzbern", "brand-mana-orchestrate", "brand-design-system", "brand-voxward", "brand-platform"],
        ["05-actions", "06-inputs", "feedback-data", "layout-overlays", "public-site", "collectibles", "api-branch"],
        ["07a-shell-upper", "07b-shell-lower", "shell-extended"],
      ]);
      const apiBranch = nav.categories.find(category => category.id === "components")!.items.find(item => item.id === "api-branch")!;
      type MenuNode = { id: string; label: string; href?: string; children?: readonly MenuNode[] };
      const apiChildren = (apiBranch as MenuNode).children;
      const flatten = (items: readonly MenuNode[]): readonly MenuNode[] => items.flatMap(item => [item, ...flatten(item.children ?? [])]);
      const allApiChildren = flatten(apiChildren ?? []);
      assert.deepEqual(apiChildren?.map(item => item.id), ["api", ...approvedSource.boards.filter(board => approvedApi.some(component => component.board === board.slug)).map(board => `api-family-${board.slug}`), "api-adopted-support"]);
      assert.equal(apiChildren?.[0]?.label, locale === "zh-CN" ? "概览" : locale === "ja" ? "概要" : locale === "ko" ? "개요" : locale === "fr" ? "Aperçu" : "Overview");
      assert.equal(apiChildren?.[0]?.href, pageHref(locale, "api", entry));
      for (const component of approvedApi) {
        assert.equal(allApiChildren.find(item => item.id === `api-${component.name}`)?.href,
          pageHref(locale, "api", entry, `api-${component.name}`));
      }
      const portal = renderToString(createElement(App, { page: "index", locale, entry }));
      assert.match(portal, /href="#standards-content"/);
      assert.match(portal, /href="#standards"/);
      const top = /<div class="docs-topic-nav"[^>]*>(.*?)<\/header>/.exec(portal)?.[1]?.split('<div class="tcrn-shell-cluster docs-preferences"')[0] ?? "";
      assert.deepEqual([...top.matchAll(/class="tcrn-shell-pins__item" href="([^"]+)"/g)].map(match => match[1]), [destinations[0]].map(htmlHref));
      assert.deepEqual([...top.matchAll(/data-pin="([^"]+)"/g)].map(match => match[1]), categoryIds);
      assert.equal((top.match(/aria-expanded="false"/g) ?? []).length, 5);
      assert.equal((top.match(/aria-controls=/g) ?? []).length, 5);
      assert.equal((top.match(/aria-current="page"/g) ?? []).length, 1);
      assert.deepEqual(
        [...portal.matchAll(/class="portal-card__primary" href="([^"]+)"/g)].map(match => match[1]),
        destinations.slice(1).map(htmlHref),
      );
      assert.equal((portal.match(/class="portal-glimpse" inert="" aria-hidden="true"/g) ?? []).length, 4);
      assert.doesNotMatch(portal.split("</header>", 1)[0], /data-shell-account|data-shell-product=/);
      const subpage = renderToString(createElement(App, { page: "02-typography", locale, entry }));
      const subpageTop = /<div class="docs-topic-nav"[^>]*>(.*?)<\/header>/.exec(subpage)?.[1]?.split('<div class="tcrn-shell-cluster docs-preferences"')[0] ?? "";
      assert.equal((subpageTop.match(/aria-current="page"/g) ?? []).length, 1);
      assert.ok(subpageTop.includes(`href="${htmlHref(pageHref(locale, "02-typography", entry))}" aria-current="page"`));
      assert.match(subpageTop, /data-pin="foundations"[^>]*><button[^>]*aria-current="true"/);
      const trail = /<nav class="tcrn-breadcrumb"[^>]*>(.*?)<\/nav>/.exec(subpage)?.[1]?.split('<div class="tcrn-shell-cluster docs-preferences"')[0] ?? "";
      assert.ok(trail.includes(`href="${htmlHref(destinations[0])}"`));
      assert.ok(trail.includes(`href="${htmlHref(destinations[1])}"`));
      assert.match(trail, /<b [^>]*aria-current="page"/);
    }
  }
});

test("Manager links address the registered story and keep routed fragments scoped to that story", () => {
  const locale = "fr";
  assert.equal(pageHref(locale, "06-inputs", "static"), "/fr/06-inputs.html");
  assert.equal(pageHref(locale, "06-inputs", "canvas", "api-MultiSelect"),
    "?id=published-standards--inputs&viewMode=story&globals=locale:fr#api-MultiSelect");

  const crossStory = searchDocs(locale, "MultiSelect", manager, "index").find(hit => hit.id === "api-MultiSelect");
  assert.equal(crossStory?.href,
    "/docs/index.html?path=/story/published-standards--inputs&globals=locale:fr&docsAnchor=published-standards--inputs:api-MultiSelect");
  const { search } = new URL(crossStory!.href, "https://example.test");
  assert.equal(managerFragment("06-inputs", search), "api-MultiSelect");
  assert.equal(managerFragment("07a-shell-upper", search), "");
  const localApi = searchDocs(locale, "MultiSelect", manager, "06-inputs").find(hit => hit.id === "api-MultiSelect");
  assert.equal(localApi?.href, "#api-MultiSelect");
  const localSource = searchDocs(locale, approvedSource.site.sourceCommit, manager, "06-inputs");
  assert.deepEqual(localSource, []);
  const source = searchDocs(locale, approvedSource.site.sourceCommit, manager, "index");
  assert.deepEqual(source, []);

  const board = renderToStaticMarkup(createElement(App, { page: "06-inputs", locale, entry: manager }));
  assert.match(board, /id="api-MultiSelect"/);
  assert.doesNotMatch(board, /id="source"|06-inputs \/ L\d+/);
  assert.ok(!board.includes(`href="${approvedSource.site.url}`));
  const api = renderToStaticMarkup(createElement(App, { page: "api", locale, entry: manager }));
  assert.ok(api.includes('href="/docs/index.html?path=/story/published-standards--inputs&amp;globals=locale:fr">Exemples interactifs · Champs de saisie</a>'));
});

test("Canvas reader links keep the active iframe path at root and the published Storybook mount", () => {
  for (const pathname of ["/iframe.html", "/storybook/iframe.html"]) for (const locale of supportedLocales) {
    const current = `https://docs.example${pathname}?id=published-standards--home&viewMode=story`;
    const html = renderToStaticMarkup(createElement(App, { page: "index", locale, entry: "canvas" }));
    const links = [...html.matchAll(/href="([^"]*id=published-standards--[^"]*)"/g)].map(match => match[1].replaceAll("&amp;", "&"));
    assert.ok(links.length >= 8);
    for (const href of links) assert.equal(new URL(href, current).pathname, pathname);
    const hit = searchDocs(locale, "MultiSelect", "canvas", "index").find(result => result.id === "api-MultiSelect")!;
    const destination = new URL(hit.href, current);
    assert.equal(destination.pathname, pathname);
    assert.equal(destination.searchParams.get("id"), "published-standards--inputs");
    assert.equal(destination.hash, "#api-MultiSelect");
  }
});


test("pin preferences resolve groups, branches and leaves by stable ID across locale and entry routes", () => {
  const ids = ["components", "api-branch", "api-Button", "02-typography", "components", "missing"];
  for (const locale of supportedLocales) for (const entry of ["static", "canvas", manager] as const) {
    const nav = docsNavigation(locale, entry);
    const pins = docsPinnedNavigation(nav.directory, ids);
    assert.deepEqual(pins.map(pin => pin.id), ids.slice(0, 4));
    assert.equal(pins[0].items.length, 7);
    assert.equal(pins[1].items.length, new Set(approvedApi.map(component => component.board)).size + 2);
    assert.deepEqual(pins[2].items, []);
    assert.equal(pins[2].href, pageHref(locale, "api", entry, "api-Button"));
    assert.equal(pins[3].href, pageHref(locale, "02-typography", entry));
  }
});


test("formal component states use the same executable examples in portal and CSF", async () => {
  const { componentStates } = await import("./component-catalog.js");
  const { ComponentExample } = await import("./component-examples.js");
  assert.deepEqual(Object.keys(componentStates), approvedApi.map(api => api.name));
  for (const [name, states] of Object.entries(componentStates)) {
    for (const state of states) {
      const html = renderToStaticMarkup(createElement(ComponentExample, { name: name as keyof typeof componentStates, state, locale: "en" }));
      assert.ok(html.includes(`data-component-example="${name}"`), `${name}/${state}`);
      assert.ok(html.includes(`data-example-state="${state}"`), `${name}/${state}`);
    }
  }
  const api = renderToStaticMarkup(createElement(App, { page: "api", locale: "en" }));
  for (const name of Object.keys(componentStates)) assert.ok(api.includes(`data-component-example="${name}"`));
});

test("Select and DatePicker errors keep their field copy and accessible association in every language", async () => {
  const { ComponentExample } = await import("./component-examples.js");
  const { docsCopy } = await import("./locales.js");
  for (const locale of supportedLocales) for (const name of ["Select", "DatePicker"] as const) {
    const html = renderToStaticMarkup(createElement(ComponentExample, { name, state: "error", locale }));
    const errorId = /aria-describedby="([^"]+)"/.exec(html)?.[1];
    assert.ok(errorId, `${locale}/${name} describes its error`);
    assert.ok(html.includes(`id="${errorId}" class="tcrn-doc-error"`));
    assert.ok(html.includes('aria-invalid="true"'));
    assert.ok(html.includes(name === "DatePicker" ? docsCopy(locale).dateError : docsCopy(locale).selectionError));
    assert.ok(!html.includes(docsCopy(locale).error));
  }
});

test("the root page opens the home page of the browser language, and Simplified Chinese otherwise", async () => {
  const { rootLocaleRedirect } = await import("./build/write-static.js");
  const { resolveBrowserTcrnLocale } = await import("@tcrn/ui-copy-state");
  const vm = await import("node:vm");
  const browsers = [["zh-CN"], ["en-US"], ["ja-JP"], ["ko-KR"], ["fr-FR"], ["de-DE"], ["de-DE", "fr-CA"], ["zh-TW"], ["zh-Hant-HK", "en"], ["EN_gb"], ["*", "ko"], ["pt-BR", "es-ES"], ["", "ja"], []];
  for (const languages of browsers) for (const language of [languages[0] ?? "", "fr-FR"]) {
    const opened: string[] = [];
    vm.runInNewContext(rootLocaleRedirect, { navigator: { languages, language }, location: { search: "?q=1", hash: "#standards", replace: (url: string) => opened.push(url) } });
    // A browser reads navigator.language when navigator.languages is empty.
    const locale = resolveBrowserTcrnLocale(languages.length ? languages : [language], { supportedLocales });
    assert.deepEqual(opened, locale === "zh-CN" ? [] : [`/${locale}/index.html?q=1#standards`], JSON.stringify({ languages, language }));
  }
});

test("the contract details are written in the page language and translate the current zh-CN text", async () => {
  const { apiReaderDetails } = await import("./approved-api.js");
  const { createHash } = await import("node:crypto");
  // SHA-256 (first 16 hex digits) of the zh-CN details that each component's translations translate. When the zh-CN
  // text changes, change the en, ja, ko and fr texts to match, then the digest here.
  const translated: Record<string, string> = {
    Heading: "21bb883b53b49c6d", Text: "60c0441ee076bd1b", Highlight: "d2b10f10d61e8590", Icon: "d71bcc4b16e73f4a",
    ProductLogo: "3d0af665bd315ea0", ProductLockup: "f9e5a6655ecd156f", Button: "90fda546558a642a", IconButton: "9a9519cc5c0a4daa",
    LinkButton: "9795980a5de23086", ClipboardCopyButton: "c7479e2ecd869265", ButtonGroup: "8459a104ca4307b9", Input: "73010ca70c3f311e",
    Textarea: "73010ca70c3f311e", SearchInput: "2fb1c1671a765d1c", SuggestInput: "0ad21ad844271cbe", Select: "23f1e17e06486d56",
    MultiSelect: "e81f8e46a5effe50", NumberInput: "6cf9e116a5041889", DatePicker: "4a259a575cba8fd9", Checkbox: "9887c30c02b80c52",
    RadioGroup: "c9f0226e5ea2199d", Switch: "dd24ab51f1214ad5", ProductShell: "50200f9d7fa4d57f", ShellBrandButton: "f1c315393df163cd",
    ShellMenu: "9d7aa9c666cea05d", ShellPins: "064e54038f747281", ShellDropdown: "c3721c74b01cec3c", ShellIntro: "25b6de116a370a0b",
  };
  const tokens = (text: string) => new Set(text.match(/[A-Za-z0-9]+(?:[._#-][A-Za-z0-9]+)*/g));
  const hanCount = (text: string) => (text.match(/\p{Script=Han}/gu) ?? []).length;
  for (const api of approvedApi) {
    const source = apiReaderDetails(api.name, api.formal);
    assert.equal(createHash("sha256").update(source).digest("hex").slice(0, 16), translated[api.name], `${api.name}: the zh-CN details changed`);
    for (const locale of supportedLocales.filter(locale => locale !== "zh-CN")) {
      const text = apiReaderDetails(api.name, api.formal, locale);
      // Identifiers and values carry the conditions: every one of the zh-CN text stays in the translation.
      const kept = tokens(text);
      assert.deepEqual([...tokens(source)].filter(token => !kept.has(token)), [], `${api.name}/${locale} keeps the identifiers and values`);
      assert.equal(text.split("\n").length, source.split("\n").length, `${api.name}/${locale} keeps the lines`);
      // Japanese is written with Han characters too; no Chinese wording of the source stays in it.
      if (locale === "ja") for (const piece of source.split(/[\s，。；：、（）「」]+/u)) assert.ok(hanCount(piece) < 4 || !text.includes(piece), `${api.name}/ja: ${piece}`);
      else assert.equal(hanCount(text), 0, `${api.name}/${locale} has no Han characters`);
    }
  }
  for (const locale of supportedLocales) {
    const html = renderToStaticMarkup(createElement(App, { page: "api", locale }));
    assert.deepEqual([...html.matchAll(/<p lang="([^"]+)" data-api-formal="">/g)].map(match => match[1]), approvedApi.map(() => locale));
  }
});


test("static portal pages expose a named persistent Storybook route in every language", () => {
  for (const locale of supportedLocales) {
    for (const page of ["index", "06-inputs"] as const) {
      const html = renderToStaticMarkup(createElement(App, { page, locale }));
      const header = html.split("</header>", 1)[0];
      assert.match(header, /<nav class="docs-storybook-nav" aria-label="[^"]+">/);
      const entry = /<nav class="docs-storybook-nav"[^>]*>(.*?)<\/nav>/.exec(header)?.[1] ?? "";
      assert.match(entry, /href="\/storybook\/"/);
      assert.match(entry, />Storybook</);
      assert.match(html, /data-docs-page=/);
    }
  }
});

test("split per-product brand pages and Batch 3 / seasonal portal pages render cleanly in all five locales", () => {
  const brandPages = [
    ["brand-tms", "tms"],
    ["brand-einzbern", "einzbern"],
    ["brand-mana-orchestrate", "mana-orchestrate"],
    ["brand-design-system", "design-system"],
    ["brand-voxward", "voxward"],
    ["brand-platform", "platform"],
  ] as const;
  const featurePages = ["seasonal-halloween", "feedback-data", "layout-overlays", "public-site", "collectibles", "shell-extended"] as const;
  for (const locale of supportedLocales) {
    const brandOverview = renderToStaticMarkup(createElement(App, { page: "04-brand", locale }));
    assert.equal((brandOverview.match(/<main\b/g) ?? []).length, 1);
    for (const [page, productId] of brandPages) {
      assert.ok(brandOverview.includes(`/${locale}/${page}.html`), `${locale} 04-brand links to ${page}`);
      assert.ok(brandOverview.includes(`data-doc-brand-card="${productId}"`), `${locale} 04-brand card for ${productId}`);
      const html = renderToStaticMarkup(createElement(App, { page, locale }));
      assert.equal((html.match(/<main\b/g) ?? []).length, 1);
      assert.ok(html.includes(`data-docs-specimen="${page}"`));
      for (const theme of ["light", "dark", "halloween"]) {
        assert.ok(html.includes(`data-formal-theme="${theme}"`), `${locale}/${page} renders ${theme}`);
      }
      assert.doesNotMatch(html, /tcrn-brand-mark\.svg|Style Guide|source\.html/);
    }
    for (const page of featurePages) {
      const html = renderToStaticMarkup(createElement(App, { page, locale }));
      assert.equal((html.match(/<main\b/g) ?? []).length, 1);
      assert.ok(html.includes(`data-docs-specimen="${page}"`));
      assert.doesNotMatch(html, /tcrn-brand-mark\.svg|Style Guide|source\.html/);
    }
  }
});

// TCRN-DS-STORY-188: the icon page lists the whole roster, the published names and the adopted ones, once in each of
// light, dark and the seasonal theme.
test("the icon page shows every roster name once in light, dark and the seasonal theme, in all five locales", async () => {
  const { tcrnIconNames } = await import("@tcrn/ui-react/approved");
  assert.equal(tcrnIconNames.length, 51);
  for (const locale of supportedLocales) {
    const html = renderToStaticMarkup(createElement(App, { page: "03-icons", locale }));
    const panes = html.split(/(?=<div[^>]*\bdata-formal-theme=")/).slice(1);
    assert.deepEqual(panes.map(pane => /data-formal-theme="([^"]+)"/.exec(pane)?.[1]), ["light", "dark", "halloween"], `${locale} icon page panes`);
    for (const pane of panes) {
      const names = [...pane.matchAll(/data-formal-icon="([^"]+)"/g)].map(match => match[1]);
      assert.deepEqual([...names].sort(), [...tcrnIconNames].sort(), `${locale} icon page: each pane lists every roster name once`);
    }
  }
});

test("adopted state cells carry their member's layout sizing, and only content and fixed examples are held at their own width", async () => {
  const { componentFamilies } = await import("./families/index.js");
  const expected: Record<string, string> = {};
  for (const family of componentFamilies) for (const [name, member] of Object.entries(family.adopted ?? {})) {
    if (!member.render || !member.states?.length) continue;
    assert.ok(member.layout, `${name} declares its layout`);
    for (const state of member.states) expected[`${name}/${state}`] = member.layout.sizing;
  }
  assert.deepEqual([...new Set(Object.values(expected))].sort(), ["content", "fill", "fixed", "mixed"]);
  for (const locale of supportedLocales) {
    const html = renderToStaticMarkup(createElement(App, { page: "api", locale }));
    const cells: Record<string, string> = {};
    for (const [, name, state, sizing] of html.matchAll(/<section class="component-comparison" data-component-example="([^"]+)" data-example-state="([^"]+)"(?: data-example-sizing="([^"]+)")?>/g)) {
      if (`${name}/${state}` in expected) cells[`${name}/${state}`] = sizing ?? "(none)";
    }
    assert.deepEqual(cells, expected, `${locale} adopted cells`);
  }
  // The portal rule that holds examples at their own width names content and fixed, never fill or mixed.
  const css = readFileSync(new URL("../src/docs.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = [...css.matchAll(/([^{}]*data-example-sizing[^{}]*)\{([^}]*)\}/g)].map(([, selector, body]) => ({ selector: selector.trim(), body }));
  assert.equal(rules.length, 1, "one docs.css rule reads data-example-sizing");
  const [rule] = rules;
  assert.deepEqual([...rule.selector.matchAll(/data-example-sizing="([^"]+)"/g)].map(match => match[1]).sort(), ["content", "fixed"]);
  assert.match(rule.selector, /^\.component-comparison\b.*> :not\(\.tcrn-heading\)$/);
  assert.match(rule.body, /justify-self:\s*start/);
  assert.doesNotMatch(rule.body, /(?:inline-size|width)\s*:/);
});

const visibleText = (html: string) => html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")
  .replace(/<[^>]+>/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&");
const guideArticle = (html: string) => /<article[^>]*data-docs-specimen="getting-started"[^>]*>.*<\/article>/s.exec(html)?.[0] ?? "";

test("every home page reaches Getting started in one click, and the page links llms.txt and the AI index", () => {
  for (const locale of supportedLocales) for (const entry of ["static", "canvas", manager] as const) {
    const home = renderToStaticMarkup(createElement(App, { page: "index", locale, entry }));
    const actions = /<div class="portal-hero__actions">(.*?)<\/div>/.exec(home)?.[1] ?? "";
    assert.ok(actions.includes(`href="${pageHref(locale, "getting-started", entry).replaceAll("&", "&amp;")}"`), `${locale} home links Getting started`);
    assert.deepEqual(docsNavigation(locale, entry).directory[0].items.map(item => item.id), ["index", "getting-started", "adopted-components"]);
    const html = renderToStaticMarkup(createElement(App, { page: "getting-started", locale, entry }));
    const article = guideArticle(html);
    const agents = /<section[^>]*data-getting-started="agents"[^>]*>.*?<\/section>/s.exec(article)?.[0] ?? "";
    assert.equal((html.match(/<main\b/g) ?? []).length, 1);
    assert.ok(agents.includes('href="/llms.txt"'), `${locale} links llms.txt`);
    assert.ok(agents.includes('href="/ai/index.json"'), `${locale} links the AI index`);
    assert.match(html, /<nav class="tcrn-breadcrumb"/);
    // The internal-vocabulary gate reads rendered text: the repository path stays in link targets.
    assert.doesNotMatch(visibleText(html), /TCRN-DESIGN-SYSTEM/i);
    if (["en", "fr", "ko"].includes(locale)) assert.doesNotMatch(visibleText(article), /\p{Script=Han}/u, `${locale} guide text`);
    assert.ok(searchDocs(locale, "llms.txt", entry).some(hit => hit.id === "getting-started" && hit.href === pageHref(locale, "getting-started", entry)));
  }
});

test("Getting started states the release facts that the build reads from the release records", () => {
  const record = (version: string): ReleaseRecord => ({
    version, tag: `v${version}`, commit: "a".repeat(40),
    release: { url: `https://github.com/owner/repo/releases/tag/v${version}`, publishedAt: "2026-12-05T08:50:53Z" },
    releaseManifest: { file: "release-manifest.json", bytes: 1, sha256: "1".repeat(64) },
    checksums: { file: "SHA256SUMS", bytes: 1, sha256: "2".repeat(64) },
    archives: [{ file: `tcrn-ui-react-${version}.tgz`, bytes: 1, sha256: "3".repeat(64) }],
  });
  const build = { version: "9.9.9", commit: "b".repeat(40), dirty: false };
  for (const locale of supportedLocales) {
    const render = (releases?: ReleaseStatus) => guideArticle(renderToStaticMarkup(createElement(App, { page: "getting-started", locale, releases })));
    const released = render({ build, current: record("9.9.9"), latest: record("9.9.9"), releasedRules: true });
    assert.ok(released.includes('data-release-status="published"') && released.includes('data-release-rules="released"'), locale);
    assert.ok(released.includes('href="https://github.com/owner/repo/releases/tag/v9.9.9"'));
    assert.ok(released.includes('href="https://github.com/owner/repo/releases/download/v9.9.9/tcrn-ui-react-9.9.9.tgz"'));
    for (const value of ["a".repeat(40), "1".repeat(64), "2".repeat(64), "3".repeat(64), '="2026-12-05T08:50:53Z"', "2026-12-05 08:50:53 UTC"]) assert.ok(released.includes(value), value);
    const changed = render({ build: { ...build, dirty: true }, current: record("9.9.9"), latest: record("9.10.0"), releasedRules: false });
    assert.ok(changed.includes('data-release-rules="other"') && changed.includes("/ai/9.9.9/") && changed.includes("b".repeat(40)));
    assert.ok(changed.includes('href="https://github.com/owner/repo/releases/tag/v9.10.0"'), "a newer release is linked");
    assert.ok(changed.includes('data-release-files="9.9.9"'));
    const unreleased = render({ build: { ...build, version: "9.10.1" }, current: null, latest: record("9.10.0"), releasedRules: false });
    assert.ok(unreleased.includes('data-release-status="unreleased"') && unreleased.includes('data-release-files="9.10.0"'));
    const none = render({ build, current: null, latest: null, releasedRules: false });
    assert.ok(none.includes('data-release-status="unreleased"') && !none.includes("data-release-files"));
    // Storybook stories have no release records; their page points to the published entry.
    const story = render();
    assert.ok(!story.includes("data-release-status") && story.includes('href="/llms.txt"'));
  }
});

test("Getting started copy fills the same inline values in every language", async () => {
  const { gettingStartedCopy } = await import("./getting-started-copy.js");
  const marks = (value: unknown): unknown => typeof value === "string"
    ? [...value.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort()
    : Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([key, entry]) => [key, marks(entry)]));
  for (const locale of supportedLocales) assert.deepEqual(marks(gettingStartedCopy[locale]), marks(gettingStartedCopy.en), locale);
});

test("Getting started keeps the release's rules pack and says where to get it back", async () => {
  const { installCode, releaseRepository } = await import("./getting-started.js");
  // The rules step unpacks an archive that the download step fetches and SHA256SUMS covers.
  const pack = /"\$vendor\/(tcrn-ds-ai-rules-\$version\.tgz)"/.exec(installCode.rules)?.[1];
  assert.ok(pack && installCode.download.includes(`"${pack}"`), installCode.rules);
  for (const locale of supportedLocales) {
    const article = guideArticle(renderToStaticMarkup(createElement(App, { page: "getting-started", locale })));
    const rules = /<section[^>]*data-getting-started="rules"[^>]*>.*?<\/section>/s.exec(article)?.[0] ?? "";
    assert.ok(rules.includes("tcrn-ds-ai-rules-&lt;version&gt;.tgz"), `${locale} names the rules pack`);
    assert.ok(rules.includes(`href="${releaseRepository}/releases"`), `${locale} links where the rules come back from`);
  }
});

test("Getting started and llms.txt show the commands of docs/releases/install.md", async () => {
  const { installCode } = await import("./getting-started.js");
  const guide = fs.readFileSync(new URL("../../../docs/releases/install.md", import.meta.url), "utf8");
  const blocks = [...guide.matchAll(/^```[a-z]*\n([\s\S]*?)\n```$/gm)].map(match => match[1]);
  for (const name of ["download", "rules", "npm", "pnpmOverrides", "pnpm", "identity", "declaration", "check"] as const) assert.ok(blocks.includes(installCode[name]), name);
  // The page downloads through links; its other lines are the download block's own.
  const download = installCode.download.split("\n");
  for (const line of [...installCode.setup.split("\n"), installCode.verify]) assert.ok(download.includes(line), line);
  for (const file of installCode.files) assert.ok(installCode.download.includes(file.replace("<version>", "$version")), file);
});
