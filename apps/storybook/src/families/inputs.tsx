import type { ReactNode } from "react";
import {
  Button, Checkbox, DatePicker, DateRangePicker, Field, FileUpload, FormColumn, Input, MultiSelect, NumberInput, RadioGroup,
  SearchInput, Select, SuggestInput, Switch, Textarea,
  TimeInput,
} from "@tcrn/ui-react/approved";
import type { DocsLocale } from "../approved-source.js";
import type { FileUploadItem } from "@tcrn/ui-react/approved";
import type { ComponentFamily } from "./types.js";

// Sample product copy of the Field and FormColumn examples, in the five documentation locales.
const en = {
  project: "Project name", projectHint: "Visible to your team", projectValue: "Quarterly review", projectError: "Enter a project name",
  email: "Email", emailHint: "Used to sign in and receive notifications", emailError: "The email address is incomplete",
  billing: "Billing email", billingReason: "Set by an administrator for everyone",
  longLabel: "Primary billing email address of the organization",
  longHint: "Used for the invoices, receipts and renewal reminders sent every quarter",
  longError: "The address’s domain does not match any verified domain of the organization",
  note: "Note", noteHint: "Up to 200 characters", noteError: "32 characters too long; shorten it", noteValue: "Welcome to the design team.",
  member: "Add a member", memberHint: "Search by name or email", memberError: "Type at least 2 characters", memberPlaceholder: "Name or email",
  team: "Team", teamHint: "Pick a suggestion or type your own", teamError: "A team name has at most 20 characters",
  teams: ["Design", "Engineering", "Operations"], teamLong: "Design and brand experience, east and south",
  role: "Role", roleHint: "Decides which menus are shown", roleError: "Choose a role",
  roles: ["Choose", "Member", "Administrator", "Read only"],
  projects: "Followed projects", projectsHint: "Choose one or more", projectsError: "Choose at least one project", projectsEmpty: "Choose projects",
  projectOptions: ["Quarterly review", "Product launch", "Autumn hiring"],
  seats: "Seats", seatsHint: "Up to 120 seats", seatsError: "Out of range: 1–120",
  due: "Due date", dueHint: "In the team’s time zone", dueError: "The due date can’t be before today",
  terms: "I have read and agree to the terms of service", termsHint: "You confirm again when the terms change", termsError: "Agree to the terms to continue",
  visibility: "Visibility", visibilityHint: "You can change it later in settings", visibilityError: "Choose who can see it",
  visibilityOptions: ["Public", "Team only", "Private"], publicDescription: "All members can see it",
  archive: "Archive automatically", archiveHint: "Projects with no update for 30 days are archived", archiveError: "Not saved; it is off again",
  owner: "Owner", ownerPlaceholder: "Choose an owner", owners: ["Lin Xiao", "Zhou Lan", "Chen Yiming"],
  description: "Description", descriptionValue: "Review the release pace and the hiring of this quarter.",
  save: "Save", cancel: "Cancel",
};

const uploadCopy: Readonly<Record<DocsLocale, {
  label: string; hint: string; requiredError: string; disabledReason: string;
  completedName: string; uploadingName: string; queuedName: string; rejectedName: string;
  unsupported: string; tooLarge: string; failed: string;
}>> = {
  "zh-CN": {
    label: "附件", hint: "PDF、PNG或JPG · 每个不超过 10 MB · 最多 5 个", requiredError: "请选择至少一个文件", disabledReason: "此记录不接受附件",
    completedName: "批准记录.pdf", uploadingName: "季度导出.pdf", queuedName: "设计参考.png", rejectedName: "setup.exe",
    unsupported: "文件类型不受支持（仅支持 PDF、PNG 或 JPG），未添加", tooLarge: "超过 10 MB，未添加", failed: "上传失败：网络连接中断",
  },
  en: {
    label: "Attachments", hint: "PDF, PNG, or JPG · up to 10 MB each · 5 files max", requiredError: "Choose at least one file", disabledReason: "This record does not accept attachments",
    completedName: "approved-record.pdf", uploadingName: "quarterly-export.pdf", queuedName: "design-reference.png", rejectedName: "setup.exe",
    unsupported: "Unsupported file type (use PDF, PNG, or JPG) — not added", tooLarge: "Larger than 10 MB — not added", failed: "Upload failed: the network connection was interrupted",
  },
  ja: {
    label: "添付ファイル", hint: "PDF、PNG、または JPG · 1 ファイル 10 MB まで · 最大 5 件", requiredError: "ファイルを 1 件以上選択してください", disabledReason: "この記録にはファイルを添付できません",
    completedName: "承認記録.pdf", uploadingName: "四半期エクスポート.pdf", queuedName: "デザイン資料.png", rejectedName: "setup.exe",
    unsupported: "対応していないファイル形式です（PDF、PNG、JPG のみ）。追加されませんでした", tooLarge: "10 MB を超えています。追加されませんでした", failed: "アップロードに失敗しました：ネットワーク接続が中断されました",
  },
  ko: {
    label: "첨부 파일", hint: "PDF, PNG 또는 JPG · 파일당 최대 10MB · 최대 5개", requiredError: "파일을 하나 이상 선택하세요", disabledReason: "이 기록에는 파일을 첨부할 수 없습니다",
    completedName: "승인 기록.pdf", uploadingName: "분기 내보내기.pdf", queuedName: "디자인 참고.png", rejectedName: "setup.exe",
    unsupported: "지원하지 않는 파일 형식입니다(PDF, PNG, JPG만 가능). 추가되지 않았습니다", tooLarge: "10MB를 초과해 추가되지 않았습니다", failed: "업로드 실패: 네트워크 연결이 끊겼습니다",
  },
  fr: {
    label: "Pièces jointes", hint: "PDF, PNG ou JPG · 10 Mo max. par fichier · 5 fichiers max.", requiredError: "Choisissez au moins un fichier", disabledReason: "Ce dossier n’accepte pas de pièces jointes",
    completedName: "dossier-validé.pdf", uploadingName: "export-trimestriel.pdf", queuedName: "référence-design.png", rejectedName: "setup.exe",
    unsupported: "Type de fichier non accepté (PDF, PNG ou JPG uniquement) — non ajouté", tooLarge: "Dépasse 10 Mo — non ajouté", failed: "Échec de l’envoi : la connexion réseau a été interrompue",
  },
};

