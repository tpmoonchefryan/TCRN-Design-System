import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { compareSeasonalThemeBlock, compareTokenThemeBlocks, createCssVariables, createResolvedTokenMap, createSeasonalThemeCssVariables, createThemeCssVariables, createTokenMap, findDeprecatedTokenUsages, parseTokenCssBlocks, tcrnAdoptedCollectiblesTokens, tcrnAdoptedFormTokens, tcrnAdoptedLayoutTokens, tcrnBreakpoints, tcrnCoarsePointerTokens, tcrnDarkThemeTokens, tcrnDeprecatedTokenAliases, tcrnDeprecatedTokens, tcrnGplusFixedTokens, tcrnGplusThemedTokens, tcrnHalloweenThemeCss, tcrnHalloweenThemeStylesheet, tcrnHalloweenThemeTokens, tcrnTokenCss, tcrnTokenStylesheet, tcrnTokens, type DesignToken } from "./index.js";

// The independent input is the pinned, published CSS, not another generated registry.
const rawCss = readFileSync(new URL("../../../docs/design/approved-site-v2/src/boards/01-tokens/board.css", import.meta.url), "utf8");
function rawBlock(selector: string) {
  const start = rawCss.indexOf(`${selector}{`);
  assert.ok(start >= 0, selector);
  return Object.fromEntries(rawCss.slice(start + selector.length + 1, rawCss.indexOf("}", start)).split(";").filter(Boolean).map(d => { const i = d.indexOf(":"); return [d.slice(0,i),d.slice(i+1)]; }));
}
const sourceLight = rawBlock(".gp"), sourceNight = rawBlock(".gp.night");
const light = createTokenMap(), resolvedLight = createResolvedTokenMap(), resolvedDark = createResolvedTokenMap("dark");

test("published 39 theme values stay byte-exact in both themes and names are unique", () => {
  assert.equal(Object.keys(sourceNight).length,39);
  assert.equal(tcrnGplusThemedTokens.length,39);
  assert.equal(Object.keys(sourceLight).length - Object.keys(sourceNight).length,27);
  for(const row of tcrnGplusThemedTokens) {
    assert.equal(row.light,sourceLight[`--${row.key}`],row.key);
    assert.equal(row.dark,sourceNight[`--${row.key}`],row.key);
    assert.equal(light[row.cssVar],row.light);
    assert.equal(tcrnDarkThemeTokens.find(t=>t.variable===row.cssVar)?.value,row.dark);
  }
  assert.equal(new Set(tcrnTokens.map(t=>t.variable)).size,tcrnTokens.length);
  assert.equal(new Set(tcrnTokens.map(t=>t.name)).size,tcrnTokens.length);
  assert.ok(tcrnTokens.every(t=>t.scope === "theme" || t.scope === "fixed"));
});

test("retired compatibility vocabulary cannot enter the current package sheet", () => {
  assert.deepEqual(tcrnDeprecatedTokens,[]);
  assert.deepEqual(tcrnDeprecatedTokenAliases,{});
  for(const variable of ["--tcrn-color-text-primary","--tcrn-color-brand-primary","--tcrn-motion-press-scale","--tcrn-shell-sidebar-width","--tcrn-brand-accent-aos","--tcrn-brand-suffix-einzbern","--tcrn-brand-suffix-mana-orchestrate"]) {
    assert.equal(variable in light,false,variable);
    assert.ok(!tcrnTokenCss.includes(`${variable}:`));
  }
  assert.deepEqual(findDeprecatedTokenUsages("color:var(--tcrn-color-ink)"),[]);
});

test("K1 published suffix text colors vary by theme without changing the SVG palette", () => {
  assert.equal(light["--tcrn-brand-suffix-tms"],"#2c63c8");
  assert.equal(resolvedDark["--tcrn-brand-suffix-tms"],"#7aa0f5");
  assert.equal(light["--tcrn-brand-suffix-design-system"],"#4b59be");
  assert.equal(resolvedDark["--tcrn-brand-suffix-design-system"],"#6577f3");
  assert.equal("--tcrn-brand-suffix-design-system-interactive" in light,false);
});

