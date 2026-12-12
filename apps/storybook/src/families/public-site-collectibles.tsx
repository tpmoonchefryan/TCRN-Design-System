import {
  BrandIcon, CardDeckStack, CollectibleStage, EditorialArticle, EditorialNote, FoilPack,
  PublicSiteFooter, PublicSiteHeader, RarityBadge, ShellThemeToggle, TactileCard,
} from "@tcrn/ui-react/approved";
import type { DocsLocale } from "../approved-source.js";
import type { ComponentFamily } from "./types.js";

const RARITIES = ["n", "r", "sr", "ssr", "ur"] as const;

/**
 * Trait tags of the card examples in each documentation locale, the same as the cards'
 * built-in demo tags in that locale. A card without tags prints its tier's demo tags in
 * the language of the ProductShell it sits in and the Chinese ones outside a shell; the
 * portal pages have no ProductShell, so the examples pass them. The card shows only the
 * first five characters of a name, so every name has five or fewer.
 */
export const traitTags: Readonly<Record<DocsLocale, Readonly<Record<(typeof RARITIES)[number], readonly [string, string][]>>>> = {
  "zh-CN": {
    n: [["N", "标准印版"]],
    r: [["R", "钴蓝精印"], ["N", "黄铜铆边"]],
    sr: [["SR", "紫晶银叶"], ["R", "切角雕扣"]],
    ssr: [["SSR", "鎏金日冕"], ["SSR", "星徽浮雕"]],
    ur: [["UR", "蛋白石虹彩"], ["UR", "星冕秘印"]],
  },
  en: {
    n: [["N", "Plate"]],
    r: [["R", "Print"], ["N", "Brass"]],
    sr: [["SR", "Leaf"], ["R", "Clasp"]],
    ssr: [["SSR", "Gilt"], ["SSR", "Crest"]],
    ur: [["UR", "Opal"], ["UR", "Crown"]],
  },
  ja: {
    n: [["N", "標準版"]],
    r: [["R", "藍刷り"], ["N", "真鍮縁"]],
    sr: [["SR", "紫水晶"], ["R", "角留め"]],
    ssr: [["SSR", "金冠"], ["SSR", "星章"]],
    ur: [["UR", "オパール"], ["UR", "星冠印"]],
  },
  ko: {
    n: [["N", "표준판"]],
    r: [["R", "코발트"], ["N", "황동"]],
    sr: [["SR", "자수정"], ["R", "모서리"]],
    ssr: [["SSR", "금관"], ["SSR", "별문장"]],
    ur: [["UR", "오팔"], ["UR", "별왕관"]],
  },
  fr: {
    n: [["N", "Base"]],
    r: [["R", "Encre"], ["N", "Rivet"]],
    sr: [["SR", "Mauve"], ["R", "Coin"]],
    ssr: [["SSR", "Doré"], ["SSR", "Écu"]],
    ur: [["UR", "Opale"], ["UR", "Sceau"]],
  },
};

export const specimenLabels = {
  "zh-CN": { stats: ["质感", "雕花", "箔泽", "留白", "对称", "对比"], traits: "特征", note: "档案注记", pack: "收藏包", fields: ["版次", "工艺", "纸基"] },
  en: { stats: ["TEX", "ENG", "FOIL", "AIR", "SYM", "CTR"], traits: "TRAITS", note: "ARCHIVAL NOTE", pack: "Collector pack", fields: ["Edition", "Finish", "Stock"] },
  ja: { stats: ["質感", "彫刻", "箔", "余白", "対称", "対比"], traits: "特徴", note: "記録", pack: "収集パック", fields: ["版", "加工", "用紙"] },
  ko: { stats: ["질감", "조각", "광택", "여백", "대칭", "대비"], traits: "특징", note: "기록", pack: "수집 팩", fields: ["판본", "가공", "용지"] },
  fr: { stats: ["Tex.", "Grav.", "Éclat", "Vide", "Sym.", "Contr."], traits: "Traits", note: "Note d’archive", pack: "Pochette", fields: ["Édition", "Finition", "Papier"] },
} as const;

export function specimenSnapshot(locale: DocsLocale, edition: string, finish: string, stock: string) {
  const [a,b,c] = specimenLabels[locale].fields;
  return [{ label: a, value: edition }, { label: b, value: finish }, { label: c, value: stock }] as const;
}


/**
 * Adopted public site, editorial and collectible components. Each member takes the
 * same template fields as a formal component (see ComponentTemplate): summary,
 * props, guidance, layout, usage, states and render. A field left out stays listed
 * in the shard's template.missing and is not shown on the portal contract page.
 *
 * Behavior the types cannot show is written in each member's guidance.behavior:
 * motion and reduced-motion, touch and keyboard, and FoilPack's default pack name.
 */
