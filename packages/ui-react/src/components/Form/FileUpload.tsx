import type { ChangeEvent, DragEvent, HTMLAttributes } from "react";
import { useEffect, useId, useRef, useState } from "react";
import type { TcrnLocale } from "@tcrn/ui-copy-state";
import { Button } from "../Button/index.js";
import { Progress } from "../DataDisplay/Progress.js";
import { Icon } from "../Icon/index.js";
import { cx, mergeIds, resolveDocumentLocale, useInheritedLocale } from "../../utils.js";

export type FileUploadStatus = "queued" | "uploading" | "complete" | "failed" | "rejected";

/** A selected file and the product-owned upload state shown beside it. */
export interface FileUploadItem {
  id: string;
  name: string;
  size: number;
  file?: File;
  status?: FileUploadStatus;
  progress?: number;
  error?: string;
}

interface FileUploadCopy {
  fileList: string;
  chooseFiles: string;
  replaceFile: string;
  drop: string;
  constraints: (types: string, size: string, count: number) => string;
  disabled: string;
  atLimit: (count: number) => string;
  unsupported: (name: string, types: string) => string;
  tooLarge: (name: string, size: string) => string;
  tooMany: (name: string, count: number) => string;
  added: (accepted: number, rejected: number, reason?: string) => string;
  remove: string;
  retry: string;
  queued: string;
  uploading: string;
  complete: string;
  failed: string;
  rejected: string;
  progress: (name: string) => string;
  removeNamed: (name: string) => string;
  retryNamed: (name: string) => string;
  uploadedAnnouncement: (name: string) => string;
  failedAnnouncement: (name: string) => string;
}

