import { useEffect, useRef, useState } from "react";
import {
  Avatar, Badge, Button, EmptyState, EnvironmentBanner, ErrorState, Icon, InlineAlert, KeyValueList,
  Skeleton, StateSurface, StatusBadge, StatusDot, TableShell, Text, Toast, ToastRegion, useToastQueue,
} from "@tcrn/ui-react/approved";
import type { DocsLocale } from "../approved-source.js";
import type { ComponentFamily } from "./types.js";

// The copy-state values StatusBadge and EnvironmentBanner recognize. Any other value,
// a different letter case included, presents as `unknown`.
const readinessRoster = [
  "ready", "local_only", "fixture_only", "external_proof_needed", "proof_required",
  "review_required", "blocked", "unavailable", "not_claimed", "not_configured",
] as const;

// Sample product copy of the examples, in the five documentation locales.
const en = {
  held: "Held", draft: "Draft", paid: "Paid", overdue: "Overdue", pinned: "Pinned",
  longLabel: "Waiting for the agency’s second signature on the renewal",
  shipped: "Shipped",
  connected: "Connected", standby: "Standby", rateLimited: "Rate limited", disconnected: "Disconnected", live: "Live",
  alertWarning: "Two contracts expire this week. Renew them before Friday.",
  alertNeutral: "Changes are saved as a draft until you publish them.",
  alertPositive: "All invoices for March have been sent.",
  alertDanger: "The payment could not be processed. Check the card details.",
  alertAccent: "New: contracts can now be signed in the app.",
  envLabel: "Staging environment", envStateLabel: "Synthetic data",
  importTitle: "Import finished", importText: "24 records were added to the roster.",
  syncTitle: "Sync paused", syncText: "Changes made offline upload when you resume.",
  lastSync: "Last sync: 2 minutes ago", resume: "Resume sync",
  emptyTitle: "No contracts yet", emptyText: "Contracts you create appear here.", create: "Create contract",
  noResultsTitle: "No matching contracts", noResultsText: "Clear the filters or try another search.", clearFilters: "Clear filters",
  errorTitle: "Contracts did not load", errorText: "Check your connection and try again.", retry: "Try again",
  reference: "Reference: REQ-4821", support: "Contact support",
  toastNeutral: "Draft updated.", toastPositive: "Contract saved.",
  toastWarning: "Saved offline. It syncs when you reconnect.", toastDanger: "The contract could not be saved.",
  dismiss: "Dismiss", showAgain: "Show the message again",
  loadingSummary: "Loading the contract summary…", loadingCustomers: "Loading customers…",
  renewalText: "The agency renews its contract every March. Invoices go out on the first working day of the month, and reminders follow fourteen days after the due date.",
  customers: "Customers", customer: "Customer", contact: "Contact", contractStatus: "Contract", updated: "Updated",
  customerDetails: "Customer details", phone: "Phone", email: "Email", address: "Address",
  skeletonFill: "Parent height 120px", skeletonColumn: "lines={3}",
  person: "Lin Wei", loadAgain: "Load again", srHears: "Screen readers hear:",
  neutralTitle: "Not published yet", positiveTitle: "Invoices sent", warningTitle: "Contracts expiring", dangerTitle: "Payment failed", accentTitle: "Signing in the app",
  neutralAction: "Publish", positiveAction: "View invoices", warningAction: "Renew contracts", dangerAction: "Update card", accentAction: "Learn more",
  longTitle: "The import finished, but 3 rows were skipped because a field had the wrong format and need fixing first",
  longBody: "Rows 12, 57 and 203 have a phone number that is not 11 digits. Request ID req_01HZX8Q7M3K5TQ9V2B6N4W8YJD-import-batch-20261205-142233; the failed rows are listed at https://example.com/imports/req_01HZX8Q7M3K5TQ9V2B6N4W8YJD/errors.csv",
  longAction: "Download failed rows", importAgain: "Import again", narrowContainer: "A 390px container",
  regionLabel: "Notifications", regionDismiss: "Dismiss notification", show: "Show", playSequence: "Play the sequence", clearAll: "Clear all", showLong: "Show a long message",
  seqA: "Customer details saved.", seqB: "12 records synced.", seqC: "10% of the quota is left; renew before the end of the month.",
  seqD: "The November statement is ready.", seqE: "Export failed: the network dropped. Try again.",
  longToast: "3 customers are missing billing details for the November statement, so the other 125 statements were generated first; once the details are complete, regenerate theirs on the Statements page.",
};
const copy: Readonly<Record<DocsLocale, typeof en>> = {
  "zh-CN": {
    held: "已暂缓", draft: "草稿", paid: "已付款", overdue: "已逾期", pinned: "已置顶",
    longLabel: "等待经纪公司在续约合同上补签第二个签名",
    shipped: "已发货",
    connected: "已连接", standby: "待机", rateLimited: "已限流", disconnected: "已断开", live: "直播中",
    alertWarning: "本周有两份合同到期，请在周五前续签。",
    alertNeutral: "发布之前，修改会保存为草稿。",
    alertPositive: "三月的发票已全部发出。",
    alertDanger: "付款未能处理，请检查银行卡信息。",
    alertAccent: "新功能：现在可以在应用内签署合同。",
    envLabel: "预发布环境", envStateLabel: "合成数据",
    importTitle: "导入完成", importText: "已向名册添加 24 条记录。",
    syncTitle: "同步已暂停", syncText: "离线期间的修改会在恢复后上传。",
    lastSync: "上次同步：2 分钟前", resume: "恢复同步",
    emptyTitle: "还没有合同", emptyText: "新建的合同会显示在这里。", create: "新建合同",
    noResultsTitle: "没有匹配的合同", noResultsText: "清除筛选条件，或换个关键词搜索。", clearFilters: "清除筛选",
    errorTitle: "合同未能加载", errorText: "请检查网络连接后重试。", retry: "重试",
    reference: "参考编号：REQ-4821", support: "联系支持",
    toastNeutral: "草稿已更新。", toastPositive: "合同已保存。",
    toastWarning: "已离线保存，重新连接后会同步。", toastDanger: "合同未能保存。",
    dismiss: "关闭", showAgain: "再次显示消息",
    loadingSummary: "正在加载合同摘要…", loadingCustomers: "正在加载客户列表…",
    renewalText: "经纪公司每年三月续签合同。发票在每月第一个工作日发出，逾期十四天后发送提醒。",
    customers: "客户", customer: "客户名称", contact: "联系人", contractStatus: "合同状态", updated: "最近更新",
    customerDetails: "客户详情", phone: "联系电话", email: "邮箱", address: "地址",
    skeletonFill: "父容器高 120px", skeletonColumn: "lines={3}",
    person: "林薇", loadAgain: "重新加载", srHears: "读屏听到：",
    neutralTitle: "尚未发布", positiveTitle: "发票已发出", warningTitle: "合同即将到期", dangerTitle: "付款失败", accentTitle: "应用内签署",
    neutralAction: "发布", positiveAction: "查看发票", warningAction: "续签合同", dangerAction: "更新银行卡", accentAction: "了解详情",
    longTitle: "导入已完成，但有 3 行因字段格式不符被跳过，需要逐条修正后再导入",
    longBody: "第 12、57、203 行的联系电话不是 11 位数字。请求编号 req_01HZX8Q7M3K5TQ9V2B6N4W8YJD-import-batch-20261205-142233，失败明细见 https://example.com/imports/req_01HZX8Q7M3K5TQ9V2B6N4W8YJD/errors.csv",
    longAction: "下载失败明细", importAgain: "重新导入", narrowContainer: "390px 宽的容器",
    regionLabel: "通知", regionDismiss: "关闭通知", show: "显示", playSequence: "播放连续通知", clearAll: "全部清除", showLong: "显示长消息",
    seqA: "已保存客户资料", seqB: "已同步 12 条记录", seqC: "配额剩余 10%，月底前请续费",
    seqD: "已生成 11 月对账单", seqE: "导出失败：网络中断，请重试",
    longToast: "11 月对账单有 3 位客户缺少开票信息，已先生成其余 125 份；补全后可在“对账单”页单独重新生成",
  },
  en,
  ja: {
    held: "保留中", draft: "下書き", paid: "支払済み", overdue: "期限超過", pinned: "ピン留め",
    longLabel: "事務所による更新契約への2人目の署名を待っています",
    shipped: "発送済み",
    connected: "接続済み", standby: "待機中", rateLimited: "レート制限中", disconnected: "切断", live: "ライブ中",
    alertWarning: "今週2件の契約が期限を迎えます。金曜日までに更新してください。",
    alertNeutral: "公開するまで、変更は下書きとして保存されます。",
    alertPositive: "3月分の請求書はすべて送信されました。",
    alertDanger: "支払いを処理できませんでした。カード情報を確認してください。",
    alertAccent: "新機能：アプリ内で契約に署名できるようになりました。",
    envLabel: "ステージング環境", envStateLabel: "合成データ",
    importTitle: "インポート完了", importText: "名簿に 24 件のレコードを追加しました。",
    syncTitle: "同期を一時停止中", syncText: "オフライン中の変更は再開後にアップロードされます。",
    lastSync: "最終同期：2分前", resume: "同期を再開",
    emptyTitle: "契約はまだありません", emptyText: "作成した契約がここに表示されます。", create: "契約を作成",
    noResultsTitle: "一致する契約はありません", noResultsText: "絞り込みを解除するか、別の語で検索してください。", clearFilters: "絞り込みを解除",
    errorTitle: "契約を読み込めませんでした", errorText: "接続を確認して、もう一度お試しください。", retry: "再試行",
    reference: "参照番号：REQ-4821", support: "サポートに連絡",
    toastNeutral: "下書きを更新しました。", toastPositive: "契約を保存しました。",
    toastWarning: "オフラインで保存しました。再接続すると同期されます。", toastDanger: "契約を保存できませんでした。",
    dismiss: "閉じる", showAgain: "メッセージを再表示",
    loadingSummary: "契約の概要を読み込んでいます…", loadingCustomers: "顧客一覧を読み込んでいます…",
    renewalText: "事務所は毎年3月に契約を更新します。請求書は毎月最初の営業日に送られ、期日から14日後に督促が届きます。",
    customers: "顧客", customer: "顧客名", contact: "担当者", contractStatus: "契約状況", updated: "最終更新",
    customerDetails: "顧客の詳細", phone: "電話番号", email: "メール", address: "住所",
    skeletonFill: "親の高さ 120px", skeletonColumn: "lines={3}",
    person: "林 薇", loadAgain: "再読み込み", srHears: "スクリーンリーダーの読み上げ：",
    neutralTitle: "未公開", positiveTitle: "請求書を送信済み", warningTitle: "契約の期限が近づいています", dangerTitle: "支払いに失敗しました", accentTitle: "アプリ内で署名",
    neutralAction: "公開", positiveAction: "請求書を表示", warningAction: "契約を更新", dangerAction: "カードを更新", accentAction: "詳細を見る",
    longTitle: "インポートは完了しましたが、項目の形式が合わない3行をスキップしました。修正してから再度インポートしてください",
    longBody: "12、57、203行目の電話番号が11桁ではありません。リクエストID req_01HZX8Q7M3K5TQ9V2B6N4W8YJD-import-batch-20261205-142233。失敗した行の一覧は https://example.com/imports/req_01HZX8Q7M3K5TQ9V2B6N4W8YJD/errors.csv にあります",
    longAction: "失敗した行をダウンロード", importAgain: "再インポート", narrowContainer: "幅 390px のコンテナ",
    regionLabel: "通知", regionDismiss: "通知を閉じる", show: "表示", playSequence: "連続通知を再生", clearAll: "すべて消去", showLong: "長いメッセージを表示",
    seqA: "顧客情報を保存しました。", seqB: "12件のレコードを同期しました。", seqC: "割り当ての残りは10%です。月末までに更新してください。",
    seqD: "11月の明細書を作成しました。", seqE: "エクスポートに失敗しました。ネットワークが切断されました。もう一度お試しください。",
    longToast: "11月の明細書で3人の顧客の請求先情報が不足しているため、残り125件を先に作成しました。情報がそろったら「明細書」ページで個別に再作成できます。",
  },
  ko: {
    held: "보류", draft: "초안", paid: "결제 완료", overdue: "연체", pinned: "고정됨",
    longLabel: "소속사의 갱신 계약 두 번째 서명을 기다리는 중",
    shipped: "발송됨",
    connected: "연결됨", standby: "대기", rateLimited: "속도 제한됨", disconnected: "연결 끊김", live: "라이브",
    alertWarning: "이번 주에 계약 2건이 만료됩니다. 금요일 전에 갱신하세요.",
    alertNeutral: "게시하기 전까지 변경 사항은 초안으로 저장됩니다.",
    alertPositive: "3월 청구서를 모두 보냈습니다.",
    alertDanger: "결제를 처리하지 못했습니다. 카드 정보를 확인하세요.",
    alertAccent: "새 기능: 이제 앱에서 계약에 서명할 수 있습니다.",
    envLabel: "스테이징 환경", envStateLabel: "합성 데이터",
    importTitle: "가져오기 완료", importText: "명단에 레코드 24건을 추가했습니다.",
    syncTitle: "동기화 일시 중지됨", syncText: "오프라인 중 변경 사항은 다시 시작하면 업로드됩니다.",
    lastSync: "마지막 동기화: 2분 전", resume: "동기화 다시 시작",
    emptyTitle: "아직 계약이 없습니다", emptyText: "만든 계약이 여기에 표시됩니다.", create: "계약 만들기",
    noResultsTitle: "일치하는 계약이 없습니다", noResultsText: "필터를 지우거나 다른 검색어를 사용하세요.", clearFilters: "필터 지우기",
    errorTitle: "계약을 불러오지 못했습니다", errorText: "연결을 확인한 뒤 다시 시도하세요.", retry: "다시 시도",
    reference: "참조 번호: REQ-4821", support: "지원팀에 문의",
    toastNeutral: "초안을 업데이트했습니다.", toastPositive: "계약을 저장했습니다.",
    toastWarning: "오프라인으로 저장했습니다. 다시 연결하면 동기화됩니다.", toastDanger: "계약을 저장하지 못했습니다.",
    dismiss: "닫기", showAgain: "메시지 다시 표시",
    loadingSummary: "계약 요약을 불러오는 중…", loadingCustomers: "고객 목록을 불러오는 중…",
    renewalText: "소속사는 매년 3월에 계약을 갱신합니다. 청구서는 매월 첫 영업일에 발송되며, 기한 14일 뒤에 알림이 갑니다.",
    customers: "고객", customer: "고객명", contact: "담당자", contractStatus: "계약 상태", updated: "최근 업데이트",
    customerDetails: "고객 상세", phone: "전화번호", email: "이메일", address: "주소",
    skeletonFill: "부모 높이 120px", skeletonColumn: "lines={3}",
    person: "린 웨이", loadAgain: "다시 불러오기", srHears: "화면 낭독기가 읽는 내용:",
    neutralTitle: "아직 게시되지 않음", positiveTitle: "청구서 발송됨", warningTitle: "계약 만료 임박", dangerTitle: "결제 실패", accentTitle: "앱에서 서명",
    neutralAction: "게시", positiveAction: "청구서 보기", warningAction: "계약 갱신", dangerAction: "카드 업데이트", accentAction: "자세히 보기",
    longTitle: "가져오기는 끝났지만 필드 형식이 맞지 않는 3개 행을 건너뛰었습니다. 고친 뒤 다시 가져오세요",
    longBody: "12, 57, 203행의 전화번호가 11자리가 아닙니다. 요청 ID req_01HZX8Q7M3K5TQ9V2B6N4W8YJD-import-batch-20261205-142233, 실패한 행 목록은 https://example.com/imports/req_01HZX8Q7M3K5TQ9V2B6N4W8YJD/errors.csv 에 있습니다",
    longAction: "실패한 행 내려받기", importAgain: "다시 가져오기", narrowContainer: "너비 390px 컨테이너",
    regionLabel: "알림", regionDismiss: "알림 닫기", show: "표시", playSequence: "연속 알림 재생", clearAll: "모두 지우기", showLong: "긴 메시지 표시",
    seqA: "고객 정보를 저장했습니다.", seqB: "레코드 12건을 동기화했습니다.", seqC: "할당량이 10% 남았습니다. 월말 전에 갱신하세요.",
    seqD: "11월 명세서를 만들었습니다.", seqE: "내보내기 실패: 네트워크가 끊겼습니다. 다시 시도하세요.",
    longToast: "11월 명세서에서 고객 3명의 청구 정보가 없어 나머지 125건을 먼저 만들었습니다. 정보를 채운 뒤 명세서 페이지에서 따로 다시 만들 수 있습니다.",
  },
  fr: {
    held: "En attente", draft: "Brouillon", paid: "Payé", overdue: "En retard", pinned: "Épinglé",
    longLabel: "En attente de la seconde signature de l’agence sur le renouvellement",
    shipped: "Expédié",
    connected: "Connecté", standby: "En veille", rateLimited: "Débit limité", disconnected: "Déconnecté", live: "En direct",
    alertWarning: "Deux contrats expirent cette semaine. Renouvelez-les avant vendredi.",
    alertNeutral: "Les modifications restent en brouillon jusqu’à leur publication.",
    alertPositive: "Toutes les factures de mars ont été envoyées.",
    alertDanger: "Le paiement n’a pas pu être traité. Vérifiez les informations de la carte.",
    alertAccent: "Nouveau : les contrats peuvent désormais être signés dans l’application.",
    envLabel: "Environnement de préproduction", envStateLabel: "Données synthétiques",
    importTitle: "Import terminé", importText: "24 enregistrements ont été ajoutés à la liste.",
    syncTitle: "Synchronisation en pause", syncText: "Les modifications hors ligne seront envoyées à la reprise.",
    lastSync: "Dernière synchronisation : il y a 2 minutes", resume: "Reprendre",
    emptyTitle: "Aucun contrat", emptyText: "Les contrats créés s’affichent ici.", create: "Créer un contrat",
    noResultsTitle: "Aucun résultat", noResultsText: "Effacez les filtres ou essayez une autre recherche.", clearFilters: "Effacer les filtres",
    errorTitle: "Échec du chargement", errorText: "Vérifiez la connexion, puis réessayez.", retry: "Réessayer",
    reference: "Référence : REQ-4821", support: "Contacter l’assistance",
    toastNeutral: "Brouillon mis à jour.", toastPositive: "Contrat enregistré.",
    toastWarning: "Enregistré hors ligne. La synchronisation reprendra à la reconnexion.", toastDanger: "Le contrat n’a pas pu être enregistré.",
    dismiss: "Fermer", showAgain: "Afficher à nouveau le message",
    loadingSummary: "Chargement du résumé du contrat…", loadingCustomers: "Chargement des clients…",
    renewalText: "L’agence renouvelle son contrat chaque année en mars. Les factures partent le premier jour ouvré du mois, et les relances suivent quatorze jours après l’échéance.",
    customers: "Clients", customer: "Client", contact: "Contact", contractStatus: "Contrat", updated: "Mise à jour",
    customerDetails: "Fiche client", phone: "Téléphone", email: "E-mail", address: "Adresse",
    skeletonFill: "Hauteur du parent 120px", skeletonColumn: "lines={3}",
    person: "Lin Wei", loadAgain: "Recharger", srHears: "Les lecteurs d’écran entendent :",
    neutralTitle: "Pas encore publié", positiveTitle: "Factures envoyées", warningTitle: "Contrats bientôt échus", dangerTitle: "Échec du paiement", accentTitle: "Signature dans l’application",
    neutralAction: "Publier", positiveAction: "Voir les factures", warningAction: "Renouveler", dangerAction: "Mettre à jour la carte", accentAction: "En savoir plus",
    longTitle: "L’import est terminé, mais 3 lignes ont été ignorées car un champ n’avait pas le bon format ; corrigez-les avant de les importer à nouveau",
    longBody: "Les lignes 12, 57 et 203 ont un numéro de téléphone qui ne compte pas 11 chiffres. Identifiant de requête req_01HZX8Q7M3K5TQ9V2B6N4W8YJD-import-batch-20261205-142233 ; les lignes en échec sont listées sur https://example.com/imports/req_01HZX8Q7M3K5TQ9V2B6N4W8YJD/errors.csv",
    longAction: "Télécharger les lignes en échec", importAgain: "Importer à nouveau", narrowContainer: "Un conteneur de 390px",
    regionLabel: "Notifications", regionDismiss: "Fermer la notification", show: "Afficher", playSequence: "Lancer la séquence", clearAll: "Tout effacer", showLong: "Afficher un long message",
    seqA: "Fiche client enregistrée.", seqB: "12 enregistrements synchronisés.", seqC: "Il reste 10 % du quota ; renouvelez-le avant la fin du mois.",
    seqD: "Le relevé de novembre est prêt.", seqE: "Échec de l’export : le réseau a été coupé. Réessayez.",
    longToast: "Il manque les coordonnées de facturation de 3 clients pour le relevé de novembre : les 125 autres relevés ont été générés d’abord ; une fois les coordonnées complètes, régénérez les leurs depuis la page Relevés.",
  },
};