test("engineering spellings of geometry and motion have explicit published source anchors", () => {
  for(const row of tcrnGplusFixedTokens) assert.match(row.source ?? "", /^(01-tokens|02-typography|03-icons|04-brand|05-actions|06-inputs|07[ab]-shell-(upper|lower))\//);
  for(const [name,value] of Object.entries({"--tcrn-shell-strip-h":"52px","--tcrn-shell-brand-w":"134px","--tcrn-shell-brand-h":"40px","--tcrn-shell-toggle":"20px","--tcrn-shell-pin-h":"32px","--tcrn-shell-pin-gap":"8px","--tcrn-shell-panel-w-expanded":"952px","--tcrn-shell-drop-w":"240px","--tcrn-shell-mark":"22px","--tcrn-shell-mark-lg":"128px","--tcrn-shell-touch":"44px","--tcrn-motion-intro-fade":"120ms","--tcrn-motion-intro-move":"240ms","--tcrn-motion-intro-rise":"100ms","--tcrn-motion-intro-max":"700ms"})) assert.equal(light[name],value,name);
  assert.equal(light["--tcrn-motion-duration-fill"],"120ms");
  assert.equal(light["--tcrn-motion-duration-press"],"80ms");
  assert.equal(light["--tcrn-motion-duration-move"],"240ms");
  assert.equal(light["--tcrn-motion-duration-loop"],"900ms");
});

test("light subtrees rebind all theme values and dark blocks have identical name sets", () => {
  const comparison=compareTokenThemeBlocks(tcrnTokenCss);
  assert.equal(comparison.ok,true,comparison.problems.join("; "));
  assert.deepEqual(comparison.lightOnly,[]);assert.deepEqual(comparison.darkOnly,[]);
  const blocks=parseTokenCssBlocks(tcrnTokenStylesheet);
  assert.equal(blocks[0].selector,':root, [data-tcrn-theme="light"]');
  assert.equal(blocks.at(-1)?.selector,'[data-tcrn-theme="dark"]');
  assert.equal(blocks.filter(b=>b.kind==="theme-independent").length,1);
  assert.equal(tcrnTokenStylesheet.startsWith('@import "../fonts/fonts.css";\n'),true);
  assert.equal(resolvedLight["--tcrn-color-surface"],sourceLight["--bg"]);
  assert.equal(resolvedDark["--tcrn-color-surface"],sourceNight["--bg"]);
  assert.equal(resolvedDark["--tcrn-focus-ring"],`0 0 0 2px ${sourceNight["--bg"]},0 0 0 4px ${sourceNight["--acc"]}`);
});

test("all actual package dependencies resolve in both themes, including the source-local paper radius", () => {
  assert.equal(tcrnTokens.length, 129 + tcrnAdoptedCollectiblesTokens.length + tcrnAdoptedLayoutTokens.length + tcrnAdoptedFormTokens.length);
  assert.equal(tcrnAdoptedCollectiblesTokens.length, 81);
  const shellCss=readFileSync(new URL("../../../docs/design/approved-site-v2/src/boards/07b-shell-lower/board.css",import.meta.url),"utf8");
  const localRadius=/\.scr\.ts\{[^}]*--paper-r:([^;}]*)/.exec(shellCss)?.[1];
  assert.ok(localRadius);
  for(const values of [resolvedLight,resolvedDark]) {
    assert.equal(values["--tcrn-radius-paper"],localRadius);
    assert.equal(Object.keys(values).length,tcrnTokens.length);
    assert.ok(Object.values(values).every(value=>!value.includes("var(")));
  }
});

test("theme block parser rejects a missing light subtree, extra selectors and asymmetric declarations", () => {
  const opening=':root, [data-tcrn-theme="light"] {\n';
  const reordered=tcrnTokenCss.replace(opening,'[data-tcrn-theme="light"],\n  :root {\n');
  assert.equal(compareTokenThemeBlocks(reordered).ok,true);
  assert.equal(compareTokenThemeBlocks(tcrnTokenCss.replace(opening,':root {\n')).ok,false);
  assert.equal(compareTokenThemeBlocks(tcrnTokenCss.replace(opening,':root, [data-tcrn-theme="light"], .extra {\n')).ok,false);
  const asymmetric=tcrnTokenCss.replace('[data-tcrn-theme="dark"] {\n','[data-tcrn-theme="dark"] {\n  --tcrn-extra: red;\n');
  assert.deepEqual([...compareTokenThemeBlocks(asymmetric).darkOnly],["--tcrn-extra"]);
});

