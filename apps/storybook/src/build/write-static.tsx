import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { renderToString } from "react-dom/server";
import { tcrnComponentCss, tcrnProductMarkSvg, tcrnIconNames, tcrnProductMarkIds } from "@tcrn/ui-react/approved";
import { tcrnHalloweenThemeCss, tcrnTokenCss, tcrnTokens } from "@tcrn/ui-tokens";
import { tcrnFallbackLocale } from "@tcrn/ui-copy-state";
import { App, docsPreferenceKey } from "../app.js";
import { allDocsPages, docsNavigation, type DocsPage } from "../portal-navigation.js";
import { approvedSource, supportedLocales, type DocsLocale } from "../approved-source.js";
import { approvedApi } from "../approved-api.js";
import { docsCopy } from "../locales.js";
import { installCode, procedure420, type ReleaseRecord, type ReleaseStatus } from "../getting-started.js";
import { createAiConsumptionContract, type AiReviewStatus } from "./ai-consumption-contract.js";
import { ADOPTED_BATCH3_COMPONENTS, createAiRuleBundle, aiHash, aiJson, type AiApiEntry } from "./ai-rule-bundle.js";
import { designAuthority } from "./design-authority.js";

const root = fileURLToPath(new URL("../../../../", import.meta.url));
const escape = (value: string) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
// Apply the saved token set before CSS paints. React hydrates the stable tree under #app.
const themeBootstrap = `try{const saved=JSON.parse(localStorage.getItem(${JSON.stringify(docsPreferenceKey)})??"null");if(saved?.theme==="light"||saved?.theme==="dark")document.documentElement.dataset.tcrnTheme=saved.theme;}catch{}`;
// The root page is the home page in the fallback language, Simplified Chinese. Before it paints, a browser language
// that the portal has opens that language's home page instead: the first of navigator.languages (or
// navigator.language) whose primary subtag is a portal language, which is what resolveBrowserTcrnLocale returns for
// these locales (smoke.test.ts compares the two). The portal saves no language choice; /<locale>/ is the explicit route.
export const rootLocaleRedirect = `try{const portal=${JSON.stringify(supportedLocales)};const tags=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language];let locale=${JSON.stringify(tcrnFallbackLocale)};for(const tag of tags){const language=String(tag??"").trim().replaceAll("_","-").toLowerCase().split("-")[0];const match=portal.find(item=>item.toLowerCase().split("-")[0]===language);if(match){locale=match;break;}}if(locale!==${JSON.stringify(tcrnFallbackLocale)})location.replace("/"+locale+"/index.html"+location.search+location.hash);}catch{}`;

function pageHtml(page: DocsPage, locale: DocsLocale, releases: ReleaseStatus, root = false) {
  const c = docsCopy(locale);
  // Only the Getting started page states release facts; the client hydrates it with the same record.
  const state = { page, locale, ...(page === "getting-started" ? { releases } : {}) };
  const title = page === "index" ? c.title : `${docsNavigation(locale, "static").byPage.get(page)!.label} · ${c.title}`;
  return `<!doctype html><html lang="${locale}" data-tcrn-theme="light"><head><meta charset="utf-8">${root ? `<script>${rootLocaleRedirect}</script>` : ""}<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="standard-source-commit" content="${approvedSource.site.sourceCommit}"><title>${escape(title)}</title><script>${themeBootstrap}</script><link rel="icon" type="image/svg+xml" href="/assets/ds-tile-deep.svg"><link rel="stylesheet" href="/fonts/fonts.css"><link rel="stylesheet" href="/storybook.css"></head><body style="margin:0"><div id="app">${renderToString(<App {...state} />)}</div><script id="page-state" type="application/json">${JSON.stringify(state).replaceAll("<", "\\u003c")}</script><script type="module" src="/storybook.js"></script></body></html>`;
}

function sourceFiles(directory: string): string[] {
  return fs.readdirSync(path.join(root, directory), { withFileTypes: true }).flatMap(entry => {
    const file = `${directory}/${entry.name}`;
    if (entry.isSymbolicLink()) throw new Error(`AI source must be a regular file: ${file}`);
    return entry.isDirectory() ? sourceFiles(file) : /\.(?:tsx?|css|md|html|json)$/.test(file) ? [file] : [];
  });
}

