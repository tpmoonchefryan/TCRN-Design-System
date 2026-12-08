import { useState, type ReactNode } from "react";
import {
  Avatar, Button, Card, FilterBar, FilterChip, Heading, KeyValueList, Progress, RawPayloadBox,
  RecordTable, StagePipeline, StatCard, Stepper, TableShell, TableToolbar, Text,
} from "@tcrn/ui-react/approved";
import type { DocsLocale } from "../approved-source.js";
import type { ComponentFamily } from "./types.js";

/** Sample copy of the state examples, in the five documentation locales. */
interface DemoCopy {
  summaryTitle: string;
  summaryBody: string;
  toneNotes: Readonly<Record<"neutral" | "raised" | "quiet", string>>;
  archiveTitle: string;
  opened: (count: number) => string;
  openRecords: string;
  openValue: string;
  openNote: string;
  metrics: Readonly<Record<"neutral" | "positive" | "warning" | "danger" | "accent", string>>;
  importLabel: string;
  importText: string;
  syncLabel: string;
  syncText: string;
  statusGroup: string;
  statuses: readonly [string, string, string];
  teamGroup: string;
  teams: readonly string[];
  archived: string;
  orders: string;
  columns: Readonly<Record<"order" | "customer" | "status" | "items", string>>;
  orderStatuses: readonly [string, string, string];
  noOrders: string;
  selectAll: string;
  selectRow: (id: string) => string;
  checks: string;
  checkTitles: readonly [string, string, string];
  owners: readonly [string, string, string];
  updated: string;
  selectChecks: string;
  unknownTitle: string;
  customLabelTitle: string;
  shipped: string;
  tools: string;
  search: string;
  searchHint: string;
  archive: string;
  clear: string;
  owner: string;
  region: string;
  regionValue: string;
  callback: string;
  stages: string;
  stageLabels: readonly [string, string, string];
  nextActions: readonly [string, string];
  handoff: string;
  body: string;
  copyBody: string;
  log: string;
  setupLabel: string;
  setupSteps: readonly (readonly [string, string?])[];
  stepperCases: readonly [string, string, string, string];
  stepperNarrow: string;
}