const copy: Readonly<Record<TcrnLocale, FileUploadCopy>> = {
  "zh-CN": {
    fileList: "已选择的文件", chooseFiles: "选择文件", replaceFile: "替换文件", drop: "拖放文件到此处，或选择文件",
    constraints: (types, size, count) => `${types} · 每个不超过 ${size} · 最多 ${count} 个`,
    disabled: "此处不可添加文件", atLimit: (count) => `已达 ${count} 个文件上限，移除后可继续添加`,
    unsupported: (name, types) => `${name}：文件类型不受支持（仅支持 ${types}），未添加`,
    tooLarge: (name, size) => `${name}：超过 ${size}，未添加`, tooMany: (name, count) => `${name}：超过 ${count} 个文件上限，未添加`,
    added: (accepted, rejected, reason) => rejected ? `已添加 ${accepted} 个文件，${rejected} 个未添加${reason ? `：${reason}` : ""}` : `已添加 ${accepted} 个文件`,
    remove: "移除", retry: "重试", queued: "待上传", uploading: "上传中", complete: "已上传", failed: "上传失败", rejected: "未添加",
    progress: (name) => `${name} 上传进度`, removeNamed: (name) => `移除 ${name}`, retryNamed: (name) => `重试上传 ${name}`,
    uploadedAnnouncement: (name) => `${name} 已上传`, failedAnnouncement: (name) => `${name} 上传失败`,
  },
  en: {
    fileList: "Selected files", chooseFiles: "Choose files", replaceFile: "Replace file", drop: "Drop files here, or choose files",
    constraints: (types, size, count) => `${types} · up to ${size} each · ${count} files max`,
    disabled: "Files cannot be added here", atLimit: (count) => `${count} ${count === 1 ? "file" : "files"} maximum reached; remove a file to add more`,
    unsupported: (name, types) => `${name}: unsupported file type (use ${types}) — not added`,
    tooLarge: (name, size) => `${name}: larger than ${size} — not added`, tooMany: (name, count) => `${name}: more than ${count} files — not added`,
    added: (accepted, rejected, reason) => rejected ? `${accepted} ${accepted === 1 ? "file" : "files"} added, ${rejected} not added${reason ? `: ${reason}` : ""}` : `${accepted} ${accepted === 1 ? "file" : "files"} added`,
    remove: "Remove", retry: "Retry", queued: "Queued", uploading: "Uploading", complete: "Uploaded", failed: "Upload failed", rejected: "Not added",
    progress: (name) => `${name} upload progress`, removeNamed: (name) => `Remove ${name}`, retryNamed: (name) => `Retry upload of ${name}`,
    uploadedAnnouncement: (name) => `${name} uploaded`, failedAnnouncement: (name) => `${name} upload failed`,
  },
  ja: {
    fileList: "選択したファイル", chooseFiles: "ファイルを選択", replaceFile: "ファイルを置き換え", drop: "ここにファイルをドロップするか、選択してください",
    constraints: (types, size, count) => `${types} · 1 ファイル ${size} まで · 最大 ${count} 件`,
    disabled: "ここではファイルを追加できません", atLimit: (count) => `${count} 件の上限に達しました。削除すると追加できます`,
    unsupported: (name, types) => `${name}：対応していないファイル形式です（${types} のみ）。追加されませんでした`,
    tooLarge: (name, size) => `${name}：${size} を超えています。追加されませんでした`, tooMany: (name, count) => `${name}：${count} 件を超えています。追加されませんでした`,
    added: (accepted, rejected, reason) => rejected ? `${accepted} 件を追加し、${rejected} 件は追加されませんでした${reason ? `：${reason}` : ""}` : `${accepted} 件を追加しました`,
    remove: "削除", retry: "再試行", queued: "待機中", uploading: "アップロード中", complete: "アップロード済み", failed: "アップロード失敗", rejected: "未追加",
    progress: (name) => `${name} のアップロード進捗`, removeNamed: (name) => `${name} を削除`, retryNamed: (name) => `${name} のアップロードを再試行`,
    uploadedAnnouncement: (name) => `${name} をアップロードしました`, failedAnnouncement: (name) => `${name} のアップロードに失敗しました`,
  },
  ko: {
    fileList: "선택한 파일", chooseFiles: "파일 선택", replaceFile: "파일 바꾸기", drop: "파일을 여기에 놓거나 선택하세요",
    constraints: (types, size, count) => `${types} · 파일당 최대 ${size} · 최대 ${count}개`,
    disabled: "여기에 파일을 추가할 수 없습니다", atLimit: (count) => `파일 ${count}개 한도에 도달했습니다. 삭제하면 더 추가할 수 있습니다`,
    unsupported: (name, types) => `${name}: 지원하지 않는 파일 형식입니다(${types}만 가능). 추가되지 않았습니다`,
    tooLarge: (name, size) => `${name}: ${size}를 초과해 추가되지 않았습니다`, tooMany: (name, count) => `${name}: ${count}개를 초과해 추가되지 않았습니다`,
    added: (accepted, rejected, reason) => rejected ? `파일 ${accepted}개를 추가했고 ${rejected}개는 추가하지 않았습니다${reason ? `: ${reason}` : ""}` : `파일 ${accepted}개를 추가했습니다`,
    remove: "삭제", retry: "다시 시도", queued: "대기 중", uploading: "업로드 중", complete: "업로드 완료", failed: "업로드 실패", rejected: "추가 안 됨",
    progress: (name) => `${name} 업로드 진행률`, removeNamed: (name) => `${name} 삭제`, retryNamed: (name) => `${name} 업로드 다시 시도`,
    uploadedAnnouncement: (name) => `${name} 업로드 완료`, failedAnnouncement: (name) => `${name} 업로드 실패`,
  },
  fr: {
    fileList: "Fichiers sélectionnés", chooseFiles: "Choisir des fichiers", replaceFile: "Remplacer le fichier", drop: "Déposez les fichiers ici ou choisissez-les",
    constraints: (types, size, count) => `${types} · ${size} max. par fichier · ${count} fichiers max.`,
    disabled: "Impossible d’ajouter des fichiers ici", atLimit: (count) => `Limite de ${count} fichiers atteinte ; supprimez-en pour en ajouter`,
    unsupported: (name, types) => `${name} : type de fichier non accepté (${types} uniquement) — non ajouté`,
    tooLarge: (name, size) => `${name} : dépasse ${size} — non ajouté`, tooMany: (name, count) => `${name} : plus de ${count} fichiers — non ajouté`,
    added: (accepted, rejected, reason) => rejected ? `${accepted} ${accepted === 1 ? "fichier" : "fichiers"} ajouté${accepted === 1 ? "" : "s"}, ${rejected} non ajouté${rejected === 1 ? "" : "s"}${reason ? ` : ${reason}` : ""}` : `${accepted} ${accepted === 1 ? "fichier" : "fichiers"} ajouté${accepted === 1 ? "" : "s"}`,
    remove: "Retirer", retry: "Réessayer", queued: "En attente", uploading: "Envoi en cours", complete: "Envoyé", failed: "Échec de l’envoi", rejected: "Non ajouté",
    progress: (name) => `Progression de l’envoi de ${name}`, removeNamed: (name) => `Retirer ${name}`, retryNamed: (name) => `Réessayer l’envoi de ${name}`,
    uploadedAnnouncement: (name) => `${name} envoyé`, failedAnnouncement: (name) => `Échec de l’envoi de ${name}`,
  },
};

