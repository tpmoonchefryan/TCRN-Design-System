# Font licensing and actual source bytes

The original Sites font software is copied unchanged from the five font families actually used by the published Sites standard, source commit `a643d4cfcd239f6f81b1715ded6a63caead9d619`. It is not sourced from installed Fontsource packages. `fonts/manifest.json`, produced once by `scripts/fonts-vendor.mjs`, binds each original byte digest to every declared family, weight and Unicode range; `fonts/fonts.css` changes only local URL spellings.

The published source declares 545 face records and references 222 distinct WOFF2 files for Hanken Grotesk, Source Serif 4, IBM Plex Mono, Noto Sans SC and Noto Serif SC. All five are SIL Open Font License 1.1 families. For these five families no further subsetting, renaming of font software or new network fallback is performed. The declared `system-ui`, serif and monospace system fallbacks remain the published stack; actual cross-platform glyph coverage is a separate browser verification.

`licenses/approved-site-original-notice.txt` is copied byte-for-byte from the source's original bundled notice. The five individual family OFL/copyright notices already retained in `licenses/` are preserved as distribution licence texts; they are not evidence that an old npm font binary is the current source byte. Source-font metadata is unchanged. The original source notice contains the Hanken notice; the separately retained family notices preserve the other copyright obligations.

Redistribution must include the OFL text and copyright notices. Font software must not be sold by itself. A modified font must observe any Reserved Font Name. Repository code licensing does not replace the fonts' OFL terms.

## Korean supplement

[Noto Sans KR](https://github.com/google/fonts/tree/main/ofl/notosanskr) is distributed under SIL OFL 1.1 with the copyright and license in `licenses/noto-sans-kr-OFL.txt`.
The variable Hangul subset adds 1,168,092 bytes of WOFF2 and covers all 11,172 modern syllables at weights 100–900.
It uses the existing UI and heading families as CSS aliases for Korean characters only.

Source NotoSansKR[wght].ttf SHA-256 `194018e6b2b293a7964f037b25c0249ce1418bc9ab3c971060a03aa57861e252`.
Generate with `pyftsubset NotoSansKR[wght].ttf --unicodes=U+1100-11FF,U+3130-318F,U+A960-A97F,U+AC00-D7A3,U+D7B0-D7FF --flavor=woff2 --output-file=noto-sans-kr-hangul.woff2`.