const demoCopy: Readonly<Record<DocsLocale, DemoCopy>> = {
  "zh-CN": {
    summaryTitle: "本周概览",
    summaryBody: "自周一以来有 12 条记录发生变化。",
    toneNotes: { neutral: "细线描边", raised: "轻微投影", quiet: "浅底、无描边" },
    archiveTitle: "打开归档",
    opened: count => `已打开：${count}`,
    openRecords: "未关闭记录",
    openValue: "1,284",
    openNote: "比上周多 12 条",
    metrics: { neutral: "总数", positive: "已通过", warning: "已暂缓", danger: "未通过", accent: "新增" },
    importLabel: "导入进度",
    importText: "正在导入行：40%",
    syncLabel: "归档同步",
    syncText: "正在同步归档…",
    statusGroup: "记录状态",
    statuses: ["全部", "未关闭", "已关闭"],
    teamGroup: "团队",
    teams: ["设计", "研究", "支持", "账务", "法务", "安全", "运营"],
    archived: "已归档",
    orders: "订单",
    columns: { order: "订单", customer: "客户", status: "状态", items: "件数" },
    orderStatuses: ["已付款", "待付款", "已退款"],
    noOrders: "没有符合筛选条件的订单。",
    selectAll: "选择全部订单",
    selectRow: id => `选择订单 ${id}`,
    checks: "发布检查",
    checkTitles: ["字体许可审查", "token 对比度审核", "图标名册同步"],
    owners: ["设计运营", "无障碍", "图标组"],
    updated: "更新于",
    selectChecks: "选择全部检查",
    unknownTitle: "名册外的状态",
    customLabelTitle: "名册外的状态，带自定义标签",
    shipped: "已发货",
    tools: "订单工具",
    search: "搜索订单",
    searchHint: "订单号或客户",
    archive: "归档",
    clear: "清除",
    owner: "负责人",
    region: "区域",
    regionValue: "欧洲西部",
    callback: "送达确认回调地址",
    stages: "发布阶段",
    stageLabels: ["起草", "评审", "发布"],
    nextActions: ["提交评审", "确认字体许可"],
    handoff: "交接",
    body: "Webhook 请求体",
    copyBody: "复制请求体",
    log: "导入日志",
    setupLabel: "开户进度",
    setupSteps: [["填写资料", "基本信息与联系方式"], ["上传证件", "身份证正反面"], ["签署合约", "电子签，约 5 分钟"], ["开通账号"]],
    stepperCases: ["第 2 步进行中", "第 1 步：还没有已完成的步", "最后一步：前面全部完成", "返回修改：第 2、3 步仍为已完成"],
    stepperNarrow: "在 390px 宽的容器里竖排：标记一列、文字一列，竖线连到下一步。",
  },
  en: {
    summaryTitle: "Weekly summary",
    summaryBody: "12 records changed since Monday.",
    toneNotes: { neutral: "Hairline edge", raised: "Small shadow", quiet: "Wash fill, no edge" },
    archiveTitle: "Open the archive",
    opened: count => `Opened: ${count}`,
    openRecords: "Open records",
    openValue: "1,284",
    openNote: "12 more than last week",
    metrics: { neutral: "Total", positive: "Passed", warning: "Held", danger: "Failed", accent: "New" },
    importLabel: "Import progress",
    importText: "Importing rows: 40%",
    syncLabel: "Archive sync",
    syncText: "Syncing the archive…",
    statusGroup: "Record status",
    statuses: ["All", "Open", "Closed"],
    teamGroup: "Teams",
    teams: ["Design", "Research", "Support", "Billing", "Legal", "Security", "Operations"],
    archived: "Archived",
    orders: "Orders",
    columns: { order: "Order", customer: "Customer", status: "Status", items: "Items" },
    orderStatuses: ["Paid", "Pending", "Refunded"],
    noOrders: "No orders match these filters.",
    selectAll: "Select all orders",
    selectRow: id => `Select order ${id}`,
    checks: "Release checks",
    checkTitles: ["Font licence review", "Token contrast audit", "Icon roster sync"],
    owners: ["Design ops", "Accessibility", "Icon team"],
    updated: "Updated",
    selectChecks: "Select all checks",
    unknownTitle: "State outside the roster",
    customLabelTitle: "Outside the roster, with its own label",
    shipped: "Shipped",
    tools: "Order tools",
    search: "Search orders",
    searchHint: "Order or customer",
    archive: "Archive",
    clear: "Clear",
    owner: "Owner",
    region: "Region",
    regionValue: "EU West",
    callback: "Delivery confirmation callback URL",
    stages: "Release stages",
    stageLabels: ["Draft", "Review", "Publish"],
    nextActions: ["Send for review", "Confirm the font licence"],
    handoff: "Handoff",
    body: "Webhook body",
    copyBody: "Copy body",
    log: "Import log",
    setupLabel: "Account setup",
    setupSteps: [["Fill in details", "Basic and contact information"], ["Upload documents", "Both sides of the ID card"], ["Sign the contract", "E-signature, about 5 minutes"], ["Open the account"]],
    stepperCases: ["Step 2 in progress", "Step 1: no step completed yet", "The last step: every step before it completed", "Back to edit: steps 2 and 3 stay completed"],
    stepperNarrow: "In a 390px container the steps stack: markers in one column, text in the other, and a vertical line to the next step.",
  },
  ja: {
    summaryTitle: "今週の概要",
    summaryBody: "月曜日から 12 件のレコードが変更されました。",
    toneNotes: { neutral: "細い輪郭線", raised: "小さな影", quiet: "淡い塗り、輪郭線なし" },
    archiveTitle: "アーカイブを開く",
    opened: count => `開いた回数：${count}`,
    openRecords: "未完了のレコード",
    openValue: "1,284",
    openNote: "先週より 12 件多い",
    metrics: { neutral: "合計", positive: "合格", warning: "保留", danger: "不合格", accent: "新規" },
    importLabel: "インポートの進捗",
    importText: "行をインポート中：40%",
    syncLabel: "アーカイブの同期",
    syncText: "アーカイブを同期しています…",
    statusGroup: "レコードの状態",
    statuses: ["すべて", "未完了", "完了"],
    teamGroup: "チーム",
    teams: ["デザイン", "リサーチ", "サポート", "請求", "法務", "セキュリティ", "運用"],
    archived: "アーカイブ済み",
    orders: "注文",
    columns: { order: "注文", customer: "顧客", status: "状態", items: "点数" },
    orderStatuses: ["支払済み", "保留中", "返金済み"],
    noOrders: "条件に一致する注文はありません。",
    selectAll: "すべての注文を選択",
    selectRow: id => `注文 ${id} を選択`,
    checks: "リリース前の確認",
    checkTitles: ["フォントライセンスの確認", "トークンのコントラスト監査", "アイコン名簿の同期"],
    owners: ["デザイン運用", "アクセシビリティ", "アイコンチーム"],
    updated: "更新日",
    selectChecks: "すべての確認を選択",
    unknownTitle: "名簿にない状態",
    customLabelTitle: "名簿にない状態（独自のラベル付き）",
    shipped: "出荷済み",
    tools: "注文ツール",
    search: "注文を検索",
    searchHint: "注文番号または顧客",
    archive: "アーカイブ",
    clear: "クリア",
    owner: "担当",
    region: "地域",
    regionValue: "西ヨーロッパ",
    callback: "配達確認のコールバック URL",
    stages: "リリースの段階",
    stageLabels: ["下書き", "レビュー", "公開"],
    nextActions: ["レビューに回す", "フォントライセンスを確認する"],
    handoff: "引き継ぎ",
    body: "Webhook の本文",
    copyBody: "本文をコピー",
    log: "インポートのログ",
    setupLabel: "口座開設の手順",
    setupSteps: [["情報を入力", "基本情報と連絡先"], ["書類をアップロード", "身分証の両面"], ["契約に署名", "電子署名、約 5 分"], ["アカウントを開設"]],
    stepperCases: ["ステップ 2 を進行中", "ステップ 1：完了したステップはまだありません", "最後のステップ：前のステップはすべて完了", "戻って修正：ステップ 2 と 3 は完了のまま"],
    stepperNarrow: "幅 390px のコンテナーでは縦に並びます。マーカーが 1 列、文字が 1 列で、縦線が次のステップへつながります。",
  },
  ko: {
    summaryTitle: "이번 주 요약",
    summaryBody: "월요일 이후 기록 12건이 바뀌었습니다.",
    toneNotes: { neutral: "가는 테두리", raised: "작은 그림자", quiet: "연한 채움, 테두리 없음" },
    archiveTitle: "보관함 열기",
    opened: count => `연 횟수: ${count}`,
    openRecords: "진행 중인 기록",
    openValue: "1,284",
    openNote: "지난주보다 12건 많음",
    metrics: { neutral: "전체", positive: "통과", warning: "보류", danger: "실패", accent: "신규" },
    importLabel: "가져오기 진행률",
    importText: "행을 가져오는 중: 40%",
    syncLabel: "보관함 동기화",
    syncText: "보관함을 동기화하는 중…",
    statusGroup: "기록 상태",
    statuses: ["전체", "진행 중", "완료"],
    teamGroup: "팀",
    teams: ["디자인", "리서치", "지원", "청구", "법무", "보안", "운영"],
    archived: "보관됨",
    orders: "주문",
    columns: { order: "주문", customer: "고객", status: "상태", items: "수량" },
    orderStatuses: ["결제 완료", "대기 중", "환불됨"],
    noOrders: "필터에 맞는 주문이 없습니다.",
    selectAll: "모든 주문 선택",
    selectRow: id => `주문 ${id} 선택`,
    checks: "릴리스 점검",
    checkTitles: ["글꼴 라이선스 검토", "토큰 대비 감사", "아이콘 목록 동기화"],
    owners: ["디자인 운영", "접근성", "아이콘 팀"],
    updated: "업데이트",
    selectChecks: "모든 점검 선택",
    unknownTitle: "목록에 없는 상태",
    customLabelTitle: "목록에 없는 상태, 자체 레이블 포함",
    shipped: "출고됨",
    tools: "주문 도구",
    search: "주문 검색",
    searchHint: "주문 번호 또는 고객",
    archive: "보관",
    clear: "지우기",
    owner: "담당자",
    region: "지역",
    regionValue: "서유럽",
    callback: "배송 확인 콜백 URL",
    stages: "릴리스 단계",
    stageLabels: ["초안", "검토", "게시"],
    nextActions: ["검토 요청", "글꼴 라이선스 확인"],
    handoff: "인계",
    body: "Webhook 본문",
    copyBody: "본문 복사",
    log: "가져오기 로그",
    setupLabel: "계정 개설 절차",
    setupSteps: [["정보 입력", "기본 정보와 연락처"], ["서류 업로드", "신분증 앞뒤"], ["계약 서명", "전자 서명, 약 5분"], ["계정 개설"]],
    stepperCases: ["2단계 진행 중", "1단계: 아직 완료한 단계 없음", "마지막 단계: 앞 단계 모두 완료", "돌아가서 수정: 2, 3단계는 완료 상태 유지"],
    stepperNarrow: "너비 390px 컨테이너에서는 세로로 쌓입니다. 표시가 한 열, 글자가 한 열이며 세로선이 다음 단계로 이어집니다.",
  },
  fr: {
    summaryTitle: "Résumé de la semaine",
    summaryBody: "12 enregistrements modifiés depuis lundi.",
    toneNotes: { neutral: "Filet fin", raised: "Ombre légère", quiet: "Fond lavé, sans filet" },
    archiveTitle: "Ouvrir l’archive",
    opened: count => `Ouvertures : ${count}`,
    openRecords: "Enregistrements ouverts",
    openValue: "1\u202f284",
    openNote: "12 de plus que la semaine dernière",
    metrics: { neutral: "Total", positive: "Réussis", warning: "En attente", danger: "Échoués", accent: "Nouveaux" },
    importLabel: "Progression de l’import",
    importText: "Import des lignes : 40\u00a0%",
    syncLabel: "Synchronisation de l’archive",
    syncText: "Synchronisation de l’archive en cours…",
    statusGroup: "État des enregistrements",
    statuses: ["Tous", "Ouverts", "Fermés"],
    teamGroup: "Équipes",
    teams: ["Design", "Recherche", "Support", "Facturation", "Juridique", "Sécurité", "Opérations"],
    archived: "Archivé",
    orders: "Commandes",
    columns: { order: "Commande", customer: "Client", status: "État", items: "Articles" },
    orderStatuses: ["Payée", "En attente", "Remboursée"],
    noOrders: "Aucune commande ne correspond à ces filtres.",
    selectAll: "Sélectionner toutes les commandes",
    selectRow: id => `Sélectionner la commande ${id}`,
    checks: "Vérifications de publication",
    checkTitles: ["Revue de la licence des polices", "Audit du contraste des tokens", "Synchronisation du catalogue d’icônes"],
    owners: ["Design ops", "Accessibilité", "Équipe icônes"],
    updated: "Mis à jour",
    selectChecks: "Sélectionner toutes les vérifications",
    unknownTitle: "État hors de la liste",
    customLabelTitle: "Hors de la liste, avec son propre libellé",
    shipped: "Expédié",
    tools: "Outils des commandes",
    search: "Rechercher des commandes",
    searchHint: "Commande ou client",
    archive: "Archiver",
    clear: "Effacer",
    owner: "Responsable",
    region: "Région",
    regionValue: "Europe de l’Ouest",
    callback: "URL de rappel de confirmation de livraison",
    stages: "Étapes de publication",
    stageLabels: ["Brouillon", "Revue", "Publication"],
    nextActions: ["Envoyer en revue", "Confirmer la licence des polices"],
    handoff: "Transmission",
    body: "Corps du webhook",
    copyBody: "Copier le corps",
    log: "Journal d’import",
    setupLabel: "Ouverture du compte",
    setupSteps: [["Renseigner les informations", "Identité et coordonnées"], ["Déposer les justificatifs", "Recto et verso de la pièce d’identité"], ["Signer le contrat", "Signature électronique, environ 5 minutes"], ["Ouvrir le compte"]],
    stepperCases: ["Étape 2 en cours", "Étape 1 : aucune étape terminée", "Dernière étape : toutes les précédentes terminées", "Retour en arrière : les étapes 2 et 3 restent terminées"],
    stepperNarrow: "Dans un conteneur de 390px, les étapes s’empilent : les repères dans une colonne, le texte dans l’autre, et un trait vertical jusqu’à l’étape suivante.",
  },
};

