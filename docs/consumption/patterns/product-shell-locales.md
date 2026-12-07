# Product shell locale and complete copy contract

This is the API for a product whose locale identifiers or languages differ from
the five built-in DS locales. The pinned standard and the five built-in
dictionaries remain unchanged. A product locale definition supplies complete shell
copy; it does not add a sixth built-in language to every DS component.
Owner adopted the explicit product Traditional Chinese shell wording in
`minutes:6f3e0a9a1e07e3980867d82e#D2`; its retained samples and the customer-list
support contract are linked from `customer-list-support.md`. The API ships in the
published packages; real consumers use it from a published release and still
complete their own integration checks.

`@tcrn/ui-react/approved` exports `ProductShellLocaleDefinition`,
`ProductShellCopy`, `ProductShellChromeCopy`, `TcrnShellCopy`,
`ShellLocaleOption`, the generic controller/request preference types,
`productShellCopyFor`, `parseAcceptLanguageHeader`, `resolveBrowserTcrnLocale`,
`readPreferenceCookieValues` and the existing shell/controller.
These are support types and helpers for the existing shell entry, not additional
formal component entries.

## Default browser locale resolution and Simplified Chinese fallback

Every DS-constrained frontend resolves its initial locale in this order:

1. An explicit route or query locale (for example `?lang=en`), resolved by the
   product's own router.
2. The reader's saved preference.
3. The user's browser language preference: HTTP `Accept-Language` during server
   rendering, or `navigator.languages` / `navigator.language` in the browser,
   resolved via `resolveBrowserTcrnLocale`.
4. **Simplified Chinese fallback**: when no browser language matches a supported
   locale in the product's locale list, default to Simplified Chinese (`zh-CN` for
   the five built-in DS locales, or the product's Simplified Chinese definition
   such as `zh_HANS` when `localeDefinitions` are supplied).

A region or script tag names its language: `en-US` and `en-GB` select `en`,
`ja-JP` selects `ja`, and `zh-Hans` selects Simplified Chinese. `zh-Hant`,
`zh-TW` and `zh-HK` select the product's Traditional Chinese definition when it
has one, and Simplified Chinese otherwise. `resolveTcrnLocale`, the language a
page declares and `resolveBrowserTcrnLocale` all match tags this way.

`useProductShellController` reads, in order: the value stored under
`localeStorageKey` (browser storage, then the preference cookie),
`requestPreferences.locale`, `initialLocale`, the browser language
(`requestPreferences.acceptLanguage` when supplied, otherwise `navigator` in the
browser), then the Simplified Chinese fallback. The router owns step 1: pass only
its winner, as `requestPreferences.locale` or as `initialLocale` without a request
locale. A stored choice still outranks both, so a product whose URL must override
a saved choice applies the URL value with `setLocale`.

`tcrnDefaultLocale` and `tcrnFallbackLocale` in `@tcrn/ui-copy-state` are both
`"zh-CN"`. Server rendering never reads the Node.js host's `navigator`. Without
`requestPreferences.acceptLanguage`, the server renders Simplified Chinese while
the browser resolves its own language, and React reports a hydration mismatch.
A server-rendered product passes the request's `Accept-Language` header as
`requestPreferences.acceptLanguage` to both the server render and the hydrating
client. Components that carry their own strings cannot read the document on the
server either. Inside a `ProductShell` they need no `locale`: they follow the
shell's `currentLocale` on the server and in the browser alike (see "Scope and
rendering"). Outside a shell, in server-rendered pages, pass their `locale` (for
example `resolveBrowserTcrnLocale(acceptLanguageHeader)`).

## Define the product's actual locale domain

A definition contains `locale` (the exact product id), `lang` (its BCP 47 language
tag), and `copy`. `copy.shell` contains every `TcrnShellCopy` field;
`copy.chrome` contains every `ProductShellChromeCopy` field; `copy.productTagline`
returns the translation for the registered product logo being rendered. Supply
all fields in the target language. The type requires complete dictionaries and
preserves formatter functions for names, unread counts and landmark names.
The tagline function must cover the product ids used by that shell; unsupported
products should fail explicitly instead of returning a different language.

For TMS the explicit definitions are `en → en`, `zh_HANS → zh-Hans`,
`zh_HANT → zh-Hant`, `ja → ja`, `ko → ko`, and `fr → fr`. Reuse
`productShellCopyFor("zh-CN")` for `zh_HANS`; provide the full product-owned
Traditional Chinese dictionary for `zh_HANT`. The built-in copy helper accepts
only a built-in DS locale. Neither `resolveTcrnLocale("zh_HANT")` nor a partial
label override implements the product locale.