// Each tone with the message only, a title, an action, and both.
const alertTones = ["neutral", "positive", "warning", "danger", "accent"] as const;
const alertMessages = { neutral: "alertNeutral", positive: "alertPositive", warning: "alertWarning", danger: "alertDanger", accent: "alertAccent" } as const;
function AlertTones({ locale }: { locale: DocsLocale }) {
  const c = copy[locale];
  return <div className="tcrn-doc-section">
    {alertTones.map(tone => {
      const message = c[alertMessages[tone]], title = c[`${tone}Title`], action = <Button size="sm">{c[`${tone}Action`]}</Button>;
      return <div className="tcrn-doc-section" key={tone}>
        <code className="tcrn-doc-code">{tone}</code>
        <InlineAlert tone={tone}>{message}</InlineAlert>
        <InlineAlert tone={tone} title={title}>{message}</InlineAlert>
        <InlineAlert tone={tone} actions={action}>{message}</InlineAlert>
        <InlineAlert tone={tone} title={title} actions={action}>{message}</InlineAlert>
      </div>;
    })}
  </div>;
}

// The loading region carries aria-busy; the action that mounts the skeleton anew stays outside it.
// Each new mount writes the label into its status again, so it is announced again.
function SkeletonLoadingRegion({ locale }: { locale: DocsLocale }) {
  const c = copy[locale];
  const [run, setRun] = useState(0);
  return <div className="tcrn-doc-section">
    <section aria-busy="true" aria-label={c.customers}>
      <Skeleton key={run} variant="text" lines={3} label={c.loadingCustomers} />
    </section>
    <Text size="meta">{c.srHears} {c.loadingCustomers}</Text>
    <div className="tcrn-doc-row"><Button size="sm" onClick={() => setRun(value => value + 1)}>{c.loadAgain}</Button></div>
  </div>;
}