test("coarse pointer changes only the source-declared row/search lengths", () => {
  assert.deepEqual(tcrnCoarsePointerTokens,[{variable:"--tcrn-shell-row-h",value:"var(--tcrn-shell-touch)"},{variable:"--tcrn-shell-srch-h",value:"var(--tcrn-shell-touch)"}]);
  const coarse=parseTokenCssBlocks(tcrnTokenCss).filter(b=>b.media!==null);
  assert.equal(coarse.length,1);assert.equal(coarse[0].media,"(pointer: coarse)");
  assert.deepEqual(coarse[0].declarations,tcrnCoarsePointerTokens.map(t=>[t.variable,t.value]));
  // A subset sheet must never emit an override whose target is absent.
  assert.ok(!createCssVariables(tcrnTokens.filter(t=>t.variable!=="--tcrn-shell-touch")).includes("@media"));
});

test("resolver detects real dependency cycles and respects fallbacks", () => {
  const t=(variable:`--tcrn-${string}`,value:string):DesignToken=>({name:variable,variable,value,group:"color",description:"fixture",scope:"fixed"});
  assert.throws(()=>createResolvedTokenMap("light",[t("--tcrn-a","var(--tcrn-b)"),t("--tcrn-b","var(--tcrn-a)")]),/token cycle/);
  assert.deepEqual(createResolvedTokenMap("light",[t("--tcrn-a","var(--tcrn-missing, #123456)")]),{"--tcrn-a":"#123456"});
  assert.equal(createThemeCssVariables("dark").includes('[data-tcrn-theme="dark"]'),true);
});

test("published overlay levels are discoverable as z-index tokens rather than container lengths", () => {
  assert.deepEqual(tcrnTokens.filter((token) => token.group === "zIndex").map((token) => token.variable), [
    "--tcrn-z-overlay", "--tcrn-z-popover"
  ]);
});

test("seasonal Halloween theme keeps exact theme-scoped parity without altering default light/dark maps", () => {
  assert.equal(tcrnHalloweenThemeTokens.length, tcrnDarkThemeTokens.length);
  const seasonal = createResolvedTokenMap("halloween");
  assert.equal(Object.keys(seasonal).length, tcrnTokens.length);
  assert.ok(Object.values(seasonal).every((value) => !value.includes("var(")));
  assert.equal(seasonal["--tcrn-color-surface"], "#131017");
  assert.equal(seasonal["--tcrn-focus-ring"], "0 0 0 2px #131017,0 0 0 4px #f58a33");
  assert.equal(seasonal["--tcrn-radius-control"], light["--tcrn-radius-control"]);
  assert.equal(seasonal["--tcrn-shell-strip-h"], light["--tcrn-shell-strip-h"]);
  assert.equal(createSeasonalThemeCssVariables("halloween"), tcrnHalloweenThemeCss);
  assert.equal(tcrnHalloweenThemeStylesheet.includes('[data-tcrn-theme="halloween"]'), true);

  const seasonalCheck = compareSeasonalThemeBlock(tcrnTokenCss, tcrnHalloweenThemeStylesheet);
  assert.equal(seasonalCheck.ok, true, seasonalCheck.problems.join("; "));
  assert.deepEqual(seasonalCheck.baseOnly, []);
  assert.deepEqual(seasonalCheck.seasonalOnly, []);

  // Negative cases: missing declaration, extra declaration or missing selector fails the comparison.
  const missing = tcrnHalloweenThemeStylesheet.replace("  --tcrn-color-warn-bg: rgba(235,181,82,.11);\n", "");
  assert.deepEqual([...compareSeasonalThemeBlock(tcrnTokenCss, missing).baseOnly], ["--tcrn-color-warn-bg"]);
  assert.equal(compareSeasonalThemeBlock(tcrnTokenCss, missing).ok, false);
  const extra = tcrnHalloweenThemeStylesheet.replace('[data-tcrn-theme="halloween"] {\n', '[data-tcrn-theme="halloween"] {\n  --tcrn-extra: red;\n');
  assert.deepEqual([...compareSeasonalThemeBlock(tcrnTokenCss, extra).seasonalOnly], ["--tcrn-extra"]);
  const geometryOverride = tcrnHalloweenThemeStylesheet.replace('[data-tcrn-theme="halloween"] {\n', '[data-tcrn-theme="halloween"] {\n  --tcrn-radius-control: 99px;\n');
  assert.deepEqual([...compareSeasonalThemeBlock(tcrnTokenCss, geometryOverride).seasonalOnly], ["--tcrn-radius-control"]);
  assert.equal(compareSeasonalThemeBlock(tcrnTokenCss, geometryOverride).ok, false);
  assert.equal(compareSeasonalThemeBlock(tcrnTokenCss, tcrnHalloweenThemeStylesheet.replace('[data-tcrn-theme="halloween"]', ".other")).ok, false);
});