```tsx
import {
  ProductShell,
  productShellCopyFor,
  readPreferenceCookieValues,
  useProductShellController,
  type ProductShellLocaleDefinition
} from "@tcrn/ui-react/approved";

// traditionalChineseCopy is a complete ProductShellCopy owned by the product.
const definitions = [
  { locale: "en", lang: "en", copy: productShellCopyFor("en") },
  { locale: "zh_HANS", lang: "zh-Hans", copy: productShellCopyFor("zh-CN") },
  { locale: "zh_HANT", lang: "zh-Hant", copy: traditionalChineseCopy },
  { locale: "ja", lang: "ja", copy: productShellCopyFor("ja") },
  { locale: "ko", lang: "ko", copy: productShellCopyFor("ko") },
  { locale: "fr", lang: "fr", copy: productShellCopyFor("fr") }
] as const satisfies readonly ProductShellLocaleDefinition[];

// In the product's request handler, pass only parsed preferences and the
// request's language list to the client.
const preferences = {
  ...readPreferenceCookieValues(cookieHeader, {
    localeKey: productLocaleCookieKey,
    localeDefinitions: definitions
  }),
  acceptLanguage: acceptLanguageHeader
};

const controller = useProductShellController({
  localeDefinitions: definitions,
  requestPreferences: preferences,
  onLocaleChange: productSetLocale
});

<ProductShell
  {...shellContentProps}
  {...controller.productShellControlProps}
  locales={definitions.map(({ locale, lang }) => ({
    locale, lang, nativeName: productNativeNames[locale]
  }))}
/>;
```

Keep definitions stable for the mounted controller. It seeds state on mount;
retire and remount it when the authenticated user, tenant, product or their
preference domain changes. Storage keys and server adapters remain product-owned;
omitting storage keys disables local persistence. The existing pins contract in
`shell-preferences-and-navigation.md` still applies. A locale callback retains
`zh_HANT` exactly, including when writing a configured browser preference. It is
a synchronous state notification, not a server acknowledgement.

With definitions supplied, initial/request values and `setLocale` resolve only
exact configured ids. An unconfigured initial value or setter argument throws
before mutation. A stale unconfigured browser value is ignored in favour of the
valid request/initial value. The cookie helper accepts only configured ids and
returns `undefined` for absent, invalid or malformed values. Without definitions,
the controller and cookie helper use the five built-in locales and their default
`TcrnLocale` types. Product locale type inference comes from the
supplied definitions, including the exact `zh_HANT` id.

## Scope and rendering

`productShellControlProps` and `productShellStateProps` carry the selected
`localeDefinition`. When wiring a controlled shell directly, pass the matching
`currentLocale` and `localeDefinition` together; a mismatch throws. The shell sets
its subtree's `lang` to the definition's BCP 47 tag and retains the exact product
id in `data-current-locale`. It does not rewrite the document's language or mutate
another shell's locale.

The definition reaches the actual brand button, pinned strip, full menu and phone
sheet, cascade/drop-down rows and pin actions, search field/results/empty state,
account/products/theme/language controls, page-header breadcrumb and registered
brand lockup/tagline. These shell parts inherit its copy unless an explicit
different locale is supplied. Every nested `ProductShell` owns its own
scope, including a shell using only the five built-in languages. A separate
English documentation shell therefore cannot turn a nested TMS shell into English,
and a nested legacy shell cannot inherit a Traditional Chinese dictionary by accident.
The controller's standalone locale-menu, theme-toggle and search props also carry
the labels derived from the selected complete copy.

Business navigation, page titles, search records, account names, route builders,
number/date formatting and locale-native names remain product-owned. Give a
`ShellLocaleOption.lang` when its `locale` is a product id such as `zh_HANT`.

Other DS components with built-in strings anywhere inside the shell, including
`headerActions` and `topBanner` (`Pagination`, `TableToolbar`, `StatusBadge`,
`ClipboardCopyButton` and the rest), follow the shell's language when they have no
`locale` of their own: `currentLocale`, or the `lang` of the `localeDefinition`
when one is supplied, resolved to one of the five built-in DS languages. A product
id itself names no language, and `zh-Hant` resolves to Simplified Chinese because
the built-in strings have no Traditional Chinese. This holds on the server and in
the browser alike, so the page hydrates in one language. The nearest shell wins
when shells nest, and a component given a `locale` keeps it. Outside a shell they
resolve their language as described above. This shell API does not translate
arbitrary business content or declare a new global DS locale.

The published font tokens and assets are unchanged. Load the package token and
font CSS as usual; the BCP 47 subtree tag is semantic language metadata, not a font
override. Browser evidence must identify the actual fonts/glyphs used for the
consumer's visible text. The local fixture verifies the supplied Traditional
Chinese text with the existing packaged fonts; it does not claim a new font
family or locale-specific typeface standard. Owner adoption is recorded by the
D2 decision above; the fixture does not establish publication or real TMS
integration acceptance.
