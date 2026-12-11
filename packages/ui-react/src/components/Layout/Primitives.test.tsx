import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { tcrnAdoptedLayoutTokens, tcrnBreakpoints, tcrnTokens } from "@tcrn/ui-tokens";
import { Grid, Inline, SidebarLayout, Stack } from "./Primitives.js";
import { Grid as ApprovedGrid, Inline as ApprovedInline, SidebarLayout as ApprovedSidebarLayout, Stack as ApprovedStack } from "../../approved.js";
import { layoutCss } from "../../styles/layout.css.js";
import { tcrnComponentCss } from "../../styles/index.js";

// TCRN-DS-STORY-187: the layout primitives of the Owner-passed design draft
// (minutes:335068597a3de2efd84b29ba#D1). Server markup, the token-only prop vocabulary, the
// attributes that reach the element, and the stylesheet that turns the data attributes into
// token spacing and container-query columns.

const steps = ["0", "0h", "1", "1h", "2", "2h", "3", "3h", "4", "5", "6", "7", "8", "10", "12"] as const;
const html = (element: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(element);
// Renders a primitive from props the types would refuse, as plain JavaScript or a cast could pass them.
const unchecked = (component: unknown, props: Record<string, unknown>) =>
  renderToStaticMarkup(createElement(component as (props: Record<string, unknown>) => null, props));

test("the approved entry exports the four primitives", () => {
  assert.equal(ApprovedStack, Stack);
  assert.equal(ApprovedInline, Inline);
  assert.equal(ApprovedGrid, Grid);
  assert.equal(ApprovedSidebarLayout, SidebarLayout);
});

test("Stack renders one element with its defaults and the chosen element", () => {
  assert.equal(html(<Stack><p>a</p></Stack>), '<div class="tcrn-stack" data-gap="4" data-align="stretch"><p>a</p></div>');
  assert.equal(html(<Stack as="ul" gap="1h" align="start"><li>a</li></Stack>), '<ul class="tcrn-stack" data-gap="1h" data-align="start"><li>a</li></ul>');
  for (const as of ["div", "section", "ul", "ol", "li", "form", "fieldset", "label", "header", "footer"] as const) {
    assert.match(html(<Stack as={as} />), new RegExp(`^<${as} class="tcrn-stack"`), as);
  }
});

test("Inline renders its gaps, alignment, distribution and wrapping", () => {
  assert.equal(html(<Inline><span>a</span></Inline>), '<div class="tcrn-inline" data-gap="2" data-row-gap="2" data-align="center" data-justify="start" data-wrap="true"><span>a</span></div>');
  assert.equal(html(<Inline as="nav" gap="3" rowGap="1" align="baseline" justify="between" wrap={false} aria-label="Pages" />),
    '<nav aria-label="Pages" class="tcrn-inline" data-gap="3" data-row-gap="1" data-align="baseline" data-justify="between" data-wrap="false"></nav>');
});

test("Grid wraps its grid in a measuring frame and writes the count of each breakpoint", () => {
  assert.equal(html(<Grid><div>a</div></Grid>), '<div class="tcrn-grid-frame"><div class="tcrn-grid" data-columns="1" data-gap="4" data-row-gap="4" data-align="stretch"><div>a</div></div></div>');
  assert.equal(html(<Grid as="ul" columns={{ base: 1, md: 2, lg: 4 }} gap="4" rowGap="3" align="end" data-testid="filters" />),
    '<div class="tcrn-grid-frame"><ul data-testid="filters" class="tcrn-grid" data-columns="1" data-columns-md="2" data-columns-lg="4" data-gap="4" data-row-gap="3" data-align="end"></ul></div>');
  assert.match(html(<Grid columns={3} />), / data-columns="3" data-gap="4"/);
  // A breakpoint without a base keeps one column below it.
  assert.match(html(<Grid columns={{ lg: 6 }} />), / data-columns="1" data-columns-lg="6" /);
});

test("SidebarLayout keeps the main column first in the DOM and names the aside", () => {
  const markup = html(<SidebarLayout sidebar={<p>side</p>} sidebarLabel="Summary"><p>main</p></SidebarLayout>);
  assert.equal(markup, '<div class="tcrn-sidebar-layout-frame"><div class="tcrn-sidebar-layout" data-sidebar-width="md" data-sidebar-position="end" data-collapse-below="lg" data-stacked-order="main-first" data-gap="6"><div class="tcrn-sidebar-layout__main"><p>main</p></div><aside class="tcrn-sidebar-layout__sidebar" aria-label="Summary"><p>side</p></aside></div></div>');
  const start = html(<SidebarLayout sidebar="side" sidebarLabel="Sections" sidebarWidth="sm" sidebarPosition="start" collapseBelow="md" stackedOrder="sidebar-first" gap="4">main</SidebarLayout>);
  assert.match(start, /data-sidebar-width="sm" data-sidebar-position="start" data-collapse-below="md" data-stacked-order="sidebar-first" data-gap="4"/);
  assert.ok(start.indexOf("tcrn-sidebar-layout__main") < start.indexOf("<aside"), "the main column comes first whatever the visual order");
  for (const sidebarLabel of [undefined, "", "   "]) {
    assert.throws(() => unchecked(SidebarLayout, { sidebar: "side", sidebarLabel, children: "main" }), /SidebarLayout needs sidebarLabel/);
  }
});

test("every spacing prop takes exactly the named steps of the --tcrn-space-* scale", () => {
  for (const step of steps) {
    assert.match(html(<Stack gap={step} />), new RegExp(`data-gap="${step}"`));
    assert.match(html(<Inline gap={step} rowGap={step} />), new RegExp(`data-gap="${step}" data-row-gap="${step}"`));
    assert.match(html(<Grid gap={step} rowGap={step} />), new RegExp(`data-gap="${step}" data-row-gap="${step}"`));
    assert.match(html(<SidebarLayout sidebar="s" sidebarLabel="s" gap={step} />), new RegExp(`data-gap="${step}"`));
    // Every non-zero step names a registered spacing token.
    if (step !== "0") assert.ok(tcrnTokens.some(token => token.variable === `--tcrn-space-${step}` && token.group === "space"), step);
  }
  const lengths = ["16px", "1rem", 16, "9", "space-4", "var(--tcrn-space-4)", ""];
  for (const value of lengths) {
    for (const [component, prop, extra] of [[Stack, "gap", {}], [Inline, "gap", {}], [Inline, "rowGap", {}], [Grid, "gap", {}], [Grid, "rowGap", {}], [SidebarLayout, "gap", { sidebar: "s", sidebarLabel: "s" }]] as const) {
      assert.throws(() => unchecked(component, { ...extra, [prop]: value }), /is not allowed; use one of .*never a length/, `${prop}=${JSON.stringify(value)}`);
    }
  }
});

test("other props refuse values outside their lists", () => {
  const cases: [unknown, Record<string, unknown>][] = [
    [Stack, { align: "baseline" }], [Stack, { as: "span" }], [Stack, { as: "main" }],
    [Inline, { align: "top" }], [Inline, { justify: "around" }], [Inline, { wrap: "yes" }], [Inline, { as: "section" }],
    [Grid, { columns: 5 }], [Grid, { columns: 0 }], [Grid, { columns: "2" }], [Grid, { columns: [2] }], [Grid, { columns: { sm: 2 } }],
    [Grid, { columns: { md: 12 } }], [Grid, { align: "baseline" }], [Grid, { as: "table" }],
    [SidebarLayout, { sidebar: "s", sidebarLabel: "s", sidebarWidth: "lg" }], [SidebarLayout, { sidebar: "s", sidebarLabel: "s", sidebarPosition: "left" }],
    [SidebarLayout, { sidebar: "s", sidebarLabel: "s", collapseBelow: "sm" }], [SidebarLayout, { sidebar: "s", sidebarLabel: "s", stackedOrder: "reverse" }],
  ];
  for (const [component, props] of cases) assert.throws(() => unchecked(component, props), /is not allowed|not a breakpoint name/, JSON.stringify(props));
});

test("only id, role, aria-* and data-* reach the element; className and style throw", () => {
  const passed = { id: "filters", role: "group", "aria-label": "Filters", "aria-describedby": "hint", "data-testid": "x" };
  for (const [component, extra, tag] of [[Stack, {}, "div"], [Inline, {}, "div"], [Grid, {}, "div"], [SidebarLayout, { sidebar: "s", sidebarLabel: "s" }, "div"]] as const) {
    const markup = unchecked(component, { ...extra, ...passed, onClick: () => undefined, title: "dropped", hidden: true, tabIndex: 0 });
    for (const [name, value] of Object.entries(passed)) assert.ok(markup.includes(`${name}="${value}"`), `${component.name} passes ${name}`);
    assert.doesNotMatch(markup, /title=|hidden|tabindex|onclick/i, `${component.name} drops other props`);
    assert.ok(markup.includes(`<${tag} id="filters"`), `${component.name} puts them on its own element`);
    for (const name of ["className", "style"]) {
      assert.throws(() => unchecked(component, { ...extra, [name]: name === "style" ? { gap: 24 } : "my-row" }), new RegExp(`takes no ${name}`), `${component.name} ${name}`);
    }
  }
  // The data attributes the primitive writes win over a passed one of the same name.
  assert.match(unchecked(Stack, { "data-gap": "12" }), /data-gap="4"/);
});

// The body of a rule whose selector is exactly `selector`, inside `scope` (the stylesheet or one
// @container block).
function ruleBody(css: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const found = new RegExp(`(?:^|\\n)\\s*${escaped} \\{([^}]*)\\}`).exec(css);
  assert.ok(found, `rule ${selector}`);
  return found[1].trim();
}
function containerBlock(name: string, width: string): string {
  const opening = `@container ${name} (min-width: ${width}) {`;
  const start = layoutCss.indexOf(opening);
  assert.ok(start >= 0, opening);
  assert.equal(layoutCss.indexOf(opening, start + 1), -1, `one ${opening}`);
  return layoutCss.slice(start + opening.length, layoutCss.indexOf("\n}\n", start));
}

test("the stylesheet maps each step to its token and each count to equal columns", () => {
  assert.ok(tcrnComponentCss.includes(layoutCss), "the primitives ship in tcrnComponentCss");
  for (const step of steps) {
    const value = step === "0" ? "0" : `var(--tcrn-space-${step})`;
    assert.equal(ruleBody(layoutCss, `.tcrn-stack[data-gap="${step}"]`), `gap: ${value};`);
    assert.equal(ruleBody(layoutCss, `.tcrn-inline[data-gap="${step}"]`), `column-gap: ${value};`);
    assert.equal(ruleBody(layoutCss, `.tcrn-inline[data-row-gap="${step}"]`), `row-gap: ${value};`);
    assert.equal(ruleBody(layoutCss, `.tcrn-grid[data-gap="${step}"]`), `column-gap: ${value};`);
    assert.equal(ruleBody(layoutCss, `.tcrn-grid[data-row-gap="${step}"]`), `row-gap: ${value};`);
    assert.equal(ruleBody(layoutCss, `.tcrn-sidebar-layout[data-gap="${step}"]`), `gap: ${value};`);
  }
  const tracks = (count: number) => count === 1 ? "minmax(0, 1fr)" : `repeat(${count}, minmax(0, 1fr))`;
  for (const count of [1, 2, 3, 4, 6]) {
    assert.equal(ruleBody(layoutCss, `.tcrn-grid[data-columns="${count}"]`), `grid-template-columns: ${tracks(count)};`);
    for (const name of ["md", "lg"] as const) {
      assert.equal(ruleBody(containerBlock("tcrn-grid", tcrnBreakpoints[name]), `.tcrn-grid[data-columns-${name}="${count}"]`), `grid-template-columns: ${tracks(count)};`);
    }
  }
  // The primitive rules write no length of their own: spacing is a token or zero.
  const block = layoutCss.slice(layoutCss.indexOf("/* Layout primitives (TCRN-DS-STORY-187)"));
  const declarations = [...block.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([a-z-]+):\s*([^;{}]+);/g)];
  assert.ok(declarations.length > 100);
  for (const [, property, value] of declarations) {
    if (/gap|padding|margin/.test(property)) assert.match(value, /^(?:0|var\(--tcrn-space-[0-9h]+\))$/, `${property}: ${value}`);
    assert.doesNotMatch(value, /\d(?:px|rem|em|vw|vh)\b/, `${property}: ${value}`);
  }
});