const dateTimeCopy: Readonly<Record<DocsLocale, {
  range: string; hint: string; start: string; end: string; orderError: string;
  disabledReason: string; time: string; timeHint: string; timeError: string;
}>> = {
  "zh-CN": { range: "复核日期范围", hint: "包含结束日期", start: "开始日期", end: "结束日期", orderError: "结束日期不得早于开始日期。", disabledReason: "此记录的日期已锁定", time: "复核时间", timeHint: "按团队所在时区", timeError: "请选择营业时间内的时刻", },
  en: { range: "Review date range", hint: "Include the end date", start: "Start date", end: "End date", orderError: "End date must be on or after the start date.", disabledReason: "The dates are locked for this record", time: "Review time", timeHint: "In the team’s time zone", timeError: "Choose a time during business hours", },
  ja: { range: "確認する期間", hint: "終了日を含みます", start: "開始日", end: "終了日", orderError: "終了日は開始日以降の日付にしてください。", disabledReason: "この記録の日付はロックされています", time: "確認時刻", timeHint: "チームのタイムゾーンで", timeError: "営業時間内の時刻を選んでください", },
  ko: { range: "검토 날짜 범위", hint: "종료 날짜를 포함합니다", start: "시작 날짜", end: "종료 날짜", orderError: "종료 날짜는 시작 날짜와 같거나 이후여야 합니다.", disabledReason: "이 기록의 날짜는 잠겨 있습니다", time: "검토 시간", timeHint: "팀 시간대 기준", timeError: "업무 시간 중에서 선택하세요", },
  fr: { range: "Période de revue", hint: "La date de fin est incluse", start: "Date de début", end: "Date de fin", orderError: "La date de fin doit être égale ou postérieure à la date de début.", disabledReason: "Les dates de ce dossier sont verrouillées", time: "Heure de revue", timeHint: "Dans le fuseau de l’équipe", timeError: "Choisissez une heure pendant les heures ouvrées", },
};

function DateRangeStory({ locale, state }: { locale: DocsLocale; state: string }) {
  const c = dateTimeCopy[locale];
  const fieldError = state === "field-error" ? c.orderError : undefined;
  const value = state === "order-error"
    ? { start: "2026-05-02", end: "2026-05-01" }
    : state === "start-only" ? { start: "2026-05-01", end: "" } : undefined;
  const inner = (
    <FormColumn>
      <Field label={c.range} hint={c.hint} error={fieldError} required={state === "required"} locale={locale}>
        <DateRangePicker
          startName={`range-start-${state}`}
          endName={`range-end-${state}`}
          locale={locale}
          startLabel={c.start}
          endLabel={c.end}
          min="2026-01-01"
          max="2026-12-31"
          defaultValue={value ?? (state === "filled" ? { start: "2026-05-01", end: "2026-05-12" } : undefined)}
          disabled={state === "disabled"}
          disabledReason={state === "disabled" ? c.disabledReason : undefined}
        />
      </Field>
    </FormColumn>
  );
  return state === "narrow" ? <div style={{ maxInlineSize: "20rem" }}>{inner}</div> : inner;
}

function TimeInputStory({ locale, state }: { locale: DocsLocale; state: string }) {
  const c = dateTimeCopy[locale];
  const hasError = state === "error";
  const isDisabled = state === "disabled";
  return (
    <FormColumn>
      <Field label={c.time} hint={c.timeHint} error={hasError ? c.timeError : undefined} required={state === "required"} locale={locale}>
        <TimeInput
          name={`review-time-${state}`}
          locale={locale}
          min="09:00"
          max="17:30"
          step={60}
          defaultValue="10:15"
          readOnly={state === "readonly"}
          disabled={isDisabled}
          disabledReason={isDisabled ? c.disabledReason : undefined}
        />
      </Field>
    </FormColumn>
  );
}