// One queue and one region per example, fed by its buttons. "sequence" plays the design draft's
// timeline: A, B and C fill the three places, D waits, E (danger) appears at once.
const toastMessages = { neutral: "toastNeutral", positive: "toastPositive", warning: "toastWarning", danger: "toastDanger" } as const;
function ToastRegionDemo({ state, locale }: { state: string; locale: DocsLocale }) {
  const c = copy[locale];
  const toasts = useToastQueue();
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const play = () => {
    toasts.clear();
    timers.current.forEach(clearTimeout);
    const steps = [
      [0, { tone: "positive", message: c.seqA }], [1500, { tone: "neutral", message: c.seqB }], [3000, { tone: "warning", message: c.seqC }],
      [3500, { tone: "neutral", message: c.seqD }], [4000, { id: "export", tone: "danger", message: c.seqE }],
    ] as const;
    timers.current = steps.map(([ms, toast]) => setTimeout(() => toasts.show(toast), ms));
  };
  return <div className="tcrn-doc-row">
    {state === "sequence" ? <Button size="sm" onClick={play}>{c.playSequence}</Button>
      : state === "long-message" ? <Button size="sm" onClick={() => { toasts.show({ tone: "warning", message: c.longToast }); toasts.show({ id: "export", tone: "danger", message: c.seqE }); }}>{c.showLong}</Button>
      : (["neutral", "positive", "warning", "danger"] as const).map(tone => <Button key={tone} size="sm" onClick={() => toasts.show({ tone, message: c[toastMessages[tone]] })}>{`${c.show} ${tone}`}</Button>)}
    <Button size="sm" variant="quiet" onClick={() => { timers.current.forEach(clearTimeout); toasts.clear(); }}>{c.clearAll}</Button>
    <ToastRegion queue={toasts} label={c.regionLabel} dismissLabel={c.regionDismiss} />
  </div>;
}

// The dismiss control only calls onDismiss; the product removes the toast, as here.
function DismissibleToast({ locale }: { locale: DocsLocale }) {
  const c = copy[locale];
  const [open, setOpen] = useState(true);
  return open
    ? <Toast tone="positive" dismissLabel={c.dismiss} onDismiss={() => setOpen(false)}>{c.toastPositive}</Toast>
    : <Button size="sm" onClick={() => setOpen(true)}>{c.showAgain}</Button>;
}

/**
 * Adopted feedback components. Each member takes the same template fields as a
 * formal component (see ComponentTemplate): summary, props, guidance, layout,
 * usage, states and render. A field left out stays listed in the shard's
 * template.missing and is not shown on the portal contract page.
 */
