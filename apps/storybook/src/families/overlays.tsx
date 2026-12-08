import { useRef, useState } from "react";
import {
  ActionDrawer, Button, ConfirmActionDialog, DetailDrawer, Dialog, IconButton, Input, InlineConfirmBar, KeyValueList, LinkButton, Menu, Popover, Text, Tooltip,
  type DialogSize, type DrawerSize, type MenuItemDescriptor, type TooltipPlacement,
} from "@tcrn/ui-react/approved";
import type { DocsLocale } from "../approved-source.js";
import type { ComponentFamily } from "./types.js";

/** Sample copy of the state examples, in the five documentation languages. */
const en = {
  actions: "Actions", menuLabel: "Project actions", rename: "Rename", duplicate: "Duplicate", archive: "Archive", deleteProject: "Delete project",
  renameHint: "Change the name shown in lists", duplicateHint: "Copy the settings and members", archiveHint: "Hide it from lists; restore it any time",
  deleteHint: "Deleted projects can be restored for 30 days.", lastCommand: "Last command",
  limits: "Limits", rateTitle: "Rate limit", rateBody: "Each viewer can post 4 messages every 10 seconds.",
  slowTitle: "Slow mode", slowBody: "Viewers can post once every 30 seconds.", turnOff: "Turn off",
  settings: "Settings", settingsTip: "Workspace settings and members", export: "Export",
  exportTip: "The export lists every member, role and contract date you can see. Hidden projects and archived members are left out.",
  top: "Top", right: "Right", bottom: "Bottom", left: "Left", topTip: "Shown above", rightTip: "Shown on the right", bottomTip: "Shown below", leftTip: "Shown on the left",
  editPolicy: "Edit policy", policyTitle: "Broadcast policy", policySubtitle: "Applies to every live stream",
  policyBody: "Changes reach every connected stream at once; viewers stay connected.", cancel: "Cancel", save: "Save", close: "Close",
  sessionTrigger: "Show the timeout warning", sessionTitle: "Your session is about to end",
  sessionBody: "You will be signed out in 2 minutes. Unsaved changes stay in this tab.", staySignedIn: "Stay signed in", signOut: "Sign out",
  inspect: "Inspect card", stageTitle: "Card inspection", stageSubtitle: "Archive edition", stageBody: "The showcase surface keeps a dark stage in every theme.",
  small: "Small", medium: "Medium", large: "Large", sizeBody: "Width presets: sm 400px, md 480px, lg 680px, never wider than the screen minus 32px.",
  deleteTitle: "Delete this project?", ownersDelete: "Only owners can delete projects.",
  resetTrigger: "Reset slow mode", resetTitle: "Reset slow mode?", resetBody: "Viewers return to the normal posting rate at once.", reset: "Reset",
  removeTrigger: "Remove member", removeTitle: "Remove this member?", removeBody: "They lose access to the project at once.",
  remove: "Remove", keepMember: "Keep member", ownersRemove: "Only owners can remove members.",
};
type SampleCopy = Record<keyof typeof en, string>;
const sampleCopy: Record<DocsLocale, SampleCopy> = {
  en,
  "zh-CN": {
    actions: "操作", menuLabel: "项目操作", rename: "重命名", duplicate: "创建副本", archive: "归档", deleteProject: "删除项目",
    renameHint: "修改列表中显示的名称", duplicateHint: "复制设置和成员", archiveHint: "从列表中隐藏，可随时恢复",
    deleteHint: "删除的项目可在 30 天内恢复。", lastCommand: "上一条命令",
    limits: "限制", rateTitle: "发言频率", rateBody: "每位观众每 10 秒最多发送 4 条消息。",
    slowTitle: "慢速模式", slowBody: "观众每 30 秒可以发送一次消息。", turnOff: "关闭",
    settings: "设置", settingsTip: "工作区设置与成员", export: "导出",
    exportTip: "导出内容包含你能看到的全部成员、角色和合同日期，不含隐藏的项目和已归档的成员。",
    top: "上方", right: "右侧", bottom: "下方", left: "左侧", topTip: "显示在上方", rightTip: "显示在右侧", bottomTip: "显示在下方", leftTip: "显示在左侧",
    editPolicy: "编辑策略", policyTitle: "直播策略", policySubtitle: "适用于所有直播",
    policyBody: "更改会立即应用到所有已连接的直播，观众不会断开。", cancel: "取消", save: "保存", close: "关闭",
    sessionTrigger: "显示超时提醒", sessionTitle: "会话即将结束",
    sessionBody: "你将在 2 分钟后退出登录。未保存的更改会留在这个标签页中。", staySignedIn: "保持登录", signOut: "退出登录",
    inspect: "查看卡片", stageTitle: "卡片检视", stageSubtitle: "典藏版", stageBody: "展示面在任何主题下都保持深色舞台。",
    small: "小", medium: "中", large: "大", sizeBody: "宽度预设：sm 400px、md 480px、lg 680px，不超过屏幕宽度减 32px。",
    deleteTitle: "删除这个项目？", ownersDelete: "只有所有者可以删除项目。",
    resetTrigger: "重置慢速模式", resetTitle: "重置慢速模式？", resetBody: "观众会立即恢复正常发言频率。", reset: "重置",
    removeTrigger: "移除成员", removeTitle: "移除这位成员？", removeBody: "对方会立即失去项目的访问权限。",
    remove: "移除", keepMember: "保留成员", ownersRemove: "只有所有者可以移除成员。",
  },
  ja: {
    actions: "操作", menuLabel: "プロジェクトの操作", rename: "名前を変更", duplicate: "複製", archive: "アーカイブ", deleteProject: "プロジェクトを削除",
    renameHint: "一覧に表示する名前を変更します", duplicateHint: "設定とメンバーをコピーします", archiveHint: "一覧から隠します。いつでも戻せます",
    deleteHint: "削除したプロジェクトは 30 日間復元できます。", lastCommand: "直前のコマンド",
    limits: "制限", rateTitle: "投稿の頻度", rateBody: "視聴者は 10 秒ごとに 4 件まで投稿できます。",
    slowTitle: "スローモード", slowBody: "視聴者は 30 秒に 1 回投稿できます。", turnOff: "オフにする",
    settings: "設定", settingsTip: "ワークスペースの設定とメンバー", export: "エクスポート",
    exportTip: "エクスポートには、表示できるすべてのメンバー、役割、契約日が含まれます。非表示のプロジェクトとアーカイブ済みのメンバーは含まれません。",
    top: "上", right: "右", bottom: "下", left: "左", topTip: "上に表示", rightTip: "右に表示", bottomTip: "下に表示", leftTip: "左に表示",
    editPolicy: "ポリシーを編集", policyTitle: "配信ポリシー", policySubtitle: "すべてのライブ配信に適用",
    policyBody: "変更は接続中のすべての配信にすぐ反映され、視聴者の接続は切れません。", cancel: "キャンセル", save: "保存", close: "閉じる",
    sessionTrigger: "タイムアウトの警告を表示", sessionTitle: "まもなくセッションが終了します",
    sessionBody: "2 分後にサインアウトします。保存していない変更はこのタブに残ります。", staySignedIn: "サインインを続ける", signOut: "サインアウト",
    inspect: "カードを見る", stageTitle: "カードの確認", stageSubtitle: "アーカイブ版", stageBody: "ショーケース面はどのテーマでも暗いステージのままです。",
    small: "小", medium: "中", large: "大", sizeBody: "幅のプリセット：sm 400px、md 480px、lg 680px。画面幅から 32px を引いた幅を超えません。",
    deleteTitle: "このプロジェクトを削除しますか？", ownersDelete: "プロジェクトを削除できるのはオーナーだけです。",
    resetTrigger: "スローモードをリセット", resetTitle: "スローモードをリセットしますか？", resetBody: "視聴者はすぐに通常の投稿頻度に戻ります。", reset: "リセット",
    removeTrigger: "メンバーを外す", removeTitle: "このメンバーを外しますか？", removeBody: "このプロジェクトにすぐアクセスできなくなります。",
    remove: "外す", keepMember: "メンバーを残す", ownersRemove: "メンバーを外せるのはオーナーだけです。",
  },
  ko: {
    actions: "작업", menuLabel: "프로젝트 작업", rename: "이름 바꾸기", duplicate: "복제", archive: "보관", deleteProject: "프로젝트 삭제",
    renameHint: "목록에 표시되는 이름을 바꿉니다", duplicateHint: "설정과 멤버를 복사합니다", archiveHint: "목록에서 숨기며 언제든 복원할 수 있습니다",
    deleteHint: "삭제한 프로젝트는 30일 동안 복원할 수 있습니다.", lastCommand: "마지막 명령",
    limits: "제한", rateTitle: "게시 빈도", rateBody: "시청자는 10초마다 메시지를 4개까지 보낼 수 있습니다.",
    slowTitle: "슬로 모드", slowBody: "시청자는 30초에 한 번 메시지를 보낼 수 있습니다.", turnOff: "끄기",
    settings: "설정", settingsTip: "작업 공간 설정 및 멤버", export: "내보내기",
    exportTip: "내보내기에는 볼 수 있는 모든 멤버, 역할, 계약 날짜가 들어갑니다. 숨긴 프로젝트와 보관된 멤버는 빠집니다.",
    top: "위", right: "오른쪽", bottom: "아래", left: "왼쪽", topTip: "위에 표시", rightTip: "오른쪽에 표시", bottomTip: "아래에 표시", leftTip: "왼쪽에 표시",
    editPolicy: "정책 편집", policyTitle: "방송 정책", policySubtitle: "모든 라이브 방송에 적용",
    policyBody: "변경 사항은 연결된 모든 방송에 바로 적용되며 시청자의 연결은 유지됩니다.", cancel: "취소", save: "저장", close: "닫기",
    sessionTrigger: "시간 초과 경고 보기", sessionTitle: "곧 세션이 끝납니다",
    sessionBody: "2분 후에 로그아웃됩니다. 저장하지 않은 변경 사항은 이 탭에 남습니다.", staySignedIn: "로그인 유지", signOut: "로그아웃",
    inspect: "카드 보기", stageTitle: "카드 검사", stageSubtitle: "아카이브 에디션", stageBody: "쇼케이스 표면은 어떤 테마에서도 어두운 무대를 유지합니다.",
    small: "작게", medium: "보통", large: "크게", sizeBody: "너비 프리셋: sm 400px, md 480px, lg 680px이며 화면 너비에서 32px을 뺀 값보다 넓어지지 않습니다.",
    deleteTitle: "이 프로젝트를 삭제할까요?", ownersDelete: "프로젝트는 소유자만 삭제할 수 있습니다.",
    resetTrigger: "슬로 모드 초기화", resetTitle: "슬로 모드를 초기화할까요?", resetBody: "시청자는 바로 일반 게시 빈도로 돌아갑니다.", reset: "초기화",
    removeTrigger: "멤버 제거", removeTitle: "이 멤버를 제거할까요?", removeBody: "프로젝트에 바로 접근할 수 없게 됩니다.",
    remove: "제거", keepMember: "멤버 유지", ownersRemove: "멤버는 소유자만 제거할 수 있습니다.",
  },
  fr: {
    actions: "Actions", menuLabel: "Actions du projet", rename: "Renommer", duplicate: "Dupliquer", archive: "Archiver", deleteProject: "Supprimer le projet",
    renameHint: "Modifier le nom affiché dans les listes", duplicateHint: "Copier les réglages et les membres", archiveHint: "Masquer des listes, à restaurer à tout moment",
    deleteHint: "Un projet supprimé reste restaurable pendant 30 jours.", lastCommand: "Dernière commande",
    limits: "Limites", rateTitle: "Fréquence de publication", rateBody: "Chaque spectateur peut publier 4 messages toutes les 10 secondes.",
    slowTitle: "Mode lent", slowBody: "Les spectateurs peuvent publier une fois toutes les 30 secondes.", turnOff: "Désactiver",
    settings: "Paramètres", settingsTip: "Paramètres et membres de l’espace de travail", export: "Exporter",
    exportTip: "L’export contient tous les membres, rôles et dates de contrat que vous voyez. Les projets masqués et les membres archivés n’y figurent pas.",
    top: "Haut", right: "Droite", bottom: "Bas", left: "Gauche", topTip: "Affiché au-dessus", rightTip: "Affiché à droite", bottomTip: "Affiché en dessous", leftTip: "Affiché à gauche",
    editPolicy: "Modifier la règle", policyTitle: "Règle de diffusion", policySubtitle: "S’applique à toutes les diffusions",
    policyBody: "Les modifications s’appliquent aussitôt à toutes les diffusions connectées ; les spectateurs restent connectés.", cancel: "Annuler", save: "Enregistrer", close: "Fermer",
    sessionTrigger: "Afficher l’alerte d’expiration", sessionTitle: "Votre session va se terminer",
    sessionBody: "Vous serez déconnecté dans 2 minutes. Les modifications non enregistrées restent dans cet onglet.", staySignedIn: "Rester connecté", signOut: "Se déconnecter",
    inspect: "Examiner la carte", stageTitle: "Inspection de la carte", stageSubtitle: "Édition d’archive", stageBody: "La surface de présentation garde une scène sombre dans tous les thèmes.",
    small: "Petit", medium: "Moyen", large: "Grand", sizeBody: "Largeurs prédéfinies : sm 400px, md 480px, lg 680px, jamais plus que l’écran moins 32px.",
    deleteTitle: "Supprimer ce projet ?", ownersDelete: "Seuls les propriétaires peuvent supprimer un projet.",
    resetTrigger: "Réinitialiser le mode lent", resetTitle: "Réinitialiser le mode lent ?", resetBody: "Les spectateurs retrouvent aussitôt la fréquence normale.", reset: "Réinitialiser",
    removeTrigger: "Retirer le membre", removeTitle: "Retirer ce membre ?", removeBody: "Il perd aussitôt l’accès au projet.",
    remove: "Retirer", keepMember: "Garder le membre", ownersRemove: "Seuls les propriétaires peuvent retirer un membre.",
  },
};