const fence = (language: string, text: string) => `\`\`\`${language}\n${text}\n\`\`\``;

/** The public entry for people and agents who use the design system. Internal decision records live in provenance.txt. */
function llmsText(candidate: { version: string; commit: string; dirty: boolean }, releaseFacts: string) {
  return [
    "# TCRN Design System",
    "",
    "> Design tokens and fonts, React components and interface copy for TCRN products, with the rules that AI agents read before writing code against them and tcrn-ds-check, which checks a project against those rules. The packages are archives attached to each GitHub Release; they are not on the npm registry.",
    "",
    `This site is built from version ${candidate.version}, commit ${candidate.commit}${candidate.dirty ? " with uncommitted changes" : ""}. The same steps for people, in five languages: ${supportedLocales.map(locale => `/${locale}/getting-started.html`).join(", ")}.`,
    "",
    "## Release facts",
    "",
    releaseFacts,
    "",
    "## Packages",
    "",
    "- @tcrn/ui-tokens: design tokens as CSS custom properties (--tcrn-*), the light, dark and seasonal themes, and the fonts. Stylesheets: @tcrn/ui-tokens/tokens.css and @tcrn/ui-tokens/fonts.css.",
    "- @tcrn/ui-react: components for React 18.3 and 19. Import visual components from @tcrn/ui-react/approved; stylesheet: @tcrn/ui-react/styles.css.",
    "- @tcrn/ui-copy-state: display-state labels and locale helpers for the five built-in languages (zh-CN, en, ja, ko, fr).",
    "- @tcrn/ds-consumer-tools: the tcrn-ds-check command.",
    "",
    "## Install",
    "",
    `These steps need the tcrn-ds-check of a release after 4.2.0. The 4.2.0 checker accepts only exact 4.2.0 declarations; to install 4.2.0, follow its pnpm override procedure: ${procedure420}`,
    "You need Node 22 or later, npm or pnpm, and React 18.3 or 19. Run the commands from the project root in one shell; later steps reuse the version and vendor variables.",
    "",
    "1. Set version to the release you install, download the files of its GitHub Release and verify them. The directory must be new; keep it with the project, because fresh checkouts and CI install from it. Use shasum -a 256 -c SHA256SUMS where sha256sum is missing.",
    "",
    fence("sh", installCode.download),
    "",
    "2. Keep the AI rules. tcrn-ds-ai-rules-<version>.tgz, verified with the other files, holds the release's AI rules; unpack it into the same directory to get the ai/<version>/ layout of this site. This site serves only the rules of its current release, so a project pinned to a version keeps this copy in the vendor directory and commits it with the project. If the copy is lost, run steps 1 and 2 again for the same version to get the same files back from its GitHub Release.",
    "",
    fence("sh", installCode.rules),
    "",
    "3. Install the four archives with npm:",
    "",
    fence("sh", installCode.npm),
    "",
    "Or with pnpm: add these overrides to pnpm-workspace.yaml beside package.json, with your version in place of <version>, then add the four archives.",
    "",
    fence("yaml", installCode.pnpmOverrides),
    "",
    fence("sh", installCode.pnpm),
    "",
    "Commit package.json, the lock file, pnpm-workspace.yaml if you use pnpm, and the vendor directory; npm ci and pnpm install --frozen-lockfile reinstall from them.",
    "",
    "## Read the rules",
    "",
    `Start at the release's index, vendor/tcrn-ds/<version>/ai/<version>/index.json. This site serves the same layout: /ai/index.json is its current index and /ai/${candidate.version}/index.json the versioned one. Read global, then the transitive required rules of the components and patterns your task uses; optional links are further reading. /ai-consumption-contract.json holds every rule in one file, for compatibility. Pin the index's whole identity object in .tcrn-ds.json, and replace the index and its rules together when the identity or a required rule changes; missing or unreadable rules fail the check.`,
    "",
    "## Minimal example",
    "",
    `The example is built with esbuild; any bundler that resolves package exports and CSS imports works. With pnpm, use ${installCode.examplePnpmAdd} and ${installCode.examplePnpmExec} instead; --allow-build=esbuild approves the install script of esbuild, which pnpm 11 refuses by default.`,
    "",
    fence("sh", installCode.exampleTool),
    "",
    "src/main.tsx:",
    "",
    fence("tsx", installCode.exampleMain),
    "",
    "public/index.html:",
    "",
    fence("html", installCode.exampleHtml),
    "",
    `Build and serve it, then open the address it prints (${installCode.exampleUrl} by default). The page shows a heading, a paragraph and a button in the TCRN fonts and styles.`,
    "",
    fence("sh", installCode.exampleRun),
    "",
    "Without --servedir=public, the same command only writes the files to public/; esbuild also stops serving when its standard input closes.",
    "",
    "## Check",
    "",
    "Copy the identity object of the release manifest into .tcrn-ds.json; this prints it:",
    "",
    fence("sh", installCode.identity),
    "",
    "Declare the components and patterns the page uses, the source roots and the release manifest:",
    "",
    fence("json", installCode.declaration),
    "",
    "Then run the installed checker from the project root:",
    "",
    fence("sh", installCode.check),
    "",
    "It exits 0 when it reports no findings. Otherwise it lists them, for example an unregistered token or an archive that differs from the release manifest; fix them and run it again. It checks your sources and the installed packages against the release; types, browser behavior and accessibility need their own checks.",
    "",
    "## This build",
    "",
    "/ai/index.json, /ai-consumption-contract.json, /design-authority.json and /distribution-manifest.json describe this build only, as their buildStatus field states.",
    "The visual standard that this build pins, and the decision records and source commits behind it: /provenance.txt.",
    "",
  ].join("\n");
}