export const feedback = {
  id: "feedback",
  group: "Feedback",
  source: "apps/storybook/src/families/feedback.tsx",
  specimen: "apps/storybook/src/voxward-batch3.stories.tsx",
  required: ["pattern/batch3-components-and-shell"],
  optional: ["pattern/seasonal-halloween-theme"],
  adopted: {
    Badge: {
      summary: {
        "zh-CN": "以语气色标出记录类别或业务状态的简短静态标签。宽度由文字决定，单行显示，完整文字保留在 title 中。治理就绪状态用 StatusBadge。",
        en: "A short static label in a tone color for a record’s category or business state. Its text sets the width; it stays on one line and keeps the full text in title. Use StatusBadge for governance readiness states.",
        ja: "レコードの分類や業務上の状態をトーン色で示す短い静的ラベルです。幅は文字で決まり、1行で表示し、全文を title に保持します。ガバナンスの準備状態には StatusBadge を使います。",
        ko: "레코드의 분류나 업무 상태를 톤 색으로 표시하는 짧은 정적 레이블입니다. 너비는 글자로 정해지며 한 줄로 표시하고 전체 글자를 title에 유지합니다. 거버넌스 준비 상태에는 StatusBadge를 씁니다.",
        fr: "Étiquette statique courte, teintée, pour la catégorie ou l’état métier d’un enregistrement. Le texte fixe la largeur, tient sur une ligne et reste entier dans title. Pour un état de préparation de gouvernance, employer StatusBadge.",
      },
      props: ["children", "tone neutral|positive|warning|danger|accent", "title / aria-label (default: text children)", "className=\"tcrn-badge--wrap\""],
      guidance: {
        purpose: "Label a record’s category or a short business state in one to three words.",
        use: [
          "Categories, plans and short business states (Draft, Paid, Overdue) in a table cell, card header or list row.",
          "A free-form, user-named label: add className=\"tcrn-badge--wrap\" so it wraps instead of ending in an ellipsis.",
        ],
        avoid: [
          "Governance readiness states (ready, review_required, blocked and the rest of the copy-state roster): use StatusBadge, which localizes them.",
          "Live or connection status in a dense list: use StatusDot.",
          "Actions or filters: Badge is not interactive; use Button or FilterChip.",
          "Sentences: use InlineAlert or Text.",
        ],
        behavior: [
          "tone changes only the colors; the text must carry the meaning.",
          "With string or number children, Badge copies the text into title and aria-label unless you pass them; with element children it sets neither, so pass title and aria-label yourself.",
          "The label does not wrap by default: at the parent’s width it ends in an ellipsis and the full text stays in title.",
        ],
      },
      layout: { sizing: "content", constraint: "Text and token insets (2px block, 8px inline) set the width, capped at the parent’s width; the label stays on one line and ends in an ellipsis. className=\"tcrn-badge--wrap\" lets it wrap. A stretching grid or column flex parent widens the pill: put it in a row or align it to start.", implementation: "feedback.css.ts" },
      usage: { element: '<Badge tone="warning">Held</Badge>', alignStart: true },
      states: ["default", "tones", "long-label"],
      render: ({ state, locale }) => {
        const c = copy[locale];
        if (state === "tones") return <div className="tcrn-doc-row">
          <Badge tone="neutral">{c.draft}</Badge>
          <Badge tone="positive">{c.paid}</Badge>
          <Badge tone="warning">{c.held}</Badge>
          <Badge tone="danger">{c.overdue}</Badge>
          <Badge tone="accent">{c.pinned}</Badge>
        </div>;
        // A 12rem parent: the default label ends in an ellipsis, the wrap modifier wraps.
        if (state === "long-label") return <div className="tcrn-doc-section" style={{ maxInlineSize: "12rem" }}>
          <div className="tcrn-doc-row"><Badge tone="warning">{c.longLabel}</Badge></div>
          <div className="tcrn-doc-row"><Badge tone="warning" className="tcrn-badge--wrap">{c.longLabel}</Badge></div>
        </div>;
        return <div className="tcrn-doc-row"><Badge tone="warning">{c.held}</Badge></div>;
      },
    },
    StatusBadge: {
      summary: {
        "zh-CN": "只用于治理就绪状态：按状态显示本地化标签和语气色。只认名册里的十个取值，其他值一律显示“未知”。通用业务状态用 Badge 或 StatusDot。",
        en: "For governance readiness states only: shows one state with its localized label and tone. Only the ten roster values are recognized; any other value shows Unknown. Use Badge or StatusDot for business states.",
        ja: "ガバナンスの準備状態専用です。状態を1つ、ローカライズされたラベルとトーンで表示します。名簿の10値以外はすべて「不明」になります。業務上の状態には Badge か StatusDot を使います。",
        ko: "거버넌스 준비 상태 전용입니다. 상태 하나를 현지화된 레이블과 톤으로 표시합니다. 명단의 10개 값만 인식하며 그 밖의 값은 모두 '알 수 없음'으로 표시됩니다. 업무 상태에는 Badge 또는 StatusDot을 씁니다.",
        fr: "Réservé aux états de préparation de gouvernance : affiche un état avec son libellé localisé et sa teinte. Seules les dix valeurs du registre sont reconnues ; toute autre valeur affiche Inconnu. Pour un état métier, employer Badge ou StatusDot.",
      },
      props: ["state { state, label? }", "locale zh-CN|en|ja|ko|fr (default zh-CN)"],
      guidance: {
        purpose: "Show one governance readiness state of a record (how far its proof, review or configuration has progressed) as a localized, tone-coded badge.",
        use: [
          "A record’s governance readiness in a table cell, card or panel header: pass { state } with one of ready, local_only, fixture_only, external_proof_needed, proof_required, review_required, blocked, unavailable, not_claimed or not_configured.",
          "Product wording for one of those states: pass { state, label }; the tone still follows the state.",
        ],
        avoid: [
          "General business states such as paid, shipped or trial: use Badge with your own text and tone, or StatusDot for a live status.",
          "Values outside the roster: they are not mapped and render as unknown.",
        ],
        behavior: [
          "Only the ten roster values are recognized, compared exactly after trimming spaces: Ready or READY is not ready. Any other value, a missing or empty one included, renders the unknown state: data-state=\"unknown\", the neutral tone and the Unknown label of @tcrn/ui-copy-state in the badge's locale.",
          "The tone follows the state and cannot be set: ready is positive; external_proof_needed, proof_required and review_required are warning; blocked is danger; the others and unknown are neutral.",
          "A label is shown only when it is not empty and contains no phrase from forbiddenPositiveClaims and no snake_case value; otherwise the localized label of the state is shown. A safe label is kept for an unknown state too, so { state: \"shipped\", label: \"Shipped\" } shows Shipped in the neutral tone with data-state=\"unknown\": use Badge for such states.",
          "children are ignored; title and aria-label are set to the shown label.",
          "locale picks the label language: a region or script tag resolves to its language (en-US is en), and an omitted or unsupported locale gives zh-CN, so pass locale on pages that are not in Simplified Chinese.",
          "evidenceScope in the state object is accepted and not read.",
        ],
      },
      layout: { sizing: "content", constraint: "The Badge pill: the localized label and token insets set the width, capped at the parent’s width; one line, an ellipsis, and the full label in title. Labels differ in length between locales, so leave room. Align it to start in a stretching parent.", implementation: "feedback.css.ts" },
      usage: { element: '<StatusBadge state={{ state: "review_required" }} locale="en" />', alignStart: true },
      states: ["default", "roster", "out-of-roster"],
      render: ({ state, locale }) => {
        const c = copy[locale];
        if (state === "roster") return <div className="tcrn-doc-section">
          {[...readinessRoster, "unknown"].map(value => <div className="tcrn-doc-row" key={value}>
            <code className="tcrn-doc-code">{value}</code>
            <StatusBadge state={{ state: value }} locale={locale} />
          </div>)}
        </div>;
        // Values outside the roster: an unknown name, another letter case, and an unknown name with a safe label.
        if (state === "out-of-roster") return <div className="tcrn-doc-section">
          {[{ state: "shipped" }, { state: "Ready" }, { state: "shipped", label: c.shipped }].map(input => <div className="tcrn-doc-row" key={`${input.state}-${input.label ?? ""}`}>
            <code className="tcrn-doc-code">{`state: "${input.state}"${input.label ? `, label: "${input.label}"` : ""}`}</code>
            <StatusBadge state={input} locale={locale} />
          </div>)}
        </div>;
        return <div className="tcrn-doc-row"><StatusBadge state={{ state: "review_required" }} locale={locale} /></div>;
      },
    },
    StatusDot: {
      summary: {
        "zh-CN": "6px 语气色圆点加可选标签，用于密集列表中的实时或紧凑状态。没有标签和无障碍名称时圆点只作装饰；圆点表意时须给可见标签。",
        en: "A 6px tone dot with an optional label for live or compact status in dense lists. Without a label or accessible name the dot is decorative; give it a visible label whenever it carries meaning.",
        ja: "6px のトーン色ドットと任意のラベルで、密なリストのリアルタイムまたは簡潔な状態を示します。ラベルもアクセシブルな名前もなければ装飾扱いです。意味を持つ場合は表示ラベルを付けます。",
        ko: "6px 톤 점과 선택 레이블로 밀집된 목록의 실시간 또는 간결한 상태를 표시합니다. 레이블과 접근 가능한 이름이 없으면 점은 장식입니다. 의미를 전달할 때는 보이는 레이블을 붙입니다.",
        fr: "Point teinté de 6 px avec libellé facultatif, pour un état en direct ou compact dans une liste dense. Sans libellé ni nom accessible, le point est décoratif ; lui donner un libellé visible dès qu’il porte un sens.",
      },
      props: ["tone neutral|positive|warning|danger|accent", "label", "aria-label / aria-labelledby"],
      guidance: {
        purpose: "Mark a live or compact status with a colored dot and, normally, a short visible label.",
        use: [
          "Connection, presence or processing status in table rows, lists and toolbars where a filled pill would be too heavy.",
          "A decorative dot beside text that already states the status: omit label, aria-label and aria-labelledby.",
        ],
        avoid: [
          "Categories or business states that need a filled label: use Badge.",
          "Governance readiness states: use StatusBadge.",
          "Color as the only signal: give the dot a label when nothing else on screen says the status.",
        ],
        behavior: [
          "With a label, the dot itself is aria-hidden and the label text is read. Without label, aria-label and aria-labelledby, the whole indicator is aria-hidden.",
          "aria-label without a visible label puts the name on a plain span with no role; a visible label is the dependable way to convey the status.",
          "tone sets the dot and label color; accent is available beside the four status tones.",
        ],
      },
      layout: { sizing: "content", constraint: "A 6px dot, a 6px gap and the label at content width. The label stays on one line and ends in an ellipsis only when a flex or grid parent shrinks the indicator; it has no width cap of its own. The dot never resizes.", implementation: "feedback.css.ts" },
      usage: { element: '<StatusDot tone="positive" label="Connected" />', alignStart: true },
      states: ["default", "tones"],
      render: ({ state, locale }) => {
        const c = copy[locale];
        if (state === "tones") return <div className="tcrn-doc-row">
          <StatusDot tone="neutral" label={c.standby} />
          <StatusDot tone="positive" label={c.connected} />
          <StatusDot tone="warning" label={c.rateLimited} />
          <StatusDot tone="danger" label={c.disconnected} />
          <StatusDot tone="accent" label={c.live} />
        </div>;
        return <div className="tcrn-doc-row"><StatusDot tone="positive" label={c.connected} /></div>;
      },
    },
    InlineAlert: {
      summary: {
        "zh-CN": "放在页面流中、说明当前任务的提示框，不会自行消失。宽度填满父级；可带 title 标题和 actions 操作，操作在文字右侧，空间不够时换到下方。danger 以 alert 播报，其余语气以礼貌的 status 播报。",
        en: "A message box in the page flow about the task at hand; it stays until the page removes it. It fills its parent and can carry a title and actions, which sit right of the text and move under it when space runs out. danger is announced as an alert, every other tone as a polite status.",
        ja: "ページの流れの中で現在の作業について伝えるメッセージ枠で、自動では消えません。親の幅いっぱいに広がり、title で見出し、actions で操作を付けられます。操作は文字の右に置かれ、幅が足りないと下に回ります。danger は alert、その他のトーンは控えめな status として読み上げられます。",
        ko: "페이지 흐름 안에서 현재 작업에 관해 알리는 메시지 상자이며 스스로 사라지지 않습니다. 부모 너비를 채우고 title로 제목, actions로 동작을 붙일 수 있습니다. 동작은 글자 오른쪽에 있다가 공간이 모자라면 아래로 내려갑니다. danger는 alert로, 다른 톤은 정중한 status로 읽힙니다.",
        fr: "Encadré de message dans le flux de la page, à propos de la tâche en cours ; il reste jusqu’à ce que la page le retire. Il occupe la largeur du parent et peut porter un titre (title) et des actions (actions), placées à droite du texte et renvoyées dessous quand la place manque. danger est annoncé comme alerte, les autres teintes comme statut poli.",
      },
      props: ["children", "tone neutral|positive|warning|danger|accent", "title", "actions", "role (default by tone)"],
      guidance: {
        purpose: "Tell the reader something about the current page or task, in the content flow next to what it concerns, with a short title and one or two actions when the message needs them.",
        use: [
          "Validation summaries, permission notices and warnings above a form, table or section.",
          "Confirmation of a completed step that should stay visible on the page.",
          "A message the reader can act on, such as a failed save with Retry or a quota warning with Upgrade plan: pass title and actions instead of wrapping InlineAlert in a layout of your own.",
        ],
        avoid: [
          "Short notices about an action that just finished and should not take space in the layout: use Toast.",
          "A region with nothing to show or a region that failed: use EmptyState or ErrorState.",
          "The environment the user is working in: use EnvironmentBanner.",
          "A single field’s error: use that field’s own error state.",
          "Confirming a destructive or irreversible action: use InlineConfirmBar or ConfirmActionDialog.",
          "More than two actions, an icon or a close button: InlineAlert has no icon and no dismiss control; keep one or two actions.",
        ],
        behavior: [
          "tone=\"danger\" renders role=\"alert\", which screen readers announce at once; every other tone renders role=\"status\", announced politely. A role prop replaces the default.",
          "title renders a visible title above the message, in the alert's tone at 600 weight, as a p: it is not a heading and does not enter the document outline, so pass inline content. It replaces the native tooltip attribute, which InlineAlert no longer takes.",
          "With title or actions the message renders in a div under the title, and the actions sit right of the content, centred on it, 12px from it and 8px apart; once the content would be narrower than 240px they move under it, aligned to the start, 8px below (the InlineConfirmBar rule).",
          "Without title and actions the alert renders exactly as before: children are laid out in one row (flex, top-aligned, 8px gap), so wrap several blocks of text in one element.",
          "The title, message and actions are inside the one live region: do not wrap InlineAlert in another role=\"status\" or role=\"alert\". The actions take part in the Tab order in DOM order; the alert does not move focus when it appears.",
          "Long unbroken strings, such as request ids and URLs, wrap anywhere instead of overflowing.",
        ],
      },
      layout: { sizing: "fill", constraint: "Fills its parent’s width with token insets (8px block, 12px inline); text wraps, unbroken strings too. Actions stay right of the content until the content would be narrower than 240px, then wrap under it. The parent supplies the width and places it next to the content it concerns.", implementation: "feedback.css.ts" },
      usage: {
        imports: ["Button"],
        parameters: "{ onRenew }: { onRenew: () => void }",
        element: '<InlineAlert tone="warning" title="Contracts expiring" actions={<Button size="sm" onClick={onRenew}>Renew contracts</Button>}>Two contracts expire this week. Renew them before Friday.</InlineAlert>',
      },
      states: ["default", "with-title", "with-actions", "title-and-actions", "long-text", "tones"],
      render: ({ state, locale }) => {
        const c = copy[locale];
        const renew = <Button size="sm">{c.warningAction}</Button>;
        if (state === "with-title") return <InlineAlert tone="warning" title={c.warningTitle}>{c.alertWarning}</InlineAlert>;
        if (state === "with-actions") return <InlineAlert tone="warning" actions={renew}>{c.alertWarning}</InlineAlert>;
        if (state === "title-and-actions") return <InlineAlert tone="warning" title={c.warningTitle} actions={renew}>{c.alertWarning}</InlineAlert>;
        // Wide, the actions stay on the right; in a 390px container they move under the text.
        if (state === "long-text") {
          const long = <InlineAlert tone="warning" title={c.longTitle} actions={<><Button size="sm">{c.longAction}</Button><Button size="sm">{c.importAgain}</Button></>}>{c.longBody}</InlineAlert>;
          return <div className="tcrn-doc-section">
            {long}
            <Text size="meta">{c.narrowContainer}</Text>
            <div style={{ maxInlineSize: "390px" }}>{long}</div>
            <InlineAlert tone="warning">{c.longBody}</InlineAlert>
          </div>;
        }
        if (state === "tones") return <AlertTones locale={locale} />;
        return <InlineAlert tone="warning">{c.alertWarning}</InlineAlert>;
      },
    },
    EnvironmentBanner: {
      summary: {
        "zh-CN": "整行横条，写明当前环境并显示其状态文案，例如页面上方或 ProductShell 顶部横幅里的预发布、沙箱提示。状态文字的语言由 locale 决定。",
        en: "A full-width strip that names the environment and shows its copy-state label, such as a staging or sandbox notice above the page or in the ProductShell top banner. locale sets the language of the state text.",
        ja: "環境名とその状態ラベルを示す全幅の帯です。ページ上部や ProductShell のトップバナーで、ステージングやサンドボックスを知らせます。状態の文言の言語は locale で決まります。",
        ko: "환경 이름과 상태 레이블을 보여 주는 전체 너비 띠입니다. 페이지 위나 ProductShell 상단 배너에서 스테이징·샌드박스를 알립니다. 상태 글자의 언어는 locale로 정합니다.",
        fr: "Bandeau pleine largeur qui nomme l’environnement et affiche son libellé d’état, par exemple pour la préproduction ou un environnement de test, au-dessus de la page ou dans la bannière de ProductShell. locale règle la langue du texte d’état.",
      },
      props: ["label (string)", "state { state, label? } (default local_only)", "tone neutral|positive|warning|danger|accent", "locale"],
      guidance: {
        purpose: "Name the environment the user is working in (staging, sandbox, replay) for as long as they are in it.",
        use: [
          "A persistent notice at the top of a page, or in ProductShell’s topBanner slot, for any environment that is not production.",
        ],
        avoid: [
          "Messages about the current task: use InlineAlert.",
          "Transient confirmations: use Toast.",
          "The readiness of an individual record: use StatusBadge.",
        ],
        behavior: [
          "label is shown in bold at the start; the end always shows the copy-state label of state (default { state: \"local_only\" }), or state.label when it is safe.",
          "state uses the StatusBadge roster: a value outside it shows the localized Unknown label.",
          "tone replaces the state’s tone (local_only is neutral); accent is allowed.",
          "locale sets the language of the state text; omitted, it is zh-CN. label is your own text and is not translated.",
          "It renders role=\"status\" by default; a role prop replaces it.",
        ],
      },
      layout: { sizing: "fill", constraint: "Fills its parent’s width with token insets (8px block, 12px inline); the label sits at the start and the state text at the end, wrapping onto two lines when narrow. In ProductShell’s topBanner slot the shell supplies the width and edges.", implementation: "feedback.css.ts" },
      usage: { element: '<EnvironmentBanner label="Staging environment" state={{ state: "fixture_only" }} tone="warning" locale="en" />' },
      states: ["default", "custom-label"],
      render: ({ state, locale }) => {
        const c = copy[locale];
        if (state === "custom-label") return <EnvironmentBanner label={c.envLabel} state={{ state: "fixture_only", label: c.envStateLabel }} tone="warning" locale={locale} />;
        return <EnvironmentBanner label={c.envLabel} locale={locale} />;
      },
    },
    StateSurface: {
      summary: {
        "zh-CN": "表示某个区域状态的面板：单行标题，可选说明、图标、附加内容和操作。宽度填满父级。无数据与失败分别用其预设 EmptyState 和 ErrorState。",
        en: "A panel for the state of a region: a one-line title with an optional description, icon, extra content and actions. It fills its parent. EmptyState and ErrorState are its presets for no data and failures.",
        ja: "領域の状態を示すパネルです。1行の見出しに、任意で説明・アイコン・追加内容・操作を付けます。親の幅いっぱいに広がります。データなしと失敗にはプリセットの EmptyState と ErrorState を使います。",
        ko: "영역의 상태를 나타내는 패널입니다. 한 줄 제목에 선택적으로 설명, 아이콘, 추가 내용과 동작을 둡니다. 부모 너비를 채웁니다. 데이터 없음과 실패에는 프리셋 EmptyState와 ErrorState를 씁니다.",
        fr: "Panneau qui décrit l’état d’une zone : un titre sur une ligne et, au besoin, une description, une icône, du contenu et des actions. Il occupe la largeur du parent. EmptyState et ErrorState sont ses préréglages pour l’absence de données et les échecs.",
      },
      props: ["title", "description", "icon", "action", "children", "tone neutral|positive|warning|danger|accent", "headingLevel 2|3|4"],
      guidance: {
        purpose: "Describe the state of a region (a panel, list or page section) in place of, or above, its content.",
        use: [
          "Outcomes such as a finished import or a paused sync, with a title, a short description and an optional action.",
          "A custom state that EmptyState and ErrorState do not cover.",
        ],
        avoid: [
          "No data: use EmptyState. Failures: use ErrorState.",
          "Messages that accompany content rather than replace it: use InlineAlert.",
          "Transient feedback: use Toast.",
        ],
        behavior: [
          "title renders as a Heading at headingLevel (2, 3 or 4, default 3), which sets both the element and its size; it stays on one line and carries its text as a tooltip, so keep it short.",
          "description renders inside a paragraph (Text): pass inline text. children render after the description, and action after them in a wrapping row.",
          "icon is wrapped in an aria-hidden element and must not carry meaning on its own.",
          "It renders a section without a live region and is not announced when it appears.",
        ],
      },
      layout: { sizing: "fill", constraint: "Fills its parent’s width with 16px insets and the panel radius; icon, title, description, children and actions stack with an 8px gap at their own width, aligned to the start. The parent supplies the width.", implementation: "feedback.css.ts" },
      usage: { element: '<StateSurface tone="positive" title="Import finished" description="24 records were added to the roster." />' },
      states: ["default", "with-action"],
      render: ({ state, locale }) => {
        const c = copy[locale];
        if (state === "with-action") return <StateSurface icon={<Icon name="database" />} title={c.syncTitle} description={c.syncText}
          action={<Button size="sm">{c.resume}</Button>}>
          <Text size="meta">{c.lastSync}</Text>
        </StateSurface>;
        return <StateSurface tone="positive" title={c.importTitle} description={c.importText} />;
      },
    },
    EmptyState: {
      summary: {
        "zh-CN": "区域暂无内容时使用的 StateSurface 预设：说明为何为空并给出下一步。默认中性语气。数据加载完成后才显示。",
        en: "The StateSurface preset for a region with nothing to show: say why it is empty and offer the next step. Neutral tone by default. Show it only after the data has loaded.",
        ja: "表示する内容がない領域向けの StateSurface プリセットです。空の理由と次の操作を示します。既定はニュートラルなトーンです。データの読み込み後にだけ表示します。",
        ko: "보여 줄 내용이 없는 영역을 위한 StateSurface 프리셋입니다. 비어 있는 이유와 다음 단계를 알려 줍니다. 기본 톤은 중립입니다. 데이터를 불러온 뒤에만 표시합니다.",
        fr: "Préréglage de StateSurface pour une zone sans contenu à afficher : dire pourquoi elle est vide et proposer l’étape suivante. Teinte neutre par défaut. L’afficher seulement après le chargement des données.",
      },
      props: ["title", "description", "icon", "action", "children", "tone (default neutral)", "headingLevel 2|3|4"],
      guidance: {
        purpose: "Take the place of a list, table or panel that has nothing to show, and say what to do next.",
        use: [
          "First use, before any record exists, with an action that creates one.",
          "A search or filter with no results, with an action that clears it.",
        ],
        avoid: [
          "Loading: show it only once the data has arrived and is empty.",
          "Failures: use ErrorState.",
        ],
        behavior: [
          "It is StateSurface with tone defaulting to neutral and data-state-surface-kind=\"empty\"; every StateSurface prop and behavior applies.",
        ],
      },
      layout: { sizing: "fill", constraint: "The StateSurface layout: fills its parent’s width; contents stack at their own width. Put it where the empty list or table would be.", implementation: "feedback.css.ts" },
      usage: {
        imports: ["Button"],
        parameters: "{ onClearFilters }: { onClearFilters: () => void }",
        element: '<EmptyState title="No matching contracts" description="Clear the filters or try another search." action={<Button size="sm" onClick={onClearFilters}>Clear filters</Button>} />',
      },
      states: ["default", "no-results"],
      render: ({ state, locale }) => {
        const c = copy[locale];
        if (state === "no-results") return <EmptyState icon={<Icon name="search" />} title={c.noResultsTitle} description={c.noResultsText}
          action={<Button size="sm">{c.clearFilters}</Button>} />;
        return <EmptyState title={c.emptyTitle} description={c.emptyText} action={<Button size="sm">{c.create}</Button>} />;
      },
    },
    ErrorState: {
      summary: {
        "zh-CN": "区域加载或更新失败时使用的 StateSurface 预设：说明什么失败了并给出恢复操作。默认 danger 语气。它不会被读屏播报，也不捕获渲染错误。",
        en: "The StateSurface preset for a region that failed: name what failed and offer a recovery action. Danger tone by default. It is not announced and does not catch render errors.",
        ja: "読み込みや更新に失敗した領域向けの StateSurface プリセットです。何が失敗したかを示し、復旧の操作を用意します。既定は danger トーンです。読み上げ通知はされず、描画エラーも捕捉しません。",
        ko: "불러오기나 업데이트에 실패한 영역을 위한 StateSurface 프리셋입니다. 무엇이 실패했는지 밝히고 복구 동작을 제공합니다. 기본 톤은 danger입니다. 알림으로 읽히지 않으며 렌더링 오류를 잡지 않습니다.",
        fr: "Préréglage de StateSurface pour une zone dont le chargement ou la mise à jour a échoué : nommer l’échec et proposer une action de reprise. Teinte danger par défaut. Il n’est pas annoncé et n’intercepte pas les erreurs de rendu.",
      },
      props: ["title", "description", "icon", "action", "children", "tone (default danger)", "headingLevel 2|3|4"],
      guidance: {
        purpose: "Take the place of a region whose content failed to load or update, say what failed and offer a way to recover.",
        use: [
          "A panel, list or page section whose data request failed, with a retry action.",
        ],
        avoid: [
          "Validation of a form or of one of its fields: use the field’s error state or InlineAlert.",
          "Failures the user must notice at once: InlineAlert with tone=\"danger\" is announced, ErrorState is not.",
          "Short notices about a background action: use Toast.",
        ],
        behavior: [
          "It is StateSurface with tone defaulting to danger and data-state-surface-kind=\"error\"; every StateSurface prop and behavior applies.",
          "It has no live region and is not an error boundary: render it from your own error handling.",
        ],
      },
      layout: { sizing: "fill", constraint: "The StateSurface layout: fills its parent’s width; contents stack at their own width. Put it where the failed content would be.", implementation: "feedback.css.ts" },
      usage: {
        imports: ["Button"],
        parameters: "{ onRetry }: { onRetry: () => void }",
        element: '<ErrorState title="Contracts did not load" description="Check your connection and try again." action={<Button size="sm" onClick={onRetry}>Try again</Button>} />',
      },
      states: ["default", "with-details"],
      render: ({ state, locale }) => {
        const c = copy[locale];
        if (state === "with-details") return <ErrorState icon={<Icon name="alert-triangle" />} title={c.errorTitle} description={c.errorText}
          action={<><Button size="sm">{c.retry}</Button><Button size="sm" variant="quiet">{c.support}</Button></>}>
          <Text size="meta">{c.reference}</Text>
        </ErrorState>;
        return <ErrorState title={c.errorTitle} description={c.errorText} action={<Button size="sm">{c.retry}</Button>} />;
      },
    },
    Skeleton: {
      summary: {
        "zh-CN": "内容形状已知、数据仍在加载时占住位置的形状，内容到达替换它时页面不跳动。text 是一行正文，rectangular 填满父级，circular 代替头像。形状对读屏隐藏；给了 label 时礼貌播报一次加载提示。",
        en: "Shapes that hold the place of content whose shape is known while its data loads, so the page does not move when the content arrives. text is one body line, rectangular fills its parent, circular stands in for an Avatar. The shapes are hidden from screen readers; label announces the loading once, politely.",
        ja: "形の分かっている内容のデータを読み込む間、その場所を確保する図形です。内容が届いて置き換わってもページは動きません。text は本文1行、rectangular は親いっぱい、circular は Avatar の代わりです。図形はスクリーンリーダーから隠され、label を付けると読み込み中であることを一度だけ控えめに読み上げます。",
        ko: "모양을 알고 있는 내용의 데이터를 불러오는 동안 자리를 지키는 도형입니다. 내용이 도착해 바뀌어도 페이지가 움직이지 않습니다. text는 본문 한 줄, rectangular는 부모를 채우고, circular는 Avatar를 대신합니다. 도형은 화면 낭독기에서 숨겨지며, label을 주면 불러오는 중임을 한 번 정중하게 알립니다.",
        fr: "Formes qui réservent la place d’un contenu dont la forme est connue pendant le chargement de ses données, pour que la page ne bouge pas à son arrivée. text est une ligne de texte, rectangular occupe le parent, circular remplace un Avatar. Les formes sont masquées aux lecteurs d’écran ; label annonce le chargement une fois, poliment.",
      },
      props: ["variant rectangular|text|circular (default rectangular)", "lines (default 1)", "size sm|md|lg (circular only, default md)", "label"],
      guidance: {
        purpose: "Hold the place of content whose shape is known while its data loads, so nothing on the page moves when the content arrives.",
        use: [
          "The first load of a list, table, card or detail panel: show what is already known (column headers, field names, titles) and put a skeleton where each value will go.",
          "A drawer or panel that opens before its content has loaded.",
          "One label per loading region, such as \"Loading customers…\", with aria-busy=\"true\" on the region while it loads.",
        ],
        avoid: [
          "An operation of unknown length, such as a save or an upload: use Progress, or the loading state of the Button that started it.",
          "A load that usually finishes at once: wait about 300 ms before showing a skeleton, so it does not flash.",
          "No results: use EmptyState. A failed load: use ErrorState or InlineAlert.",
          "Refreshing content that is already shown: keep the old content and set aria-busy on its region.",
        ],
        behavior: [
          "Every shape is aria-hidden and never focusable, so screen readers do not read empty shapes.",
          "label renders a visually hidden role=\"status\" after the shapes and writes the text into it about 100 ms after mount, so screen readers announce it once and politely. Without label nothing is announced. Removing the skeleton announces nothing: when the result needs saying, the page announces it, for example \"20 customers loaded\".",
          "aria-busy belongs to the product: set it on the loading region and clear it when the content replaces the skeleton.",
          "The only motion is opacity, from 1 to 0.5 and back, each way one motion.loading.loop (900 ms); nothing travels across the shapes. Under prefers-reduced-motion the shapes stay at full opacity, and in forced colors they are painted GrayText.",
          "lines above 1 renders a group: text lines are one 20px body line each and the last one ends at 60% width; rectangles are one control high (32px) and 8px apart.",
          "size applies to circular only: sm, md and lg are 28, 32 and 40px squares, as Avatar.",
        ],
      },
      layout: { sizing: "mixed", constraint: "rectangular and text fill the parent's width; rectangular also fills a parent that gives it a height and is one control high (32px) otherwise. circular is a fixed Avatar-sized circle that does not shrink in a row, while text bars beside it do.", implementation: "feedback.css.ts" },
      usage: {
        typeImports: ['import type { ReactNode } from "react";'],
        parameters: "{ loading, children }: { loading: boolean; children: ReactNode }",
        element: '<section aria-busy={loading} aria-label="Customers">{loading ? <Skeleton variant="text" lines={3} label="Loading customers…" /> : children}</section>',
      },
      states: ["default", "text", "rectangular", "circular", "composed", "loading-region"],
      render: ({ state, locale }) => {
        const c = copy[locale];
        if (state === "text") return <div className="tcrn-doc-section">
          <Skeleton variant="text" />
          <Skeleton variant="text" lines={3} />
          <Skeleton variant="text" lines={5} />
          <Text>{c.renewalText}</Text>
        </div>;
        if (state === "rectangular") return <div className="tcrn-doc-section">
          <Skeleton />
          <Text size="meta">{c.skeletonFill}</Text>
          <div style={{ blockSize: "120px" }}><Skeleton /></div>
          <Text size="meta">{c.skeletonColumn}</Text>
          <Skeleton lines={3} />
        </div>;
        // Each circle beside the Avatar it stands in for; in a row the text bars shrink and the circle does not.
        if (state === "circular") return <div className="tcrn-doc-section">
          {(["sm", "md", "lg"] as const).map(size => <div className="tcrn-doc-row" key={size}>
            <Skeleton variant="circular" size={size} />
            <Avatar name={c.person} size={size} />
            <code className="tcrn-doc-code">{`size="${size}"`}</code>
          </div>)}
          <div className="tcrn-doc-row" style={{ flexWrap: "nowrap" }}>
            <Skeleton variant="circular" />
            <Skeleton variant="text" lines={2} />
          </div>
        </div>;
        // What is known shows at once: the table's column headers and the detail's field names.
        if (state === "composed") return <div className="tcrn-doc-section">
          <TableShell label={c.customers}
            columns={[{ key: "customer", label: c.customer }, { key: "contact", label: c.contact }, { key: "status", label: c.contractStatus }, { key: "updated", label: c.updated }]}
            rows={Array.from({ length: 4 }, (_, index) => ({
              id: `loading-${index}`, customer: <Skeleton variant="text" />, contact: <Skeleton variant="text" />,
              status: <Skeleton variant="text" />, updated: <Skeleton variant="text" />,
            }))} />
          <KeyValueList items={[c.phone, c.email, c.address].map((label, index) => ({ key: `field-${index}`, label, value: <Skeleton variant="text" /> }))} />
        </div>;
        if (state === "loading-region") return <SkeletonLoadingRegion locale={locale} />;
        return <Skeleton />;
      },
    },
    Toast: {
      summary: {
        "zh-CN": "关于刚完成操作的简短消息，语气色叠在不透明的面板底色上。单独使用时由产品决定位置，只有 danger 会打断读屏；它不会自行关闭，同时提供 dismissLabel 和 onDismiss 才显示关闭按钮。需要排队和自动消失时用 ToastRegion 与 useToastQueue。",
        en: "A short message about an action that just finished, its tone laid on an opaque panel. On its own the product places it, only danger interrupts screen readers, and it never closes itself: the dismiss control appears only with both dismissLabel and onDismiss. For a queue that closes toasts by itself, use ToastRegion with useToastQueue.",
        ja: "完了した操作を伝える短いメッセージで、トーン色は不透明なパネルの上に重なります。単独で使うときは配置を製品側が決め、スクリーンリーダーを中断するのは danger だけです。自動では閉じず、dismissLabel と onDismiss の両方があるときだけ閉じるボタンが出ます。キューと自動で閉じる表示には ToastRegion と useToastQueue を使います。",
        ko: "방금 끝난 동작에 관한 짧은 메시지이며 톤 색이 불투명한 패널 위에 깔립니다. 단독으로 쓸 때는 배치를 제품이 정하고 화면 낭독기를 끊는 것은 danger뿐입니다. 스스로 닫히지 않으며 dismissLabel과 onDismiss가 모두 있을 때만 닫기 버튼이 나타납니다. 대기열과 자동 닫기에는 ToastRegion과 useToastQueue를 씁니다.",
        fr: "Message court sur une action qui vient de se terminer, sa teinte posée sur un panneau opaque. Seul, il est placé par le produit, seul danger interrompt le lecteur d’écran et il ne se ferme jamais seul : le bouton de fermeture n’apparaît qu’avec dismissLabel et onDismiss. Pour une file qui ferme les messages d’elle-même, employer ToastRegion avec useToastQueue.",
      },
      props: ["children", "tone neutral|positive|warning|danger", "dismissLabel + onDismiss"],
      guidance: {
        purpose: "Confirm or report the outcome of an action in a short message outside the page’s content flow.",
        use: [
          "The outcome of an action the user just took (saved, sent, failed), shown where the product renders its notifications.",
          "Notices that should queue and close by themselves: show them through useToastQueue in a ToastRegion instead of rendering Toast yourself.",
        ],
        avoid: [
          "Messages the user must keep reading or act on: use InlineAlert in the page, with its actions.",
          "The state of a region: use StateSurface, EmptyState or ErrorState.",
          "Long text, links or actions: a toast holds one short message and an optional dismiss control; a notice with an action is an InlineAlert.",
        ],
        behavior: [
          "tone=\"danger\" renders role=\"alert\" with aria-live=\"assertive\"; neutral, positive and warning render role=\"status\" with aria-live=\"polite\". Both attributes are set after your props and cannot be replaced. There is no accent tone. Inside ToastRegion a toast has neither: the region announces it.",
          "The dismiss button (an x icon named by dismissLabel) renders only when both dismissLabel and onDismiss are given; it calls onDismiss, and the product removes the toast.",
          "On its own Toast has no timer and does not position itself: it stays where the product renders it until the product removes it. ToastRegion places, queues and closes toasts.",
          "Every tone lies on an opaque panel: the tone fill is laid over the panel colour, so text underneath does not show through.",
          "children render inside a span: pass text or inline elements; long unbroken strings wrap.",
        ],
      },
      layout: { sizing: "content", constraint: "Message and dismiss control at content width, at most 440px or the viewport width minus 32px; the message wraps inside, unbroken strings too. Toast does not position itself: the product places it, or ToastRegion stacks it at the region's width.", implementation: "feedback.css.ts" },
      usage: {
        parameters: "{ onDismiss }: { onDismiss: () => void }",
        element: '<Toast tone="positive" dismissLabel="Dismiss" onDismiss={onDismiss}>Contract saved.</Toast>',
        alignStart: true,
      },
      states: ["default", "tones", "dismissible", "over-content"],
      render: ({ state, locale }) => {
        const c = copy[locale];
        if (state === "tones") return <div className="tcrn-doc-section">
          <div className="tcrn-doc-row"><Toast tone="neutral">{c.toastNeutral}</Toast></div>
          <div className="tcrn-doc-row"><Toast tone="positive">{c.toastPositive}</Toast></div>
          <div className="tcrn-doc-row"><Toast tone="warning">{c.toastWarning}</Toast></div>
          <div className="tcrn-doc-row"><Toast tone="danger">{c.toastDanger}</Toast></div>
        </div>;
        if (state === "dismissible") return <div className="tcrn-doc-row"><DismissibleToast locale={locale} /></div>;
        // The toasts lie over a paragraph: the opaque panel keeps its text from showing through.
        if (state === "over-content") return <div style={{ display: "grid" }}>
          <div style={{ gridArea: "1 / 1" }}><Text>{c.renewalText} {c.renewalText} {c.renewalText}</Text></div>
          <div className="tcrn-doc-section" style={{ gridArea: "1 / 1", justifySelf: "end", alignItems: "flex-end" }}>
            <Toast tone="positive">{c.toastPositive}</Toast>
            <Toast tone="warning">{c.toastWarning}</Toast>
            <Toast tone="danger">{c.toastDanger}</Toast>
          </div>
        </div>;
        return <div className="tcrn-doc-row"><Toast>{c.toastNeutral}</Toast></div>;
      },
    },
    ToastRegion: {
      summary: {
        "zh-CN": "页面里放一次的通知区，显示 useToastQueue 队列里的 Toast：右下角，最多同时 3 条（danger 不计），新的在最下；neutral、positive 6 秒、warning 10 秒后消失，danger 常驻，最短 5 秒；指针或焦点在区内、页面切到后台时暂停。F8 跳到最新一条，读屏逐条播报一次。",
        en: "The notification area, put in the page once, that shows the toasts of a useToastQueue queue: in the bottom-end corner, up to 3 at once (danger not counted), the newest nearest the corner. neutral and positive close after 6 s, warning after 10 s, danger stays, and none before 5 s; time pauses while the pointer or focus is in the region or the page is hidden. F8 reaches the newest toast, and each is announced once.",
        ja: "ページに一度だけ置く通知領域で、useToastQueue のキューのトーストを表示します。右下の隅に同時に最大3件（danger は数えない）、最新が隅に最も近く並びます。neutral と positive は6秒、warning は10秒で閉じ、danger は残り、5秒より早くは閉じません。ポインターやフォーカスが領域内にある間とページが非表示の間は止まります。F8 で最新のトーストへ移動し、各トーストは一度だけ読み上げられます。",
        ko: "페이지에 한 번 두는 알림 영역으로 useToastQueue 대기열의 토스트를 보여 줍니다. 오른쪽 아래 모서리에 한 번에 최대 3개(danger는 세지 않음)를 두고 최신 것이 모서리에 가장 가깝습니다. neutral과 positive는 6초, warning은 10초 뒤 닫히고 danger는 남으며, 5초 전에는 닫히지 않습니다. 포인터나 포커스가 영역 안에 있거나 페이지가 숨겨지면 멈춥니다. F8로 최신 토스트에 가고, 각 토스트는 한 번 읽힙니다.",
        fr: "Zone de notifications, placée une fois dans la page, qui affiche les messages d’une file useToastQueue : dans le coin inférieur final, 3 à la fois au plus (danger n’est pas compté), le plus récent au plus près du coin. neutral et positive se ferment après 6 s, warning après 10 s, danger reste, et aucun avant 5 s ; le temps s’arrête tant que le pointeur ou le focus est dans la zone ou que la page est masquée. F8 mène au message le plus récent, et chacun est annoncé une fois.",
      },
      props: ["queue (from useToastQueue)", "label", "dismissLabel", "className", "useToastQueue({ max = 3 }): show({ id?, tone?, message, duration? }) → id, dismiss(id), clear()"],
      guidance: {
        purpose: "Show the short, transient notices of a page in one place: queue them, close them on time, and let keyboard and screen-reader users reach and hear them.",
        use: [
          "Results of actions and background events the user does not need to answer: saved, synced, export failed.",
          "One ToastRegion per page, usually after the ProductShell content, fed by one useToastQueue queue; call show from event handlers or effects.",
          "A repeated failure: show it with the same id, so it updates in place instead of piling up.",
        ],
        avoid: [
          "Messages that need an action or must stay readable: use InlineAlert, with its actions, in the page.",
          "Errors inside a Dialog or a drawer: put an InlineAlert in it.",
          "A second ToastRegion on the page: both would answer F8 and stack in the same corner.",
          "A field's error: use that field's own error state.",
        ],
        behavior: [
          "Durations: neutral and positive 6 s, warning 10 s; duration sets another, and anything under 5 s counts as 5 s. danger ignores duration and stays until dismissed. Time runs only while a toast is shown.",
          "Up to max (default 3) neutral, positive and warning toasts are shown; the rest wait in the order they came and appear as others close. danger is shown at once and is not counted.",
          "show returns the id; showing an id that is shown or waiting updates its tone and message in place, restarts its time and announces it again.",
          "Every timer pauses while the pointer is over a toast, while focus is in the region and while the page is hidden, and goes on with the time left.",
          "F8 moves focus to the newest toast's dismiss button (while it holds toasts the region is named \"<label> (F8)\"); Tab and Shift+Tab move between the toasts; Escape dismisses the focused one. Focus then moves to the next toast, else the one before, else back to where it was before F8.",
          "Each toast is announced once when it is shown, through two visually hidden live regions that the region keeps: danger assertively, the rest politely. The text is written 100 ms after the toast appears and cleared a second later; closing is not announced. The toasts themselves are not live regions.",
          "The region is portaled into document.body and carries data-tcrn-toast-region and the DS root and theme of its place; it sits above Dialog and the drawers (z-index 202) in the bottom-end corner, 16px from both edges.",
          "Toasts appear and leave with a 120 ms opacity fade, none under prefers-reduced-motion. A closing toast is hidden from assistive technology and leaves the Tab order at once.",
          "Toasts in the region take no actions: dismissLabel names every dismiss button and the message describes it.",
        ],
      },
      layout: { sizing: "fixed", constraint: "Fixed to the viewport's bottom-end corner, 16px from both edges, 440px wide or the viewport width minus 32px; the toasts stack 8px apart at the region's width, the newest at the bottom. The page reserves no space for it.", implementation: "feedback.css.ts" },
      usage: {
        imports: ["Button", "useToastQueue"],
        setup: ["const toasts = useToastQueue();"],
        element: '<Button onClick={() => toasts.show({ tone: "positive", message: "Contract saved." })}>Save</Button>',
        after: ['<ToastRegion queue={toasts} label="Notifications" dismissLabel="Dismiss notification" />'],
        alignStart: true,
      },
      states: ["default", "sequence", "long-message"],
      render: ({ state, locale }) => <ToastRegionDemo state={state} locale={locale} />,
    },
  },
} as const satisfies ComponentFamily;
