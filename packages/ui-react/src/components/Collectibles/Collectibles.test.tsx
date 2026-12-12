import test from "node:test";
import assert from "node:assert/strict";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { tcrnTokenCss } from "@tcrn/ui-tokens";
import { ProductShell } from "../Navigation/Navigation.js";
import { createDomInteractionHarness } from "../../test/dom-harness.js";
import { inheritedLocaleContext } from "../../utils.js";
import { collectiblesCss } from "../../styles/collectibles.css.js";
import { tcrnComponentCss } from "../../styles/index.js";
import {
  BottomTabBar,
  CardDeckStack,
  CollectibleStage,
  FilterChip,
  FoilPack,
  RarityBadge,
  TactileCard,
  TcrnGyroController,
  renderCollectibleCardBackSvg,
  renderCollectibleCardFrameSvg,
  renderCollectibleEnvelopeSvg,
  renderCollectiblePackSvg,
  tcrnCollectibleBackingSpecs,
  tcrnCollectibleCardBackSpecs,
  tcrnCollectibleRarities
} from "./index.js";

test("Every var(--tcrn-*) token referenced in collectiblesCss is defined in @tcrn/ui-tokens or locally declared", () => {
  const defined = new Set<string>();
  for (const match of tcrnTokenCss.matchAll(/(--tcrn-[a-z0-9-]+)\s*:/g)) {
    defined.add(match[1]);
  }
  for (const match of collectiblesCss.matchAll(/(--tcrn-[a-z0-9-]+)\s*:/g)) {
    defined.add(match[1]);
  }
  const missing = new Set<string>();
  for (const match of collectiblesCss.matchAll(/var\(\s*(--tcrn-[a-z0-9-]+)/g)) {
    if (!defined.has(match[1])) missing.add(match[1]);
  }
  assert.deepEqual([...missing], [], `Undefined tokens in collectiblesCss: ${[...missing].join(", ")}`);
});

test("CollectibleStage renders archival dark stage, fullscreen option, gyro bar, canvas, cut-in layer, and ambient rarity", () => {
  const html = renderToStaticMarkup(
    <CollectibleStage
      eyebrow="Archival Studio"
      title="Mineral Foil Showcase"
      ambientRarity="ssr"
      gyroBar={<span>Gyro ready</span>}
      actions={<button type="button">Calibrate</button>}
      footer={<span>Zero idle repaints</span>}
    >
      <RarityBadge rarity="ssr" />
      <RarityBadge rarity="ur" variant="solid" />
    </CollectibleStage>
  );
  assert.match(html, /data-collectible-stage="true"/);
  assert.match(html, /data-presentation="inline"/);
  assert.match(html, /data-ambient-rarity="ssr"/);
  assert.match(html, /tcrn-collectible-stage__canvas/);
  assert.match(html, /tcrn-collectible-stage__cutin/);
  assert.match(html, /data-rarity-badge="ssr"/);
  assert.match(html, /tcrn-rarity-badge--solid/);
});

test("TactileCard renders 5 architectural 1:2 frames, correct reveal flip axis, scene slot, and hides empty moreLabel", () => {
  assert.equal(tcrnCollectibleBackingSpecs.length, 24);
  assert.equal(tcrnCollectibleCardBackSpecs.length, 14);
  for (const rarity of tcrnCollectibleRarities) {
    const html = renderToStaticMarkup(
      <TactileCard
        rarity={rarity}
        title={`Specimen ${rarity.toUpperCase()}`}
        edition="Vol. I"
        moreLabel=""
        flippable
      />
    );
    assert.match(html, new RegExp(`data-rarity="${rarity}"`));
    assert.match(html, /viewBox="0 0 323 646"/);
    assert.match(html, /role="button"/);
    assert.match(html, /tcrn-tactile-card--revealed/);
    assert.doesNotMatch(html, /更多\s*0|\+0/);
  }

  // Face-down UR card must NOT receive revealed-ur spin class until revealed
  const urFaceDown = renderToStaticMarkup(
    <TactileCard rarity="ur" title="Opal Crown" flipped urSpin />
  );
  assert.doesNotMatch(urFaceDown, /tcrn-tactile-card--revealed-ur/);
  const urRevealed = renderToStaticMarkup(
    <TactileCard rarity="ur" title="Opal Crown" flipped={false} urSpin />
  );
  assert.match(urRevealed, /tcrn-tactile-card--revealed-ur/);

  // Custom pixel scene slot + transparent cutout mask + serial stamp preserved + corner action + zoom size
  const slotted = renderToStaticMarkup(
    <TactileCard
      rarity="ssr"
      size="zoom"
      title="Pixel Specimen"
      serial="NO. 009988"
      sceneContent={<div data-pixel-scene="true">Scene</div>}
      cornerAction={<button type="button">★</button>}
    />
  );
  assert.match(slotted, /tcrn-tactile-card--zoom/);
  assert.match(slotted, /tcrn-tactile-card__scene-slot/);
  assert.match(slotted, /data-pixel-scene="true"/);
  assert.match(slotted, /<mask id="[^"]+-winmask">/);
  assert.match(slotted, /mask="url\(#[^"]+-winmask\)"/);
  assert.match(slotted, /NO\. 009988/);
  assert.match(slotted, /tcrn-tactile-card__corner-action/);

  assert.match(renderCollectiblePackSvg({ uid: "t1", rarity: "ur", title: "Collector Special" }), /viewBox="0 0 240 346"/);
  assert.match(renderCollectibleEnvelopeSvg({ uid: "t2", rarity: "ssr", title: "Gift Seal" }), /viewBox="0 0 240 346"/);
  assert.match(renderCollectibleCardFrameSvg({ uid: "t3", rarity: "ssr", title: "Gold Plate" }), /viewBox="0 0 323 646"/);
  assert.match(renderCollectibleCardBackSvg(tcrnCollectibleCardBackSpecs[0], "t4"), /viewBox="0 0 323 646"/);
  assert.match(tcrnComponentCss, /\.tcrn-collectible-stage\b/);
  assert.match(tcrnComponentCss, /\.tcrn-tactile-card\b/);
  assert.match(tcrnComponentCss, /\.tcrn-foil-pack\b/);
  assert.match(tcrnComponentCss, /\.tcrn-card-deck\b/);
  assert.match(tcrnComponentCss, /\.tcrn-gyro-pad\b/);
});