const defaultAccept = ".pdf,.png,.jpg,.jpeg";
const defaultSize = 10_000_000;

function formattedSize(bytes: number, locale: TcrnLocale): string {
  return new Intl.NumberFormat(locale, { style: "unit", unit: "megabyte", unitDisplay: "short", maximumFractionDigits: 1 }).format(bytes / 1_000_000);
}

function acceptedTypes(accept: string, locale: TcrnLocale): string[] {
  const types = accept.split(",").map((item) => item.trim()).filter(Boolean);
  const labels: Record<string, string> = { ".pdf": "PDF", ".png": "PNG", ".jpg": "JPG", ".jpeg": "JPG", "application/pdf": "PDF", "image/png": "PNG", "image/jpeg": "JPG" };
  const unique = Array.from(new Set(types.map((item) => labels[item.toLowerCase()] ?? item)));
  return unique.length ? unique : [locale === "zh-CN" ? "任意文件" : "any file"];
}

function matchesAccept(file: File, accept: string): boolean {
  const entries = accept.split(",").map((item) => item.trim().toLowerCase()).filter(Boolean);
  if (entries.length === 0) return true;
  const name = file.name.toLowerCase();
  return entries.some((entry) => {
    if (entry.startsWith(".")) return name.endsWith(entry);
    if (entry.endsWith("/*")) return file.type.toLowerCase().startsWith(entry.slice(0, -1));
    return file.type.toLowerCase() === entry;
  });
}

function fileNameParts(name: string): [string, string] {
  const lastDot = name.lastIndexOf(".");
  if (lastDot <= 0) return [name, ""];
  return [name.slice(0, lastDot), name.slice(lastDot)];
}

function statusLabel(status: FileUploadStatus | undefined, text: FileUploadCopy): string {
  switch (status) {
    case "uploading": return text.uploading;
    case "complete": return text.complete;
    case "failed": return text.failed;
    case "rejected": return text.rejected;
    default: return text.queued;
  }
}

export interface FileUploadProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "onDrop" | "onDragEnter" | "onDragOver" | "onDragLeave"> {
  /** Files and product-owned upload status. If omitted, FileUpload owns the selected list. */
  files?: readonly FileUploadItem[];
  /** Called after selection validation or removal; rejected entries stay in this list for explanation. */
  onFilesChange?: (files: FileUploadItem[]) => void;
  /** Called when a product-owned upload failure is retried. */
  onRetry?: (file: FileUploadItem) => void;
  /** Accepted extensions or MIME types, passed to the native chooser and checked after selection. */
  accept?: string;
  /** Maximum accepted file count. Defaults to five. */
  maxFiles?: number;
  /** Maximum size in decimal bytes. Defaults to 10,000,000 (10 MB). */
  maxSize?: number;
  /** Disables selection and drag-and-drop while keeping the selected list readable. */
  disabled?: boolean;
  /** Marks the selection as required for the enclosing form. */
  required?: boolean;
  /** Localized built-in text; otherwise the ProductShell, then the document language. */
  locale?: TcrnLocale | string;
  /** Name submitted with the valid files in the enclosing form. */
  name?: string;
  /** Why the chooser is unavailable. */
  disabledReason?: string;
  /** @internal Static state used by the component's Storybook examples. */
  "data-tcrn-preview-state"?: string;
  /** @internal Field's error and hint IDs keep the composite description in reading order. */
  fieldErrorId?: string;
  /** @internal */
  fieldHintId?: string;
  /** @internal */
  fieldExternalDescriptionId?: string;
  /** @internal */
  fieldLabelledBy?: string;
  /** @internal */
  fieldInvalid?: boolean;
  /** @internal */
  fieldRequired?: boolean;
}

/**
 * A theme-aware file chooser and list. It validates type, size and count locally; the product
 * owns network upload and supplies each file's progress or result. Rejected files stay visible
 * for explanation but are removed from the native form value.
 */