/** The source file for the internal decision records that /llms.txt points to. */
function provenanceText(candidate: { version: string }, reviewStatus: AiReviewStatus) {
  return [
    `# TCRN Design System ${candidate.version}: provenance`,
    "",
    "The visual standard that this site build pins, and the decision records and source commits behind it. /llms.txt is the entry for installing and using the design system.",
    "",
    `Published standard: ${approvedSource.site.url}`,
    `Published Site version: ${approvedSource.site.versionNumber}`,
    `Published source commit: ${approvedSource.site.sourceCommit}`,
    `Visual amendments are Owner-adopted under ${reviewStatus.adoptedAmendments.minute}; customer-list and product-locale support is adopted under ${reviewStatus.adoptedSupport.minute}. Author source ${reviewStatus.adoptedAmendments.authorSourceCommit} is published as Site v${approvedSource.site.versionNumber}: ${reviewStatus.adoptedAmendments.publicationReadbackMinute}. Owner visual decision ${reviewStatus.ownerVisualAcceptanceMinute} covers source ${reviewStatus.ownerVisualAcceptanceCommit}: ${reviewStatus.ownerVisualAcceptanceScope}. The prior S11 decision minutes:024a8b72088fac0970916091#D1 covers source 69e37265d0f5bfa766cb6f97f85aa3d289fb9abc for button/field widths, category/status display, Storybook entry, date focus and new states of the existing 28 components. A later metadata-only candidate is not itself Owner-inspected. Reuse visual evidence only after comparing the relevant source/runtime/dependency inputs; future visual changes need their own decision. Machine checks, real TMS acceptance and final independent SUB-708 remain separate.`,
    "",
  ].join("\n");
}

