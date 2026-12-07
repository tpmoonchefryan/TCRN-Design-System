# @tcrn/ui-copy-state

Typed display-state presenters and no-overclaim helpers over normalized
product-provided inputs. This package renders display language; it does not
decide whether a product claim is true.

Version `4.3.0` is prepared under Apache License 2.0 as part of the accepted
TCRN Design System public package baseline.

## I18n contract

Supported locales are fixed at package level:

- `zh-CN` Simplified Chinese
- `en` English
- `ja` Japanese
- `ko` Korean
- `fr` French

`zh-CN` is the default and fallback locale: `tcrnDefaultLocale` and
`tcrnFallbackLocale` are both `zh-CN` (they were `en` before 4.2.0), so
`presentCopyState` and `resolveTcrnLocale` called without a locale resolve to
`zh-CN`; pass `"en"` to keep English. Region and script tags match their
language (`en-US` is `en`, `zh-Hans` is `zh-CN`) and only an unsupported
language falls back to `zh-CN`. `resolveBrowserTcrnLocale` takes a frontend's
default from `navigator.languages` or an `Accept-Language` header (see
`parseAcceptLanguageHeader`) and falls back to `zh-CN`.

Copy-state labels and descriptions must be localized for every supported locale
before a new state is added. Caller-provided labels are sanitized so raw
enum-style labels such as `external_proof_required` do not leak into visible UI.

## Governance readiness states only

`presentCopyState` presents governance readiness: how far a record's proof,
review or configuration has progressed. It is not a general status vocabulary.
`StatusBadge`, the state text of `EnvironmentBanner` and every other prop of
`@tcrn/ui-react/approved` typed `CopyStateInput` (for example the row state of
`RecordTable`) render through it. For general business states such as paid,
shipped or trial, use `Badge` with your own text and tone, or `StatusDot` for a
live status.

`CopyStateInput` is `{ state?: string; label?: string; evidenceScope?: "local" | "external" | "none" }`.
`state` accepts exactly these ten values. Surrounding spaces are trimmed and
letter case must match:

| `state` | Tone | `en` label |
| --- | --- | --- |
| `ready` | positive | Ready for local use |
| `local_only` | neutral | Local proof only |
| `fixture_only` | neutral | Fixture only |
| `external_proof_needed` | warning | External proof needed |
| `proof_required` | warning | Proof required |
| `review_required` | warning | Review required |
| `blocked` | danger | Blocked |
| `unavailable` | neutral | Unavailable |
| `not_claimed` | neutral | Not claimed |
| `not_configured` | neutral | Not configured |

Any other value, including a missing or empty one and another letter case such
as `Ready`, presents as `unknown`: the neutral tone, the localized Unknown label
(`未知` in `zh-CN`) and a description that says the state is displayed
fail-closed. `StatusBadge` then renders `data-state="unknown"`.

A caller `label` replaces the localized label unless it is empty, contains a
phrase from `forbiddenPositiveClaims` or contains a raw `snake_case` value; the
presented tone always follows `state`. A safe label is kept for an `unknown`
state too, so `{ state: "shipped", label: "Shipped" }` renders "Shipped" in the
neutral tone with `data-state="unknown"`: show such business states with `Badge`
instead. `evidenceScope` is accepted and not read by the presentation.