test("FoilPack renders zero duplicate SVG IDs across body and tear-strip layers", () => {
  const foilHtml = renderToStaticMarkup(
    <FoilPack
      variant="foil"
      rarity="ur"
      eyebrow="SERIES I"
      title="Archival Booster"
      subtitle="Pillowed Foil"
      countLabel="1 CARD"
      emblemSvg='<defs><linearGradient id="custom-emblem-grad"><stop offset="0%" stop-color="#fff"/></linearGradient></defs><circle cx="0" cy="0" r="10" fill="url(#custom-emblem-grad)"/>'
    />
  );
  assert.match(foilHtml, /data-foil-pack="true"/);
  assert.match(foilHtml, /data-pack-variant="foil"/);
  assert.match(foilHtml, /tcrn-foil-pack__top-strip/);
  assert.match(foilHtml, /viewBox="0 0 240 346"/);

  const ids = [...foilHtml.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set<string>();
  const duplicates = ids.filter((id) => {
    if (seen.has(id)) return true;
    seen.add(id);
    return false;
  });
  assert.deepEqual(duplicates, [], `Duplicate SVG IDs found in FoilPack: ${duplicates.join(", ")}`);

  const envHtml = renderToStaticMarkup(
    <FoilPack variant="envelope" rarity="ssr" title="Wax-Sealed Gift" torn />
  );
  assert.match(envHtml, /data-pack-variant="envelope"/);
  assert.match(envHtml, /data-torn="true"/);
});

test("CardDeckStack, FilterChip, and BottomTabBar render semantic markup", () => {
  const html = renderToStaticMarkup(
    <>
      <CardDeckStack
        items={[
          { id: "c1", rarity: "r", title: "Cobalt Plate" },
          { id: "c2", rarity: "sr", title: "Amethyst Print" },
          { id: "c3", rarity: "ur", title: "Opal Prism" }
        ]}
        activeIndex={1}
        replayLabel="再来一抽"
      />
      <FilterChip variant="primary" selected>UR</FilterChip>
      <FilterChip variant="subtle">SSR</FilterChip>
      <BottomTabBar
        label="Mobile navigation"
        activeId="draw"
        items={[
          { id: "draw", label: "Draw", icon: "✦", badge: "10" },
          { id: "bag", label: "Bag", icon: "▤" }
        ]}
      />
    </>
  );
  assert.match(html, /data-card-deck="true"/);
  assert.match(html, /data-active-index="1"/);
  assert.match(html, /tcrn-card-deck__slot--d0/);
  assert.match(html, /role="tablist"/);
  assert.match(html, /data-filter-chip="true"/);
  assert.match(html, /tcrn-filter-chip--selected/);
  assert.match(html, /data-bottom-tab-bar="true"/);
  assert.match(html, /tcrn-bottom-tab-bar__item--active/);
});

test("CardDeckStack keeps 24px bead targets while preserving its visible dots and tab labels", () => {
  assert.match(collectiblesCss, /\.tcrn-card-deck__bead\s*\{[^}]*inline-size:\s*24px;[^}]*block-size:\s*24px;/s);
  assert.match(collectiblesCss, /\.tcrn-card-deck__bead::before\s*\{[^}]*inline-size:\s*10px;[^}]*block-size:\s*10px;/s);
  assert.match(tcrnComponentCss, /\.tcrn-card-deck__bead\s*\{[^}]*inline-size:\s*24px;[^}]*block-size:\s*24px;/s);
  assert.match(tcrnComponentCss, /\.tcrn-card-deck__bead::before\s*\{[^}]*inline-size:\s*10px;[^}]*block-size:\s*10px;/s);
  assert.match(collectiblesCss, /\.tcrn-card-deck__bead:focus-visible\s*\{/);

  const html = renderToStaticMarkup(
    <CardDeckStack
      items={[
        { id: "c1", rarity: "r", title: "Cobalt Plate" },
        { id: "c2", rarity: "sr", title: "Amethyst Print" },
        { id: "c3", rarity: "ur", title: "Opal Prism" }
      ]}
      activeIndex={1}
    />
  );
  assert.match(html, /role="tablist"/);
  assert.match(html, /role="tab" aria-selected="false" aria-label="1 \/ 3"/);
  assert.match(html, /role="tab" aria-selected="true" aria-label="2 \/ 3"/);
});

