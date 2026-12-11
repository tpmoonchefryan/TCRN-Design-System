import { Heading, Text } from "@tcrn/ui-react/approved";
import { resolveDocsLocale, type DocsLocale } from "./approved-source.js";

export default {
  id: "application-scenarios",
  title: "应用场景",
  parameters: { applicationScenario: true },
};

type Scenario = {
  product: string;
  liveHref: string;
  sourceHref: string;
  components: readonly string[];
  copy: Record<DocsLocale, { category: string; task: string; composition: string; productLogic: string }>;
};

const labels = {
  "zh-CN": { components: "采用的 DS 组件", productLogic: "项目专用能力", live: "查看已发布应用", source: "查看发行版本源码" },
  en: { components: "Design system components", productLogic: "Product-specific behavior", live: "Open the live app", source: "View the released source" },
  ja: { components: "使用する DS コンポーネント", productLogic: "製品固有の機能", live: "公開アプリを開く", source: "リリース時のソースを表示" },
  ko: { components: "사용한 DS 컴포넌트", productLogic: "제품 전용 기능", live: "공개 앱 열기", source: "릴리스 소스 보기" },
  fr: { components: "Composants du système de design", productLogic: "Fonctions propres au produit", live: "Ouvrir l’application en ligne", source: "Voir le code de la version publiée" },
} satisfies Record<DocsLocale, { components: string; productLogic: string; live: string; source: string }>;

const voxward: Scenario = {
  product: "VoxWard",
  liveHref: "https://voxward.tcrn-platform.com/sandbox",
  sourceHref: "https://github.com/tpmoonchefryan/Voxward/blob/rc0.1.2/apps/web/src/pages/sandbox/SandboxPage.tsx",
  components: ["ProductShell", "Badge", "Button"],
  copy: {
    "zh-CN": {
      category: "实时审核工作台",
      task: "直播期间查看待审弹幕、处理队列，并查阅近期审核记录。",
      composition: "用 ProductShell 组织工作台导航，用 Badge 标记待审、放行和拦截状态，用 Button 触发审核及追踪操作。",
      productLogic: "队列更新、审核判定和只读 OBS 输出由 VoxWard 处理。",
    },
    en: {
      category: "Live moderation workbench",
      task: "Review flagged chat messages, work through the queue and inspect recent decisions during a livestream.",
      composition: "ProductShell provides workbench navigation, Badge marks pending, allowed and blocked messages, and Button triggers review and trace actions.",
      productLogic: "VoxWard owns queue updates, moderation decisions and the read-only OBS output.",
    },
    ja: {
      category: "ライブ配信モデレーション",
      task: "配信中に要確認のコメントを処理し、直近の判定を確認します。",
      composition: "ProductShell で画面を切り替え、Badge で保留・許可・ブロックを示し、Button で審査や追跡の操作を行います。",
      productLogic: "キューの更新、モデレーションの判定、読み取り専用の OBS 出力は VoxWard が担当します。",
    },
    ko: {
      category: "실시간 채팅 검토 작업대",
      task: "라이브 방송 중 검토 대기 메시지를 처리하고 최근 판정 내역을 확인합니다.",
      composition: "ProductShell은 작업대 탐색을 구성하고, Badge는 대기·허용·차단 상태를 표시하며, Button은 검토와 추적 작업을 실행합니다.",
      productLogic: "대기열 갱신, 채팅 판정 및 읽기 전용 OBS 출력은 VoxWard가 담당합니다.",
    },
    fr: {
      category: "Poste de modération en direct",
      task: "Traiter les messages signalés et consulter les décisions récentes pendant une diffusion.",
      composition: "ProductShell organise la navigation, Badge indique les messages en attente, autorisés ou bloqués, et Button lance les actions de modération et de suivi.",
      productLogic: "VoxWard gère la file d’attente, les décisions de modération et la sortie OBS en lecture seule.",
    },
  },
};