function FileUploadStory({ locale, state }: { locale: DocsLocale; state: string }) {
  const c = uploadCopy[locale];
  const multiple: FileUploadItem[] = [
    { id: "complete", name: c.completedName, size: 1_200_000, status: "complete" },
    { id: "uploading", name: c.uploadingName, size: 8_200_000, status: "uploading", progress: 45 },
    { id: "queued", name: c.queuedName, size: 480_000, status: "queued" },
  ];
  const one: FileUploadItem[] = [{ id: "single", name: c.completedName, size: 1_200_000, status: "complete" }];
  const rejected: FileUploadItem[] = [{ id: "rejected", name: c.rejectedName, size: 1_000_000, status: "rejected", error: c.unsupported }];
  const oversized: FileUploadItem[] = [{ id: "oversized", name: c.completedName, size: 12_000_000, status: "rejected", error: c.tooLarge }];
  const failed: FileUploadItem[] = [{ id: "failed", name: c.uploadingName, size: 1_200_000, status: "failed", error: c.failed }];
  const atLimit: FileUploadItem[] = Array.from({ length: 5 }, (_item, index) => ({ id: `limit-${index}`, name: `${c.completedName.replace(".pdf", "")}-${index + 1}.pdf`, size: 450_000, status: "queued" }));
  const isRequired = state === "default" || state === "required";
  const hasError = state === "required";
  const files = state === "multiple" ? multiple : state === "single" ? one : state === "type-error" ? rejected : state === "size-error" ? oversized : state === "failed" ? failed : state === "limit" ? atLimit : undefined;
  const previewState = state === "hover" || state === "focus" || state === "drag-over" ? state : undefined;
  return (
    <FormColumn>
      <Field label={c.label} hint={c.hint} error={hasError ? c.requiredError : undefined} required={isRequired} locale={locale}>
        <FileUpload
          locale={locale}
          name={`attachments-${state}`}
          files={files}
          data-tcrn-preview-state={previewState}
          maxFiles={state === "single" ? 1 : 5}
          disabled={state === "disabled"}
          disabledReason={state === "disabled" ? c.disabledReason : undefined}
          onFilesChange={() => undefined}
          onRetry={() => undefined}
        />
      </Field>
    </FormColumn>
  );
}
const copy: Readonly<Record<DocsLocale, typeof en>> = {
  "zh-CN": {
    project: "项目名称", projectHint: "对团队成员可见", projectValue: "季度复盘", projectError: "请填写项目名称",
    email: "邮箱", emailHint: "用于登录和接收通知", emailError: "邮箱格式不完整",
    billing: "计费邮箱", billingReason: "由管理员统一设置",
    longLabel: "组织用于接收账单的主要邮箱地址",
    longHint: "用于每季度发送的发票、收据和续订提醒",
    longError: "该地址的域名与组织已验证的域名都不一致",
    note: "附言", noteHint: "最多 200 字", noteError: "已超出 32 字，请删减", noteValue: "欢迎加入设计组。",
    member: "添加成员", memberHint: "按姓名或邮箱查找", memberError: "至少输入 2 个字符", memberPlaceholder: "姓名或邮箱",
    team: "团队", teamHint: "可从建议中选，也可直接输入", teamError: "团队名称不能超过 20 个字",
    teams: ["设计组", "研发组", "运营组"], teamLong: "设计组与品牌体验共建小组（华东与华南）",
    role: "角色", roleHint: "决定可见的菜单", roleError: "请选择角色",
    roles: ["请选择", "成员", "管理员", "只读"],
    projects: "关注项目", projectsHint: "可多选", projectsError: "至少选择一个项目", projectsEmpty: "选择项目",
    projectOptions: ["季度复盘", "产品发布", "秋季招聘"],
    seats: "席位", seatsHint: "最多 120 席", seatsError: "超出范围：1–120",
    due: "截止日期", dueHint: "按团队所在时区", dueError: "截止日期不能早于今天",
    terms: "我已阅读并同意服务条款", termsHint: "条款更新后需要重新确认", termsError: "需要同意条款后才能继续",
    visibility: "可见性", visibilityHint: "之后可以在设置里修改", visibilityError: "请选择可见性",
    visibilityOptions: ["公开", "仅团队", "私密"], publicDescription: "所有成员可见",
    archive: "自动归档", archiveHint: "30 天无更新的项目自动归档", archiveError: "没能保存，已恢复为关闭",
    owner: "负责人", ownerPlaceholder: "请选择负责人", owners: ["林晓", "周岚", "陈一鸣"],
    description: "描述", descriptionValue: "复盘本季度的发布节奏和招聘进度。",
    save: "保存", cancel: "取消",
  },
  en,
  ja: {
    project: "プロジェクト名", projectHint: "チームのメンバーに表示されます", projectValue: "四半期レビュー", projectError: "プロジェクト名を入力してください",
    email: "メールアドレス", emailHint: "ログインと通知の受け取りに使います", emailError: "メールアドレスの形式が不完全です",
    billing: "請求先メールアドレス", billingReason: "管理者が全員分を設定します",
    longLabel: "組織の請求書を受け取る主なメールアドレス",
    longHint: "四半期ごとに送る請求書、領収書、更新のお知らせに使います",
    longError: "このアドレスのドメインは、組織で確認済みのどのドメインとも一致しません",
    note: "メモ", noteHint: "200 文字まで", noteError: "32 文字超えています。短くしてください", noteValue: "デザインチームへようこそ。",
    member: "メンバーを追加", memberHint: "名前またはメールアドレスで検索", memberError: "2 文字以上入力してください", memberPlaceholder: "名前またはメールアドレス",
    team: "チーム", teamHint: "候補から選ぶか、そのまま入力します", teamError: "チーム名は 20 文字までです",
    teams: ["デザイン", "開発", "運用"], teamLong: "デザインとブランド体験の合同チーム（東日本と西日本）",
    role: "役割", roleHint: "表示されるメニューが決まります", roleError: "役割を選んでください",
    roles: ["選んでください", "メンバー", "管理者", "閲覧のみ"],
    projects: "フォロー中のプロジェクト", projectsHint: "複数選べます", projectsError: "プロジェクトを 1 つ以上選んでください", projectsEmpty: "プロジェクトを選択",
    projectOptions: ["四半期レビュー", "製品の発表", "秋の採用"],
    seats: "席数", seatsHint: "最大 120 席", seatsError: "範囲外です：1–120",
    due: "期日", dueHint: "チームのタイムゾーンで", dueError: "期日を今日より前にはできません",
    terms: "利用規約を読み、同意しました", termsHint: "規約が変わったら、もう一度確認します", termsError: "続けるには規約への同意が必要です",
    visibility: "公開範囲", visibilityHint: "あとで設定から変更できます", visibilityError: "公開範囲を選んでください",
    visibilityOptions: ["公開", "チームのみ", "非公開"], publicDescription: "すべてのメンバーに表示",
    archive: "自動アーカイブ", archiveHint: "30 日間更新のないプロジェクトをアーカイブします", archiveError: "保存できず、オフに戻しました",
    owner: "担当者", ownerPlaceholder: "担当者を選んでください", owners: ["林 暁", "周 嵐", "陳 一鳴"],
    description: "説明", descriptionValue: "今四半期のリリースの進め方と採用の状況を振り返ります。",
    save: "保存", cancel: "キャンセル",
  },
  ko: {
    project: "프로젝트 이름", projectHint: "팀원에게 표시됩니다", projectValue: "분기 회고", projectError: "프로젝트 이름을 입력하세요",
    email: "이메일", emailHint: "로그인과 알림 수신에 사용합니다", emailError: "이메일 형식이 완전하지 않습니다",
    billing: "청구 이메일", billingReason: "관리자가 모두에게 설정합니다",
    longLabel: "조직의 청구서를 받는 기본 이메일 주소",
    longHint: "분기마다 보내는 청구서, 영수증, 갱신 알림에 사용합니다",
    longError: "이 주소의 도메인이 조직에서 확인된 어떤 도메인과도 일치하지 않습니다",
    note: "메모", noteHint: "최대 200자", noteError: "32자를 넘었습니다. 줄여 주세요", noteValue: "디자인 팀에 오신 것을 환영합니다.",
    member: "멤버 추가", memberHint: "이름이나 이메일로 찾기", memberError: "2자 이상 입력하세요", memberPlaceholder: "이름 또는 이메일",
    team: "팀", teamHint: "제안에서 고르거나 직접 입력하세요", teamError: "팀 이름은 최대 20자입니다",
    teams: ["디자인", "개발", "운영"], teamLong: "디자인과 브랜드 경험 공동 팀(동부와 남부)",
    role: "역할", roleHint: "보이는 메뉴가 정해집니다", roleError: "역할을 선택하세요",
    roles: ["선택하세요", "멤버", "관리자", "읽기 전용"],
    projects: "팔로우하는 프로젝트", projectsHint: "여러 개를 고를 수 있습니다", projectsError: "프로젝트를 하나 이상 고르세요", projectsEmpty: "프로젝트 선택",
    projectOptions: ["분기 회고", "제품 출시", "가을 채용"],
    seats: "좌석 수", seatsHint: "최대 120석", seatsError: "범위를 벗어났습니다: 1–120",
    due: "마감일", dueHint: "팀 시간대 기준", dueError: "마감일은 오늘보다 이를 수 없습니다",
    terms: "서비스 약관을 읽고 동의합니다", termsHint: "약관이 바뀌면 다시 확인합니다", termsError: "계속하려면 약관에 동의해야 합니다",
    visibility: "공개 범위", visibilityHint: "나중에 설정에서 바꿀 수 있습니다", visibilityError: "공개 범위를 선택하세요",
    visibilityOptions: ["공개", "팀만", "비공개"], publicDescription: "모든 멤버에게 표시",
    archive: "자동 보관", archiveHint: "30일 동안 업데이트가 없는 프로젝트를 보관합니다", archiveError: "저장하지 못해 다시 꺼졌습니다",
    owner: "담당자", ownerPlaceholder: "담당자를 선택하세요", owners: ["린샤오", "저우란", "천이밍"],
    description: "설명", descriptionValue: "이번 분기의 출시 속도와 채용 진행을 돌아봅니다.",
    save: "저장", cancel: "취소",
  },
  fr: {
    project: "Nom du projet", projectHint: "Visible par les membres de l’équipe", projectValue: "Bilan trimestriel", projectError: "Saisissez un nom de projet",
    email: "E-mail", emailHint: "Sert à se connecter et à recevoir les notifications", emailError: "L’adresse e-mail est incomplète",
    billing: "E-mail de facturation", billingReason: "Défini par un administrateur pour tous",
    longLabel: "Adresse e-mail de facturation principale de l’organisation",
    longHint: "Utilisée pour les factures, les reçus et les rappels de renouvellement envoyés chaque trimestre",
    longError: "Le domaine de l’adresse ne correspond à aucun domaine vérifié de l’organisation",
    note: "Note", noteHint: "200 caractères au maximum", noteError: "32 caractères de trop ; raccourcissez-la", noteValue: "Bienvenue dans l’équipe design.",
    member: "Ajouter un membre", memberHint: "Recherche par nom ou e-mail", memberError: "Saisissez au moins 2 caractères", memberPlaceholder: "Nom ou e-mail",
    team: "Équipe", teamHint: "Choisissez une suggestion ou saisissez la vôtre", teamError: "Un nom d’équipe compte 20 caractères au plus",
    teams: ["Design", "Ingénierie", "Exploitation"], teamLong: "Design et expérience de marque, est et sud",
    role: "Rôle", roleHint: "Détermine les menus affichés", roleError: "Choisissez un rôle",
    roles: ["Choisir", "Membre", "Administrateur", "Lecture seule"],
    projects: "Projets suivis", projectsHint: "Un ou plusieurs choix", projectsError: "Choisissez au moins un projet", projectsEmpty: "Choisir des projets",
    projectOptions: ["Bilan trimestriel", "Lancement produit", "Recrutement d’automne"],
    seats: "Places", seatsHint: "120 places au maximum", seatsError: "Hors limites : 1–120",
    due: "Échéance", dueHint: "Dans le fuseau horaire de l’équipe", dueError: "L’échéance ne peut pas précéder aujourd’hui",
    terms: "J’ai lu et j’accepte les conditions d’utilisation", termsHint: "À confirmer de nouveau quand les conditions changent", termsError: "Acceptez les conditions pour continuer",
    visibility: "Visibilité", visibilityHint: "Modifiable plus tard dans les réglages", visibilityError: "Choisissez qui peut le voir",
    visibilityOptions: ["Public", "Équipe seulement", "Privé"], publicDescription: "Visible par tous les membres",
    archive: "Archivage automatique", archiveHint: "Les projets sans mise à jour depuis 30 jours sont archivés", archiveError: "Non enregistré ; l’option est de nouveau désactivée",
    owner: "Responsable", ownerPlaceholder: "Choisir un responsable", owners: ["Lin Xiao", "Zhou Lan", "Chen Yiming"],
    description: "Description", descriptionValue: "Revoir le rythme des livraisons et les recrutements du trimestre.",
    save: "Enregistrer", cancel: "Annuler",
  },
};