test("TcrnGyroController clamps simulated tilt and fires idle callback cleanly in SSR", () => {
  const states: string[] = [];
  let idleCount = 0;
  const controller = new TcrnGyroController({
    maxDeg: 14,
    onStateChange: (snapshot) => states.push(`${snapshot.mode}:${snapshot.rx}:${snapshot.ry}`),
    onIdle: () => { idleCount += 1; }
  });
  controller.setSimulatedTilt(24, -30);
  assert.deepEqual(controller.getState(), { enabled: true, mode: "simulated", rx: 14, ry: -14 });
  controller.disable();
  assert.deepEqual(controller.getState(), { enabled: false, mode: "idle", rx: 0, ry: 0 });
  assert.deepEqual(states, ["simulated:14:-14", "idle:0:0"]);
  assert.equal(idleCount, 1);
  controller.destroy();
});

/**
 * TCRN-DS-STORY-191 (TCRN-DS-MIN-20261206-INIT018-STORY193 D2, TCRN-DS-MIN-20261207-INIT018-INTEGRATION-R1
 * D3): what a foil pack and a card print when the caller gives no pack name or tags follows the
 * ProductShell they sit in, on the server and in the browser alike; outside a shell it stays Chinese.
 */
const defaultsByLocale: Record<string, { pack: string; tags: string[] }> = {
  "zh-CN": { pack: "特别包", tags: ["UR 蛋白石虹彩", "UR 星冕秘印"] },
  en: { pack: "Special Pack", tags: ["UR Opal", "UR Crown"] },
  ja: { pack: "スペシャルパック", tags: ["UR オパール", "UR 星冠印"] },
  ko: { pack: "스페셜 팩", tags: ["UR 오팔", "UR 별왕관"] },
  fr: { pack: "Pack spécial", tags: ["UR Opale", "UR Sceau"] }
};
const pillsOf = (html: string) => [...html.matchAll(/letter-spacing="0\.7">([^<]*)<\/text>/g)].map((match) => match[1]);
// The trait tags of the card's bottom bar, in the mono face at y 431.
const tagsOf = (html: string) => [...html.matchAll(/y="431" fill="[^"]*" font-family="IBM Plex Mono, [^"]*" font-size="9\.2" font-weight="700">([^<]*)<\/text>/g)].map((match) => match[1]);
const hanCount = (text: string) => (text.match(/\p{Script=Han}/gu) ?? []).length;
function inShell(locale: string, children: ReactNode) {
  return renderToStaticMarkup(
    <ProductShell productName="Archive" moduleName="Cards" brandProductId="tms" currentRouteLabel="Cards"
      pageHeader={{ title: "Cards" }} currentLocale={locale} locales={[{ locale, nativeName: locale }]}
      navGroups={[{ id: "cards", label: "Cards", items: [{ id: "deck", label: "Deck", href: "/deck", selected: true }] }]}
      menuShortcut={false}>
      {children}
    </ProductShell>
  );
}

