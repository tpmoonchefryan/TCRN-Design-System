import { createContext, useContext, type ReactElement } from "react";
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
 * passes `locale`, or its components speak the fallback — except inside a
 * ProductShell, whose language reaches the components that resolve through
 * `useInheritedLocale` before this function runs (TCRN-DS-STORY-193).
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

/**
 * The language of the ProductShell a component sits in (TCRN-DS-STORY-193).
 *
 * A shell is told its language once, by `currentLocale`, and says its own strings
 * in it. A component with built-in strings placed in the shell without a `locale`
 * of its own asked the document instead, and on the server there is no document:
 * an English shell rendered a pagination that said 上一页, and the browser, which
 * read `<html lang="en">`, hydrated it in English, so React reported the mismatch.
 * The shell now provides its language here, the way `lang` reaches the elements
 * inside it, and the nearest shell wins when shells nest. Undefined outside a shell.
 */
export const inheritedLocaleContext = createContext<TcrnLocale | undefined>(undefined);

/**
 * The `locale` a component resolves its built-in strings with: its own `locale` when it
 * is given one, otherwise the language of the ProductShell it sits in. It is the same on
 * the server and in the browser, so the first render hydrates. Outside a shell it is the
 * component's own `locale`, unchanged, and the component resolves exactly as before.
 *
 * A hook, because only a render can read the shell; `resolveDocumentLocale` stays a plain
 * function for the callers that run outside one, such as the static clipboard bridge.
 */
export function useInheritedLocale(locale: TcrnLocale | string | undefined): TcrnLocale | string | undefined {
  const inherited = useContext(inheritedLocaleContext);
  return locale ?? inherited;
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
