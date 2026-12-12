export const hangulFont = {
  file: "noto-sans-kr-hangul.woff2",
  sha256: "6626ea9691e6744c4f1c74448298e9da15fa22ee79c3adf7e85935e5e7eb9291",
  bytes: 1168092,
  sourcePath: "packages/ui-tokens/fonts/noto-sans-kr-hangul.woff2",
};

export const hangulCss = ["Hanken Grotesk", "Source Serif 4", "IBM Plex Mono", "Noto Sans SC", "Noto Serif SC"].flatMap(family =>
  [300, 400, 500, 600, 700].map(weight => `
/* Noto Sans KR, Hangul supplement */
@font-face {
  font-family: '${family}';
  font-style: normal;
  font-weight: ${weight};
  font-display: swap;
  src: url("./${hangulFont.file}") format('woff2');
  unicode-range: U+1100-11FF, U+3130-318F, U+A960-A97F, U+AC00-D7A3, U+D7B0-D7FF;
}
`)).join("");