// Drawer sample copy, kept out of SampleCopy so the five shared blocks above stay as they were.
interface DrawerCopy {
  viewRecord: string; detailTitle: string; detailMeta: string; openInPage: string; edit: string; loading: string;
  owner: string; ownerValue: string; phone: string; phoneValue: string; email: string; emailValue: string;
  editCustomer: string; customerName: string; contact: string; note: string; save: string; cancel: string; close: string;
  discardTitle: string; discardBody: string; discard: string; keepEditing: string;
}
const drawerCopy: Record<DocsLocale, DrawerCopy> = {
  en: {
    viewRecord: "View record", detailTitle: "North Star Logistics", detailMeta: "Customer CUS-2026-0412 · updated 5 Dec 14:20",
    openInPage: "Open in a new page", edit: "Edit", loading: "Loading…",
    owner: "Account owner", ownerValue: "Lin Wei", phone: "Phone", phoneValue: "138 0013 8000", email: "Email", emailValue: "lin.wei@beichen.example",
    editCustomer: "Edit customer", customerName: "Customer name", contact: "Contact", note: "Note", save: "Save", cancel: "Cancel", close: "Close",
    discardTitle: "Discard unsaved changes?", discardBody: "The changes in this drawer are lost once it closes.", discard: "Discard", keepEditing: "Keep editing",
  },
  "zh-CN": {
    viewRecord: "查看记录", detailTitle: "北辰物流有限公司", detailMeta: "客户编号 CUS-2026-0412 · 最近更新 12 月 5 日 14:20",
    openInPage: "在新页面打开", edit: "编辑", loading: "正在加载…",
    owner: "负责人", ownerValue: "林微", phone: "联系电话", phoneValue: "138 0013 8000", email: "邮箱", emailValue: "lin.wei@beichen.example",
    editCustomer: "编辑客户", customerName: "客户名称", contact: "联系人", note: "备注", save: "保存", cancel: "取消", close: "关闭",
    discardTitle: "放弃未保存的更改？", discardBody: "关闭后此抽屉中的更改不会保存。", discard: "放弃", keepEditing: "继续编辑",
  },
  ja: {
    viewRecord: "レコードを見る", detailTitle: "北辰物流有限公司", detailMeta: "顧客番号 CUS-2026-0412 · 更新 12月5日 14:20",
    openInPage: "新しいページで開く", edit: "編集", loading: "読み込み中…",
    owner: "担当者", ownerValue: "林微", phone: "電話", phoneValue: "138 0013 8000", email: "メール", emailValue: "lin.wei@beichen.example",
    editCustomer: "顧客を編集", customerName: "顧客名", contact: "連絡先", note: "メモ", save: "保存", cancel: "キャンセル", close: "閉じる",
    discardTitle: "保存していない変更を破棄しますか？", discardBody: "閉じるとこのドロワーの変更は失われます。", discard: "破棄", keepEditing: "編集を続ける",
  },
  ko: {
    viewRecord: "레코드 보기", detailTitle: "북극성 물류", detailMeta: "고객 번호 CUS-2026-0412 · 수정 12월 5일 14:20",
    openInPage: "새 페이지에서 열기", edit: "편집", loading: "불러오는 중…",
    owner: "담당자", ownerValue: "린웨이", phone: "전화", phoneValue: "138 0013 8000", email: "이메일", emailValue: "lin.wei@beichen.example",
    editCustomer: "고객 편집", customerName: "고객 이름", contact: "연락처", note: "메모", save: "저장", cancel: "취소", close: "닫기",
    discardTitle: "저장하지 않은 변경을 취소할까요?", discardBody: "닫으면 이 서랍의 변경 내용이 사라집니다.", discard: "취소", keepEditing: "계속 편집",
  },
  fr: {
    viewRecord: "Voir la fiche", detailTitle: "North Star Logistics", detailMeta: "Client CUS-2026-0412 · modifié le 5 déc. 14:20",
    openInPage: "Ouvrir dans une nouvelle page", edit: "Modifier", loading: "Chargement…",
    owner: "Responsable du compte", ownerValue: "Lin Wei", phone: "Téléphone", phoneValue: "138 0013 8000", email: "E-mail", emailValue: "lin.wei@beichen.example",
    editCustomer: "Modifier le client", customerName: "Nom du client", contact: "Contact", note: "Note", save: "Enregistrer", cancel: "Annuler", close: "Fermer",
    discardTitle: "Abandonner les modifications non enregistrées ?", discardBody: "Les modifications de ce panneau sont perdues à la fermeture.", discard: "Abandonner", keepEditing: "Continuer",
  },
};

