import type { ReactElement } from "react";
import { resolveBrowserTcrnLocale, resolveTcrnLocale, type TcrnLocale } from "@tcrn/ui-copy-state";

export function cx(...classes: Array<string | undefined | false>): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * Which language a component's built-in strings are said in.
 *
 * Three steps, in order: an explicit `locale` prop, then the language the
 * document declares, then browser language detection with Simplified Chinese
 * (`zh-CN`) fallback when unsupported or on SSR. Reading the document is the
 * middle step because a component carrying its own strings sits inside a page
 * that already states its language. A region or script tag (`en-US`, `zh-Hans`)
 * names its language. The server has no document, so a server-rendered page
 * passes `locale`, or its components speak the fallback.
 *
 * This lives in `utils` rather than in one component file because three
 * components now need it, and three private copies of one resolver is how they
 * drift into answering the same question differently.
 */
export function resolveDocumentLocale(locale: TcrnLocale | string | undefined): TcrnLocale {
  if (locale !== undefined) return resolveTcrnLocale(locale);
  if (typeof document !== "undefined") {
    const declared =
      document.documentElement.getAttribute("data-current-locale")
      ?? document.documentElement.lang;
    if (declared?.trim()) return resolveTcrnLocale(declared);
  }
  return resolveBrowserTcrnLocale();
}

export function requiredText(value: string | undefined, fallback: string): string {
  const normalized = value?.trim();
  return normalized ? normalized : fallback;
}

export function mergeIds(...ids: Array<string | undefined>): string | undefined {
  const merged = ids.flatMap((id) => id?.split(/\s+/).filter(Boolean) ?? []);
  return merged.length > 0 ? Array.from(new Set(merged)).join(" ") : undefined;
}

export function childPropsOf(element: ReactElement<Record<string, unknown>>): Record<string, unknown> {
  return element.props as Record<string, unknown>;
}