const astrav: Scenario = {
  product: "AstraV",
  liveHref: "https://vgacha.tcrn-platform.com/",
  sourceHref: "https://github.com/tpmoonchefryan/AstraV-Gacha/blob/v1.1.0/src/pages/CollectionPage.tsx",
  components: ["SearchInput", "Button", "RarityBadge", "TactileCard"],
  copy: {
    "zh-CN": {
      category: "移动收藏图鉴",
      task: "在手机上按主播或卡片浏览收藏，通过搜索、筛选和分页找到条目。",
      composition: "用 SearchInput 查询、用 Button 翻页，用 RarityBadge 标明稀有度，并在卡片详情中用 TactileCard 展示卡面。",
      productLogic: "主播分组、角色内容和本地收藏记录由 AstraV 管理。",
    },
    en: {
      category: "Mobile collection catalogue",
      task: "Browse a collection by creator or by card on a phone, using search, filters and pagination to find entries.",
      composition: "SearchInput finds entries, Button handles pagination, RarityBadge marks rarity, and TactileCard presents the card in its detail view.",
      productLogic: "AstraV owns creator grouping, character content and the locally saved collection.",
    },
    ja: {
      category: "モバイル向けコレクション図鑑",
      task: "スマートフォンで配信者別またはカード別に閲覧し、検索・絞り込み・ページ移動で項目を探します。",
      composition: "SearchInput で検索し、Button でページを移動し、RarityBadge でレア度を表示します。詳細では TactileCard でカードを表示します。",
      productLogic: "配信者別の分類、キャラクターの内容、端末内のコレクション記録は AstraV が管理します。",
    },
    ko: {
      category: "모바일 컬렉션 도감",
      task: "휴대전화에서 스트리머별 또는 카드별로 컬렉션을 보고 검색, 필터, 페이지 이동으로 항목을 찾습니다.",
      composition: "SearchInput은 검색, Button은 페이지 이동, RarityBadge는 희귀도 표시에 쓰이며, TactileCard는 상세 화면에서 카드를 보여 줍니다.",
      productLogic: "스트리머별 분류, 캐릭터 콘텐츠, 기기에 저장된 컬렉션은 AstraV가 관리합니다.",
    },
    fr: {
      category: "Catalogue de collection sur mobile",
      task: "Parcourir la collection par créateur ou par carte sur téléphone, puis utiliser la recherche, les filtres et la pagination.",
      composition: "SearchInput sert à la recherche, Button à la pagination, RarityBadge indique la rareté et TactileCard présente la carte dans sa fiche.",
      productLogic: "AstraV gère le regroupement par créateur, les contenus des personnages et la collection enregistrée sur l’appareil.",
    },
  },
};

function scenarioStory(scenario: Scenario) {
  return {
    render: (_args: unknown, { globals }: { globals: Record<string, unknown> }) => {
      const locale = resolveDocsLocale(String(globals.locale));
      const copy = scenario.copy[locale];
      const label = labels[locale];
      const storyGlobals = encodeURIComponent(`locale:${locale};theme:${globals.theme ?? "light"}`);
      return (
        <main className="component-overview" lang={locale}>
          <header>
            <Heading level={1}>{scenario.product} · {copy.category}</Heading>
            <Text>{copy.task}</Text>
          </header>
          <section className="component-layout-note" aria-labelledby="scenario-components">
            <Heading level={2} visualLevel={3} id="scenario-components">{label.components}</Heading>
            <Text>{copy.composition}</Text>
            <div className="component-state-links">
              {scenario.components.map(component => (
                <a key={component} className="tcrn-link" target="_top"
                  href={`./?path=/story/components-${component.toLowerCase()}--default&globals=${storyGlobals}`}>
                  {component}
                </a>
              ))}
            </div>
          </section>
          <section className="component-layout-note" aria-labelledby="scenario-product">
            <Heading level={2} visualLevel={3} id="scenario-product">{label.productLogic}</Heading>
            <Text>{copy.productLogic}</Text>
          </section>
          <div className="component-state-links">
            <a className="tcrn-link" href={scenario.liveHref} target="_blank" rel="noreferrer">{label.live}</a>
            <a className="tcrn-link" href={scenario.sourceHref} target="_blank" rel="noreferrer">{label.source}</a>
          </div>
        </main>
      );
    },
  };
}

export const VoxWard = { ...scenarioStory(voxward), name: "VoxWard" };
export const AstraV = { ...scenarioStory(astrav), name: "AstraV" };