test("STORY-191 a foil pack's default name and a card's demo tags follow the ProductShell's language and stay Chinese outside a shell (TCRN-DS-STORY-191)", () => {
  const specimen = <>
    <FoilPack rarity="ur" title="Collector Foil" />
    <TactileCard rarity="ur" title="Crimson Opal" edition="Vol. I" />
  </>;
  for (const [locale, expected] of Object.entries(defaultsByLocale)) {
    const html = inShell(locale, specimen);
    const pills = pillsOf(html);
    assert.ok(pills.length >= 1, locale);
    assert.deepEqual([...new Set(pills)], [expected.pack], locale);
    assert.deepEqual(tagsOf(html), expected.tags, locale);
    // An English, French or Korean shell has no Chinese left in it; a region or script tag names its language.
    if (["en", "fr", "ko"].includes(locale)) assert.equal(hanCount(html), 0, locale);
  }
  assert.deepEqual([...new Set(pillsOf(inShell("en-US", specimen)))], ["Special Pack"]);
  assert.deepEqual(tagsOf(inShell("fr-FR", specimen)), defaultsByLocale.fr.tags);
  // Outside a shell nothing changes: the Chinese tier name and demo tags, as before.
  const outside = renderToStaticMarkup(specimen);
  assert.deepEqual([...new Set(pillsOf(outside))], ["特别包"]);
  assert.deepEqual(tagsOf(outside), defaultsByLocale["zh-CN"].tags);
  // What the caller passes wins, in or out of a shell; empty tags still blank the bar.
  const given = inShell("en", <>
    <FoilPack rarity="ur" title="Collector Foil" tierPillLabel="Founders" />
    <TactileCard rarity="ur" title="Crimson Opal" tags={[["UR", "Gold"]]} />
    <TactileCard rarity="ur" title="Crimson Opal" tags={[]} />
  </>);
  assert.deepEqual([...new Set(pillsOf(given))], ["Founders"]);
  assert.deepEqual(tagsOf(given), ["UR Gold"]);
  // The envelope's GIFT SEAL is not a tier name and does not change.
  const envelope = inShell("ja", <FoilPack variant="envelope" rarity="ur" title="Wax Seal" />);
  assert.deepEqual([...new Set([...envelope.matchAll(/letter-spacing="0\.6">([^<]*)<\/text>/g)].map((match) => match[1]))], ["GIFT SEAL"]);
});