/**
 * The eleven input controls of board 06 in a Field each: with their help, or with an error and
 * the help kept. Names carry a suffix, since the portal shows both sets on one page.
 */
function ControlFields({ locale, errors }: { locale: DocsLocale; errors: boolean }) {
  const c = copy[locale];
  const key = errors ? "error" : "default";
  const roles = [{ value: "", label: c.roles[0], disabled: true }, { value: "member", label: c.roles[1] }, { value: "admin", label: c.roles[2] }, { value: "viewer", label: c.roles[3] }];
  const projects = [{ value: "review", label: c.projectOptions[0] }, { value: "launch", label: c.projectOptions[1] }, { value: "hiring", label: c.projectOptions[2] }];
  const visibility = [{ value: "public", label: c.visibilityOptions[0], description: c.publicDescription }, { value: "team", label: c.visibilityOptions[1] }, { value: "private", label: c.visibilityOptions[2] }];
  const error = (text: string) => errors ? text : undefined;
  return (
    <FormColumn>
      <Field label={c.project} hint={c.projectHint} error={error(c.projectError)} required locale={locale}>
        <Input name={`project-${key}`} defaultValue={errors ? undefined : c.projectValue} />
      </Field>
      <Field label={c.note} hint={c.noteHint} error={error(c.noteError)} locale={locale}>
        <Textarea name={`note-${key}`} defaultValue={errors ? c.noteValue.repeat(6) : c.noteValue} />
      </Field>
      <Field label={c.member} hint={c.memberHint} error={error(c.memberError)} locale={locale}>
        <SearchInput name={`member-${key}`} placeholder={c.memberPlaceholder} defaultValue={errors ? "l" : undefined} />
      </Field>
      <Field label={c.team} hint={c.teamHint} error={error(c.teamError)} locale={locale}>
        <SuggestInput name={`team-${key}`} suggestions={c.teams} defaultValue={errors ? c.teamLong : c.teams[0]} />
      </Field>
      <Field label={c.role} hint={c.roleHint} error={error(c.roleError)} required locale={locale}>
        <Select name={`role-${key}`} options={roles} defaultValue={errors ? "" : "member"} />
      </Field>
      <Field label={c.projects} hint={c.projectsHint} error={error(c.projectsError)} locale={locale}>
        <MultiSelect name={`projects-${key}`} presentation="dropdown" emptySelectionLabel={c.projectsEmpty} options={projects} defaultValue={errors ? [] : ["review", "launch"]} />
      </Field>
      <Field label={c.seats} hint={c.seatsHint} error={error(c.seatsError)} locale={locale}>
        <NumberInput name={`seats-${key}`} min={1} max={120} defaultValue={errors ? 130 : 24} />
      </Field>
      <Field label={c.due} hint={c.dueHint} error={error(c.dueError)} locale={locale}>
        <DatePicker name={`due-${key}`} defaultValue={errors ? "2026-11-02" : "2026-12-20"} />
      </Field>
      <Field label={c.terms} hint={c.termsHint} error={error(c.termsError)} locale={locale}>
        <Checkbox name={`terms-${key}`} />
      </Field>
      <Field label={c.visibility} hint={c.visibilityHint} error={error(c.visibilityError)} locale={locale}>
        <RadioGroup legend={c.visibility} name={`visibility-${key}`} options={visibility} defaultValue={errors ? undefined : "team"} />
      </Field>
      <Field label={c.archive} hint={c.archiveHint} error={error(c.archiveError)} locale={locale}>
        <Switch name={`archive-${key}`} label={c.archive} defaultChecked={!errors} />
      </Field>
    </FormColumn>
  );
}

