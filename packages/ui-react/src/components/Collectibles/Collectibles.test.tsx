import test from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { tcrnTokenCss } from "@tcrn/ui-tokens";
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