export function FileUpload({
  files,
  onFilesChange,
  onRetry,
  accept = defaultAccept,
  maxFiles = 5,
  maxSize = defaultSize,
  locale,
  name,
  required,
  disabled = false,
  disabledReason,
  id,
  className,
  "aria-describedby": ariaDescribedBy,
  "aria-labelledby": ariaLabelledBy,
  "aria-invalid": ariaInvalid,
  "data-tcrn-preview-state": previewState,
  fieldErrorId,
  fieldHintId,
  fieldExternalDescriptionId,
  fieldLabelledBy,
  fieldInvalid,
  fieldRequired,
  ...rootProps
}: FileUploadProps) {
  const resolvedLocale = resolveDocumentLocale(useInheritedLocale(locale));
  const text = copy[resolvedLocale];
  const baseId = useId();
  const inputId = `${baseId}-input`;
  const buttonTextId = `${baseId}-button-text`;
  const instructionsId = `${baseId}-instructions`;
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const removeRefs = useRef(new Map<string, HTMLButtonElement>());
  const nextId = useRef(0);
  const announcements = useRef(new Map<string, FileUploadStatus>());
  const removeFocusId = useRef<string | null | undefined>(undefined);
  const limitFocusPending = useRef(false);
  const [internalFiles, setInternalFiles] = useState<FileUploadItem[]>([]);
  const [dragging, setDragging] = useState(false);
  const [dragCount, setDragCount] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const items = files ?? internalFiles;
  const acceptedCount = items.filter((item) => item.status !== "rejected").length;
  const atLimit = maxFiles > 1 && acceptedCount >= maxFiles;
  const isInvalid = fieldInvalid ?? (ariaInvalid === true || ariaInvalid === "true");
  const isRequired = fieldRequired ?? required ?? false;
  const disabledText = disabledReason?.trim() || text.disabled;
  const acceptedTypeNames = acceptedTypes(accept, resolvedLocale);
  const listFormatter = new Intl.ListFormat(resolvedLocale, { style: "long", type: "disjunction" });
  const typeLabel = listFormatter.format(acceptedTypeNames);
  const maxSizeLabel = formattedSize(maxSize, resolvedLocale);
  const controlDisabled = disabled || atLimit;
  const controlDisabledReason = disabled ? disabledText : atLimit ? text.atLimit(maxFiles) : undefined;
  const controlLabel = acceptedCount > 0 && maxFiles === 1 ? text.replaceFile : text.chooseFiles;
  const preview = typeof previewState === "string" ? previewState : undefined;
  const showingDragOver = dragging || preview === "drag-over";
  const shownDragCount = dragging ? dragCount : preview === "drag-over" ? 3 : 0;
  const labelledBy = mergeIds(fieldLabelledBy, ariaLabelledBy, buttonTextId);
  const describedBy = mergeIds(
    fieldErrorId,
    instructionsId,
    fieldHintId,
    fieldExternalDescriptionId,
    ariaDescribedBy,
  );

  const commit = (next: FileUploadItem[]) => {
    if (files === undefined) setInternalFiles(next);
    onFilesChange?.(next);
  };

  const syncNativeValue = (next: readonly FileUploadItem[]) => {
    const input = inputRef.current;
    if (!input || typeof DataTransfer === "undefined") return;
    try {
      const transfer = new DataTransfer();
      for (const item of next) {
        if (item.status !== "rejected" && item.file) transfer.items.add(item.file);
      }
      input.files = transfer.files;
    } catch {
      // A browser that cannot replace FileList still gets the validated list through onFilesChange.
    }
  };

  useEffect(() => syncNativeValue(items), [items]);

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    const restoreFocus = () => buttonRef.current?.focus();
    input.addEventListener("cancel", restoreFocus);
    return () => input.removeEventListener("cancel", restoreFocus);
  }, []);

  const addFiles = (incoming: FileList | readonly File[]) => {
    if (controlDisabled || incoming.length === 0) return;
    const replacingSingle = maxFiles === 1 && acceptedCount > 0;
    let next = [...items];
    let accepted = 0;
    let rejected = 0;
    let firstReason: string | undefined;
    let remaining = maxFiles - acceptedCount;
    for (const file of Array.from(incoming)) {
      const id = `${baseId}-file-${++nextId.current}`;
      let error: string | undefined;
      if (!matchesAccept(file, accept)) error = text.unsupported(file.name, typeLabel);
      else if (file.size > maxSize) error = text.tooLarge(file.name, maxSizeLabel);
      else if (!(replacingSingle && accepted === 0) && remaining <= 0) error = text.tooMany(file.name, maxFiles);
      if (error) {
        rejected += 1;
        firstReason ??= error;
        next.push({ id, name: file.name, size: file.size, file, status: "rejected", error });
      } else {
        if (replacingSingle && accepted === 0) next = next.filter((item) => item.status === "rejected");
        accepted += 1;
        remaining -= 1;
        next.push({ id, name: file.name, size: file.size, file, status: "queued" });
      }
    }
    commit(next);
    syncNativeValue(next);
    setAnnouncement(text.added(accepted, rejected, firstReason));
    if (maxFiles > 1 && acceptedCount + accepted >= maxFiles && accepted > 0) limitFocusPending.current = true;
    buttonRef.current?.focus();
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.currentTarget.files ? Array.from(event.currentTarget.files) : [];
    // Let the same file be selected again after it has been removed or rejected.
    event.currentTarget.value = "";
    addFiles(selected);
  };

  const handleRemove = (item: FileUploadItem, index: number) => {
    const next = items.filter((candidate) => candidate.id !== item.id);
    removeFocusId.current = next[Math.min(index, next.length - 1)]?.id ?? null;
    commit(next);
    syncNativeValue(next);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    setDragCount(0);
    addFiles(event.dataTransfer.files);
  };

  useEffect(() => {
    const target = removeFocusId.current;
    if (target === undefined) return;
    removeFocusId.current = undefined;
    if (target === null) buttonRef.current?.focus();
    else removeRefs.current.get(target)?.focus() ?? buttonRef.current?.focus();
  }, [items]);

  useEffect(() => {
    if (!limitFocusPending.current) return;
    limitFocusPending.current = false;
    const last = [...items].reverse().find((item) => item.status !== "rejected");
    if (last) removeRefs.current.get(last.id)?.focus();
  }, [items, atLimit]);

  useEffect(() => {
    for (const item of items) {
      const status = item.status ?? "queued";
      const previous = announcements.current.get(item.id);
      if (previous === status) continue;
      announcements.current.set(item.id, status);
      if (status === "complete") setAnnouncement(text.uploadedAnnouncement(item.name));
      if (status === "failed") setAnnouncement(text.failedAnnouncement(item.name));
    }
  }, [items, text]);

  const renderedInstructions = text.constraints(typeLabel, maxSizeLabel, maxFiles);
  const description = controlDisabled
    ? controlDisabledReason ?? text.disabled
    : showingDragOver && shownDragCount > 0
      ? (resolvedLocale === "zh-CN" ? `松开即可添加 ${shownDragCount} 个文件` : resolvedLocale === "en" ? `Release to add ${shownDragCount} files` : resolvedLocale === "ja" ? `${shownDragCount} 件のファイルを追加するには離してください` : resolvedLocale === "ko" ? `파일 ${shownDragCount}개를 추가하려면 놓으세요` : `Relâchez pour ajouter ${shownDragCount} fichiers`)
      : text.drop;

  return (
    <div
      {...rootProps}
      id={id}
      className={cx("tcrn-file-upload", className)}
      data-invalid={isInvalid ? "true" : undefined}
      data-disabled={controlDisabled ? "true" : undefined}
      data-limit-reached={atLimit ? "true" : undefined}
      data-tcrn-preview-state={previewState}
    >
      <div
        className="tcrn-file-upload__zone"
        data-drag-over={showingDragOver ? "true" : undefined}
        data-tcrn-preview-state={preview === "hover" ? "hover" : undefined}
        data-invalid={isInvalid ? "true" : undefined}
        data-disabled={controlDisabled ? "true" : undefined}
        onDragEnter={(event) => {
          event.preventDefault();
          if (!controlDisabled) {
            setDragging(true);
            setDragCount(event.dataTransfer.items.length || event.dataTransfer.files.length);
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          if (!controlDisabled) event.dataTransfer.dropEffect = "copy";
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setDragging(false);
            setDragCount(0);
          }
        }}
        onDrop={handleDrop}
      >
        <div className="tcrn-file-upload__zone-copy">
          <span className={cx("tcrn-file-upload__drop-note", showingDragOver && "tcrn-file-upload__drop-note--active")}>
            {description}
          </span>
          <span id={instructionsId} className="tcrn-file-upload__constraints">{renderedInstructions}</span>
        </div>
        <Button
          ref={buttonRef}
          type="button"
          variant="secondary"
          size="sm"
          className="tcrn-file-upload__button"
          disabled={controlDisabled}
          disabledReason={controlDisabledReason}
          aria-labelledby={labelledBy}
          aria-describedby={describedBy}
          aria-invalid={isInvalid || undefined}
          onClick={() => inputRef.current?.click()}
        >
          <Icon name="plus" size="sm" aria-hidden="true" />
          <span id={buttonTextId}>{controlLabel}</span>
        </Button>
        <input
          ref={inputRef}
          id={inputId}
          className="tcrn-file-upload__native"
          type="file"
          name={name}
          accept={accept}
          multiple={maxFiles > 1}
          required={isRequired && acceptedCount === 0}
          disabled={disabled}
          tabIndex={-1}
          aria-hidden="true"
          onChange={handleInputChange}
        />
      </div>
      {items.length > 0 ? (
        <ul className="tcrn-file-upload__list" aria-label={text.fileList}>
          {items.map((item, index) => {
            const status = item.status ?? "queued";
            const [base, extension] = fileNameParts(item.name);
            const statusText = statusLabel(status, text);
            const progressPercent = typeof item.progress === "number" && Number.isFinite(item.progress)
              ? Math.min(Math.max(Math.round(item.progress), 0), 100)
              : undefined;
            const fileErrorId = `${baseId}-file-error-${encodeURIComponent(item.id)}`;
            const describedErrorId = (status === "failed" || status === "rejected") && item.error ? fileErrorId : undefined;
            const displayedStatus = status === "failed" || status === "rejected"
              ? item.error ?? statusText
              : status === "uploading" && progressPercent !== undefined
                ? `${statusText} ${progressPercent}%`
                : statusText;
            return (
              <li key={item.id} className="tcrn-file-upload__item" data-upload-state={status}>
                <div className="tcrn-file-upload__item-main">
                  <span className="tcrn-file-upload__name" title={item.name}>
                    <span className="tcrn-file-upload__name-base">{base}</span><span className="tcrn-file-upload__name-extension">{extension}</span>
                  </span>
                  <span className="tcrn-file-upload__meta">
                    {formattedSize(item.size, resolvedLocale)}
                    <span
                      id={describedErrorId}
                      className={cx(
                        "tcrn-file-upload__status",
                        status === "complete" ? "tcrn-file-upload__status--done" :
                          status === "failed" || status === "rejected" ? "tcrn-file-upload__status--error" :
                            status === "uploading" ? "tcrn-file-upload__status--busy" : undefined
                      )}
                    >
                      {status === "complete" || status === "rejected" || status === "failed"
                        ? <Icon name={status === "complete" ? "check" : "alert-triangle"} size="sm" aria-hidden="true" />
                        : null}
                      {displayedStatus}
                    </span>
                  </span>
                </div>
                <div className="tcrn-file-upload__actions">
                  {status === "failed" && onRetry ? (
                    <Button type="button" size="sm" variant="quiet" aria-label={text.retryNamed(item.name)} aria-describedby={describedErrorId} onClick={() => {
                      onRetry(item);
                      commit(items.map((candidate) => candidate.id === item.id ? { ...candidate, status: "queued", error: undefined } : candidate));
                    }}>
                      {text.retry}
                    </Button>
                  ) : null}
                  <Button
                    ref={(node) => { if (node) removeRefs.current.set(item.id, node); else removeRefs.current.delete(item.id); }}
                    type="button"
                    size="sm"
                    variant="quiet"
                    aria-label={text.removeNamed(item.name)}
                    onClick={() => handleRemove(item, index)}
                  >
                    {text.remove}
                  </Button>
                </div>
                {status === "uploading" ? <Progress className="tcrn-file-upload__progress" label={text.progress(item.name)} value={item.progress} /> : null}
              </li>
            );
          })}
        </ul>
      ) : null}
      <span className="tcrn-live-region" aria-live="polite" aria-atomic="true">{announcement}</span>
    </div>
  );
}