export const publicSiteCollectibles = {
  id: "public-site-collectibles",
  group: "Public site and collectibles",
  source: "apps/storybook/src/families/public-site-collectibles.tsx",
  specimen: "apps/storybook/src/voxward-batch3.stories.tsx",
  required: ["pattern/batch3-components-and-shell"],
  optional: ["pattern/seasonal-halloween-theme"],
  adopted: {
    PublicSiteHeader: {
      required: ["assets/brand"],
      summary: {
        "zh-CN": "公开站点的置顶导航条：注册产品锁定块、可换行的主导航和右侧工具槽，可选带跳转到正文的链接。",
        en: "A sticky public-site top bar: a registered product lockup, wrapping primary navigation and a utility controls slot, with an optional skip link.",
        ja: "公開サイトの固定ヘッダー：登録済みプロダクトロックアップ、折り返す主ナビ、右側のユーティリティ枠、任意でスキップリンク。",
        ko: "공개 사이트 상단 고정 바: 등록 제품 로크업, 줄바꿈되는 기본 내비게이션, 우측 유틸리티 슬롯, 선택적 건너뛰기 링크.",
        fr: "Barre supérieure collante du site public : lockup produit enregistré, navigation principale qui passe à la ligne, emplacement d’outils et lien d’évitement optionnel.",
      },
      props: ["productId (registered mark)", "locale", "navItems[] (label, href, current, external)", "controls", "skipLinkLabel / skipLinkHref", "homeHref / navLabel"],
      guidance: {
        purpose: "Give a public, logged-out site one consistent top bar: brand home, primary navigation and theme/locale controls.",
        use: ["Marketing, policy and documentation pages that sit outside the product shell.", "Pages that need a visible primary navigation and a brand home link."],
        avoid: ["Signed-in application chrome: use ProductShell.", "A page's main heading or breadcrumbs: those belong in the page body."],
        behavior: [
          "Sticks to the top of the scroll container with a translucent blur; it does not scroll away.",
          "With skipLinkLabel set, a skip link renders before the header as the first focusable element; its default target is #main.",
          "A nav item with current renders aria-current=\"page\"; an external item adds target=\"_blank\" and rel=\"noopener noreferrer\".",
          "The brand lockup shows the product wordmark only (rail first line), so its text does not change with locale and no tagline is shown.",
          "Brand and link hover/focus transitions are removed under prefers-reduced-motion.",
        ],
      },
      layout: { sizing: "fill", constraint: "Spans the full inline size as a sticky top strip; the inner row is capped near 980px and centered, and navigation and controls wrap. It never sets the width of page content.", implementation: "public-site.css.ts" },
      usage: {
        imports: ["ShellThemeToggle"],
        element: '<PublicSiteHeader\n        productId="platform"\n        skipLinkLabel="Skip to content"\n        navItems={[{ id: "overview", label: "Overview", href: "#overview", current: true }, { id: "privacy", label: "Privacy", href: "#privacy" }, { id: "github", label: "GitHub", href: "https://github.com/example", external: true }]}\n        controls={<ShellThemeToggle currentTheme="light" onThemeChange={() => {}} variant="quiet" />}\n      />',
      },
      states: ["default", "with-controls"],
      render: ({ state, locale }) => (
        <PublicSiteHeader
          productId="platform"
          locale={locale}
          skipLinkLabel="Skip to content"
          navItems={[
            { id: "overview", label: "Overview", href: "#overview", current: true },
            { id: "privacy", label: "Privacy", href: "#privacy" },
            { id: "github", label: "GitHub", href: "https://github.com/example", external: true },
          ]}
          controls={state === "with-controls"
            ? <ShellThemeToggle currentTheme="light" onThemeChange={() => {}} locale={locale} variant="quiet" />
            : undefined}
        />
      ),
    },
    PublicSiteFooter: {
      summary: {
        "zh-CN": "公开站点页脚条：版权行与可换行的合规、导航链接，每个链接可带品牌图标。",
        en: "A public-site footer bar with a copyright line and wrapping compliance and navigation links, each optionally carrying a brand icon.",
        ja: "公開サイトのフッターバー：著作権表記と、折り返すコンプライアンス・ナビリンク（各リンクにブランドアイコンを付与可）。",
        ko: "공개 사이트 푸터 바: 저작권 줄과 줄바꿈되는 규정·내비게이션 링크(각 링크에 브랜드 아이콘 추가 가능).",
        fr: "Barre de pied de page du site public : ligne de copyright et liens de conformité et de navigation qui passent à la ligne, chacun pouvant porter une icône de marque.",
      },
      props: ["copyright", "links[] (label, href, external, icon)", "navLabel", "children"],
      guidance: {
        purpose: "Close a public page with the copyright line and the compliance and navigation links a visitor expects.",
        use: ["The foot of a PublicSiteHeader page: privacy, terms, contact and source links.", "A row of external links that each carry a BrandIcon."],
        avoid: ["In-app status bars or toolbars inside the product shell.", "Primary navigation: that belongs in PublicSiteHeader."],
        behavior: [
          "External links add target=\"_blank\" and rel=\"noopener noreferrer\"; an optional icon renders before the label.",
          "Links wrap to further rows on narrow widths; supplemental children drop to their own full-width row.",
          "Link color transitions are removed under prefers-reduced-motion.",
        ],
      },
      layout: { sizing: "fill", constraint: "Spans the full inline size; the inner row is capped near 980px and centered, with the copyright at the start and links wrapping at the end. It adds top margin, not page width.", implementation: "public-site.css.ts" },
      usage: {
        imports: ["BrandIcon"],
        element: '<PublicSiteFooter\n        copyright="© 2026 TCRN Platform"\n        links={[{ id: "privacy", label: "Privacy", href: "#privacy" }, { id: "terms", label: "Terms", href: "#terms" }, { id: "github", label: "GitHub", href: "https://github.com/example", external: true, icon: <BrandIcon name="github" size="sm" /> }]}\n      />',
      },
      states: ["default"],
      render: (_input) => (
        <PublicSiteFooter
          copyright="© 2026 TCRN Platform"
          links={[
            { id: "privacy", label: "Privacy", href: "#privacy" },
            { id: "terms", label: "Terms", href: "#terms" },
            { id: "github", label: "GitHub", href: "https://github.com/example", external: true, icon: <BrandIcon name="github" size="sm" /> },
          ]}
        />
      ),
    },
    EditorialArticle: {
      summary: {
        "zh-CN": "政策与长文文档的纸面版式：可换行的衬线标题、可选的元信息与导语、正文，以及可选的返回与相关链接。",
        en: "A long-form paper sheet for policy and editorial documents: a wrapping serif title, optional meta and lead, body prose, and optional back and related links.",
        ja: "ポリシーや長文向けの紙面レイアウト：折り返すセリフ見出し、任意のメタとリード、本文、任意の戻る・関連リンク。",
        ko: "정책·장문 문서를 위한 종이 지면 레이아웃: 줄바꿈되는 세리프 제목, 선택적 메타와 리드, 본문, 선택적 뒤로·관련 링크.",
        fr: "Feuille papier pour documents de politique et éditoriaux : titre sérif qui passe à la ligne, méta et chapô optionnels, corps de texte, liens de retour et connexes optionnels.",
      },
      props: ["title", "meta", "lead", "backLink", "relatedLinks[]", "relatedLabel", "children"],
      guidance: {
        purpose: "Lay out a single long-form document (privacy policy, terms, editorial note) as a readable paper sheet.",
        use: ["Legal, policy and compliance pages with sections, paragraphs and lists.", "An editorial document that needs a back link and related documents."],
        avoid: ["Dashboards or data tables: this is reading prose, not a layout grid.", "Short marketing blurbs that need no document chrome."],
        behavior: [
          "Renders as <article>, not <main>; the host page still owns the single main landmark.",
          "The back link and related links render only when given; related links add a divider and external ones get rel=\"noopener noreferrer\".",
          "The title and h2 headings break long words (overflow-wrap: anywhere); paragraphs, lists, h3 and code do not, so a long unbroken token there, such as a URL, can overflow the sheet.",
          "Back and related-link transitions are removed under prefers-reduced-motion.",
        ],
      },
      layout: { sizing: "fill", constraint: "A reading column capped near 808px and centered on the page; it fills smaller parents and owns no page chrome. Its width does not grow with its content.", implementation: "public-site.css.ts" },
      usage: {
        imports: ["EditorialNote"],
        element: '<EditorialArticle\n        title="Privacy Policy & Hosted Service Data Handling"\n        meta="Effective 2026-11-25 · TCRN Platform"\n        lead="How official hosted services verify account ownership and keep third-party data minimal."\n      >\n        <section>\n          <h2>1. Scope of Hosted Services</h2>\n          <p>This policy applies only to official hosted deployments.</p>\n          <EditorialNote><strong>Zero built-in telemetry:</strong> open-source local tools make no outbound calls.</EditorialNote>\n        </section>\n      </EditorialArticle>',
      },
      states: ["default", "with-related"],
      render: ({ state }) => (
        <EditorialArticle
          title="Privacy Policy & Hosted Service Data Handling"
          meta="Effective 2026-11-25 · TCRN Platform"
          lead="How official hosted TCRN services verify account ownership and keep third-party identity data minimal."
          backLink={state === "with-related" ? { label: "Back to overview", href: "#overview" } : undefined}
          relatedLinks={state === "with-related" ? [{ id: "terms", label: "Terms of Service", href: "#terms" }, { id: "identity", label: "Unified Identity", href: "#identity" }] : undefined}
        >
          <section>
            <h2>1. Scope of Hosted Services</h2>
            <p>This policy applies only to official hosted deployments operated under TCRN Platform.</p>
            <EditorialNote><strong>Zero built-in telemetry:</strong> open-source local tools make no outbound calls.</EditorialNote>
          </section>
        </EditorialArticle>
      ),
    },
    EditorialNote: {
      summary: {
        "zh-CN": "文章或卡片正文中的左侧竖线提示块，用于范围、政策或合规说明，提供强调或中性两种语气。",
        en: "A left-ruled callout for scope, policy or compliance notices inside article or card prose, in an accent or neutral tone.",
        ja: "記事やカード本文内の左罫線コールアウト。範囲・ポリシー・コンプライアンスの注記用で、アクセントか中立のトーン。",
        ko: "기사나 카드 본문 안의 좌측 괘선 콜아웃. 범위·정책·규정 안내용이며 강조 또는 중립 톤을 제공.",
        fr: "Encart à filet gauche pour les mentions de portée, de politique ou de conformité dans un article ou une carte, en tonalité accent ou neutre.",
      },
      props: ["tone accent|neutral", "children"],
      guidance: {
        purpose: "Set a short scope, policy or compliance aside off from the surrounding reading prose.",
        use: ["A compliance or scope note inside an EditorialArticle section.", "A short caveat beside a card or paragraph."],
        avoid: ["Status or outcome messages: use InlineAlert or the feedback family.", "Long blocks of body copy: keep it to a caveat."],
        behavior: [
          "Renders as <aside> with a left rule; tone=\"accent\" (default) uses the accent color, tone=\"neutral\" a hairline.",
          "It sets no role of its own: as an <aside> directly in the page body or main it is a complementary landmark, and inside an article or section it is not a landmark unless it has an accessible name.",
        ],
      },
      layout: { sizing: "fill", constraint: "Fills its parent column; the left rule and inset are fixed and the text wraps. It takes no outer margin, so the parent spaces it.", implementation: "public-site.css.ts" },
      usage: {
        element: '<EditorialNote><strong>Scope:</strong> applies to official hosted deployments only.</EditorialNote>',
      },
      states: ["default", "neutral"],
      render: ({ state }) => (
        <EditorialNote tone={state === "neutral" ? "neutral" : "accent"}>
          {state === "neutral"
            ? "Neutral archival note, set off with a hairline rule."
            : <><strong>Scope:</strong> applies to official hosted deployments only.</>}
        </EditorialNote>
      ),
    },
    BrandIcon: {
      summary: {
        "zh-CN": "外部平台品牌标（github），填充式单色字形，随 currentColor 取色，默认装饰性，独立于描边 Icon 名册。",
        en: "An external platform brand mark (github) as a filled monochrome glyph tinted by currentColor, decorative by default, separate from the Icon stroke roster.",
        ja: "外部プラットフォームのブランドマーク（github）。currentColor で色付く塗りのモノクログリフで、既定は装飾用。Icon のストローク名簿とは別。",
        ko: "외부 플랫폼 브랜드 마크(github). currentColor로 색이 입혀지는 채움 단색 글리프로 기본은 장식용이며 스트로크 Icon 명단과 별개.",
        fr: "Marque de plateforme externe (github) sous forme de glyphe monochrome plein teinté par currentColor, décoratif par défaut, distinct du catalogue d’icônes au trait.",
      },
      props: ["name (registered brand roster)", "size sm|md|lg|number", "decorative", "title / aria-label"],
      guidance: {
        purpose: "Render an external platform or ecosystem brand mark, such as the GitHub glyph, in a link or footer.",
        use: ["A brand glyph before or beside an external link label (GitHub, and future registered marks).", "A footer or header icon that inherits the surrounding text color."],
        avoid: ["UI affordances such as navigation, status or actions: use Icon from the stroke roster.", "A product logo or illustration: use ProductLogo / ProductLockup."],
        behavior: [
          "Decorative by default: aria-hidden=\"true\" and no role. A title or aria-label makes it role=\"img\" with that accessible name.",
          "Filled monochrome marks tinted by currentColor, separate from the closed Icon stroke roster; only registered names (github) render and an unknown name throws.",
          "Sizes are the sm/md/lg icon tokens (14/16/20px) or a numeric pixel value; the SVG is focusable=\"false\".",
        ],
      },
      layout: { sizing: "fixed", constraint: "A fixed inline square at the chosen token or numeric size; an external label owns its own wrapping. It never scales to the parent.", implementation: "public-site.css.ts" },
      usage: {
        alignStart: true,
        element: '<BrandIcon name="github" size="md" title="GitHub" />',
      },
      states: ["default", "sizes", "labelled"],
      render: ({ state }) =>
        state === "sizes"
          ? <>{(["sm", "md", "lg"] as const).map(size => <BrandIcon key={size} name="github" size={size} title={`GitHub ${size}`} />)}</>
          : state === "labelled"
            ? <BrandIcon name="github" size="lg" title="GitHub" />
            : <BrandIcon name="github" size="md" />,
    },
    CollectibleStage: {
      summary: {
        "zh-CN": "暗色典藏开卡演播厅：子树固定为暗色主题，通过命令句柄播放稀有度特别演出、粒子与撕封特效，支持内联或全屏。",
        en: "A dark archival reveal stage that pins its subtree to the dark theme and plays rarity cut-in, particle and tear effects through an imperative handle, inline or fullscreen.",
        ja: "暗色の開封演出ステージ：サブツリーをダークテーマに固定し、命令ハンドル経由でレア演出・パーティクル・開封エフェクトを再生。インラインまたは全画面。",
        ko: "어두운 소장 공개 스테이지: 하위 트리를 다크 테마로 고정하고 명령 핸들로 희귀도 컷인·파티클·개봉 효과를 재생하며 인라인 또는 전체 화면 지원.",
        fr: "Scène de révélation sombre qui fixe son sous-arbre au thème sombre et joue, via une poignée impérative, des cut-in de rareté, des particules et des effets d’ouverture, en ligne ou plein écran.",
      },
      props: ["presentation inline|fullscreen", "eyebrow / title / actions / gyroBar / footer", "ambientRarity", "reducedMotion", "ref (CollectibleStageHandle)", "children"],
      guidance: {
        purpose: "Frame a pack-opening or card-reveal moment on a dark archival surface with its own motion effects.",
        use: ["A gacha or collectible reveal flow: pack tear, then the card flip.", "Showcasing FoilPack, TactileCard or CardDeckStack on a dark stage."],
        avoid: ["Everyday light-theme content surfaces: use Surface or Card.", "Holding form or table UI; it is a presentation stage, not a layout container."],
        behavior: [
          "A dark archival surface: its subtree is pinned to the dark theme (data-tcrn-theme=\"dark\") regardless of the page theme.",
          "The imperative handle (ref) plays cut-in ceremonies, particle bursts and tear-slash effects; the canvas loop stops at zero frames per second when idle, so there is no idle repaint.",
          "With reducedMotion, or the OS prefers-reduced-motion setting, the handle's particle, spark, tear-slash, burst and cut-in calls do nothing (playCutIn returns 140 ms), so there is no shake either. The reducedMotion prop also caps every animation and transition inside the stage at 140 ms and hides the reveal sweep; the OS setting alone shortens only the card flips.",
          "presentation=\"fullscreen\" fixes the stage over the viewport without a dialog role, focus handling or Esc key; the canvas and cut-in layers are aria-hidden.",
        ],
      },
      layout: { sizing: "fill", constraint: "Inline, it fills its container with a tall dark viewport; presentation=\"fullscreen\" pins it to the viewport edges. Page content, not the stage, owns surrounding width.", implementation: "collectibles.css.ts" },
      usage: {
        imports: ["RarityBadge", "TactileCard"],
        element: '<CollectibleStage eyebrow="ARCHIVAL CABINET" title="Collectibles" ambientRarity="ur">\n        <RarityBadge rarity="ur" />\n        <TactileCard rarity="ur" size="sm" title="Crimson Opal" edition="Vol. I" />\n      </CollectibleStage>',
      },
      states: ["default", "ambient-ur"],
      render: ({ state, locale }) => (
        <CollectibleStage
          eyebrow="ARCHIVAL CABINET"
          title="Collectibles"
          ambientRarity={state === "ambient-ur" ? "ur" : undefined}
        >
          <RarityBadge rarity={state === "ambient-ur" ? "ur" : "n"} />
          <TactileCard rarity={state === "ambient-ur" ? "ur" : "n"} size="sm" title={state === "ambient-ur" ? "Crimson Opal" : "Archival Stone"} edition="Vol. I" tags={traitTags[locale][state === "ambient-ur" ? "ur" : "n"]} />
        </CollectibleStage>
      ),
    },
    RarityBadge: {
      summary: {
        "zh-CN": "非交互的五档矿物稀有度标签（N/R/SR/SSR/UR），提供淡彩或实心墨两种样式。",
        en: "A non-interactive five-tier mineral rarity tag (N/R/SR/SSR/UR) in a soft tinted or solid-ink variant.",
        ja: "非対話の 5 段階ミネラル・レアリティタグ（N/R/SR/SSR/UR）。淡色またはソリッドインクの 2 種。",
        ko: "비대화형 5단계 미네랄 희귀도 태그(N/R/SR/SSR/UR). 연한 색 또는 솔리드 잉크 변형 제공.",
        fr: "Étiquette de rareté minérale à cinq niveaux (N/R/SR/SSR/UR), non interactive, en variante teintée douce ou encre pleine.",
      },
      props: ["rarity n|r|sr|ssr|ur", "size sm|md", "variant soft|solid", "children"],
      guidance: {
        purpose: "Mark the rarity tier of a collectible card, pack or summary row.",
        use: ["A tier tag on a TactileCard, FoilPack or deck summary.", "A legend of the five tiers."],
        avoid: ["Governance readiness states: use StatusBadge.", "General category labels outside the collectible domain: use Badge."],
        behavior: [
          "Shows the uppercase tier code (N/R/SR/SSR/UR) unless children override the label; it is a non-interactive span with no status role.",
          "variant=\"soft\" (default) is a tinted mineral tag, variant=\"solid\" a deep ink fill with white text; the five tiers are fixed.",
        ],
      },
      layout: { sizing: "content", constraint: "An inline pill sized by its label and token insets; it never stretches to the parent.", implementation: "collectibles.css.ts" },
      usage: {
        alignStart: true,
        element: '<RarityBadge rarity="ssr" />',
      },
      states: ["default", "tiers", "solid"],
      // A row keeps each badge at its content width inside the portal's grid cell.
      render: ({ state }) => (
        <div className="tcrn-doc-row">
          {state === "tiers"
            ? RARITIES.map(rarity => <RarityBadge key={rarity} rarity={rarity} />)
            : state === "solid"
              ? RARITIES.map(rarity => <RarityBadge key={rarity} rarity={rarity} variant="solid" />)
              : <RarityBadge rarity="sr" />}
        </div>
      ),
    },
    TactileCard: {
      summary: {
        "zh-CN": "严格 1:2 的收藏卡：雕刻式卡框、指针与陀螺仪倾斜，可选在正反面之间翻转。",
        en: "A strict 1:2 collectible card with an engraved frame, pointer and gyroscope tilt, and an optional flip between face and back.",
        ja: "厳密 1:2 のコレクションカード：彫刻風フレーム、ポインターとジャイロの傾き、任意で表裏の反転。",
        ko: "엄격한 1:2 수집 카드: 음각 프레임, 포인터·자이로 기울기, 선택적 앞뒤 뒤집기.",
        fr: "Carte de collection au format strict 1:2 avec cadre gravé, inclinaison au pointeur et au gyroscope, et retournement recto-verso optionnel.",
      },
      props: ["rarity", "size fluid|sm|md|lg|zoom", "title / edition / metaLine / serial", "flippable / flipLabel", "interactiveTilt / gyroController", "reducedMotion"],
      guidance: {
        purpose: "Present one collectible specimen as a tactile 1:2 card with its engraved front and back.",
        use: ["A single card reveal or a gallery of specimens.", "The top card of a CardDeckStack."],
        avoid: ["General content cards: use Card.", "Arbitrary aspect ratios; the card is locked to 1:2."],
        behavior: [
          "SVG text uses Source Serif 4 followed by Noto Serif SC, JP and KR, then the browser serif fallback. Glyph metrics may vary when fonts are unavailable.",
          "Pointer tilt and specular sheen follow the cursor (interactiveTilt, on by default), and a shared gyroController can drive device-orientation tilt; both settle to rest with no idle repaint. The controller ignores device orientation while the OS asks for reduced motion; pointer tilt does not change.",
          "flippable makes the card a role=\"button\" in the tab order with aria-pressed, and Enter or Space flips it; without it the card is non-interactive.",
          "The reducedMotion prop replaces the UR spin (urSpin) with a plain flip; the OS reduced-motion setting shortens the flip to 140–200 ms but keeps the UR spin. Neither stops pointer tilt or the showSweep sheen, which is hidden only inside a CollectibleStage given reducedMotion.",
          "Omitted edition, serial, snapshot, quote, stats, tags and moreLabel fall back to built-in demo values; pass empty strings or empty arrays to blank them.",
          "Without tags the card prints its tier's demo trait tags in the language of the ProductShell it sits in, and the Chinese ones outside a shell; a CardDeckStack's summary grid prints the same. Pass tags in your own language outside a shell.",
          "The headline, title · edition, is one line that is never shortened: a long one runs under the score at its right end. The archival note's quote is one line as well: text past its box runs on to the card's edge and is cut off there, with no ellipsis. Keep both short at the sizes you use.",
        ],
      },
      layout: { sizing: "mixed", constraint: "Holds a strict 1:2 aspect ratio: size=\"fluid\" fills the parent width, the sm/md/lg/zoom presets are fixed widths. The card never distorts.", implementation: "collectibles.css.ts" },
      usage: {
        element: '<TactileCard rarity="ssr" title="Florentine Gold" edition="Vol. I" metaLine="Burnished Gold Leaf · 1:2" />',
      },
      states: ["default", "tiers", "flippable", "fluid"],
      render: ({ state, locale }) =>
        state === "tiers"
          ? <>{RARITIES.map(rarity => <TactileCard key={rarity} rarity={rarity} size="sm" title={rarity.toUpperCase()} edition="Vol. I" tags={traitTags[locale][rarity]} />)}</>
          : state === "flippable"
            ? <TactileCard rarity="ur" title="Crimson Opal" edition="Vol. I" metaLine="Opal Prism · 1:2" flippable flipLabel="Flip card" tags={traitTags[locale].ur} />
            : <TactileCard size={state === "fluid" ? "fluid" : "md"} rarity="ssr" title="Florentine Gold" edition="Vol. I" metaLine="Burnished Gold Leaf · 1:2" tags={traitTags[locale].ssr} />,
    },
    FoilPack: {
      summary: {
        "zh-CN": "1:2 的箔纸或火漆信封卡包，可用拖拽或键盘撕开，带指针与陀螺仪倾斜。",
        en: "A 1:2 foil or wax-sealed envelope pack that tears open on drag or keyboard, with pointer and gyroscope tilt.",
        ja: "1:2 のホイルまたは封蝋エンベロープのパック。ドラッグやキーボードで開封でき、ポインターとジャイロの傾き付き。",
        ko: "1:2 포일 또는 봉랍 봉투 팩. 드래그나 키보드로 뜯어 열 수 있으며 포인터·자이로 기울기 제공.",
        fr: "Pochette foil ou enveloppe cachetée au format 1:2 qui s’ouvre par glissement ou au clavier, avec inclinaison au pointeur et au gyroscope.",
      },
      props: ["variant foil|envelope", "rarity", "size fluid|sm|md", "title / subtitle / tierPillLabel / countLabel", "tearable / tearLabel", "reducedMotion / gyroController"],
      guidance: {
        purpose: "Show a sealed pack before a reveal, and let the user tear it open.",
        use: ["The pre-reveal pack in a CollectibleStage.", "A gallery of pack and envelope styles across the five tiers."],
        avoid: ["A generic container or button.", "Showing the cards inside; the pack is only the sealed state."],
        behavior: [
          "SVG text uses Source Serif 4 followed by Noto Serif SC, JP and KR, then the browser serif fallback. Glyph metrics may vary when fonts are unavailable.",
          "Without tierPillLabel a foil pack prints its tier's built-in pack name in the language of the ProductShell it sits in, and the Chinese name outside a shell, so pass tierPillLabel outside a shell when the page is not Chinese; the minimal example passes it. The envelope variant prints GIFT SEAL unless tierPillLabel is given.",
          "tearable defaults to true at size=\"md\" and false at sm and fluid. Dragging the tear strip to the right by at least tearThreshold (0.62 by default) of 185 px and releasing ruptures the pack, a shorter drag snaps back, and Enter or Space on the strip tears it automatically.",
          "Pointer tilt and a shared gyroController drive tilt and sheen. With reducedMotion, or the OS setting, the automatic tear skips its twelve-step shake and ruptures at once; a drag still follows the pointer.",
          "The pack body and tear-strip layers are given distinct SVG ids so the two never collide.",
        ],
      },
      layout: { sizing: "mixed", constraint: "240×346 at size=\"md\" and 176×254 at \"sm\"; size=\"fluid\" fills the parent at a 240:346 ratio. The pack keeps its ratio and never stretches.", implementation: "collectibles.css.ts" },
      usage: {
        element: '<FoilPack rarity="ur" title="Collector Foil" subtitle="Guilloché Metallic Pouch" tierPillLabel="Special Pack" countLabel="1 CARD" tearLabel="Slide right across the perforation to tear" />',
      },
      states: ["default", "envelope", "fluid"],
      render: ({ state }) => (
        <FoilPack
          size={state === "fluid" ? "fluid" : "md"}
          variant={state === "envelope" ? "envelope" : "foil"}
          rarity="ur"
          title={state === "envelope" ? "Wax-Sealed Gift" : "Collector Foil"}
          subtitle={state === "envelope" ? "Archival Gift Envelope" : "Guilloché Metallic Pouch"}
          tierPillLabel={state === "envelope" ? "Gift Seal" : "Special Pack"}
          countLabel="1 CARD"
          tearLabel="Slide right across the perforation to tear"
        />
      ),
    },
    CardDeckStack: {
      summary: {
        "zh-CN": "透视叠放的收藏卡牌堆，通过点击、拖拽或键盘逐张揭示，最后进入总览网格。",
        en: "A perspective pile of collectible cards revealed one at a time by click, drag or keyboard, ending in a summary grid.",
        ja: "遠近感のあるコレクションカードの山。クリック・ドラッグ・キーボードで 1 枚ずつめくり、最後に一覧グリッドへ。",
        ko: "원근감 있는 수집 카드 더미. 클릭·드래그·키보드로 한 장씩 공개하고 마지막에 요약 그리드로 이동.",
        fr: "Pile en perspective de cartes de collection révélées une à une au clic, au glissement ou au clavier, se terminant par une grille récapitulative.",
      },
      props: ["items[]", "activeIndex / onActiveIndexChange", "onBeforeFlip / onReplay / onInspectSummaryCard", "*Label (flip, next, skip, replay)", "reducedMotion / keyboardEnabled / gyroController"],
      guidance: {
        purpose: "Reveal a multi-pull result one card at a time, then show the whole set in a summary grid.",
        use: ["A ten-pull reveal inside a CollectibleStage.", "Any ordered run of TactileCards the user steps through."],
        avoid: ["A static gallery that needs no reveal: lay out TactileCards directly.", "A single card: use TactileCard."],
        behavior: [
          "Click or Space/Enter flips the top card and then advances; ArrowRight/ArrowUp fling to the next, ArrowLeft steps back, and a drag swipes the top card. The keys are read on window while the deck is mounted (keyboardEnabled, on by default), except in text fields, selects, editable content and dialogs or with Ctrl, Alt or Meta held; Space and Enter are left to a focused button.",
          "A Skip control jumps to the summary grid; onBeforeFlip may return a delay in milliseconds to time a stage cut-in.",
          "The reducedMotion prop shows the next card 140 ms after a swipe instead of 310 ms and gives the cards reducedMotion (no UR spin); the OS setting shortens only the card flips. The swipe-away transition keeps its length.",
          "It renders nothing when items is empty, and activeIndex is clamped into range.",
        ],
      },
      layout: { sizing: "fill", constraint: "Fills its parent width and centers a fixed card arena; the HUD, hint and controls stack above and below. Use it inside a CollectibleStage or a dark panel.", implementation: "collectibles.css.ts" },
      usage: {
        imports: ["CollectibleStage"],
        element: '<CollectibleStage eyebrow="ARCHIVAL CABINET" title="Collectibles">\n        <CardDeckStack\n          items={[{ id: "s1", rarity: "r", title: "Prussian Cobalt", edition: "Vol. I" }, { id: "s2", rarity: "sr", title: "Amethyst Velvet", edition: "Vol. II" }, { id: "s3", rarity: "ur", title: "Crimson Opal", edition: "Vol. III" }]}\n          deckProgressLabel="Deck progress"\n          flipActionLabel="Flip card"\n          nextLabel="Next"\n          skipLabel="Skip to summary"\n          hintLabel="Click to flip; drag or press the arrow keys to advance"\n        />\n      </CollectibleStage>',
      },
      states: ["default"],
      // The deck's counter, Skip, hint and second button use the stage's light inks, so the example sits on the
      // dark stage that the layout constraint asks for.
      render: ({ locale }) => (
        <CollectibleStage eyebrow="ARCHIVAL CABINET" title="Collectibles">
          <CardDeckStack
            items={[
              { id: "s1", rarity: "r", title: "Prussian Cobalt", edition: "Vol. I", tags: traitTags[locale].r },
              { id: "s2", rarity: "sr", title: "Amethyst Velvet", edition: "Vol. II", tags: traitTags[locale].sr },
              { id: "s3", rarity: "ur", title: "Crimson Opal", edition: "Vol. III", tags: traitTags[locale].ur },
            ]}
            deckProgressLabel="Deck progress"
            flipActionLabel="Flip card"
            nextLabel="Next"
            skipLabel="Skip to summary"
            hintLabel="Click to flip; drag or press the arrow keys to advance"
          />
        </CollectibleStage>
      ),
    },
  },
} as const satisfies ComponentFamily;