test("Batch 3 adopted tokens layer cleanly across light, dark, and halloween without geometry overrides", () => {
  const seasonal = createResolvedTokenMap("halloween");
  assert.equal(resolvedLight["--tcrn-color-warn-bg"], "rgba(138,90,8,.08)");
  assert.equal(resolvedDark["--tcrn-color-warn-bg"], "rgba(217,171,82,.10)");
  assert.equal(seasonal["--tcrn-color-warn-bg"], "rgba(235,181,82,.11)");

  assert.equal(resolvedLight["--tcrn-color-ok-bg"], "rgba(47,107,58,.08)");
  assert.equal(resolvedDark["--tcrn-color-ok-bg"], "rgba(111,207,151,.10)");
  assert.equal(seasonal["--tcrn-color-ok-bg"], "rgba(109,214,156,.11)");

  assert.equal(resolvedLight["--tcrn-brand-suffix-voxward"], "#0b6b65");
  assert.equal(resolvedDark["--tcrn-brand-suffix-voxward"], "#3fc7b7");
  assert.equal(seasonal["--tcrn-brand-suffix-voxward"], "#f58a33");
  assert.equal(tcrnTokens.find((token) => token.variable === "--tcrn-brand-suffix-voxward")?.group, "brand");

  assert.equal(resolvedLight["--tcrn-brand-suffix-platform"], "#0b6b65");
  assert.equal(resolvedDark["--tcrn-brand-suffix-platform"], "#3fc7b7");
  assert.equal(seasonal["--tcrn-brand-suffix-platform"], "#f58a33");
  assert.equal(tcrnTokens.find((token) => token.variable === "--tcrn-brand-suffix-platform")?.group, "brand");

  const nonThemeGroups = new Set(["typography", "space", "radius", "motion", "icon", "control", "zIndex", "container", "breakpoint"]);
  const seasonalGeometryOverrides = tcrnHalloweenThemeTokens.filter((override) => {
    const token = tcrnTokens.find((entry) => entry.variable === override.variable);
    return token && nonThemeGroups.has(token.group);
  });
  assert.deepEqual(seasonalGeometryOverrides, []);
});

test("Collectibles extension tokens stay theme-independent and resolve identically across all themes", () => {
  const seasonal = createResolvedTokenMap("halloween");
  assert.equal(tcrnAdoptedCollectiblesTokens.length, 81);
  for (const row of tcrnAdoptedCollectiblesTokens) {
    const entry = tcrnTokens.find((token) => token.variable === row.cssVar);
    assert.ok(entry, `Missing collectibles token ${row.cssVar}`);
    assert.equal(entry.scope, "fixed", `${row.cssVar} must remain theme-independent`);
    assert.equal(entry.group, row.group, `${row.cssVar} group`);
    assert.equal(resolvedLight[row.cssVar], row.value, `${row.cssVar} light`);
    assert.equal(resolvedDark[row.cssVar], row.value, `${row.cssVar} dark`);
    assert.equal(seasonal[row.cssVar], row.value, `${row.cssVar} halloween`);
  }
  assert.equal(resolvedLight["--tcrn-card-aspect"], "1 / 2");
  assert.equal(resolvedLight["--tcrn-stage-bg"], "#141411");
  assert.equal(resolvedLight["--tcrn-rarity-ur-deep"], "#6b152c");
});