export async function writeStorybookStaticBuild(bundle: Uint8Array) {
  const output = path.join(root, "apps/storybook/storybook-static");
  const fontRoot = path.join(root, "packages/ui-tokens/fonts");
  const fonts = JSON.parse(fs.readFileSync(path.join(fontRoot, "manifest.json"), "utf8"));
  if (fonts.site?.sourceCommit !== approvedSource.site.sourceCommit) throw new Error("Fonts were not generated from this published Site");
  const packageVersions = Object.fromEntries(["ui-react", "ui-tokens", "ui-copy-state"].map(name => {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, `packages/${name}/package.json`), "utf8"));
    return [manifest.name, manifest.version as string];
  }));
  const sourceStatus = execFileSync("git", ["-C", root, "status", "--porcelain=v1", "--untracked-files=all"], { encoding: "utf8" });
  if (sourceStatus.length > 0) {
    // Keep the actual status/stage visible in host build logs without file contents,
    // environment values or absolute checkout paths. Git quotes unusual path bytes.
    console.log(JSON.stringify({ kind: "candidate-source-status", stage: "storybook-static-candidate", porcelain: sourceStatus.trimEnd().split("\n") }));
    if (sourceStatus.split("\n").includes(" M vercel.json")) {
      const trackedConfig = execFileSync("git", ["-C", root, "show", "HEAD:vercel.json"], { encoding: "utf8" });
      const workingConfig = fs.readFileSync(path.join(root, "vercel.json"), "utf8");
      let jsonEquivalent: boolean | null = null;
      try {
        jsonEquivalent = isDeepStrictEqual(JSON.parse(trackedConfig), JSON.parse(workingConfig));
      } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
      }
      console.log(JSON.stringify({
        kind: "candidate-config-status", stage: "storybook-static-candidate", path: "vercel.json",
        tracked: { bytes: Buffer.byteLength(trackedConfig), sha256: aiHash(trackedConfig) },
        working: { bytes: Buffer.byteLength(workingConfig), sha256: aiHash(workingConfig) },
        jsonEquivalent,
      }));
    }
  }
  const candidate = {
    version: packageVersions["@tcrn/ui-react"],
    commit: execFileSync("git", ["-C", root, "rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
    dirty: sourceStatus.trim().length > 0,
  };
  const manifestBuilder = await import(pathToFileURL(path.join(root, "scripts/component-api-manifest.mjs")).href) as {
    extractComponentExamples: () => Record<string, { path: string; line: number; snippet: string }>;
    buildManifest: (options: { entryPath: string; componentNames: string[] }) => { ok: boolean; components: Record<string, AiApiEntry> };
  };
  const api = manifestBuilder.buildManifest({ entryPath: "packages/ui-react/src/approved.tsx", componentNames: [...approvedApi.map(api => api.name), ...ADOPTED_BATCH3_COMPONENTS] });
  const standardReader = await import(pathToFileURL(path.join(root, "scripts/lib/published-standard-proof.mjs")).href) as {
    formalApiContracts: () => Record<string, { formal: string; board: string; line: number }>;
    FORMAL_REVIEW_STATUS: AiReviewStatus;
  };
  const reviewStatus = standardReader.FORMAL_REVIEW_STATUS;
  const normative = standardReader.formalApiContracts();
  for (const contract of approvedApi) {
    const expected = normative[contract.name];
    if (!expected || contract.formal !== expected.formal || contract.board !== expected.board || contract.line !== expected.line) throw new Error(`AI normative source drift: ${contract.name}`);
  }
  const sourcePaths = new Set([
    "package.json", "pnpm-lock.yaml",
    ...sourceFiles("apps/storybook/src"), ...sourceFiles("packages/ui-react/src/components"), ...sourceFiles("packages/ui-react/src/styles"),
    "apps/storybook/.storybook/main.ts", "apps/storybook/.storybook/preview.ts", "packages/ui-tokens/fonts/manifest.json", "packages/ui-tokens/fonts/fonts.css", "packages/ui-react/src/utils.ts",
    ...sourceFiles("packages/ui-copy-state/src"), ...sourceFiles("packages/ui-tokens/src"),
    ...sourceFiles("docs/consumption"), ...approvedSource.boards.map(board => `docs/design/approved-site-v2/src/boards/${board.slug}/index.dc.html`),
    "docs/design/approved-site-v2/source-manifest.json", "scripts/component-api-manifest.mjs",
    "scripts/consumer-contract-check.mjs", "scripts/consumer-layout-check.mjs", "scripts/demo-styles-sync.mjs", "scripts/pack-consumer-tools.mjs", "scripts/package-contract-manifest.mjs", "scripts/lib/published-style-closure.mjs", "scripts/lib/published-standard-proof.mjs",
    "packages/ui-react/src/approved.tsx", ...sourceFiles("packages/ui-react/src/verification"),
    ...["ui-react", "ui-tokens", "ui-copy-state"].map(name => `packages/${name}/package.json`),
    "packages/ui-tokens/src/index.ts", "packages/ui-tokens/src/gplus-tokens.generated.ts",
  ]);
  const sources = [...sourcePaths].sort().map(file => {
    const content = fs.readFileSync(path.join(root, file), "utf8");
    return { path: file, sha256: aiHash(content), content };
  });
  const ai = createAiRuleBundle({ candidate, packageVersions, api, examples: manifestBuilder.extractComponentExamples(), tokens: tcrnTokens, sources, fonts: fonts.files, icons: tcrnIconNames, products: tcrnProductMarkIds });
  // The public entries carry release facts; a release refreshes them by rebuilding after its record is committed.
  const releaseFacts = await import(pathToFileURL(path.join(root, "scripts/release-facts.mjs")).href) as {
    readReleaseFacts: (root: string) => (ReleaseRecord & { identity: unknown })[];
    releaseFactsText: (releases: (ReleaseRecord & { identity: unknown })[], build: typeof candidate & { identity: typeof ai.identity }) => string;
  };
  const releaseRecords = releaseFacts.readReleaseFacts(root);
  const recordView = ({ version, tag, commit, release, releaseManifest, checksums, archives }: ReleaseRecord): ReleaseRecord => ({ version, tag, commit, release, releaseManifest, checksums, archives });
  const currentRecord = releaseRecords.find(facts => facts.version === candidate.version);
  const releaseStatus: ReleaseStatus = {
    build: candidate,
    current: currentRecord ? recordView(currentRecord) : null,
    latest: releaseRecords[0] ? recordView(releaseRecords[0]) : null,
    releasedRules: currentRecord !== undefined && isDeepStrictEqual(currentRecord.identity, ai.identity),
  };
  const files = new Map<string, Uint8Array | string>();
  for (const locale of supportedLocales) for (const page of allDocsPages) {
    files.set(`${locale}/${page}.html`, pageHtml(page, locale, releaseStatus));
  }
  files.set("index.html", pageHtml("index", tcrnFallbackLocale, releaseStatus, true));
  files.set("storybook.js", bundle);
  files.set("storybook.css", tcrnTokenCss + "\n" + tcrnHalloweenThemeCss + "\n" + tcrnComponentCss + "\n" + fs.readFileSync(path.join(root, "apps/storybook/src/docs.css"), "utf8"));
  files.set("assets/ds-tile-deep.svg", tcrnProductMarkSvg("design-system", "tile-deep", { size: 48 }));
  for (const file of fonts.files) {
    const bytes = fs.readFileSync(path.join(fontRoot, file.file));
    if (aiHash(bytes) !== file.sha256) throw new Error(`Font digest mismatch ${file.file}`);
    files.set(`fonts/${file.file}`, bytes);
  }
  files.set("fonts/fonts.css", fs.readFileSync(path.join(fontRoot, "fonts.css")));
  files.set("fonts/manifest.json", aiJson(fonts));
  for (const name of fonts.licenses) files.set(`licenses/${name}`, fs.readFileSync(path.join(root, "packages/ui-tokens/licenses", name)));
  for (const [file, bytes] of ai.files) files.set(file, bytes);
  files.set("ai-consumption-contract.json", aiJson(createAiConsumptionContract(candidate, fonts.files, ai, reviewStatus)));
  files.set("design-authority.json", aiJson({ ...designAuthority, candidate, identity: ai.identity, adoptedAmendments: reviewStatus.adoptedAmendments, adoptedSupport: reviewStatus.adoptedSupport }));
  files.set("llms.txt", llmsText(candidate, releaseFacts.releaseFactsText(releaseRecords, { ...candidate, identity: ai.identity })));
  files.set("provenance.txt", provenanceText(candidate, reviewStatus));
  files.set("robots.txt", "User-agent: *\nAllow: /\n");
  const inventory = [...files].map(([name, bytes]) => ({ path: name, bytes: typeof bytes === "string" ? Buffer.byteLength(bytes) : bytes.length, sha256: aiHash(bytes) }));
  files.set("output-manifest.json", aiJson({ schemaVersion: "tcrn.storybook-output.v1", candidate, standardSource: approvedSource.site, identity: ai.identity, files: inventory }));
  const helpers = await import(pathToFileURL(path.join(root, "scripts/lib/generated-output.mjs")).href) as { reconcileOutput: (dir: string, expected: string[]) => unknown };
  helpers.reconcileOutput(output, [...files.keys()]);
  for (const [file, bytes] of files) {
    const target = path.join(output, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, bytes);
  }
  console.log(`Storybook: ${supportedLocales.length} locales, ${approvedSource.boards.length} boards, ${approvedApi.length} formal components; ${ai.rules.length} AI shards; ${files.size} exact output files. Candidate validation and publication remain separate.`);
}