interface Scene { state: string; locale: DocsLocale }

function DetailDrawerScene({ state, locale }: Scene) {
  const c = drawerCopy[locale];
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const size: DrawerSize = state === "large" ? "lg" : "md";
  return <div className="tcrn-doc-row">
    <Button ref={triggerRef} onClick={() => setOpen(true)}>{c.viewRecord}</Button>
    <DetailDrawer open={open} onOpenChange={setOpen} triggerRef={triggerRef} size={size} busy={state === "busy"}
      title={c.detailTitle} subtitle={c.detailMeta} closeLabel={c.close}
      actions={<>
        <LinkButton href="#detail-drawer-record" variant="quiet" className="tcrn-drawer__footer-start">{c.openInPage}</LinkButton>
        <Button variant="secondary" onClick={() => setOpen(false)}>{c.close}</Button>
      </>}>
      {state === "busy"
        ? <Text>{c.loading}</Text>
        : <KeyValueList items={[
            { key: "owner", label: c.owner, value: c.ownerValue },
            { key: "phone", label: c.phone, value: c.phoneValue },
            { key: "email", label: c.email, value: c.emailValue },
          ]} />}
    </DetailDrawer>
  </div>;
}

function ActionDrawerScene({ state, locale }: Scene) {
  const c = drawerCopy[locale];
  const [open, setOpen] = useState(false);
  const [discarding, setDiscarding] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const close = () => { setDiscarding(false); setOpen(false); };
  // A close request with unsaved input swaps the footer for an InlineConfirmBar (design decision 1).
  const requestClose = () => setDiscarding(true);
  return <div className="tcrn-doc-row">
    <Button ref={triggerRef} onClick={() => { setDiscarding(state === "discard"); setOpen(true); }}>{c.editCustomer}</Button>
    <ActionDrawer open={open} onOpenChange={next => { if (!next) requestClose(); }} triggerRef={triggerRef}
      title={c.editCustomer} closeLabel={c.close}
      actions={discarding
        ? <InlineConfirmBar tone="warning" title={c.discardTitle} message={c.discardBody} confirmLabel={c.discard} cancelLabel={c.keepEditing}
            onConfirm={close} onCancel={() => setDiscarding(false)} />
        : <>
            <Button variant="quiet" onClick={requestClose}>{c.cancel}</Button>
            <Button variant="primary" onClick={() => setOpen(false)}>{c.save}</Button>
          </>}>
      <label className="component-choice-label" style={{ display: "grid", gap: "var(--tcrn-space-1)", alignItems: "stretch" }}>
        {c.customerName}
        <Input name="name" defaultValue={state === "default" ? "" : c.detailTitle} />
      </label>
      <label className="component-choice-label" style={{ display: "grid", gap: "var(--tcrn-space-1)", alignItems: "stretch" }}>
        {c.contact}
        <Input name="contact" defaultValue={c.ownerValue} />
      </label>
    </ActionDrawer>
  </div>;
}

// The state examples render each overlay where it can be read on the portal contract page and in
// Storybook. A Menu or Popover without triggerRef and an InlineConfirmBar render in place, so their
// open states are shown open. Tooltip, Dialog and ConfirmActionDialog always portal into
// document.body, so their examples start closed and open from their trigger, as in a product.

function MenuScene({ state, locale }: Scene) {
  const c = sampleCopy[locale];
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState<string | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const hint = (text: string) => state === "descriptions" ? text : undefined;
  const items: MenuItemDescriptor[] = [
    { id: "rename", label: c.rename, description: hint(c.renameHint), disabled: state === "disabled", onSelect: () => setLast(c.rename) },
    { id: "duplicate", label: c.duplicate, description: hint(c.duplicateHint), onSelect: () => setLast(c.duplicate) },
    { id: "archive", label: c.archive, description: hint(c.archiveHint), onSelect: () => setLast(c.archive) },
  ];
  if (state === "danger" || state === "anchored") {
    items.push({ id: "delete", label: c.deleteProject, description: state === "danger" ? c.deleteHint : undefined, tone: "danger", onSelect: () => setLast(c.deleteProject) });
  }
  if (state !== "anchored") return <Menu open label={c.menuLabel} items={items} />;
  return <div className="tcrn-doc-row">
    <Button ref={triggerRef} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>{c.actions}</Button>
    <Menu open={open} onOpenChange={setOpen} triggerRef={triggerRef} label={c.menuLabel} items={items} />
    {last !== null && <output data-example-result="" aria-live="polite">{c.lastCommand}: {last}</output>}
  </div>;
}

function PopoverScene({ state, locale }: Scene) {
  const c = sampleCopy[locale];
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  if (state === "initial-focus") return <Popover open title={c.slowTitle} initialFocusRef={actionRef}>
    <Text>{c.slowBody}</Text>
    <div><Button ref={actionRef} size="sm">{c.turnOff}</Button></div>
  </Popover>;
  if (state !== "anchored") return <Popover open title={c.rateTitle}><Text>{c.rateBody}</Text></Popover>;
  return <div className="tcrn-doc-row">
    <Button ref={triggerRef} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}>{c.limits}</Button>
    <Popover open={open} onOpenChange={setOpen} triggerRef={triggerRef} title={c.rateTitle}><Text>{c.rateBody}</Text></Popover>
  </div>;
}

const placements: readonly TooltipPlacement[] = ["top", "right", "bottom", "left"];

function TooltipScene({ state, locale }: Scene) {
  const c = sampleCopy[locale];
  const tips = { top: c.topTip, right: c.rightTip, bottom: c.bottomTip, left: c.leftTip };
  // Room above and below the triggers, so the edge of a Storybook canvas does not flip the bubble.
  const row = { paddingBlock: "calc(2 * var(--tcrn-space-4))" };
  if (state === "placements") return <div className="tcrn-doc-row" style={row}>
    {placements.map(placement => <Tooltip key={placement} placement={placement} content={tips[placement]}><Button size="sm">{c[placement]}</Button></Tooltip>)}
  </div>;
  return <div className="tcrn-doc-row" style={row}>
    {state === "long-text"
      ? <Tooltip content={c.exportTip}><Button>{c.export}</Button></Tooltip>
      : <Tooltip content={c.settingsTip}><IconButton ariaLabel={c.settings} iconName="settings" /></Tooltip>}
  </div>;
}