test("STORY-191 the SVG renderers print the tier defaults in a given locale and the Chinese ones without it (TCRN-DS-STORY-191)", () => {
  const rarityNames: Record<string, [string, string, string, string, string]> = {
    "zh-CN": ["基础包", "高级包", "稀有包", "精选包", "特别包"],
    en: ["Basic Pack", "Advanced Pack", "Rare Pack", "Premier Pack", "Special Pack"],
    ja: ["ベーシックパック", "アドバンスパック", "レアパック", "プレミアムパック", "スペシャルパック"],
    ko: ["베이직 팩", "어드밴스 팩", "레어 팩", "프리미엄 팩", "스페셜 팩"],
    fr: ["Pack de base", "Pack avancé", "Pack rare", "Pack premium", "Pack spécial"]
  };
  for (const [locale, names] of Object.entries(rarityNames)) {
    tcrnCollectibleRarities.forEach((rarity, index) => {
      assert.deepEqual(pillsOf(renderCollectiblePackSvg({ uid: `p-${locale}-${rarity}`, rarity, title: "Pack", locale })), [names[index]], `${locale}/${rarity}`);
      const tags = tagsOf(renderCollectibleCardFrameSvg({ uid: `c-${locale}-${rarity}`, rarity, title: "Card", locale }));
      assert.ok(tags.length >= 1 && tags.length <= 2, `${locale}/${rarity}`);
      // A card prints the first five characters of a tag name; every built-in name fits.
      for (const tag of tags) assert.ok([...tag.slice(tag.indexOf(" ") + 1)].length <= 5, `${locale}/${rarity}: ${tag}`);
    });
  }
  // Without a locale, and with one that resolves to no built-in language, the Chinese defaults stay.
  assert.deepEqual(pillsOf(renderCollectiblePackSvg({ uid: "p-none", rarity: "sr", title: "Pack" })), ["稀有包"]);
  assert.deepEqual(tagsOf(renderCollectibleCardFrameSvg({ uid: "c-none", rarity: "r", title: "Card" })), ["R 钴蓝精印", "N 黄铜铆边"]);
  assert.deepEqual(pillsOf(renderCollectiblePackSvg({ uid: "p-ko-KR", rarity: "sr", title: "Pack", locale: "ko-KR" })), ["레어 팩"]);
  assert.deepEqual(tagsOf(renderCollectibleCardFrameSvg({ uid: "c-ja-JP", rarity: "r", title: "Card", locale: "ja-JP" })), ["R 藍刷り", "N 真鍮縁"]);
});

test("STORY-191 a CardDeckStack's summary grid prints the same demo tags as its cards, in the shell's language (TCRN-DS-STORY-191)", async () => {
  const harness = createDomInteractionHarness();
  try {
    await harness.render(
      <inheritedLocaleContext.Provider value="en">
        <CardDeckStack items={[{ id: "c1", rarity: "r", title: "Cobalt Plate" }, { id: "c2", rarity: "ur", title: "Opal Prism" }]} skipLabel="Skip to summary" />
      </inheritedLocaleContext.Provider>
    );
    // The pile renders the lower card first.
    assert.deepEqual(tagsOf(harness.document.body.innerHTML).sort(), ["N Brass", "R Print", "UR Crown", "UR Opal"], "the stacked cards");
    const skip = [...harness.document.querySelectorAll("button")].find((button) => button.textContent === "Skip to summary");
    assert.ok(skip);
    await harness.dispatchClick(skip);
    assert.equal(harness.document.querySelector('[data-summary="true"]') !== null, true, "the summary grid shows");
    assert.deepEqual(tagsOf(harness.document.body.innerHTML), ["R Print", "N Brass", "UR Opal", "UR Crown"], "the summary grid");
  } finally {
    await harness.cleanup();
  }
});

test("card frame fits long headlines and archival notes without stretching short notes", () => {
  const draw = (quote: string) => renderCollectibleCardFrameSvg({ uid: "fit", rarity: "r", title: "Forest Botanical", quote });
  for (const quote of ["Gold foil on cotton stock with a raised edge.", "版".repeat(22)]) {
    const svg = draw(quote);
    assert.match(svg, /textLength="174" lengthAdjust="spacingAndGlyphs">Forest Botanical/);
    assert.ok(svg.includes(`textLength="252" lengthAdjust="spacingAndGlyphs">${quote}</text>`));
  }
  assert.doesNotMatch(draw("Ink & foil"), /textLength="252"/);
});