const orderIds = ["1001", "1002", "1003"];
const customers = ["Harbor Books", "Blue Pine Café", "Kestrel Labs"];
const orderColumns = (c: DemoCopy) => [
  { key: "order", label: c.columns.order },
  { key: "customer", label: c.columns.customer },
  { key: "status", label: c.columns.status },
];
const orderRows = (c: DemoCopy) => orderIds.map((id, index) => ({ id, order: id, customer: customers[index], status: c.orderStatuses[index] }));
const checkRows = (c: DemoCopy) => [
  { id: "CHK-12", title: c.checkTitles[0], state: { state: "review_required" }, owner: c.owners[0], fields: [{ key: "updated", label: c.updated, value: "2026-12-01" }] },
  { id: "CHK-14", title: c.checkTitles[1], state: { state: "ready" }, owner: c.owners[1], fields: [{ key: "updated", label: c.updated, value: "2026-11-28" }] },
  { id: "CHK-15", title: c.checkTitles[2], state: { state: "blocked" }, owner: c.owners[2], fields: [{ key: "updated", label: c.updated, value: "2026-11-24" }] },
];
const releaseStages = (c: DemoCopy) => [
  { id: "draft", label: c.stageLabels[0], state: { state: "ready" }, owner: c.owners[0], references: ["CHK-10"], nextAction: c.nextActions[0] },
  { id: "review", label: c.stageLabels[1], state: { state: "review_required" }, owner: c.owners[1], references: ["CHK-12", "CHK-14"], nextAction: c.nextActions[1] },
  { id: "publish", label: c.stageLabels[2], state: { state: "not_configured" }, owner: c.owners[2], references: ["CHK-15"] },
];
const webhookBody = JSON.stringify({ event: "order.created", order: 1001, items: 3, customer: "Harbor Books" }, null, 2);
const importLog = [
  "02:00:01 import started: orders-2026-12-06.csv",
  "02:00:02 header ok: 6 columns",
  "02:00:02 batch 1: rows 1-250 accepted",
  "02:00:03 batch 2: rows 251-500 accepted",
  "02:00:04 batch 3: rows 501-750 accepted",
  "02:00:04 row 612: customer missing, kept as draft",
  "02:00:05 batch 4: rows 751-1000 accepted",
  "02:00:06 batch 5: rows 1001-1250 accepted",
  "02:00:06 batch 6: rows 1251-1284 accepted",
  "02:00:07 1283 rows imported, 1 kept as draft",
  "02:00:07 index refresh queued",
  "02:00:08 import finished in 7.2 s",
].join("\n");

// Content-width members sit in a wrapping row so the example cell does not stretch them.
const DemoRow = ({ children }: { children: ReactNode }) => <div className="tcrn-doc-row">{children}</div>;

function InteractiveCardDemo({ c }: { c: DemoCopy }) {
  const [opened, setOpened] = useState(0);
  const open = () => setOpened(count => count + 1);
  return (
    <Card tone="raised" interactive onClick={open}
      onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); open(); } }}>
      <Heading level={4}>{c.archiveTitle}</Heading>
      <Text size="meta">{c.opened(opened)}</Text>
    </Card>
  );
}

function ToggleChipDemo({ label, initial = false }: { label: string; initial?: boolean }) {
  const [selected, setSelected] = useState(initial);
  return <FilterChip selected={selected} onClick={() => setSelected(!selected)}>{label}</FilterChip>;
}

function StatusChipsDemo({ c }: { c: DemoCopy }) {
  const [status, setStatus] = useState(0);
  return (
    <FilterBar label={c.statusGroup}>
      {c.statuses.map((name, index) => <FilterChip key={name} selected={status === index} onClick={() => setStatus(index)}>{name}</FilterChip>)}
    </FilterBar>
  );
}

function SelectableOrdersDemo({ c }: { c: DemoCopy }) {
  const [selected, setSelected] = useState<string[]>(["1002"]);
  return <TableShell label={c.orders} selectableRows selectedRowIds={selected} onSelectedRowIdsChange={setSelected}
    selectAllLabel={c.selectAll} selectRowLabel={(_row, index) => c.selectRow(orderIds[index] ?? "")}
    columns={orderColumns(c)} rows={orderRows(c)} />;
}

function SelectableChecksDemo({ c, locale }: { c: DemoCopy; locale: DocsLocale }) {
  const [selected, setSelected] = useState<string[]>(["CHK-12"]);
  return <RecordTable label={c.checks} locale={locale} selectableRows selectedRowIds={selected}
    onSelectedRowIdsChange={setSelected} selectAllLabel={c.selectChecks} rows={checkRows(c).slice(0, 2)} />;
}

function ToolbarSelectionDemo({ c, locale }: { c: DemoCopy; locale: DocsLocale }) {
  const [selected, setSelected] = useState<string[]>(["1001", "1002"]);
  return <>
    <TableToolbar label={c.tools} controlsId="data-display-toolbar-selection" searchLabel={c.search} searchPlaceholder={c.searchHint}
      locale={locale} selectedCount={selected.length} bulkActions={<Button size="sm" variant="secondary">{c.archive}</Button>}
      onClearSelection={() => setSelected([])} clearSelectionLabel={c.clear} />
    <div id="data-display-toolbar-selection">
      <TableShell label={c.orders} selectableRows selectedRowIds={selected} onSelectedRowIdsChange={setSelected}
        selectAllLabel={c.selectAll} selectRowLabel={(_row, index) => c.selectRow(orderIds[index] ?? "")}
        columns={orderColumns(c)} rows={orderRows(c)} />
    </div>
  </>;
}

// Steps of the setup example; complete lists the indexes of the completed steps.
const setupSteps = (c: DemoCopy, complete: readonly number[]) => c.setupSteps.map(([label, description], index) => ({
  id: `step-${index + 1}`, label, ...(description ? { description } : {}), ...(complete.includes(index) ? { complete: true } : {}),
}));

/**
 * Stepper lays its steps out by its own width, and the portal shares a row of example cells
 * between a member's states, so its one state shows every case: four at the cell's full width
 * and, in 390px frames, the stacked arrangement.
 */
function StepperExample({ c, locale }: { c: DemoCopy; locale: DocsLocale }) {
  const cases = [["step-2", [0]], ["step-1", []], ["step-4", [0, 1, 2]], ["step-1", [1, 2]]] as const;
  return <div style={{ display: "grid", gap: "var(--tcrn-space-4)", minInlineSize: 0 }}>
    {cases.map(([current, complete], index) => <div key={c.stepperCases[index]} style={{ display: "grid", gap: "var(--tcrn-space-2)", minInlineSize: 0 }}>
      <Text size="meta">{c.stepperCases[index]}</Text>
      <Stepper label={c.setupLabel} locale={locale} currentId={current} steps={setupSteps(c, complete)} />
    </div>)}
    <Text size="meta">{c.stepperNarrow}</Text>
    <div className="tcrn-doc-row" style={{ alignItems: "start" }}>
      {([cases[0], cases[3]] as const).map(([current, complete]) => <div key={current} style={{ inlineSize: "100%", maxInlineSize: "390px" }}>
        <Stepper label={c.setupLabel} locale={locale} currentId={current} steps={setupSteps(c, complete)} />
      </div>)}
    </div>
  </div>;
}

/**
 * Adopted data display components. Each member takes the same template fields as a
 * formal component (see ComponentTemplate): summary, props, guidance, layout,
 * usage, states and render. A field left out stays listed in the shard's
 * template.missing and is not shown on the portal contract page.
 */