function DialogScene({ state, locale }: Scene) {
  const c = sampleCopy[locale];
  const [open, setOpen] = useState<DialogSize | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const stayRef = useRef<HTMLButtonElement>(null);
  const close = (next: boolean) => { if (!next) setOpen(null); };
  const sizes = { sm: c.small, md: c.medium, lg: c.large };
  const trigger = (label: string, size: DialogSize = "md") => <Button onClick={event => { triggerRef.current = event.currentTarget; setOpen(size); }}>{label}</Button>;
  if (state === "sizes") return <div className="tcrn-doc-row">
    {trigger(c.small, "sm")}{trigger(c.medium, "md")}{trigger(c.large, "lg")}
    <Dialog title={`${sizes[open ?? "md"]} · ${open ?? "md"}`} size={open ?? "md"} closeLabel={c.close} open={open !== null} onOpenChange={close} triggerRef={triggerRef}>
      <div className="tcrn-dialog__body"><Text>{c.sizeBody}</Text></div>
    </Dialog>
  </div>;
  if (state === "initial-focus") return <div className="tcrn-doc-row">
    {trigger(c.sessionTrigger, "sm")}
    <Dialog title={c.sessionTitle} size="sm" open={open !== null} onOpenChange={close} triggerRef={triggerRef} initialFocusRef={stayRef} closeOnBackdropClick={false}>
      <div className="tcrn-dialog__body"><Text>{c.sessionBody}</Text></div>
      <div className="tcrn-dialog__actions">
        <Button variant="quiet" onClick={() => setOpen(null)}>{c.signOut}</Button>
        <Button ref={stayRef} variant="primary" onClick={() => setOpen(null)}>{c.staySignedIn}</Button>
      </div>
    </Dialog>
  </div>;
  if (state === "stage") return <div className="tcrn-doc-row">
    {trigger(c.inspect)}
    <Dialog surface="stage" title={c.stageTitle} subtitle={c.stageSubtitle} closeLabel={c.close} open={open !== null} onOpenChange={close} triggerRef={triggerRef}>
      <div className="tcrn-dialog__body"><Text>{c.stageBody}</Text></div>
    </Dialog>
  </div>;
  return <div className="tcrn-doc-row">
    {trigger(c.editPolicy)}
    <Dialog title={c.policyTitle} subtitle={c.policySubtitle} closeLabel={c.close} open={open !== null} onOpenChange={close} triggerRef={triggerRef}>
      <div className="tcrn-dialog__body"><Text>{c.policyBody}</Text></div>
      <div className="tcrn-dialog__actions">
        <Button variant="quiet" onClick={() => setOpen(null)}>{c.cancel}</Button>
        <Button variant="primary" onClick={() => setOpen(null)}>{c.save}</Button>
      </div>
    </Dialog>
  </div>;
}

function ConfirmScene({ state, locale }: Scene) {
  const c = sampleCopy[locale];
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const warning = state === "warning";
  return <div className="tcrn-doc-row">
    <Button ref={triggerRef} onClick={() => setOpen(true)}>{warning ? c.resetTrigger : c.deleteProject}</Button>
    <ConfirmActionDialog open={open} onOpenChange={setOpen} triggerRef={triggerRef} tone={warning ? "warning" : "danger"}
      title={warning ? c.resetTitle : c.deleteTitle} message={warning ? c.resetBody : c.deleteHint}
      confirmLabel={warning ? c.reset : c.deleteProject} cancelLabel={c.cancel}
      disabled={state === "disabled"} disabledReason={state === "disabled" ? c.ownersDelete : undefined}
      onConfirm={() => setOpen(false)} />
  </div>;
}

function InlineConfirmScene({ state, locale }: Scene) {
  const c = sampleCopy[locale];
  const [armed, setArmed] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  if (state === "warning") return <InlineConfirmBar tone="warning" title={c.resetTitle} message={c.resetBody} confirmLabel={c.reset} cancelLabel={c.cancel} />;
  if (state !== "two-stage") return <InlineConfirmBar title={c.removeTitle} message={c.removeBody} confirmLabel={c.remove} cancelLabel={c.keepMember}
    disabled={state === "disabled"} disabledReason={state === "disabled" ? c.ownersRemove : undefined} />;
  return <>
    <div className="tcrn-doc-row"><Button ref={triggerRef} onClick={() => setArmed(true)}>{c.removeTrigger}</Button></div>
    <InlineConfirmBar open={armed} onOpenChange={setArmed} triggerRef={triggerRef} title={c.removeTitle} message={c.removeBody}
      confirmLabel={c.remove} cancelLabel={c.keepMember} onConfirm={() => setArmed(false)} />
  </>;
}

// Shared parts of the usage examples: the consumer holds open and the trigger's ref.
const hooks = ['import { useRef, useState } from "react";'];
const openState = ["const [open, setOpen] = useState(false);", "const triggerRef = useRef<HTMLButtonElement>(null);"];
const lines = (...parts: string[]) => parts.join("\n      ");

/**
 * Adopted overlay components. Each member takes the same template fields as a
 * formal component (see ComponentTemplate): summary, props, guidance, layout,
 * usage, states and render. A field left out stays listed in the shard's
 * template.missing and is not shown on the portal contract page.
 */