/** A short form in FormColumn: two fields with help or an error, a select, a textarea and the actions. */
function ColumnForm({ locale, name }: { locale: DocsLocale; name: string }) {
  const c = copy[locale];
  const owners = [{ value: "", label: c.ownerPlaceholder, disabled: true }, ...c.owners.map((label, index) => ({ value: `owner-${index}`, label }))];
  return (
    <FormColumn actions={<><Button variant="primary" type="submit">{c.save}</Button><Button type="reset">{c.cancel}</Button></>}>
      <Field label={c.project} hint={c.projectHint} required locale={locale}><Input name={`${name}-project`} defaultValue={c.projectValue} /></Field>
      <Field label={c.owner} locale={locale}><Select name={`${name}-owner`} options={owners} defaultValue="owner-0" /></Field>
      <Field label={c.due} error={c.dueError} locale={locale}><DatePicker name={`${name}-due`} defaultValue="2026-11-02" /></Field>
      <Field label={c.description} locale={locale}><Textarea name={`${name}-description`} defaultValue={c.descriptionValue} /></Field>
    </FormColumn>
  );
}

/** A form element around an example, so its Save and Cancel act on it and leave the page. */
const Form = ({ children }: { children: ReactNode }) => <form onSubmit={(event) => event.preventDefault()}>{children}</form>;

/**
 * Formal input and selection components of board 06-inputs, and the adopted Field and
 * FormColumn. Fill fields sit in the project's own form column, or in FormColumn when the
 * project has none; hostColumn states that obligation for the usage example and the AI shard.
 */