export const dataDisplay = {
  id: "data-display",
  group: "Data display",
  source: "apps/storybook/src/families/data-display.tsx",
  specimen: "apps/storybook/src/voxward-batch3.stories.tsx",
  required: ["pattern/batch3-components-and-shell"],
  optional: ["pattern/seasonal-halloween-theme"],
  adopted: {
    Card: {
      summary: {
        "zh-CN": "承载一组相关内容的面板。标题、正文和动作由使用方放在里面；tone 决定底面。interactive 让整张卡可聚焦，点击和按键处理由使用方提供。",
        en: "A bounded panel for related content. Compose the heading, text and actions inside it; tone sets the surface. interactive makes the whole card focusable, but the click and key handling are yours.",
        ja: "関連する内容をまとめるパネルです。見出し・本文・操作は中に配置し、tone で面を選びます。interactive でカード全体がフォーカス可能になりますが、クリックとキー操作の処理は利用側で用意します。",
        ko: "관련 콘텐츠를 담는 패널입니다. 제목, 본문, 동작은 안에 배치하고 tone으로 표면을 정합니다. interactive는 카드 전체를 포커스 가능하게 하지만 클릭과 키 처리는 사용하는 쪽에서 제공합니다.",
        fr: "Un panneau qui regroupe un contenu lié. Placez le titre, le texte et les actions à l’intérieur ; tone fixe la surface. interactive rend toute la carte focalisable, mais le clic et les touches restent à votre charge.",
      },
      props: ["children", "tone neutral|raised|quiet", "interactive", "article attributes (onClick, onKeyDown…)"],
      guidance: {
        purpose: "Group related content, such as a summary, a preview or a settings block, on one bounded surface.",
        use: [
          "A block of related content whose heading, text and actions you compose inside it.",
          "A grid of previews where the whole card opens one destination, with interactive and your own handlers.",
        ],
        avoid: [
          "A single metric: use StatCard.",
          "A page section with a heading and actions slot: use Surface; a section that collapses: use CollapsibleRegion.",
          "A list of records: use TableShell, or RecordTable for governance records.",
        ],
        behavior: [
          "Card has no title, actions or footer props; its children are the whole content.",
          "It renders an article element. tone neutral has a hairline edge, raised a small shadow, quiet a wash fill and no edge.",
          "interactive adds tabIndex 0 (a tabIndex you pass wins), a pointer cursor, the hover fill and the focus ring. It adds no click or key handling and no role: the element stays an article, which screen readers do not announce as a control. Give it onClick and handle Enter and Space in onKeyDown; when one link or button inside the card does the job, leave interactive off.",
        ],
      },
      layout: { sizing: "fill", constraint: "The parent's block or grid track sets the width; the card fills it, stacks its children in a column with a token gap and token insets, and min-width 0 lets it shrink with the track. It sets no width or height of its own.", implementation: "data-display.css.ts" },
      usage: {
        imports: ["Heading", "Text"],
        element: '<Card tone="raised">\n        <Heading level={3}>Weekly summary</Heading>\n        <Text>12 records changed since Monday.</Text>\n      </Card>',
      },
      states: ["default", "tones", "interactive"],
      render: ({ state, locale }) => {
        const c = demoCopy[locale];
        if (state === "tones") return <>{(["neutral", "raised", "quiet"] as const).map(tone => <Card key={tone} tone={tone}>
          <Heading level={4}>{tone}</Heading>
          <Text size="meta">{c.toneNotes[tone]}</Text>
        </Card>)}</>;
        if (state === "interactive") return <InteractiveCardDemo c={c} />;
        return <Card><Heading level={4}>{c.summaryTitle}</Heading><Text>{c.summaryBody}</Text></Card>;
      },
    },
    Avatar: {
      summary: {
        "zh-CN": "以圆形表示一个人或实体：给了 src 显示图片，否则取 name 首尾两个词的首字母。name 必填，也是无障碍名称。",
        en: "A person or entity in a circle: the image when src is given, otherwise initials from the first and last words of name. name is required and is the accessible name.",
        ja: "人や組織を円で表します。src があれば画像、なければ name の最初と最後の語の頭文字を表示します。name は必須で、アクセシブルネームになります。",
        ko: "사람이나 개체를 원으로 표시합니다. src가 있으면 이미지를, 없으면 name의 첫 단어와 마지막 단어의 첫 글자를 보여 줍니다. name은 필수이며 접근 가능한 이름이 됩니다.",
        fr: "Une personne ou une entité dans un cercle : l’image si src est fourni, sinon les initiales du premier et du dernier mot de name. name est obligatoire et sert de nom accessible.",
      },
      props: ["name (required)", "src", "size sm|md|lg (aliases small|medium|large)"],
      guidance: {
        purpose: "Show who a person or entity is in a compact circle: their picture, or initials when there is none.",
        use: ["Owners, assignees, authors or members next to their name in rows, lists and headers."],
        avoid: [
          "Product marks: use ProductLogo.",
          "Content or decorative pictures: use an img element with its own alt text.",
          "Status or presence: use StatusDot or Badge.",
        ],
        behavior: [
          "Initials are the first character of the first and the last word of name, upper-cased: Ada Lovelace King gives AK, Plato gives P. A name of spaces gives no initials.",
          "The circle has role img and aria-label set to name; the image inside has an empty alt, so the name is read once.",
          "Initials show only when src is absent. An image that fails to load does not fall back to initials (the circle shows the browser's broken image), so pass src only for a picture that exists.",
          "size takes sm, md and lg or the aliases small, medium and large; the default is medium.",
        ],
      },
      layout: { sizing: "fixed", constraint: "A circle of the small, medium or large control height. It never grows or shrinks in a flex or grid row (flex: 0 0 auto), and an image is cropped to the circle (object-fit: cover).", implementation: "data-display.css.ts" },
      usage: { element: '<Avatar name="Ada Lovelace" />', alignStart: true },
      states: ["default", "sizes", "initials"],
      render: ({ state }) => {
        if (state === "sizes") return <DemoRow>{(["sm", "md", "lg"] as const).map(size => <Avatar key={size} name="Grace Hopper" size={size} />)}</DemoRow>;
        if (state === "initials") return <>{["Ada Lovelace King", "Grace Hopper", "Plato"].map(name => <DemoRow key={name}>
          <Avatar name={name} /><Text size="meta">{name}</Text>
        </DemoRow>)}</>;
        return <DemoRow><Avatar name="Ada Lovelace" /></DemoRow>;
      },
    },
    StatCard: {
      summary: {
        "zh-CN": "展示一个指标：标签、数值和可选的备注。数值由使用方格式化；tone 只给卡片和数值着色，不表达含义，含义写在标签或备注里。",
        en: "One metric: label, value and an optional note. Format the value yourself; tone colors the card and the value but does not state their meaning, so say it in the label or note.",
        ja: "1 つの指標を表示します（ラベル、値、任意の注記）。値の書式は利用側で整えます。tone はカードと値に色を付けるだけで意味は伝えないため、意味はラベルか注記に書きます。",
        ko: "지표 하나를 보여 줍니다. 레이블, 값, 선택 메모로 구성됩니다. 값의 형식은 사용하는 쪽에서 맞추며, tone은 카드와 값에 색만 입히고 의미는 전하지 않으므로 의미는 레이블이나 메모에 씁니다.",
        fr: "Un indicateur : libellé, valeur et note facultative. Formatez la valeur vous-même ; tone colore la carte et la valeur sans en dire le sens, à écrire dans le libellé ou la note.",
      },
      props: ["label", "value", "note", "tone neutral|positive|warning|danger|accent"],
      guidance: {
        purpose: "Show one key number with its label and a short note, such as a count, a rate or a total.",
        use: ["A row of headline metrics above a table or at the top of a dashboard section."],
        avoid: [
          "Progress toward a known total: use Progress.",
          "Several properties of one record: use KeyValueList.",
          "A status word without a number: use Badge.",
        ],
        behavior: [
          "It renders an article with the label, the value in a strong element at heading size with tabular numerals, and the note.",
          "The value is shown as given: format numbers, units and dates for the reader's locale before passing them.",
          "note renders only when it is truthy, so 0 or an empty string is dropped; pass text.",
          "tone changes only the fill and the value color. It is not announced, so the label or note must say what it means.",
        ],
      },
      layout: { sizing: "fill", constraint: "The parent's track sets the width; label, value and note stack with a token gap and token insets. The value is never shortened or scaled down, so the track must fit the formatted value.", implementation: "data-display.css.ts" },
      usage: { element: '<StatCard label="Open records" value="1,284" note="12 more than last week" tone="warning" />' },
      states: ["default", "tones"],
      render: ({ state, locale }) => {
        const c = demoCopy[locale];
        if (state === "tones") return <>{([["neutral", "312"], ["positive", "281"], ["warning", "7"], ["danger", "19"], ["accent", "5"]] as const)
          .map(([tone, value]) => <StatCard key={tone} tone={tone} label={c.metrics[tone]} value={value} note={tone} />)}</>;
        return <StatCard label={c.openRecords} value={c.openValue} note={c.openNote} />;
      },
    },
    Progress: {
      summary: {
        "zh-CN": "进度条。已知进度时给 value（限制在 0 到 max 之间），进度未知时省略 value，显示不确定进度。label 只作无障碍名称，可见文字由使用方显示。",
        en: "A progress bar. Give value, clamped to 0–max, for a known extent, or omit it for an indeterminate bar. label is only the accessible name; show any visible text yourself.",
        ja: "進捗バーです。進み具合が分かるときは value（0〜max に収まります）を指定し、分からないときは省略して不確定表示にします。label はアクセシブルネーム専用で、見える文字は利用側で表示します。",
        ko: "진행률 막대입니다. 진행 정도를 알면 value(0~max 범위로 제한)를 주고, 모르면 생략해 불확정 막대로 표시합니다. label은 접근 가능한 이름으로만 쓰이며 보이는 글자는 사용하는 쪽에서 표시합니다.",
        fr: "Une barre de progression. Donnez value, borné entre 0 et max, si l’avancement est connu, ou omettez-le pour une barre indéterminée. label n’est que le nom accessible ; affichez vous-même tout texte visible.",
      },
      props: ["label (accessible name, required)", "value (omit for indeterminate)", "max (default 100)"],
      guidance: {
        purpose: "Show how far a task has come, or that it is running when its extent is unknown.",
        use: [
          "Uploads, imports, syncs and other tasks that report a share of a known total.",
          "A running task without a known extent: omit value.",
        ],
        avoid: [
          "A number that is not progress toward a total: use StatCard.",
          "Ordered governance stages with owners and states: use StagePipeline.",
          "The steps of a linear process: use Stepper.",
        ],
        behavior: [
          "A finite value makes the bar determinate: it is clamped to 0–max and reported with aria-valuenow, aria-valuemin 0 and aria-valuemax.",
          "Without a finite value (omitted, NaN or Infinity) the bar is indeterminate: it reports no value and its fill moves in a loop; with reduced motion it is a still bar half filled.",
          "label is only the accessible name (aria-label). The bar shows no text, so render any visible label or percentage yourself.",
          "max must be greater than 0; with max 0 the fill width is not a valid length.",
        ],
      },
      layout: { sizing: "fill", constraint: "Fills the parent's inline size, never narrower than 64px, at a fixed 8px height. Any visible label or percentage is the consumer's, outside the bar.", implementation: "data-display.css.ts" },
      usage: { element: '<Progress label="Import progress" value={40} />' },
      states: ["default", "indeterminate", "clamped"],
      render: ({ state, locale }) => {
        const c = demoCopy[locale];
        if (state === "indeterminate") return <><Text size="meta">{c.syncText}</Text><Progress label={c.syncLabel} /></>;
        if (state === "clamped") return <>{([0, 100, 140] as const).map(value => <div key={value} className="tcrn-doc-row">
          <Text size="meta">value={value}</Text><Progress label={`${c.importLabel} ${value}`} value={value} />
        </div>)}</>;
        return <><Text size="meta">{c.importText}</Text><Progress label={c.importLabel} value={40} /></>;
      },
    },
    Stepper: {
      summary: {
        "zh-CN": "线性流程中的位置：共几步、当前在第几步、哪些已完成。只表达位置，不可点；完成与位置分开记录，返回修改时后面已完成的步仍算已完成。",
        en: "A position in a linear process: how many steps, which one the reader is on and which are done. It only shows the position and cannot be clicked; completion is kept apart from position, so completed steps after a revisited one stay done.",
        ja: "直線的な手続きの中の位置を示します。全部で何ステップか、今どのステップか、どれが完了したか。位置を示すだけでクリックはできません。完了と位置は別に記録するため、戻って修正しても完了したその先のステップは完了のままです。",
        ko: "선형 절차 안의 위치를 보여 줍니다. 모두 몇 단계인지, 지금 어느 단계인지, 어떤 단계가 끝났는지를 나타냅니다. 위치만 보여 주며 클릭할 수 없습니다. 완료와 위치를 따로 기록하므로 돌아가서 수정해도 뒤의 완료된 단계는 완료로 남습니다.",
        fr: "La position dans un parcours linéaire : combien d’étapes, laquelle est en cours et lesquelles sont terminées. Il montre seulement la position et ne se clique pas ; l’achèvement est noté à part, donc les étapes terminées après une étape revisitée le restent.",
      },
      props: ["steps[{id,label,description,complete}]", "currentId", "label", "locale"],
      guidance: {
        purpose: "Show where the reader is in a linear process, such as account setup, contract signing or onboarding: how many steps there are, which one is current and which are done.",
        use: ["A flow whose steps come in a fixed order, shown above the current step's form or page."],
        avoid: [
          "Sections the reader may open in any order: use Tabs.",
          "How much of one task is done: use Progress.",
          "Governance stages with states, owners and references: use StagePipeline.",
          "Moving between the steps: Stepper cannot be clicked. To let the reader go back, put links in the step labels and wrap the Stepper in your own nav.",
        ],
        behavior: [
          "It renders a div holding an ordered list named by label; it is not a landmark. The current step has aria-current=\"step\".",
          "A completed step shows a check on a wash circle and says completed in hidden text after its label; a step ahead shows its number in a thin ring and says not started; the current step is a solid ink circle with its number. The marker numbers are decorative (aria-hidden): the list reports the position.",
          "The hidden step states are built in for the five locales and follow locale, else the surrounding ProductShell, else the page, which can fall back to zh-CN in a server render: pass locale.",
          "complete is kept apart from position: after the reader goes back to an earlier step, the completed steps after it stay drawn and announced as completed, and the current step is drawn as current even when it is complete.",
          "Above 720px of its own width the steps share one row in equal columns, joined by a line that is rule ink after a completed step; at 720px or less they stack, markers in one column and text in the other. It measures its own width, not the viewport. Labels and descriptions wrap anywhere.",
        ],
      },
      layout: { sizing: "fill", constraint: "Fills its parent's width. Above 720px of its own width the steps share one row in equal columns; at 720px or less they stack in one column, markers beside the text. It measures its own container, not the viewport.", implementation: "data-display.css.ts" },
      usage: { element: '<Stepper\n        label="Account setup"\n        currentId="documents"\n        locale="en"\n        steps={[{ id: "details", label: "Fill in details", description: "Basic and contact information", complete: true }, { id: "documents", label: "Upload documents" }, { id: "contract", label: "Sign the contract" }, { id: "account", label: "Open the account" }]}\n      />' },
      states: ["default"],
      render: ({ locale }) => <StepperExample c={demoCopy[locale]} locale={locale} />,
    },
    FilterBar: {
      summary: {
        "zh-CN": "为一组筛选控件（如 FilterChip）提供有名称、可换行的一行。它只负责排列，选中状态和筛选逻辑由使用方掌握。",
        en: "A named, wrapping row for a group of filter controls such as FilterChip. It only lays them out: the selection state and the filtering stay with you.",
        ja: "FilterChip などのフィルター操作をまとめる、名前付きで折り返す行です。並べるだけで、選択状態と絞り込みは利用側が持ちます。",
        ko: "FilterChip 같은 필터 컨트롤 묶음을 위한, 이름이 있고 줄바꿈되는 행입니다. 배치만 담당하며 선택 상태와 필터링은 사용하는 쪽이 가집니다.",
        fr: "Une rangée nommée qui passe à la ligne, pour un groupe de filtres comme FilterChip. Elle ne fait que les disposer : la sélection et le filtrage restent à votre charge.",
      },
      props: ["label", "children"],
      guidance: {
        purpose: "Name a group of filter controls and lay them out in one wrapping row.",
        use: ["A set of FilterChip toggles above a list, a table or a gallery."],
        avoid: [
          "Search, filters and a match count for a table: use TableToolbar, which includes its own FilterBar.",
          "Switching views: use SegmentedNav.",
          "A row of actions: use ButtonGroup or Button.",
        ],
        behavior: [
          "It renders a section element with aria-label set to label, so the group is a named region.",
          "It keeps no state and changes no child: the chips' selected values and the filtering are yours.",
          "It takes only label and children, no className or other attributes.",
        ],
      },
      layout: { sizing: "fill", constraint: "A wrapping row that takes its parent's width. Each child keeps its own width and moves to the next line when the row is full, with a token gap.", implementation: "data-display.css.ts" },
      usage: {
        typeImports: ['import { useState } from "react";'],
        imports: ["FilterChip"],
        setup: ['const [status, setStatus] = useState("all");'],
        element: '<FilterBar label="Record status">\n        <FilterChip selected={status === "all"} onClick={() => setStatus("all")}>All</FilterChip>\n        <FilterChip selected={status === "open"} onClick={() => setStatus("open")}>Open</FilterChip>\n      </FilterBar>',
      },
      states: ["default", "wrap"],
      render: ({ state, locale }) => {
        const c = demoCopy[locale];
        if (state === "wrap") return <div style={{ inlineSize: "16rem", maxInlineSize: "100%" }}>
          <FilterBar label={c.teamGroup}>{c.teams.map((team, index) => <ToggleChipDemo key={team} label={team} initial={index === 1} />)}</FilterBar>
        </div>;
        return <StatusChipsDemo c={c} />;
      },
    },
    FilterChip: {
      summary: {
        "zh-CN": "代表一个筛选值的切换按钮。selected 决定 aria-pressed 和强调色底；筛选片不自己保存状态，由使用方在 onClick 里切换 selected。",
        en: "A toggle button for one filter value. selected sets aria-pressed and the accent fill; the chip keeps no state, so toggle selected from onClick.",
        ja: "1 つのフィルター値を表すトグルボタンです。selected で aria-pressed とアクセント色の塗りが決まります。チップ自体は状態を持たないため、onClick で selected を切り替えます。",
        ko: "필터 값 하나를 나타내는 토글 버튼입니다. selected가 aria-pressed와 강조 색 채움을 정합니다. 칩은 상태를 갖지 않으므로 onClick에서 selected를 바꿉니다.",
        fr: "Un bouton bascule pour une valeur de filtre. selected fixe aria-pressed et le fond d’accent ; la puce ne garde aucun état, basculez selected dans onClick.",
      },
      props: ["children", "selected", "variant primary|subtle", "onClick", "button attributes (disabled…)"],
      guidance: {
        purpose: "Turn one filter value on or off.",
        use: ["Quick filters over a list, such as status or category values, grouped in a FilterBar."],
        avoid: [
          "A form value that is submitted: use Checkbox, RadioGroup or Select.",
          "Moving between views: use SegmentedNav.",
          "A category label that is not a control: use Badge.",
        ],
        behavior: [
          "It renders a native button with type button (a type you pass wins) and aria-pressed taken from selected; an aria-pressed you pass is ignored.",
          "The chip keeps no state: toggle selected in onClick. For chips that exclude each other, clear the others yourself.",
          "variant primary has a panel fill and an edge, subtle a wash fill. A selected primary chip is solid accent, a selected subtle chip an accent wash with an accent edge. disabled dims the chip and blocks hover.",
        ],
      },
      layout: { sizing: "content", constraint: "Label text and token insets set the width at the small control height. The label never wraps or ellipsizes, so keep it short; a FilterBar wraps a group of chips.", implementation: "collectibles.css.ts" },
      usage: {
        typeImports: ['import { useState } from "react";'],
        setup: ["const [openOnly, setOpenOnly] = useState(false);"],
        element: "<FilterChip selected={openOnly} onClick={() => setOpenOnly(!openOnly)}>Open only</FilterChip>",
        alignStart: true,
      },
      states: ["default", "selected", "variants", "disabled"],
      render: ({ state, locale }) => {
        const c = demoCopy[locale];
        if (state === "selected") return <DemoRow><ToggleChipDemo label={c.statuses[1]} initial /></DemoRow>;
        if (state === "variants") return <>{(["primary", "subtle"] as const).map(variant => <DemoRow key={variant}>
          <FilterChip variant={variant}>{variant}</FilterChip>
          <FilterChip variant={variant} selected>{variant}</FilterChip>
        </DemoRow>)}</>;
        if (state === "disabled") return <DemoRow>
          <FilterChip disabled>{c.archived}</FilterChip>
          <FilterChip disabled selected>{c.archived}</FilterChip>
        </DemoRow>;
        return <DemoRow><ToggleChipDemo label={c.statuses[1]} /></DemoRow>;
      },
    },
    TableShell: {
      summary: {
        "zh-CN": "数据列表用的表格：任意记录的列和行，可选行勾选。不含排序和分页；请传入本地化的标签和空状态。",
        en: "The table for data lists: columns and rows of any records, with optional row selection. It has no sorting or paging; pass localized labels and the empty state.",
        ja: "データ一覧用の表です。任意のレコードの列と行を表示し、行の選択も追加できます。並べ替えとページ送りはありません。ラベルと空状態は各言語で渡します。",
        ko: "데이터 목록용 표입니다. 임의의 레코드를 열과 행으로 보여 주며 행 선택을 더할 수 있습니다. 정렬과 페이지 나누기는 없으며, 레이블과 빈 상태는 현지화해서 전달합니다.",
        fr: "Le tableau des listes de données : colonnes et lignes de n’importe quels enregistrements, avec sélection de lignes facultative. Sans tri ni pagination ; fournissez les libellés et l’état vide traduits.",
      },
      props: ["columns[{key,label,width,align}]", "rows", "label", "emptyState", "selectableRows", "selectedRowIds / onSelectedRowIdsChange", "getRowId", "selectAllLabel / selectRowLabel"],
      guidance: {
        purpose: "Show a data list as a table: the columns you define and one row per item, with optional row selection.",
        use: [
          "Any data list, such as orders, customers, members or messages.",
          "Lists where people select rows for a bulk action, with selectableRows and a TableToolbar above.",
        ],
        avoid: [
          "Governance records with a readiness state and an owner: RecordTable renders their id, state badge and owner.",
          "The properties of one record: use KeyValueList.",
          "Sorting, paging or resizing columns: TableShell has none. Sort and page the rows yourself and build the page controls from Button and Select.",
        ],
        behavior: [
          "It is an ARIA table built from div elements (table, row, columnheader and cell roles), not a native table element. The shell is focusable (tabIndex 0) so keyboard users can scroll it.",
          "Each column's width is a CSS grid track used as given, for example 96px or minmax(160px, 1.4fr). Without it the track is minmax(0, 1fr), which gets only the space the other tracks leave: next to wide fixed tracks its text can shrink to one character per line, so give text columns a minimum such as minmax(96px, 1fr). align sets start, center or end for the header and the cells.",
          "A row shows row[column.key] for each column; other keys are not shown. Row ids come from getRowId: by default row.id when it is a string or number, otherwise the row index.",
          "With no rows it shows emptyState in one full-width cell, or the English text No rows when emptyState is left out.",
          "selectableRows adds a 36px checkbox column and a select-all box that shows mixed when only some rows are selected. Selection is internal unless you pass selectedRowIds; onSelectedRowIdsChange receives the new ids. The default checkbox labels are English (Select all rows, Select row <id>): pass selectAllLabel and selectRowLabel.",
          "Its data-mobile-layout=\"stacked-cards\" attribute has no styles behind it: on narrow screens the rows keep their columns.",
        ],
      },
      layout: { sizing: "fill", constraint: "Fills its parent's width. Each column is a grid track: its width as given, otherwise minmax(0, 1fr), plus a 36px selection track. Cells wrap long words anywhere; when fixed tracks are wider than the parent, the shell scrolls horizontally inside itself.", implementation: "data-display.css.ts" },
      usage: {
        element: '<TableShell\n        label="Orders"\n        columns={[{ key: "order", label: "Order", width: "96px" }, { key: "customer", label: "Customer" }, { key: "items", label: "Items", width: "72px", align: "end" }]}\n        rows={[{ id: "1001", order: "1001", customer: "Harbor Books", items: 3 }]}\n        emptyState="No orders match these filters."\n      />',
      },
      states: ["default", "columns", "selectable", "empty"],
      render: ({ state, locale }) => {
        const c = demoCopy[locale];
        // These tracks need more than the example cell's width, so the shell scrolls inside itself.
        if (state === "columns") return <TableShell label={c.orders} columns={[
          { key: "order", label: c.columns.order, width: "120px" },
          { key: "customer", label: c.columns.customer, width: "minmax(180px, 2fr)" },
          { key: "status", label: c.columns.status, width: "minmax(120px, 1fr)" },
          { key: "items", label: c.columns.items, width: "72px", align: "end" },
        ]} rows={orderRows(c).map((row, index) => ({ ...row, items: [3, 12, 1][index] }))} />;
        if (state === "selectable") return <SelectableOrdersDemo c={c} />;
        if (state === "empty") return <TableShell label={c.orders} columns={orderColumns(c)} rows={[]} emptyState={c.noOrders} />;
        return <TableShell label={c.orders} columns={orderColumns(c)} rows={orderRows(c)} />;
      },
    },
    RecordTable: {
      summary: {
        "zh-CN": "治理记录的行列表，每行有编号、标题、就绪状态和负责人。只用于就绪状态名册里的状态，其他状态一律显示为“未知”。其他数据列表用 TableShell。",
        en: "Rows of governance records, each with an id, a title, a readiness state and an owner. Only for states from the readiness roster; any other state shows Unknown. For other data lists use TableShell.",
        ja: "ガバナンス記録の行一覧で、各行に ID、タイトル、準備状態、担当者を表示します。準備状態の名簿にある状態専用で、それ以外は「不明」と表示されます。ほかのデータ一覧には TableShell を使います。",
        ko: "거버넌스 기록의 행 목록으로, 각 행에 ID, 제목, 준비 상태, 담당자가 있습니다. 준비 상태 목록의 상태 전용이며 그 밖의 상태는 '알 수 없음'으로 표시됩니다. 다른 데이터 목록에는 TableShell을 씁니다.",
        fr: "Des lignes d’enregistrements de gouvernance, chacune avec un identifiant, un titre, un état de préparation et un responsable. Réservé aux états de la liste de préparation ; tout autre état s’affiche « Inconnu ». Pour les autres listes de données, utilisez TableShell.",
      },
      props: ["rows[{id,title,state,owner,summary,fields,href,…}]", "label", "locale", "density compact|comfortable|dense", "selectableRows", "selectedRowIds / onSelectedRowIdsChange", "selectAllLabel"],
      guidance: {
        purpose: "List records that carry a governance readiness state and an owner, one row per record.",
        use: [
          "Records whose state is one of the ten governance readiness values of @tcrn/ui-copy-state: ready, local_only, fixture_only, external_proof_needed, proof_required, review_required, blocked, unavailable, not_claimed, not_configured.",
          "Review queues and indexes where each row shows its id, title, state and owner, a few fields, and may link to the record (href).",
        ],
        avoid: [
          "Any other data list, such as orders, customers or messages: use TableShell.",
          "Business or API states outside the roster, such as paid, shipped or active: they render as Unknown. Show them as text in a TableShell cell.",
          "Data that needs column headers or aligned columns: RecordTable rows have no columns; use TableShell.",
        ],
        behavior: [
          "Each row's state.state must be one of the ten roster values, matched exactly after trimming (Ready does not match ready). Any other value, or none, renders the fail-closed Unknown badge: neutral tone, data-state=\"unknown\" and the Unknown label of @tcrn/ui-copy-state in the table's locale.",
          "state.label replaces the badge text unless it is empty, contains a forbidden positive claim or contains a snake_case word; then the roster label is used. A custom label on a state outside the roster still has the neutral tone and data-state=\"unknown\".",
          "Pass locale. Without it the state badges are in zh-CN whatever the page language, while the table's default name (Record table) follows the page language, which server rendering takes as zh-CN.",
          "selectAllLabel defaults to the English Select all records and is shown next to the select-all box; the row checkboxes are always named Select <title> in English.",
          "Each row shows id as a machine token, the title, the optional summary, the state badge, the priority and owner badges and fields. With href the whole row is one link named by its title alone; without selectableRows, row.selected marks a row selected.",
        ],
      },
      layout: { sizing: "fill", constraint: "Fills its parent's width and clips to its rounded frame. Each record is a wrapping row: id, then title and summary taking the free space, then the state, priority, owner and field badges, which wrap onto new lines on a narrow parent. density changes only the row insets.", implementation: "data-display.css.ts" },
      usage: {
        element: '<RecordTable\n        label="Release checks"\n        locale="en"\n        rows={[{ id: "CHK-12", title: "Font licence review", state: { state: "review_required" }, owner: "Design ops" }]}\n      />',
      },
      states: ["default", "selectable", "unknown-state"],
      render: ({ state, locale }) => {
        const c = demoCopy[locale];
        if (state === "selectable") return <SelectableChecksDemo c={c} locale={locale} />;
        if (state === "unknown-state") return <RecordTable label={c.checks} locale={locale} rows={[
          { id: "CHK-21", title: c.unknownTitle, state: { state: "shipped" }, owner: c.owners[0] },
          { id: "CHK-22", title: c.customLabelTitle, state: { state: "shipped", label: c.shipped }, owner: c.owners[0] },
        ]} />;
        return <RecordTable label={c.checks} locale={locale} rows={checkRows(c)} />;
      },
    },
    TableToolbar: {
      summary: {
        "zh-CN": "放在表格上方的搜索、筛选片、勾选操作栏和匹配计数。它只负责呈现：行的筛选、筛选片切换和计数都由使用方通过 data-table-toolbar-* 属性接线完成。",
        en: "Search, filter chips, a selection bar and a match count above a table. It is presentational: your code filters the rows, toggles the chips and fills the count through its data-table-toolbar-* attributes.",
        ja: "表の上に置く検索、フィルターチップ、選択バー、件数表示です。表示専用で、行の絞り込み、チップの切り替え、件数の表示は data-table-toolbar-* 属性を使って利用側が実装します。",
        ko: "표 위에 두는 검색, 필터 칩, 선택 막대, 일치 개수입니다. 표시 전용이므로 행 필터링, 칩 전환, 개수 표시는 data-table-toolbar-* 속성을 통해 사용하는 쪽에서 연결합니다.",
        fr: "Recherche, puces de filtre, barre de sélection et nombre de résultats au-dessus d’un tableau. Purement visuel : votre code filtre les lignes, bascule les puces et remplit le nombre via les attributs data-table-toolbar-*.",
      },
      props: ["label", "controlsId", "searchLabel / searchPlaceholder", "filterOptions[{id,label}] / filterLabel / allFilterLabel", "matchCountFormat", "selectedCount / bulkActions / onClearSelection / clearSelectionLabel", "collapseLabel / expandLabel", "locale"],
      guidance: {
        purpose: "Put search, filter chips, a bulk-selection bar and a match count above a table, with the data attributes your code uses to make them work.",
        use: [
          "Above a TableShell whose rows your code filters by search text and filter value.",
          "Showing how many rows are selected, with bulk actions and a clear button.",
        ],
        avoid: [
          "Filter chips without search or a count: use FilterBar with FilterChip.",
          "A search field that is not about a table: use SearchInput.",
        ],
        behavior: [
          "It filters, toggles and counts nothing itself. The search field (data-table-toolbar-search), the chips (data-table-toolbar-filter with the option id, empty for the all chip) and the count element (data-table-toolbar-count holding matchCountFormat, default {shown} / {total}) are hooks for your code. The chips keep their initial aria-pressed (the all chip true, the others false) and the count element stays empty until your code updates them.",
          "controlsId is the aria-controls of the search field and the collapse button and the toolbar's data-table-toolbar-target. TableShell takes no id, so put that id on an element around the table.",
          "selectedCount above 0 shows the bulk bar: the English text <n> selected, bulkActions, and a clear button when onClearSelection is given (clearSelectionLabel, default Clear).",
          "The all chip shows allFilterLabel, or else the toolbar's built-in All label in its locale. Without locale it follows the page language, and server rendering uses zh-CN, so pass locale.",
          "collapseLabel adds a button with aria-expanded=\"true\" that holds both the collapse and the expand label, and the package styles show both. Your code toggles aria-expanded and which label shows; leave collapseLabel out unless you do.",
        ],
      },
      layout: { sizing: "fill", constraint: "A wrapping row that takes its parent's width: search field, filter chips, bulk bar, the match count pushed to the end, collapse button. On a narrow parent the items wrap onto new lines.", implementation: "data-display.css.ts" },
      usage: {
        imports: ["TableShell"],
        element: '<TableToolbar\n        label="Order tools"\n        controlsId="orders-table"\n        searchLabel="Search orders"\n        filterOptions={[{ id: "open", label: "Open" }, { id: "closed", label: "Closed" }]}\n        locale="en"\n      />',
        after: [
          '<div id="orders-table">',
          '  <TableShell label="Orders" columns={[{ key: "order", label: "Order" }, { key: "status", label: "Status" }]} rows={[{ id: "1001", order: "1001", status: "Open" }]} />',
          "</div>",
        ],
      },
      states: ["default", "bulk-selection"],
      render: ({ state, locale }) => {
        const c = demoCopy[locale];
        if (state === "bulk-selection") return <ToolbarSelectionDemo c={c} locale={locale} />;
        return <>
          <TableToolbar label={c.tools} controlsId="data-display-toolbar-default" searchLabel={c.search} searchPlaceholder={c.searchHint}
            filterLabel={c.statusGroup} filterOptions={[{ id: "open", label: c.statuses[1] }, { id: "closed", label: c.statuses[2] }]} locale={locale} />
          <div id="data-display-toolbar-default"><TableShell label={c.orders} columns={orderColumns(c)} rows={orderRows(c)} /></div>
        </>;
      },
    },
    KeyValueList: {
      summary: {
        "zh-CN": "以描述列表展示标签与值的成对信息，例如一条记录的属性。标签在较窄的一列，值可换行。",
        en: "Label–value pairs as a description list, such as the properties of one record. Labels sit in a narrow column; values wrap.",
        ja: "ラベルと値の組を説明リストで表示します（1 件のレコードの属性など）。ラベルは狭い列に並び、値は折り返します。",
        ko: "레이블과 값의 쌍을 설명 목록으로 보여 줍니다. 예를 들어 기록 하나의 속성입니다. 레이블은 좁은 열에, 값은 줄바꿈됩니다.",
        fr: "Des paires libellé–valeur en liste de définitions, comme les propriétés d’un enregistrement. Les libellés occupent une colonne étroite ; les valeurs passent à la ligne.",
      },
      props: ["items[{key,label,value}]"],
      guidance: {
        purpose: "Show the properties of one thing as label–value pairs.",
        use: ["Record details, settings summaries and metadata in a panel, card or drawer."],
        avoid: [
          "Many records with the same fields: use TableShell.",
          "One headline number: use StatCard.",
          "Raw JSON or log text: use RawPayloadBox.",
        ],
        behavior: [
          "It renders a dl with one div per item, holding a dt for the label and a dd for the value. item.key is only the React key and is not shown.",
          "Each item is its own two-column grid, so a label wider than 120px moves only its own value to the right; the values of different items do not share one column edge.",
          "An empty items array renders an empty list with no message; show your own empty state.",
          "It takes only items, no className or other attributes.",
        ],
      },
      layout: { sizing: "fill", constraint: "Fills its parent's width. In each item the label track is at least 120px and otherwise as wide as the label; the value takes the rest and wraps anywhere. Hairlines separate the items.", implementation: "data-display.css.ts" },
      usage: { element: '<KeyValueList items={[{ key: "owner", label: "Owner", value: "Design ops" }, { key: "updated", label: "Updated", value: "2026-12-01" }]} />' },
      states: ["default", "long-value"],
      render: ({ state, locale }) => {
        const c = demoCopy[locale];
        if (state === "long-value") return <KeyValueList items={[
          { key: "owner", label: c.owner, value: c.owners[0] },
          { key: "callback", label: c.callback, value: "https://hooks.example.com/orders/2026/12/06/delivery-confirmation?signature=4f9c2a7e1b8d3c6a0e5f" },
          { key: "region", label: c.region, value: c.regionValue },
        ]} />;
        return <KeyValueList items={[
          { key: "owner", label: c.owner, value: c.owners[0] },
          { key: "region", label: c.region, value: c.regionValue },
          { key: "updated", label: c.updated, value: "2026-12-01" },
        ]} />;
      },
    },
    StagePipeline: {
      summary: {
        "zh-CN": "治理阶段的表格，列出状态、负责人、支撑引用和下一步动作，下方固定附一条“只负责呈现”的提示。状态取自就绪状态名册，其他状态显示为“未知”。",
        en: "A table of governance stages with state, owner, supporting references and next action, followed by a fixed presentation-only notice. States come from the readiness roster; any other state shows Unknown.",
        ja: "ガバナンスの各段階を状態、担当者、裏付けの参照、次の操作とともに表で示し、その下に「表示専用」の注意を常に表示します。状態は準備状態の名簿から取り、それ以外は「不明」と表示されます。",
        ko: "거버넌스 단계를 상태, 담당자, 근거 참조, 다음 작업과 함께 표로 보여 주고, 그 아래에 '표시 전용' 안내를 항상 붙입니다. 상태는 준비 상태 목록에서 가져오며 그 밖의 상태는 '알 수 없음'으로 표시됩니다.",
        fr: "Un tableau d’étapes de gouvernance avec état, responsable, références d’appui et action suivante, suivi d’un avis fixe « purement présentationnel ». Les états viennent de la liste de préparation ; tout autre état s’affiche « Inconnu ».",
      },
      props: ["stages[{id,label,state,owner,references,nextAction}]", "label", "locale", "density compact|comfortable|dense"],
      guidance: {
        purpose: "Show the stages of a governance process with each stage's readiness state, owner, supporting references and next action.",
        use: ["Review and handoff stages whose state is one of the governance readiness values (the same roster as RecordTable) and whose owner is known."],
        avoid: [
          "Steps of a form or a wizard: use Stepper, which marks the current step; StagePipeline marks none.",
          "Business states outside the roster: they render as Unknown; use TableShell with your own text.",
          "Any other table: use TableShell.",
        ],
        behavior: [
          "It renders a TableShell with five localized columns (stage, state, owner, supporting references, next action), then a warning InlineAlert saying that the pipeline is presentation-only and that state and handoff stay with the owning route. The notice is always shown.",
          "Each stage's state goes through StatusBadge: one of the ten readiness values (ready to not_configured) shows its label, anything else the fail-closed Unknown badge, as in RecordTable.",
          "A stage without nextAction shows No downstream claim in the locale.",
          "The headers, the notice and the default label (Stage pipeline) follow locale or else the page language, which server rendering takes as zh-CN; the state badges are in zh-CN whenever locale is missing. Pass locale.",
          "references render as badges keyed by their text, so keep them unique within a stage. density sets only the gap between the table and the notice.",
        ],
      },
      layout: { sizing: "fill", constraint: "Fills its parent's width: a TableShell with five equal minmax(0, 1fr) columns, then the notice. On a narrow parent the five columns shrink equally and their text wraps, so give it a wide parent or a horizontally scrolling host container.", implementation: "data-display.css.ts" },
      usage: {
        element: '<StagePipeline\n        label="Release stages"\n        locale="en"\n        stages={[{ id: "review", label: "Review", state: { state: "review_required" }, owner: "Design ops", references: ["CHK-12"], nextAction: "Confirm the font licence" }]}\n      />',
      },
      states: ["default", "unknown-state"],
      render: ({ state, locale }) => {
        const c = demoCopy[locale];
        const stages = state === "unknown-state"
          ? [{ id: "handoff", label: c.handoff, state: { state: "in_progress" }, owner: c.owners[1], references: ["CHK-30"], nextAction: c.nextActions[0] }]
          : releaseStages(c);
        // The example cell is narrow: a scrolling host container gives the five columns room.
        return <div className="tcrn-doc-table-wrap"><div style={{ minInlineSize: "36rem" }}>
          <StagePipeline label={c.stages} locale={locale} stages={stages} />
        </div></div>;
      },
    },
    RawPayloadBox: {
      summary: {
        "zh-CN": "原样显示一段预格式化文本，例如 JSON 请求体或日志片段，放在可滚动的框里，可选标签、复制按钮和动作。传入前请先格式化并脱敏。",
        en: "A preformatted text payload, such as a JSON body or a log excerpt, shown verbatim in a scrolling box with an optional label, copy button and actions. Format and redact it before passing it.",
        ja: "JSON の本文やログの抜粋などの整形済みテキストを、スクロールする枠にそのまま表示します。ラベル、コピーボタン、操作は任意です。渡す前に整形と機密情報の除去を済ませます。",
        ko: "JSON 본문이나 로그 발췌 같은 서식 있는 텍스트를 스크롤되는 상자에 그대로 보여 줍니다. 레이블, 복사 버튼, 동작은 선택입니다. 전달하기 전에 서식을 맞추고 민감한 정보를 가립니다.",
        fr: "Un texte préformaté, comme un corps JSON ou un extrait de journal, affiché tel quel dans une boîte défilante, avec libellé, bouton de copie et actions facultatifs. Formatez-le et masquez les données sensibles avant de le transmettre.",
      },
      props: ["payload (string)", "label", "copyable / copyLabel", "maxHeight", "actions"],
      guidance: {
        purpose: "Show a raw text payload exactly as given, such as a request body, an event or a log excerpt, with an optional copy button.",
        use: ["Webhook bodies, API responses, events and log excerpts that a reader may need to inspect or copy."],
        avoid: [
          "Readable properties of a record: use KeyValueList.",
          "A short value with a copy action inside text or a row: use ClipboardCopyButton.",
        ],
        behavior: [
          "The payload string is shown verbatim in a pre element, with no formatting, highlighting or redaction. Pass formatted text (for example JSON.stringify(value, null, 2)) with secrets already removed.",
          "Lines never wrap: the box scrolls horizontally and, with maxHeight (any CSS length), vertically.",
          "A header appears when label, copyable or actions is given; label also names the section (aria-label).",
          "copyable adds a ClipboardCopyButton that copies the whole payload. copyLabel replaces both its visible label (default Copy) and its accessible name (default Copy payload); its copying, copied and failed messages follow the page language.",
        ],
      },
      layout: { sizing: "fill", constraint: "Fills its parent's width and never widens it: lines keep their breaks (white-space: pre) and scroll inside the box. Without maxHeight the box grows with the payload.", implementation: "data-display.css.ts" },
      usage: { element: '<RawPayloadBox label="Webhook body" copyable copyLabel="Copy body" maxHeight="16rem" payload={JSON.stringify({ event: "order.created", order: 1001 }, null, 2)} />' },
      states: ["default", "copyable", "max-height"],
      render: ({ state, locale }) => {
        const c = demoCopy[locale];
        if (state === "copyable") return <RawPayloadBox label={c.body} copyable copyLabel={c.copyBody} payload={webhookBody} />;
        if (state === "max-height") return <RawPayloadBox label={c.log} maxHeight="8rem" payload={importLog} />;
        return <RawPayloadBox payload={webhookBody} />;
      },
    },
  },
} as const satisfies ComponentFamily;