test("the container conditions are the breakpoint tokens and the sidebar tracks are the sidebar tokens", () => {
  const conditions = [...layoutCss.matchAll(/@container (tcrn-grid|tcrn-sidebar-layout) \(min-width: ([^)]+)\)/g)].map(([, name, width]) => `${name} ${width}`);
  assert.deepEqual(conditions, [
    `tcrn-grid ${tcrnBreakpoints.md}`, `tcrn-grid ${tcrnBreakpoints.lg}`,
    `tcrn-sidebar-layout ${tcrnBreakpoints.md}`, `tcrn-sidebar-layout ${tcrnBreakpoints.lg}`,
  ]);
  assert.deepEqual(tcrnBreakpoints, Object.fromEntries(tcrnAdoptedLayoutTokens.filter(token => token.group === "breakpoint").map(token => [token.key.slice("breakpoint-".length), token.value])));
  for (const width of ["sm", "md"]) {
    assert.equal(ruleBody(layoutCss, `.tcrn-sidebar-layout[data-sidebar-width="${width}"]`), `--tcrn-sidebar-layout-track: var(--tcrn-layout-sidebar-${width});`);
    assert.ok(tcrnTokens.some(token => token.variable === `--tcrn-layout-sidebar-${width}`), width);
  }
  for (const name of ["md", "lg"] as const) {
    const block = containerBlock("tcrn-sidebar-layout", tcrnBreakpoints[name]);
    const layout = `.tcrn-sidebar-layout[data-collapse-below="${name}"]`;
    assert.equal(ruleBody(block, layout), "grid-template-columns: minmax(0, 1fr) var(--tcrn-sidebar-layout-track);");
    assert.equal(ruleBody(block, `${layout}[data-sidebar-position="start"]`), "grid-template-columns: var(--tcrn-sidebar-layout-track) minmax(0, 1fr);");
    assert.equal(ruleBody(block, `${layout} > .tcrn-sidebar-layout__sidebar`), "order: 0;");
  }
  // Below the breakpoint: one column, and the sidebar moves up only for sidebar-first.
  assert.match(ruleBody(layoutCss, ".tcrn-sidebar-layout"), /grid-template-columns: minmax\(0, 1fr\);/);
  assert.equal(ruleBody(layoutCss, '.tcrn-sidebar-layout[data-stacked-order="sidebar-first"] > .tcrn-sidebar-layout__sidebar'), "order: -1;");
  for (const frame of [".tcrn-grid-frame", ".tcrn-sidebar-layout-frame"]) {
    const body = ruleBody(layoutCss, frame);
    assert.match(body, /container-type: inline-size;/, frame);
    assert.match(body, /inline-size: 100%;/, frame);
  }
});