export const overlays = {
  id: "overlays",
  group: "Overlays",
  source: "apps/storybook/src/families/overlays.tsx",
  specimen: "apps/storybook/src/voxward-batch3.stories.tsx",
  required: ["pattern/batch3-components-and-shell"],
  optional: ["pattern/seasonal-halloween-theme"],
  adopted: {
    Menu: {
      summary: {
        "zh-CN": "由你提供并标注的触发按钮打开的命令列表。打开状态由你持有：选中、Esc 或点外部时调用 onOpenChange(false)。列表内用方向键在可用项之间移动。",
        en: "A command list opened from a trigger you supply and label. You hold open: a selection, Escape or a press outside calls onOpenChange(false). Inside the list, arrow keys move between enabled items.",
        ja: "用意したトリガーから開くコマンド一覧です。開閉状態は利用側が持ち、選択・Esc・外側の操作で onOpenChange(false) が呼ばれます。一覧の中では矢印キーで有効な項目を移動します。",
        ko: "직접 제공하고 이름을 붙인 트리거로 여는 명령 목록입니다. 열림 상태는 사용하는 쪽이 갖고 선택·Esc·바깥 누르기에서 onOpenChange(false)를 호출합니다. 목록 안에서는 방향키로 사용 가능한 항목을 이동합니다.",
        fr: "Liste de commandes ouverte depuis un déclencheur que vous fournissez et nommez. Vous gérez open : une sélection, Échap ou un clic extérieur appellent onOpenChange(false). Dans la liste, les flèches parcourent les éléments actifs.",
      },
      props: ["items[{id,label,description,tone neutral|danger,disabled,onSelect}]", "open", "label", "onOpenChange", "triggerRef", "placement bottom-start|bottom-end|top-start|top-end"],
      guidance: {
        purpose: "Offer a short list of commands behind one trigger; choosing a command runs it and closes the list.",
        use: [
          "Row, card or page commands that do not fit as visible buttons, such as Rename, Duplicate and Delete behind an Actions button.",
          "More than five related actions, which would crowd a ButtonGroup.",
          "A destructive command at the end of the list with tone: \"danger\"; confirm it with ConfirmActionDialog or InlineConfirmBar when it cannot be undone.",
        ],
        avoid: [
          "Picking a value for a form: use Select or MultiSelect.",
          "Switching between views of one page: use SegmentedNav. Moving to another page: use a link or LinkButton.",
          "The product's main navigation: ProductShell and ShellMenu own it.",
          "Content to read, or a field to fill in: use Popover.",
        ],
        behavior: [
          "You hold the open state. Menu never changes open itself: a selection, Escape and a pointer press outside the list and its trigger each call onOpenChange(false). Without onOpenChange, Escape and outside presses do nothing.",
          "In place (without triggerRef), focus moves to the active item when the menu opens: the first enabled one, or the item focused last while this Menu stayed mounted; to the list itself when every item is disabled.",
          "With triggerRef, focus stays where it was when the menu opens: the list is still hidden while it is being positioned, so the focus move has no effect. From the trigger the arrow keys do nothing, and Tab reaches the list, which is last in document.body, only after the rest of the page.",
          "Inside the list, Arrow Down and Arrow Up move between enabled items and wrap; Home and End jump to the first and last. Only the active item is in the Tab order, so Tab leaves the menu and the menu stays open.",
          "Activating an item calls its onSelect, then onOpenChange(false), then focuses triggerRef. Escape, pressed anywhere while the menu is open, also returns focus to triggerRef; a press outside closes it without moving focus.",
          "With triggerRef the list is portaled into document.body with fixed positioning at placement (default bottom-start). It flips above or below when that side has no room, stays inside the viewport and follows scroll and resize, so the content around the trigger does not move. It takes the DS root and theme of the trigger's place: data-tcrn-root and the closest themed ancestor's data-tcrn-theme when they sit on a wrapper element, nothing when they are on html or body. Without triggerRef it renders in place and does not return focus.",
          "Menu does not label its trigger: give the trigger aria-haspopup=\"menu\" and aria-expanded={open}. label names the list.",
          "Disabled items stay visible and the keys skip them. tone: \"danger\" (or the older danger: true) colors the item and its description red. A closed menu renders nothing.",
          "Opened from inside a Dialog or a drawer, the list is portaled into that modal's backdrop and painted above the panel (z-index 202, the panel 201), so it stays out of the inert page; Escape and an outside press dismiss it before the modal.",
          "In server-rendered HTML without React, mountStaticOverlayBoundary({ trigger, layer, kind: \"menu\", placement }) gives a role=\"menu\" layer the same portal, arrow keys, Escape and outside-press closing.",
        ],
      },
      layout: { sizing: "content", constraint: "The list takes the width of its longest item between 200px and min(360px, viewport − 16px) and scrolls beyond the viewport height − 16px. With triggerRef it is fixed beside the trigger and takes no space in the page; without it, it renders in place at its container's width within the same limits.", implementation: "overlay.css.ts" },
      usage: {
        typeImports: hooks, imports: ["Button"], setup: openState, alignStart: true,
        parameters: "{ onAction }: { onAction: (id: string) => void }",
        element: lines(
          '<Button ref={triggerRef} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>Actions</Button>',
          '<Menu open={open} onOpenChange={setOpen} triggerRef={triggerRef} label="Project actions" items={[',
          '  { id: "rename", label: "Rename", onSelect: () => onAction("rename") },',
          '  { id: "duplicate", label: "Duplicate", onSelect: () => onAction("duplicate") },',
          '  { id: "delete", label: "Delete project", tone: "danger", onSelect: () => onAction("delete") },',
          "]} />",
        ),
      },
      states: ["default", "descriptions", "danger", "disabled", "anchored"],
      render: ({ state, locale }) => <MenuScene state={state} locale={locale} />,
    },
    Popover: {
      summary: {
        "zh-CN": "以 title 命名的小型非模态面板。打开状态由你持有：Esc 或点外部时调用 onOpenChange(false)，按 Esc 关闭后焦点回到 triggerRef。不限制 Tab。",
        en: "A small non-modal panel named by title. You hold open: Escape or a press outside calls onOpenChange(false), and after Escape focus returns to triggerRef. Tab is not contained.",
        ja: "title で名前を付ける小さな非モーダルパネルです。開閉状態は利用側が持ち、Esc や外側の操作で onOpenChange(false) が呼ばれ、Esc で閉じるとフォーカスは triggerRef に戻ります。Tab は閉じ込めません。",
        ko: "title로 이름을 붙이는 작은 비모달 패널입니다. 열림 상태는 사용하는 쪽이 갖고 Esc나 바깥 누르기에서 onOpenChange(false)를 호출하며, Esc로 닫으면 포커스가 triggerRef로 돌아갑니다. Tab은 가두지 않습니다.",
        fr: "Petit panneau non modal nommé par title. Vous gérez open : Échap ou un clic extérieur appellent onOpenChange(false), et après Échap le focus revient à triggerRef. Tab n’est pas confiné.",
      },
      props: ["title", "open", "children", "onOpenChange", "triggerRef", "initialFocusRef", "placement bottom-start|bottom-end|top-start|top-end"],
      guidance: {
        purpose: "Show a small non-modal panel next to its trigger, for context or one or two controls about the trigger's object.",
        use: [
          "Details behind an info or limits button that the reader may keep open while looking at the page.",
          "One or two quick controls about the trigger's object, such as turning a setting off, when leaving the page would be too much.",
        ],
        avoid: [
          "A short text hint on hover or focus: use Tooltip.",
          "A list of commands: use Menu.",
          "A task that must be finished or dismissed before the page continues, or a longer form: use Dialog; for a yes or no decision, ConfirmActionDialog.",
        ],
        behavior: [
          "You hold the open state. Escape anywhere on the page and a pointer press outside the panel and its trigger call onOpenChange(false); without onOpenChange neither closes it.",
          "In place (without triggerRef), focus moves to initialFocusRef when the popover opens, or to the panel itself. The panel is a non-modal dialog (role=\"dialog\", aria-modal=\"false\") named by title, which it renders as its heading.",
          "With triggerRef, focus stays where it was when the popover opens, initialFocusRef included: the panel is still hidden while it is being positioned, so the focus move has no effect.",
          "Tab is not contained: focus can move out of the panel, and the panel stays open.",
          "When open turns false, the popover focuses triggerRef if you pass it, so after Escape focus is back on the trigger. After a press outside, the press itself then moves focus to where it landed. Unmounting the popover does not move focus.",
          "With triggerRef the panel is portaled into document.body with fixed positioning at placement (default bottom-start). It flips above or below when that side has no room, stays inside the viewport and follows scroll and resize. It takes the DS root and theme of the trigger's place: data-tcrn-root and the closest themed ancestor's data-tcrn-theme when they sit on a wrapper element, nothing when they are on html or body. Without triggerRef it renders in place.",
          "Popover does not label its trigger: give it aria-haspopup=\"dialog\" and aria-expanded={open}. A closed popover renders nothing.",
          "Opened from inside a Dialog or a drawer, the panel is portaled into that modal's backdrop and painted above the panel (z-index 202, the panel 201), so it stays out of the inert page; Escape and an outside press dismiss it before the modal.",
          "In server-rendered HTML without React, mountStaticOverlayBoundary({ trigger, layer, kind: \"popover\", placement }) gives the layer the same portal, trigger toggle, Escape and outside-press closing.",
        ],
      },
      layout: { sizing: "content", constraint: "The panel takes its content's width between 220px and min(380px, viewport − 16px) and scrolls beyond the viewport height − 16px. With triggerRef it is fixed beside the trigger and takes no space in the page; without it, it renders in place at its container's width within the same limits.", implementation: "overlay.css.ts" },
      usage: {
        typeImports: hooks, imports: ["Button", "Text"], setup: openState, alignStart: true,
        element: lines(
          '<Button ref={triggerRef} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}>Limits</Button>',
          '<Popover title="Rate limit" open={open} onOpenChange={setOpen} triggerRef={triggerRef}>',
          "  <Text>Each viewer can post 4 messages every 10 seconds.</Text>",
          "</Popover>",
        ),
      },
      states: ["default", "initial-focus", "anchored"],
      render: ({ state, locale }) => <PopoverScene state={state} locale={locale} />,
    },
    Tooltip: {
      summary: {
        "zh-CN": "给一个可聚焦元素的文字提示：悬停或聚焦时显示，移开、失焦或按 Esc 时隐藏。它只描述元素、不提供名称，显隐由组件自己持有。",
        en: "A text hint for one focusable element, shown on hover or focus and hidden on leave, blur or Escape. It describes the element and never names it; it holds its own state.",
        ja: "フォーカスできる要素 1 つに付ける文字のヒントです。ホバーやフォーカスで表示し、離れる・フォーカスが外れる・Esc で隠します。要素を説明するだけで名前にはならず、表示状態は部品自身が持ちます。",
        ko: "포커스할 수 있는 요소 하나에 붙이는 텍스트 힌트입니다. 호버나 포커스에서 보이고 벗어나거나 포커스를 잃거나 Esc를 누르면 숨습니다. 요소를 설명할 뿐 이름이 되지 않으며 표시 상태는 컴포넌트가 직접 갖습니다.",
        fr: "Indice textuel pour un élément focalisable, affiché au survol ou au focus, masqué à la sortie, à la perte du focus ou sur Échap. Il décrit l’élément sans le nommer et gère son propre état.",
      },
      props: ["content (plain text)", "children (one focusable element)", "placement top|right|bottom|left", "staticPreview"],
      guidance: {
        purpose: "Add a short text description to one focusable element, shown while it is hovered or focused.",
        use: [
          "A few words that add to an icon button's name, such as what the settings button opens.",
          "A brief explanation of a control or an abbreviation that need not stay on screen.",
        ],
        avoid: [
          "The only name of a control: give the control its own name (IconButton ariaLabel or visible text).",
          "Links, buttons or formatted text inside the bubble: use Popover.",
          "Errors, required steps or anything the reader must see: put the text on the page, next to the field or in an InlineAlert.",
          "Touch-only screens, which have no hover: keep the information visible.",
        ],
        behavior: [
          "Tooltip holds its own state; there is no open prop. It shows while its wrapper is hovered or holds focus, and hides on pointer leave, on blur and on Escape pressed while focus is inside it.",
          "It wraps exactly one element and adds the bubble's id to that element's aria-describedby, keeping ids already there. The text describes the element; it does not name it.",
          "Keyboard users reach it only through a focusable child, such as a button or a link.",
          "content is plain text: markup is shown as text, and an empty string shows the fallback \"Supplemental information unavailable\". The bubble ignores the pointer, so it cannot be hovered or clicked.",
          "In the browser the bubble is portaled into document.body with fixed positioning at placement (default top). It flips to the opposite side when there is no room and stays inside the viewport. While shown it takes the DS root and theme of its wrapper's place: data-tcrn-root and the closest themed ancestor's data-tcrn-theme when they sit on a wrapper element, nothing when they are on html or body. Server-rendered HTML holds it inside the wrapper until the page hydrates.",
          "staticPreview forces the bubble visible for documentation specimens, also in server-rendered HTML. It is not an open state you control, and Escape does not hide it.",
          "Inside a Dialog or a drawer the bubble is portaled into that modal's backdrop and painted above the panel (z-index 202, the panel 201), so it stays out of the inert page.",
          "In server-rendered HTML without React, mountStaticOverlayBoundary({ trigger, layer, kind: \"tooltip\", placement }) gives a role=\"tooltip\" layer the same portal, hover and focus reveal and Escape.",
        ],
      },
      layout: { sizing: "content", constraint: "The wrapper is an inline-flex box around its one child and is the anchor, so keep it content-sized: in a grid or a flex column, align it to start, or the bubble centers on the stretched box. The bubble wraps at 280px, ignores the pointer and takes no space in the page.", implementation: "overlay.css.ts" },
      usage: {
        imports: ["IconButton"], alignStart: true,
        element: lines(
          '<Tooltip content="Workspace settings and members">',
          '  <IconButton ariaLabel="Settings" iconName="settings" />',
          "</Tooltip>",
        ),
      },
      states: ["default", "placements", "long-text"],
      render: ({ state, locale }) => <TooltipScene state={state} locale={locale} />,
    },
    Dialog: {
      summary: {
        "zh-CN": "遮罩之上的模态对话框。打开状态由你持有：Esc、点遮罩和关闭按钮都调用 onOpenChange(false)。焦点进入对话框，Tab 留在其中，关闭后回到 triggerRef。",
        en: "A modal dialog over a backdrop. You hold open: Escape, a backdrop press and the close button call onOpenChange(false). Focus moves in, Tab stays inside, and focus returns to triggerRef.",
        ja: "背景の上に出るモーダルダイアログです。開閉状態は利用側が持ち、Esc・背景の操作・閉じるボタンで onOpenChange(false) が呼ばれます。フォーカスは中に移り、Tab は内側にとどまり、閉じると triggerRef に戻ります。",
        ko: "배경 위에 뜨는 모달 대화 상자입니다. 열림 상태는 사용하는 쪽이 갖고 Esc·배경 누르기·닫기 버튼에서 onOpenChange(false)를 호출합니다. 포커스가 안으로 옮겨지고 Tab은 안에 머물며, 닫으면 triggerRef로 돌아갑니다.",
        fr: "Boîte de dialogue modale sur un fond. Vous gérez open : Échap, un clic sur le fond et le bouton de fermeture appellent onOpenChange(false). Le focus y entre, Tab y reste, puis le focus revient à triggerRef.",
      },
      props: ["title", "open", "children", "onOpenChange", "triggerRef", "initialFocusRef", "closeLabel", "closeOnBackdropClick", "subtitle", "surface panel|stage", "size sm|md|lg"],
      guidance: {
        purpose: "Interrupt the page with a modal task that the reader finishes or dismisses before going on.",
        use: [
          "A short form or review that belongs to the current page, such as editing a policy.",
          "A warning that needs an answer before the reader goes on, such as a session that is about to end.",
          "A focused inspection of one item; surface=\"stage\" gives the dark showcase.",
        ],
        avoid: [
          "A yes or no confirmation of one action: use ConfirmActionDialog, or InlineConfirmBar when the page should stay usable.",
          "Context or one or two controls that need not block the page: use Popover.",
          "Long or multi-step work, or content worth linking to: give it its own page.",
        ],
        behavior: [
          "You hold the open state. Escape, a press on the backdrop itself and the close button call onOpenChange(false); without onOpenChange none of them closes the dialog. closeOnBackdropClick={false} keeps it open on backdrop presses, for content that must not be lost to a stray click.",
          "The close button appears only when you pass both closeLabel, its accessible name, and onOpenChange.",
          "When it opens, focus moves to initialFocusRef, or to the dialog itself. Tab and Shift+Tab cycle through the dialog's focusable elements, and focus that has reached the page behind is pulled back on the next Tab. When open turns false, focus returns to triggerRef; unmounting an open dialog does not move focus.",
          "In the browser it is portaled into document.body over a full-viewport backdrop. The backdrop takes the DS root and theme of the place the dialog is rendered: when data-tcrn-root and data-tcrn-theme sit on a wrapper element, as in the usage example, it carries data-tcrn-root and the data-tcrn-theme of the closest themed ancestor, and follows a theme change there while open; with both on html or body it inherits them and carries neither. While open, an empty template element stays at that place, the rest of the page is made inert and the document does not scroll. Server-rendered HTML holds only the dialog panel, in place and without the backdrop.",
          "Dialog renders the title as its heading, which names it, plus the optional subtitle and close button. Lay out your content with the package classes tcrn-dialog__body and tcrn-dialog__actions, as ConfirmActionDialog does.",
          "Keys pressed inside another dialog element, such as a Popover or a nested Dialog, are left to that element. A Menu, Popover, Tooltip or MultiSelect opened from inside the dialog is portaled into the dialog's backdrop and painted above the panel (z-index 202, the panel 201), so it is not in the inert page; Escape and a backdrop press dismiss such a layer before the dialog. A closed dialog renders nothing.",
        ],
      },
      layout: { sizing: "fixed", constraint: "Width presets sm 400px, md 480px (default) and lg 680px, each capped at viewport − 32px; the height caps at viewport − 32px and the dialog scrolls inside. It is centered over a full-viewport backdrop (z-index 200): the stage ink at 32% for the panel surface, near-black at 78% with a 4px blur for the stage surface. It takes no space in the page.", implementation: "overlay.css.ts" },
      usage: {
        typeImports: hooks, imports: ["Button", "Text"], setup: openState, alignStart: true,
        parameters: "{ onSave }: { onSave: () => void }",
        element: lines(
          "<Button ref={triggerRef} onClick={() => setOpen(true)}>Edit policy</Button>",
          '<Dialog title="Broadcast policy" closeLabel="Close" open={open} onOpenChange={setOpen} triggerRef={triggerRef}>',
          '  <div className="tcrn-dialog__body">',
          "    <Text>Changes reach every connected stream at once.</Text>",
          "  </div>",
          '  <div className="tcrn-dialog__actions">',
          '    <Button variant="quiet" onClick={() => setOpen(false)}>Cancel</Button>',
          '    <Button variant="primary" onClick={() => { onSave(); setOpen(false); }}>Save</Button>',
          "  </div>",
          "</Dialog>",
        ),
      },
      states: ["default", "initial-focus", "stage", "sizes"],
      render: ({ state, locale }) => <DialogScene state={state} locale={locale} />,
    },
    ConfirmActionDialog: {
      summary: {
        "zh-CN": "先聚焦“取消”的模态确认框。默认即打开；取消、Esc 和点遮罩都按取消处理。确认只调用 onConfirm，动作完成后由你关闭。",
        en: "A modal confirmation that focuses Cancel first. It is open by default; Cancel, Escape and a backdrop press cancel. Confirm only calls onConfirm, so you close it when the action is done.",
        ja: "最初にキャンセルへフォーカスするモーダルの確認です。既定で開いており、キャンセル・Esc・背景の操作は取り消しになります。確認は onConfirm を呼ぶだけなので、処理が終わったら利用側で閉じます。",
        ko: "처음에 취소로 포커스가 가는 모달 확인 창입니다. 기본으로 열려 있고 취소·Esc·배경 누르기는 취소로 처리합니다. 확인은 onConfirm만 호출하므로 작업이 끝나면 직접 닫습니다.",
        fr: "Confirmation modale qui cible d’abord Annuler. Elle est ouverte par défaut ; Annuler, Échap et un clic sur le fond annulent. Confirmer appelle seulement onConfirm : fermez-la une fois l’action terminée.",
      },
      props: ["title", "message", "confirmLabel", "cancelLabel", "open (default true)", "onConfirm", "onCancel", "onOpenChange", "triggerRef", "tone danger|warning", "disabled", "disabledReason"],
      guidance: {
        purpose: "Ask for an explicit yes or no before a consequential action, in a modal Dialog that focuses Cancel first.",
        use: [
          "Destructive or hard-to-undo actions: delete, purge, revoke, reset for everyone.",
          "An action whose consequence the reader must read before going on (tone=\"warning\").",
        ],
        avoid: [
          "Routine or easily reversed actions: act directly.",
          "A confirmation that belongs next to the row or section it affects, where blocking the page is too much: use InlineConfirmBar.",
          "Choices beyond confirm and cancel, or fields to fill in: use Dialog.",
        ],
        behavior: [
          "open defaults to true: rendering the component shows the dialog. Keep it unmounted, or pass open={false}, while it should be hidden.",
          "Focus starts on Cancel. Cancel calls onCancel, then onOpenChange(false), and focuses triggerRef. Escape and a press on the backdrop also call onCancel, then onOpenChange(false), but only when onCancel or onOpenChange is given; focus returns to triggerRef once open turns false.",
          "Confirm only calls onConfirm. The dialog stays open until you set open to false, so you can keep it while the action runs or after it fails.",
          "disabled keeps Confirm disabled and gives it disabledReason as its title and screen-reader text. Without a reason it falls back to the fixed English text \"Action is blocked until an authorized route clears it\".",
          "tone=\"danger\" (default) gives Confirm the danger variant; tone=\"warning\" gives it the primary variant.",
          "It is a Dialog: portaled into document.body over the backdrop, which takes the DS root and theme of the place the dialog is rendered (a wrapper's data-tcrn-root and data-tcrn-theme, as in the usage example), Tab stays inside, the rest of the page is inert and does not scroll while it is open, and focus returns to triggerRef when it closes. It has no close button and no subtitle.",
        ],
      },
      layout: { sizing: "fixed", constraint: "440px wide, capped at viewport − 32px, centered over the Dialog backdrop; it takes no space in the page. Cancel and Confirm sit at the end of the footer and wrap on a narrow screen.", implementation: "overlay.css.ts" },
      usage: {
        typeImports: hooks, imports: ["Button"], setup: openState, alignStart: true,
        parameters: "{ onDelete }: { onDelete: () => void }",
        element: lines(
          "<Button ref={triggerRef} onClick={() => setOpen(true)}>Delete project</Button>",
          "<ConfirmActionDialog open={open} onOpenChange={setOpen} triggerRef={triggerRef}",
          '  title="Delete this project?" message="Deleted projects can be restored for 30 days."',
          '  confirmLabel="Delete project" cancelLabel="Cancel"',
          "  onConfirm={() => { onDelete(); setOpen(false); }} />",
        ),
      },
      states: ["default", "warning", "disabled"],
      render: ({ state, locale }) => <ConfirmScene state={state} locale={locale} />,
    },
    InlineConfirmBar: {
      summary: {
        "zh-CN": "放在页面流中、紧挨受影响内容的第二步确认。默认打开并聚焦“取消”；取消和 Esc 按取消处理，确认只调用 onConfirm。不阻挡页面。",
        en: "A second step shown in the page flow, next to what it affects. It is open by default and focuses Cancel; Cancel and Escape cancel, and Confirm only calls onConfirm. Nothing is blocked.",
        ja: "影響する内容のそばに、ページの流れの中で出す 2 段目の確認です。既定で開いてキャンセルにフォーカスし、キャンセルと Esc は取り消し、確認は onConfirm を呼ぶだけです。ページは操作できるままです。",
        ko: "영향을 받는 내용 옆, 페이지 흐름 안에 표시하는 두 번째 확인 단계입니다. 기본으로 열리고 취소에 포커스가 갑니다. 취소와 Esc는 취소로 처리하고 확인은 onConfirm만 호출하며 페이지를 막지 않습니다.",
        fr: "Seconde étape affichée dans le flux de la page, près de ce qu’elle touche. Ouverte par défaut, elle cible Annuler ; Annuler et Échap annulent, Confirmer appelle seulement onConfirm. Rien n’est bloqué.",
      },
      props: ["message", "confirmLabel", "cancelLabel", "title", "open (default true)", "onConfirm", "onCancel", "onOpenChange", "triggerRef", "tone danger|warning", "disabled", "disabledReason"],
      guidance: {
        purpose: "Ask for a second, explicit step in the page itself, next to the content the action affects, without blocking the page.",
        use: [
          "Confirming a consequential action on one row, card or settings section, such as removing a member or resetting a value.",
          "Cases where the reader should keep seeing the affected content while deciding.",
        ],
        avoid: [
          "Page-wide or irreversible actions that must interrupt the reader: use ConfirmActionDialog.",
          "A message without a decision: use InlineAlert.",
          "Explanations longer than a sentence or two, or fields to fill in: use Dialog.",
        ],
        behavior: [
          "open defaults to true: show the bar by rendering it when the first step is pressed, or pass open. open={false} renders nothing.",
          "When the bar opens, focus moves to Cancel. Cancel, and Escape pressed inside the bar, call onCancel, then onOpenChange(false), and focus triggerRef; Escape does nothing when neither handler is given. Setting open to false also returns focus to triggerRef; unmounting the bar does not.",
          "Confirm only calls onConfirm; the bar stays until you close it.",
          "It is a region named by title, or by confirmLabel when there is no title, and described by message. A role, aria-label, aria-labelledby or aria-describedby you pass replaces these; other div attributes reach the root.",
          "disabled and disabledReason work as in ConfirmActionDialog, with the same English fallback. tone=\"danger\" (default) gives a red bar and the danger variant; tone=\"warning\" an amber bar and the primary variant.",
          "It sits in the page flow: no portal, no backdrop and no Tab containment, and the content after it moves down while it is shown.",
        ],
      },
      layout: { sizing: "fill", constraint: "The bar fills its parent's width in the page flow and pushes the following content down. The message grows from a 240px basis; the two small buttons keep their width and wrap below the message when the parent is narrow.", implementation: "overlay.css.ts" },
      usage: {
        typeImports: hooks, imports: ["Button"],
        parameters: "{ onRemove }: { onRemove: () => void }",
        setup: ["const [armed, setArmed] = useState(false);", "const triggerRef = useRef<HTMLButtonElement>(null);"],
        element: lines(
          "<div>",
          "  <Button ref={triggerRef} onClick={() => setArmed(true)}>Remove member</Button>",
          "</div>",
          "<InlineConfirmBar open={armed} onOpenChange={setArmed} triggerRef={triggerRef}",
          '  title="Remove this member?" message="They lose access to the project at once."',
          '  confirmLabel="Remove" cancelLabel="Keep member"',
          "  onConfirm={() => { onRemove(); setArmed(false); }} />",
        ),
      },
      states: ["default", "warning", "disabled", "two-stage"],
      render: ({ state, locale }) => <InlineConfirmScene state={state} locale={locale} />,
    },
    DetailDrawer: {
      summary: {
        "zh-CN": "贴在页面右侧的模态面板，用来查看一条记录，背后页面仍可见但不可操作。打开状态由你持有：Esc、点遮罩和关闭按钮都调用 onOpenChange(false)。窄屏从底部升起。",
        en: "A modal panel on the right for viewing one record; the page behind stays visible but inert. You hold open: Escape, a backdrop press and the close button call onOpenChange(false). It rises from the bottom on a narrow screen.",
        ja: "レコードを 1 件見るための右側のモーダルパネルです。背後のページは見えますが操作できません。開閉は利用側が持ち、Esc・背景の操作・閉じるボタンで onOpenChange(false) を呼びます。狭い画面では下から出ます。",
        ko: "레코드 하나를 보기 위한 오른쪽 모달 패널입니다. 뒤 페이지는 보이지만 조작할 수 없습니다. 열림 상태는 사용하는 쪽이 갖고 Esc·배경 누르기·닫기 버튼이 onOpenChange(false)를 호출합니다. 좁은 화면에서는 아래에서 올라옵니다.",
        fr: "Panneau modal à droite pour consulter une fiche ; la page derrière reste visible mais inerte. Vous gérez open : Échap, un clic sur le fond et le bouton de fermeture appellent onOpenChange(false). Il monte du bas sur écran étroit.",
      },
      props: ["title", "open", "children", "onOpenChange", "closeLabel", "triggerRef", "initialFocusRef", "subtitle", "size md|lg", "closeOnBackdropClick", "busy", "actions"],
      guidance: {
        purpose: "Show one record's details in a modal panel beside the list it came from, closed again when the reader is done.",
        use: [
          "Viewing a row or card in depth while the list behind stays in view: contact details, a metadata summary, a read-only record.",
          "Content that may be long and scroll; a footer with at most an \"open in a new page\" or \"edit\" entry.",
        ],
        avoid: [
          "Editing several fields: use ActionDrawer.",
          "A short decision that fits on one screen: use Dialog, or ConfirmActionDialog for yes or no.",
          "Two columns that must stay side by side: use SplitView. A page worth linking to or deep navigation: use its own page.",
        ],
        behavior: [
          "You hold the open state. Escape, a press on the backdrop itself and the close button call onOpenChange(false); the close button needs closeLabel, which is its accessible name. closeOnBackdropClick={false} keeps it open on a backdrop press.",
          "It is modal, the same behaviour as Dialog: when it opens, focus enters its scrolling body (or initialFocusRef), Tab and Shift+Tab stay inside the panel, and the rest of the page is made inert and does not scroll while it is open. Focus returns to triggerRef when open turns false; unmounting it does not move focus.",
          "In the browser it is portaled into document.body over a full-viewport backdrop (the stage ink at 32%). The backdrop takes the DS root and theme of the place the drawer is rendered, as Dialog's does, and an empty template stays at that place while it is open. Server-rendered HTML holds only the panel, in place and without the backdrop.",
          "The panel sits on the inline-end edge, full height, 480px wide (size=\"lg\" 680px). Below a 720px viewport it rises from the bottom edge, full width and at most 84% high, like the ShellMenu Sheet. The body scrolls and stays a Tab stop, so the arrow keys scroll it; busy marks the body aria-busy.",
          "A Menu, Popover, Tooltip or MultiSelect opened inside the drawer is portaled into the drawer's backdrop and painted above the panel (z-index 202 over the panel's 201), so it is not in the inert page; Escape and a backdrop press dismiss such a layer before the drawer.",
          "A closed drawer renders nothing.",
        ],
      },
      layout: { sizing: "fixed", constraint: "480px wide (size=\"lg\" 680px), full height on the inline-end edge over a full-viewport backdrop (z-index 200, stage ink 32%); below 720px it is a full-width bottom sheet, at most 84% high and never above the top band. It takes no space in the page.", implementation: "overlay.css.ts" },
      usage: {
        typeImports: hooks, imports: ["Button", "KeyValueList", "LinkButton"], setup: openState, alignStart: true,
        parameters: "{ record }: { record: { owner: string } }",
        element: lines(
          "<Button ref={triggerRef} onClick={() => setOpen(true)}>View record</Button>",
          '<DetailDrawer title="North Star Logistics" subtitle="Customer CUS-2026-0412" closeLabel="Close"',
          "  open={open} onOpenChange={setOpen} triggerRef={triggerRef}",
          '  actions={<LinkButton href="/customers/cus-2026-0412" variant="quiet" className="tcrn-drawer__footer-start">Open in a new page</LinkButton>}>',
          '  <KeyValueList items={[{ key: "owner", label: "Account owner", value: record.owner }]} />',
          "</DetailDrawer>",
        ),
      },
      states: ["default", "large", "busy"],
      render: ({ state, locale }) => <DetailDrawerScene state={state} locale={locale} />,
    },
    ActionDrawer: {
      summary: {
        "zh-CN": "贴在页面右侧的模态面板，用来不离开当前页面完成一次多字段的新建或编辑，有明确的提交和取消。焦点进入第一个字段；有未保存改动时关闭请求把底栏换成放弃确认。窄屏从底部升起。",
        en: "A modal panel on the right for a multi-field create or edit without leaving the page, with an explicit submit and cancel. Focus enters the first field; a close request with unsaved input swaps the footer for a discard confirmation. It rises from the bottom on a narrow screen.",
        ja: "ページを離れずに複数項目の作成・編集を行う右側のモーダルパネルで、送信と取消が明確です。フォーカスは最初の項目に入り、未保存のまま閉じようとすると下部が破棄確認に変わります。狭い画面では下から出ます。",
        ko: "페이지를 떠나지 않고 여러 필드를 만들거나 편집하는 오른쪽 모달 패널로, 제출과 취소가 분명합니다. 포커스가 첫 필드에 들어가며, 저장하지 않은 채 닫으려 하면 하단이 취소 확인으로 바뀝니다. 좁은 화면에서는 아래에서 올라옵니다.",
        fr: "Panneau modal à droite pour créer ou modifier plusieurs champs sans quitter la page, avec un envoi et une annulation explicites. Le focus entre dans le premier champ ; une demande de fermeture avec des modifications non enregistrées remplace le pied par une confirmation d’abandon. Il monte du bas sur écran étroit.",
      },
      props: ["title", "open", "children", "onOpenChange", "closeLabel", "actions", "triggerRef", "initialFocusRef", "subtitle", "size md|lg", "closeOnBackdropClick", "busy"],
      guidance: {
        purpose: "Create or edit a record with several fields in a modal panel, without leaving the page behind it.",
        use: [
          "A multi-field form that belongs to the current list or record: new customer, edit details.",
          "Work the reader should finish or deliberately abandon, with Save and Cancel in the footer.",
        ],
        avoid: [
          "Only reading a record: use DetailDrawer.",
          "A single yes or no, or one short confirmation: use ConfirmActionDialog, or InlineConfirmBar beside the affected row.",
          "A long, multi-step flow, or something worth linking to: give it its own page.",
        ],
        behavior: [
          "You hold the open state. Escape, a press on the backdrop and the close button call onOpenChange(false); with unsaved input, keep it open and swap the footer actions for an InlineConfirmBar that asks whether to discard (its Keep editing is focused, Escape means keep editing).",
          "actions is required: the footer holds the submit and cancel. Focus enters initialFocusRef, which should point at the first field; without it, focus enters the body.",
          "It is modal, the same behaviour as Dialog and DetailDrawer: Tab stays inside the panel, the rest of the page is inert and does not scroll, and focus returns to triggerRef on close. The body is not a Tab stop; its fields are.",
          "In the browser it is portaled into document.body over a full-viewport backdrop (the stage ink at 32%) that takes the drawer's place's DS root and theme; server-rendered HTML holds only the panel. Below 720px it rises from the bottom, full width.",
          "A Menu, Popover, Tooltip or MultiSelect opened inside is painted above the panel in the drawer's backdrop (z-index 202), not in the inert page; a submit failure belongs at the top of the body in an InlineAlert, not a Toast. A closed drawer renders nothing.",
        ],
      },
      layout: { sizing: "fixed", constraint: "480px wide (size=\"lg\" 680px), full height on the inline-end edge over a full-viewport backdrop (z-index 200, stage ink 32%); below 720px a full-width bottom sheet at most 84% high. Its fields fill the panel body; it takes no space in the page.", implementation: "overlay.css.ts" },
      usage: {
        typeImports: hooks, imports: ["Button", "Input"], setup: openState, alignStart: true,
        parameters: "{ onSave }: { onSave: () => void }",
        element: lines(
          "<Button ref={triggerRef} onClick={() => setOpen(true)}>Edit customer</Button>",
          '<ActionDrawer title="Edit customer" closeLabel="Close" open={open} onOpenChange={setOpen} triggerRef={triggerRef}',
          '  actions={<><Button variant="quiet" onClick={() => setOpen(false)}>Cancel</Button><Button variant="primary" onClick={() => { onSave(); setOpen(false); }}>Save</Button></>}>',
          '  <label style={{ display: "grid", gap: "var(--tcrn-space-1)" }}>Customer name<Input name="name" /></label>',
          "</ActionDrawer>",
        ),
      },
      states: ["default", "discard"],
      render: ({ state, locale }) => <ActionDrawerScene state={state} locale={locale} />,
    },
  },
} as const satisfies ComponentFamily;
