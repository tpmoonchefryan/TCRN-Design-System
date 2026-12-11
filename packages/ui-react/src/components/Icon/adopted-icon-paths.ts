// Icons adopted into the roster after the pinned Sites v2 standard (TCRN-DS-STORY-188). The Owner passed their
// design draft (minutes:335068597a3de2efd84b29ba#D1, list in D3): the twelve required names and lock. The pinned
// standard and icon-paths.generated.ts, which only scripts/contract-generate.mjs writes, stay as published; Icon.tsx
// joins the two rosters. Each body follows the roster contract: the 20 grid with its geometry inside the 16-unit live
// area (2 to 18), a 1.25 round stroke that does not scale, no fill, and only path, circle, ellipse and rect children
// with the attributes Icon.tsx reads. The names follow the lucide spelling of the published ones.

/** The adopted icon names, in the order they join the roster. */
export const tcrnAdoptedIconPathNames = ["pencil", "refresh-cw", "rotate-ccw", "download", "upload", "filter", "eye", "eye-off", "play", "pause", "ban", "clock", "lock"] as const;
export type TcrnAdoptedIconPathName = (typeof tcrnAdoptedIconPathNames)[number];

/** The SVG children of each adopted icon, in the grammar of icon-paths.generated.ts. */
export const tcrnAdoptedIconPaths: Readonly<Record<TcrnAdoptedIconPathName, string>> = {
  pencil: '<path d="M13.75 3.25l3 3-9.5 9.5-4 1 1-4z"/><path d="M11.5 5.5l3 3"/>',
  "refresh-cw": '<path d="M3.5 10a6.5 6.5 0 0 1 11.1-4.6"/><path d="M16.5 4v3.5H13"/><path d="M16.5 10a6.5 6.5 0 0 1-11.1 4.6"/><path d="M3.5 16v-3.5H7"/>',
  "rotate-ccw": '<path d="M3.5 10a6.5 6.5 0 1 0 1.9-4.6"/><path d="M3.5 4v3.5H7"/>',
  download: '<path d="M10 3.5v9"/><path d="M6.5 9l3.5 3.5L13.5 9"/><path d="M3.5 13v2a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5v-2"/>',
  upload: '<path d="M10 12.5v-9"/><path d="M6.5 7L10 3.5 13.5 7"/><path d="M3.5 13v2a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5v-2"/>',
  filter: '<path d="M3.5 4.5h13l-5 6v5l-3 1.5v-6.5z"/>',
  eye: '<path d="M2.5 10C4.1 6.6 6.9 4.5 10 4.5s5.9 2.1 7.5 5.5c-1.6 3.4-4.4 5.5-7.5 5.5S4.1 13.4 2.5 10z"/><circle cx="10" cy="10" r="2.5"/>',
  "eye-off": '<path d="M8.37 4.7C8.9 4.57 9.45 4.5 10 4.5C13.1 4.5 15.9 6.6 17.5 10C17.09 10.88 16.59 11.67 16.04 12.36"/><path d="M11.63 15.3C11.1 15.43 10.55 15.5 10 15.5C6.9 15.5 4.1 13.4 2.5 10C2.91 9.12 3.41 8.33 3.96 7.64"/><path d="M11.77 11.77A2.5 2.5 0 0 1 8.23 8.23"/><path d="M3.5 3.5l13 13"/>',
  play: '<path d="M6.5 4.5v11l9-5.5z"/>',
  pause: '<rect height="11" rx="1.5" width="3" x="5.5" y="4.5"/><rect height="11" rx="1.5" width="3" x="11.5" y="4.5"/>',
  ban: '<circle cx="10" cy="10" r="7"/><path d="M5.05 5.05l9.9 9.9"/>',
  clock: '<circle cx="10" cy="10" r="7"/><path d="M10 6.5V10l2.5 1.5"/>',
  lock: '<rect height="8.5" rx="2" width="12" x="4" y="9"/><path d="M6.75 9V6.75a3.25 3.25 0 0 1 6.5 0V9"/>'
};