// TCRN-DS-STORY-187: the adopted layout tokens are the Owner-passed values of the design draft
// (minutes:335068597a3de2efd84b29ba#D1): six spacing steps above 16px named N × 4px, two container
// breakpoints and two sidebar widths, all theme-independent.
test("adopted layout tokens continue the N × 4px spacing scale and stay theme-independent in every theme", () => {
  const expected = {
    "--tcrn-space-5": ["space", "20px"], "--tcrn-space-6": ["space", "24px"], "--tcrn-space-7": ["space", "28px"],
    "--tcrn-space-8": ["space", "32px"], "--tcrn-space-10": ["space", "40px"], "--tcrn-space-12": ["space", "48px"],
    "--tcrn-breakpoint-md": ["breakpoint", "720px"], "--tcrn-breakpoint-lg": ["breakpoint", "1024px"],
    "--tcrn-layout-sidebar-sm": ["container", "220px"], "--tcrn-layout-sidebar-md": ["container", "320px"],
  };
  assert.deepEqual(Object.fromEntries(tcrnAdoptedLayoutTokens.map(row => [row.cssVar, [row.group, row.value]])), expected);
  const seasonal = createResolvedTokenMap("halloween");
  for (const row of tcrnAdoptedLayoutTokens) {
    const entry = tcrnTokens.find(token => token.variable === row.cssVar);
    assert.ok(entry, row.cssVar);
    assert.equal(entry.scope, "fixed", `${row.cssVar} is theme-independent`);
    assert.equal(entry.group, row.group, `${row.cssVar} group`);
    for (const values of [resolvedLight, resolvedDark, seasonal]) assert.equal(values[row.cssVar], row.value, row.cssVar);
    assert.ok(!tcrnDarkThemeTokens.some(token => token.variable === row.cssVar), `${row.cssVar} has no dark override`);
    assert.ok(!tcrnHalloweenThemeTokens.some(token => token.variable === row.cssVar), `${row.cssVar} has no seasonal override`);
  }
  // Every spacing token, published or adopted, is its step's multiple of 4px (a trailing h adds 2px).
  for (const token of tcrnTokens.filter(entry => /^--tcrn-space-\d+h?$/.test(entry.variable))) {
    const step = token.variable.slice("--tcrn-space-".length);
    assert.equal(token.group, "space", token.variable);
    assert.equal(token.value, `${Number.parseInt(step, 10) * 4 + (step.endsWith("h") ? 2 : 0)}px`, token.variable);
  }
  assert.deepEqual(tcrnBreakpoints, { md: "720px", lg: "1024px" });
  const fixed = parseTokenCssBlocks(tcrnTokenCss).find(block => block.kind === "theme-independent");
  for (const row of tcrnAdoptedLayoutTokens) assert.ok(fixed?.declarations.some(([name, value]) => name === row.cssVar && value === row.value), `${row.cssVar} in the theme-independent block`);
  assert.equal(compareTokenThemeBlocks(tcrnTokenCss).ok, true);
});

test("the default form column width is one fixed container token of 28rem in every theme", () => {
  const seasonal = createResolvedTokenMap("halloween");
  assert.deepEqual(tcrnAdoptedFormTokens.map(row => row.cssVar), ["--tcrn-form-column-max-w"]);
  const entry = tcrnTokens.find(token => token.variable === "--tcrn-form-column-max-w");
  assert.ok(entry);
  assert.equal(entry.scope, "fixed");
  assert.equal(entry.group, "container");
  for (const values of [resolvedLight, resolvedDark, seasonal]) assert.equal(values["--tcrn-form-column-max-w"], "28rem");
  const fixed = parseTokenCssBlocks(tcrnTokenStylesheet).flatMap(block => block.declarations.filter(([name]) => name === "--tcrn-form-column-max-w").map(([, value]) => [block.kind, value]));
  assert.deepEqual(fixed, [["theme-independent", "28rem"]]);
});