export const inputs = {
  id: "inputs",
  group: "Inputs and selection",
  source: "apps/storybook/src/families/inputs.tsx",
  specimen: "apps/storybook/src/families/inputs.tsx",
  required: [],
  optional: [],
  hostColumn: {
    usage: {
      imports: ["FormColumn"],
      preamble: [
        "// Fields fill their form column. If the target project already has a form-column token,",
        "// layout rule or container, put the fields in it instead of FormColumn and record its class",
        "// and CSS source in declaration.fieldColumns. Without one, keep FormColumn.",
      ],
      wrap: ["<FormColumn>", "</FormColumn>"],
    },
    contract: {
      owner: "the target project's form column, or FormColumn when the project has none",
      inspectBeforeGeneration: "Read the target project's existing form-column token, layout rule or container component. If one exists, put the fields in it and record its class and CSS source in declaration.fieldColumns; do not copy the documentation column or invent a DS width token.",
      missing: "No project form column: put the fields in FormColumn from @tcrn/ui-react/approved (component/FormColumn). It needs no fieldColumns entry.",
      templateInput: "The template renders FormColumn. To use the project's own column, replace FormColumn with an element carrying that column's literal class and record the class and its CSS source in declaration.fieldColumns; the browser layout check measures either column, and computed or indirect layouts need it.",
      checks: ["scripts/consumer-contract-check.mjs", "scripts/consumer-layout-check.mjs"],
    },
  },
  formal: {
    Input: {
      states: ["default", "filled", "hover", "focus", "readonly", "disabled", "error", "error-focus"],
      layout: { sizing: "fill", parent: "host-form-column", constraint: "The field container supplies the available width; the control fills it. A short value does not shrink the field. Labels/help/errors wrap outside the control.", implementation: "inputs.css.ts" },
      usage: { after: ['<p id="error">Name is required.</p>'] },
    },
    Textarea: {
      states: ["default", "filled", "focus", "readonly", "disabled", "error"],
      layout: { sizing: "fill", parent: "host-form-column", constraint: "The parent sets width, content wraps and native vertical resize remains available. It does not use action content-width rules.", implementation: "inputs.css.ts" },
    },
    SearchInput: {
      states: ["default", "filled", "focus", "readonly", "disabled", "error"],
      layout: { sizing: "fill", parent: "host-form-column", constraint: "The wrapper fills its field; internal grid reserves icon, token insets and shortcut. Narrow fields must retain a usable text area and shortcut behavior.", implementation: "inputs.css.ts" },
      usage: { edits: [[' shortcut="auto" fill', ' shortcut="auto"']] },
    },
    SuggestInput: {
      states: ["default", "filled", "readonly", "disabled", "error"],
      layout: { sizing: "fill", parent: "host-form-column", constraint: "The open-value input fills its field. Native suggestion presentation is browser-owned; verify long suggestions in the target browser.", implementation: "inputs.css.ts" },
    },
    Select: {
      states: ["default", "focus", "disabled", "error"],
      layout: { sizing: "fill", parent: "host-form-column", constraint: "The closed-value control fills its field. Selected text and native popup are browser-owned; the parent supplies enough width for translated labels.", implementation: "inputs.css.ts" },
    },
    MultiSelect: {
      states: ["default", "native", "checkboxes", "empty", "disabled", "error"],
      layout: { sizing: "fill", parent: "host-form-column", constraint: "Dropdown/native/checkbox presentations fill their parent; summaries ellipsize, option labels wrap and the popup stays in the viewport.", implementation: "inputs.css.ts" },
      usage: { setup: ['const options = [{ value: "review", label: "Review" }, { value: "release", label: "Release" }];'] },
    },
    NumberInput: {
      states: ["default", "bounds", "readonly", "disabled", "error"],
      layout: { sizing: "fill", parent: "host-form-column", constraint: "The control fills the field with its existing 12ch minimum. The parent must provide that minimum; verify the committed min/max value independently of width.", implementation: "inputs.css.ts" },
    },
    DatePicker: {
      states: ["default", "bounds", "readonly", "disabled", "error"],
      layout: { sizing: "fill", parent: "host-form-column", constraint: "The field sets width; retain the native date segments and reserved picker area. Native locale rendering and very narrow fields need browser checks.", implementation: "inputs.css.ts" },
    },
    Checkbox: {
      states: ["default", "checked", "indeterminate", "focus", "disabled", "error"],
      layout: { sizing: "fixed", constraint: "The control remains a 16px square; its external label owns wrapping. Checked, indeterminate, focus and error never change the square.", implementation: "inputs.css.ts" },
    },
    RadioGroup: {
      states: ["default", "selected", "disabled", "error"],
      layout: { sizing: "mixed", constraint: "The group fills its parent, while each radio remains a 16px square. Legend and option labels wrap; long translations do not stretch the radio.", implementation: "inputs.css.ts" },
      usage: { setup: ['const options = [{ value: "review", label: "Review" }, { value: "release", label: "Release" }];'] },
    },
    Switch: {
      states: ["default", "checked", "small", "disabled"],
      layout: { sizing: "mixed", constraint: "Track stays 34×20, or 28×16 in small; label and description use the parent space. Immediate settings do not require a Save action.", implementation: "inputs.css.ts" },
    },
  },
  // Adopted under minutes:335068597a3de2efd84b29ba#D1 (TCRN-DS-STORY-184). Each member takes the
  // template fields of an adopted component (see ComponentTemplate); the renders are its state
  // stories and the portal's interactive examples.
  adopted: {
    Field: {
      required: ["pattern/batch3-components-and-shell"],
      summary: {
        "zh-CN": "给一个输入控件配可见的标签、帮助和错误：标签就是控件的名称，读屏先读错误、再读帮助。“必填”标记内置五种语言。文字换行、不截断；Field 不定宽，宽度归所在的表单列。",
        en: "Gives one input control its visible label, help and error: the label is the control’s name, and a screen reader reads the error before the help. The required marker comes in five languages. Text wraps and is never cut off; Field sets no width, its form column does.",
        ja: "入力コントロール 1 つに、見えるラベル・ヘルプ・エラーを付けます。ラベルがそのままコントロールの名前になり、スクリーンリーダーはエラーをヘルプより先に読みます。必須の表示は 5 言語を内蔵しています。文字は折り返して切れず、幅は Field ではなくフォーム列が決めます。",
        ko: "입력 컨트롤 하나에 보이는 레이블, 도움말, 오류를 붙입니다. 레이블이 곧 컨트롤의 이름이며 화면 낭독기는 오류를 도움말보다 먼저 읽습니다. 필수 표시는 다섯 언어로 내장되어 있습니다. 글자는 줄바꿈되고 잘리지 않으며, 너비는 Field가 아니라 폼 열이 정합니다.",
        fr: "Donne à un contrôle de saisie son libellé visible, son aide et son erreur : le libellé est le nom du contrôle, et un lecteur d’écran lit l’erreur avant l’aide. La mention obligatoire existe en cinq langues. Le texte passe à la ligne sans être coupé ; la largeur vient de la colonne de formulaire, pas de Field.",
      },
      props: ["label", "hint", "error", "required", "requiredLabel", "locale", "layout stack|group|inline", "group", "children (one control)"],
      guidance: {
        purpose: "Give one input control its visible label, standing help and current error, associated so that the label is the control’s name and the error, then the help, its description.",
        use: [
          "A visible label above Input, Textarea, SearchInput, SuggestInput, Select, MultiSelect, NumberInput, DatePicker, DateRangePicker, TimeInput or FileUpload, and after a Checkbox or a Switch.",
          "The question of a RadioGroup: inside Field the group takes Field’s label as its legend, and Field’s help and error describe the group.",
          "A required field: required shows the marker and sets required on the control.",
          "A group of native controls under one question: layout=\"group\" wraps them in a fieldset whose legend is the label.",
        ],
        avoid: [
          "A search box in a toolbar or menu with no visible label: give SearchInput an aria-label instead.",
          "Read-only keys and values: use KeyValueList.",
          "A message about the whole form: use InlineAlert above the form; Field shows one control’s error.",
          "Width or spacing: Field sets neither; put the fields in FormColumn or the project’s own form column.",
        ],
        behavior: [
          "The label is a label element pointing at the control; Field gives the control an id when it has none. A MultiSelect dropdown or checklist, DateRangePicker and FileUpload use aria-labelledby instead; a DateRangePicker adds its start or end sub-label to each date name.",
          "aria-describedby lists the error, then the help, then the control’s own descriptions, so a screen reader hears the problem first; on screen the help stays above the error.",
          "With error the control gets aria-invalid=\"true\". A RadioGroup, whose role is group, gets none: its error is read through the description.",
          "required sets required on the control, which screen readers announce, and shows a marker hidden from them. The marker is in the locale prop’s language, otherwise the ProductShell’s, then the document’s; requiredLabel replaces it. A server-rendered page outside a ProductShell passes locale, so the marker matches on hydration.",
          "Label, help and error wrap and never end in an ellipsis. Field has no outer margin and sets no width; a disabled control’s label turns ink-3, and the control keeps its own disabledReason.",
          "Checkbox and Switch come before their label, with help and error aligned to the label text; inside Field a Switch takes Field’s label. RadioGroup, Switch, DateRangePicker and FileUpload keep their arrangement; layout changes it for the other controls.",
          "Field does not announce an error when it appears. On submit, move focus to the first field with an error and summarize the form’s errors with InlineAlert.",
        ],
      },
      layout: { sizing: "fill", constraint: "Fills its container; FormColumn or the project’s own form column sets the width and the space between fields. Field adds no outer margin. Label, help and error wrap outside the control.", implementation: "inputs.css.ts" },
      usage: {
        imports: ["FormColumn", "Input"],
        preamble: ["// Put the fields in the project's own form column when it has one, recorded in declaration.fieldColumns;", "// without one, in FormColumn as here."],
        element: '<FormColumn><Field label="Project name" hint="Visible to your team" required><Input name="project" /></Field></FormColumn>',
      },
      states: ["default", "required", "error", "disabled", "long-text", "controls", "controls-error"],
      render: ({ state, locale }: { state: string; locale: DocsLocale }) => {
        const c = copy[locale];
        if (state === "controls" || state === "controls-error") return <ControlFields locale={locale} errors={state === "controls-error"} />;
        if (state === "required") return <FormColumn><Field label={c.project} hint={c.projectHint} required locale={locale}><Input name="project-required" /></Field></FormColumn>;
        // The error and the help together: the help stays above, and the error is read first.
        if (state === "error") return <FormColumn><Field label={c.email} hint={c.emailHint} error={c.emailError} locale={locale}><Input name="email" type="email" defaultValue="lin.xiao@" /></Field></FormColumn>;
        if (state === "disabled") return <FormColumn><Field label={c.billing} hint={c.billingReason} locale={locale}><Input name="billing" defaultValue="billing@example.com" disabled disabledReason={c.billingReason} /></Field></FormColumn>;
        // A 20rem parent: the long label, help and error wrap.
        if (state === "long-text") return <div style={{ maxInlineSize: "20rem" }}><FormColumn><Field label={c.longLabel} hint={c.longHint} error={c.longError} locale={locale}><Input name="long-billing" type="email" defaultValue="invoices@example.org" /></Field></FormColumn></div>;
        return <FormColumn><Field label={c.project} hint={c.projectHint} locale={locale}><Input name="project" defaultValue={c.projectValue} /></Field></FormColumn>;
      },
    },
    FormColumn: {
      required: ["pattern/batch3-components-and-shell"],
      summary: {
        "zh-CN": "项目没有列宽规则时用的默认表单列：一列字段填满父级，最宽 28rem（--tcrn-form-column-max-w），字段间距 space-4，后面可带一行操作按钮。项目已有列宽规则时沿用自己的。",
        en: "The default form column for a project without a form-column rule: one column of fields that fills its parent up to 28rem (--tcrn-form-column-max-w), space-4 between fields and an optional row of actions. A project with its own rule keeps it.",
        ja: "列幅のルールがないプロジェクトで使う既定のフォーム列です。フィールドを 1 列に並べて親の幅いっぱいに広げ、最大 28rem（--tcrn-form-column-max-w）、フィールドの間隔は space-4 で、操作ボタンの行を続けられます。独自のルールがあるプロジェクトはそれを使います。",
        ko: "열 너비 규칙이 없는 프로젝트에서 쓰는 기본 폼 열입니다. 필드를 한 열로 쌓아 부모 너비를 채우되 최대 28rem(--tcrn-form-column-max-w)이고, 필드 간격은 space-4이며 뒤에 동작 버튼 행을 둘 수 있습니다. 자체 규칙이 있는 프로젝트는 그 규칙을 씁니다.",
        fr: "Colonne de formulaire par défaut d’un projet sans règle de colonne : une colonne de champs qui occupe la largeur du parent jusqu’à 28rem (--tcrn-form-column-max-w), avec space-4 entre les champs et une ligne d’actions facultative. Un projet qui a sa propre règle la garde.",
      },
      props: ["children (Field elements)", "actions", "className", "native div attributes"],
      guidance: {
        purpose: "Lay out a form’s fields in one column of the DS default width, in a project that has no form-column rule of its own.",
        use: [
          "A form or a filter area in a project without a form-column token, layout rule or container: put each Field in FormColumn.",
          "The form’s Save and Cancel: pass them as actions, after the fields.",
        ],
        avoid: [
          "A project that already has a form-column rule: keep using it, and record its class and CSS source in declaration.fieldColumns.",
          "Page layout or content side by side: FormColumn is one column of fields; use the page’s own layout or SplitView.",
          "Changing its width: the token is the DS default and is not redefined; a product that needs another width has its own column rule.",
        ],
        behavior: [
          "Renders a div with the class tcrn-form-column and data-tcrn-field-column. The normal checker accepts FormColumn as the form column of the fields inside it, with no fieldColumns entry, and the browser layout check measures it.",
          "Fills its parent’s inline size up to --tcrn-form-column-max-w, 28rem: 448px at a 16px root font size, larger when the reader enlarges text. It starts at the inline start and is not centred.",
          "It has no breakpoint: in a parent narrower than 28rem it takes the parent’s full width, and the page or shell keeps the page margins.",
          "Fields stack with space-4 between them. actions follow the fields in a row at their content width, from the start, wrapping onto more lines when the row is too narrow.",
          "It renders no form element: put it inside the form.",
        ],
      },
      layout: { sizing: "fill", constraint: "Fills its parent’s inline size up to --tcrn-form-column-max-w (28rem) and starts at the inline start. No breakpoint: in a narrower parent it is the parent’s full width. Fields stack with space-4; actions keep their content width and wrap.", implementation: "inputs.css.ts" },
      usage: {
        imports: ["Button", "Field", "Input", "Select"],
        setup: ['const owners = [{ value: "", label: "Choose an owner", disabled: true }, { value: "lin", label: "Lin Xiao" }, { value: "zhou", label: "Zhou Lan" }];'],
        element: '<form onSubmit={event => event.preventDefault()}><FormColumn actions={<><Button variant="primary" type="submit">Save</Button><Button type="reset">Cancel</Button></>}><Field label="Project name" hint="Visible to your team" required><Input name="project" /></Field><Field label="Owner"><Select name="owner" options={owners} defaultValue="" /></Field></FormColumn></form>',
      },
      states: ["default", "narrow"],
      render: ({ state, locale }: { state: string; locale: DocsLocale }) => state === "narrow"
        // A 358px parent, a 390px screen less its 16px margins: the column is the parent's full width.
        ? <div style={{ maxInlineSize: "358px" }}><Form><ColumnForm locale={locale} name="narrow" /></Form></div>
        : <Form><ColumnForm locale={locale} name="default" /></Form>,
    },
    FileUpload: {
      required: ["pattern/batch3-components-and-shell"],
      summary: {
        "zh-CN": "选择文件并校验类型、大小和数量；无效文件留在列表说明原因但不进入表单值。产品负责上传，组件显示排队、进度、完成或失败。",
        en: "Select files and validate their type, size and count. Rejected files stay visible with a reason but are not submitted. The product owns upload; the component shows queued, progress, complete or failed states.",
        ja: "ファイルを選択し、形式・サイズ・件数を検証します。拒否されたファイルは理由とともに表示されますが、フォーム値には含まれません。アップロードは製品側が行い、キュー・進捗・完了・失敗を表示します。",
        ko: "파일을 선택하고 형식, 크기, 개수를 확인합니다. 거부된 파일은 이유와 함께 보이지만 폼 값으로 제출되지 않습니다. 업로드는 제품이 담당하고 컴포넌트는 대기, 진행률, 완료 또는 실패 상태를 표시합니다.",
        fr: "Sélectionne les fichiers et vérifie leur type, leur taille et leur nombre. Les fichiers refusés restent visibles avec leur motif sans être envoyés dans le formulaire. Le produit gère l’envoi ; le composant affiche l’attente, la progression, la réussite ou l’échec.",
      },
      props: ["files", "onFilesChange", "onRetry", "accept", "maxFiles", "maxSize (decimal bytes)", "required", "disabled", "disabledReason", "locale", "name"],
      guidance: {
        purpose: "Choose and validate form attachments, keep each file’s explanation with it, and show upload state supplied by the product.",
        use: [
          "Attachments, evidence documents or import files that a user selects in a form.",
          "A product that needs local type, decimal-size or count limits before it starts its own upload.",
          "A field with a visible label: wrap FileUpload in Field so the chooser is named by that label and its constraints, help and error are described.",
        ],
        avoid: [
          "Displaying existing read-only evidence or attachment references: use AttachmentList.",
          "Sending files to a server: the product owns upload, retry policy and persistence; FileUpload only calls the supplied callbacks and shows supplied status.",
          "Image cropping, clipboard paste or drag sorting: these are outside this component’s selection and validation contract.",
        ],
        behavior: [
          "The chooser button is the only keyboard entry point. Enter or Space opens the native file chooser; dropping files is an optional pointer shortcut and is hidden on touch devices.",
          "The visible Field label and chooser text form the button name. Its description reads the current field error, the accepted types/size/count, then Field help.",
          "Accepted files enter the native form value and the onFilesChange list. Rejected type, size and excess-count entries stay visible with a reason but are omitted from the submitted FileList.",
          "Names keep their extension visible when the main part is clipped. Remove actions include the file name; after removal focus moves to the next remove action, or to the chooser when the list is empty.",
          "Progress, completion and failure are supplied by the product. The control makes no network request and announces each completion or failure once. A failed row exposes Retry when the product supplies onRetry; the product owns retry policy.",
          "File sizes use decimal MB (1 MB = 1,000,000 bytes); type names use a localized disjunction. The built-in chooser, constraints and status copy cover zh-CN, en, ja, ko and fr.",
        ],
      },
      layout: { sizing: "fill", parent: "host-form-column", constraint: "The zone and file rows fill the field. Names may truncate before the extension; status and validation reasons wrap. Progress spans the row.", implementation: "inputs.css.ts" },
      usage: {
        imports: ["Field", "FileUpload"],
        preamble: ["// The product owns the upload request and may control FileUploadItem status through files."],
        element: '<Field label="Attachments" hint="PDF, PNG, or JPG · up to 10 MB each · 5 files max"><FileUpload name="attachments" accept=".pdf,.png,.jpg,.jpeg" maxFiles={5} maxSize={10_000_000} /></Field>',
      },
      states: ["default", "hover", "focus", "drag-over", "multiple", "type-error", "size-error", "failed", "limit", "disabled", "required", "single"],
      render: ({ state, locale }: { state: string; locale: DocsLocale }) => <FileUploadStory locale={locale} state={state} />,
    },
    DateRangePicker: {
      required: ["pattern/batch3-components-and-shell"],
      summary: {
        "zh-CN": "用两个原生日期字段表示一个日期范围。值始终是 ISO 日期；起止顺序通过原生表单有效性和可读错误说明共同校验。",
        en: "Use two native date fields for one date range. Values stay ISO; start/end order is checked through native form validity and a readable error.",
        ja: "2 つのネイティブ日付欄で 1 つの日付範囲を指定します。値は ISO 形式のままです。開始・終了の順序はネイティブのフォーム検証と読めるエラーで確認します。",
        ko: "두 개의 네이티브 날짜 입력으로 하나의 날짜 범위를 지정합니다. 값은 ISO 형식으로 유지되며 시작과 종료 순서는 네이티브 폼 유효성 검사와 읽을 수 있는 오류로 확인합니다.",
        fr: "Définit une période avec deux champs de date natifs. Les valeurs restent au format ISO ; l’ordre des dates est vérifié par la validation native et un message lisible.",
      },
      props: ["value / defaultValue { start, end } (ISO)", "onChange", "startName", "endName", "startLabel", "endLabel", "min", "max", "required", "disabled", "disabledReason", "locale"],
      guidance: {
        purpose: "Collect an inclusive start and end date for one reporting or scheduling interval.",
        use: ["A form needs one bounded date interval with separately named start and end values.", "A field needs native calendar controls and locale-correct date display while the product keeps ISO values."],
        avoid: ["One date only: use DatePicker.", "A time of day: use TimeInput.", "Recurring, multi-date or per-day availability: model those product rules separately."],
        behavior: ["The start and end fields are native type=date inputs. Their display follows the browser locale and their submitted values stay YYYY-MM-DD.", "The order must be start on or before end. A reversed range marks both inputs invalid, announces the localized reason, and makes native form submission invalid.", "Each input has its own localized sub-label. Inside Field, its accessible name includes the Field label and the start or end sub-label; Field help and error describe both inputs.", "Tab reaches start then end. Native picker keyboard and screen-reader behavior stay browser-owned.", "The five built-in language labels follow locale, then ProductShell, then document language; min and max are ISO dates."],
      },
      layout: { sizing: "fill", parent: "host-form-column", constraint: "The pair fills the assigned form column. At 24rem or less it stacks into one column; the native date segments and picker area remain intact.", implementation: "inputs.css.ts" },
      usage: {
        imports: ["DateRangePicker", "Field"],
        element: '<Field label="Review date range" hint="Include the end date"><DateRangePicker startName="from" endName="through" min="2026-01-01" max="2026-12-31" /></Field>',
      },
      states: ["default", "filled", "start-only", "order-error", "field-error", "required", "disabled", "narrow"],
      render: ({ state, locale }: { state: string; locale: DocsLocale }) => <DateRangeStory locale={locale} state={state} />,
    },
    TimeInput: {
      required: ["pattern/batch3-components-and-shell"],
      summary: {
        "zh-CN": "原生时间输入，保留浏览器的本地化显示与键盘行为，表单值为 HH:mm；产品可设置可选时段。",
        en: "A native time input keeps the browser’s localised display and keyboard behavior. Its form value is HH:mm; the product can set the allowed time window.",
        ja: "ブラウザーのローカライズ表示とキーボード操作を保つネイティブ時刻入力です。フォーム値は HH:mm で、製品側で選択可能な時間帯を指定できます。",
        ko: "브라우저의 현지화 표시와 키보드 동작을 유지하는 네이티브 시간 입력입니다. 폼 값은 HH:mm이고 제품에서 허용 시간대를 지정할 수 있습니다.",
        fr: "Champ horaire natif qui conserve l’affichage localisé et le clavier du navigateur. La valeur du formulaire est HH:mm ; le produit peut définir la plage autorisée.",
      },
      props: ["value / defaultValue (HH:mm)", "min / max", "step", "required", "disabled", "disabledReason", "locale"],
      guidance: {
        purpose: "Collect a time of day without asking the product to parse a localised string.",
        use: ["A form needs a time of day, optionally bounded by min and max.", "A visible label, help or error belongs to the time control: wrap it in Field."],
        avoid: ["A date: use DatePicker.", "A date interval: use DateRangePicker.", "Elapsed duration or a timezone conversion: those are product rules, not a local time input."],
        behavior: ["The input is native type=time. Browsers choose the visible clock format for the page language; the submitted value is HH:mm, or HH:mm:ss when seconds are enabled.", "min, max and step use native time validity. The component does not add custom key handling or picker UI.", "The locale prop sets lang on the native control; otherwise ProductShell then document language is used.", "Field supplies the accessible name and description. disabledReason is added to the description and title when disabled."],
      },
      layout: { sizing: "fill", parent: "host-form-column", constraint: "Fills its assigned form column while retaining the browser’s native time segments and picker affordance.", implementation: "inputs.css.ts" },
      usage: {
        imports: ["Field", "TimeInput"],
        element: '<Field label="Review time" hint="In the team’s time zone"><TimeInput name="reviewTime" min="09:00" max="17:30" step={60} /></Field>',
      },
      states: ["default", "bounds", "error", "disabled", "readonly", "required"],
      render: ({ state, locale }: { state: string; locale: DocsLocale }) => <TimeInputStory locale={locale} state={state} />,
    },
  },
} as const satisfies ComponentFamily;
