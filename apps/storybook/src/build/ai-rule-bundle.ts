import { createHash } from "node:crypto";
import { componentLayouts, needsHostFormColumn } from "../component-layout.js";
import { componentUsage } from "../component-usage.js";
import { approvedApi } from "../approved-api.js";
import { approvedSource, supportedLocales } from "../approved-source.js";
import { componentStates, componentStoryId, componentExamplesSource } from "../component-catalog.js";

export interface AiCandidate { version: string; commit: string; dirty: boolean }
export interface AiApiEntry {
  name: string;
  props: unknown[];
  variants: Record<string, unknown>;
  slots: string[];
  source: { path: string; line: number };
  extractionError?: string;
}
export interface AiToken { variable: string; value: string }
export interface AiSource { path: string; sha256: string; content: string }
export interface Rule { id: string; kind: string; required: string[]; optional: string[]; content: unknown }
export const aiJson = (value: unknown) => JSON.stringify(value, null, 2) + "\n";
export const aiHash = (bytes: string | Uint8Array) => createHash("sha256").update(bytes).digest("hex");
// Generated files are pinned and copied by hash, so they state only their own build.
// Release facts belong to the public entries, which are rebuilt after each release.
export const AI_BUILD_STATUS = Object.freeze({
  scope: "build-time",
  meaning: "candidate is the package version, source commit and dirty state this file was built from, and identity is the AI rule identity of that build. These fields, and any status wording copied from source records, are fixed when the file is built: a release does not change them, and they do not state whether a version is published. releaseFacts lists the public entries that give the published tag, GitHub Release and archive SHA-256: /llms.txt and the Getting started page in each documentation language.",
  releaseFacts: Object.freeze(["/llms.txt", ...supportedLocales.map(locale => `/${locale}/getting-started.html`)]),
});

export const ADOPTED_BATCH3_COMPONENTS = Object.freeze([
  "Avatar",
  "Badge",
  "BottomTabBar",
  "BrandIcon",
  "Card",
  "CardDeckStack",
  "CollectibleStage",
  "CollapsibleRegion",
  "ConfirmActionDialog",
  "Dialog",
  "Divider",
  "EditorialArticle",
  "EditorialNote",
  "EmptyState",
  "EnvironmentBanner",
  "ErrorState",
  "FilterBar",
  "FilterChip",
  "FoilPack",
  "InlineAlert",
  "InlineConfirmBar",
  "KeyValueList",
  "Menu",
  "Pagination",
  "Popover",
  "Progress",
  "PublicSiteFooter",
  "PublicSiteHeader",
  "RarityBadge",
  "RawPayloadBox",
  "RecordTable",
  "SegmentedNav",
  "SettingsLayout",
  "SplitView",
  "StagePipeline",
  "StatCard",
  "StateSurface",
  "StatusBadge",
  "StatusDot",
  "Surface",
  "TableShell",
  "TableToolbar",
  "TactileCard",
  "Toast",
  "Tooltip",
] as const);

export function createAiRuleBundle(input: {
  candidate: AiCandidate;
  packageVersions: Record<string, string>;
  api: { ok: boolean; components: Record<string, AiApiEntry> };
  tokens: readonly AiToken[];
  examples: Record<string, { path: string; line: number; snippet: string }>;
  sources: AiSource[];
  fonts: unknown[];
  icons: readonly string[];
  products: readonly string[];
}) {
  const { candidate, sources } = input;
  if (Object.values(input.packageVersions).some(version => version !== candidate.version)) throw new Error("AI package versions disagree");
  if (!input.api.ok) throw new Error("AI type extraction is incomplete");
  const sourceMap = new Map(sources.map(source => [source.path, source]));
  const requireSource = (file: string) => {
    const source = sourceMap.get(file);
    if (!source || aiHash(source.content) !== source.sha256) throw new Error(`Required AI source missing or corrupt: ${file}`);
    return source;
  };
  const patterns = [
    { id: "component-layout", file: "docs/consumption/rules/layout.md", required: [] },
    {
      id: "shell-preferences", file: "docs/consumption/patterns/shell-preferences-and-navigation.md",
      required: ["tokens/shell", "assets/brand", "standard/07a-shell-upper", "pattern/product-locales"],
    },
    { id: "product-locales", file: "docs/consumption/patterns/product-shell-locales.md", required: [] },
    { id: "customer-list-boundary", file: "docs/consumption/patterns/customer-list-support.md", required: ["pattern/product-locales"] },
    { id: "seasonal-halloween-theme", file: "docs/consumption/patterns/seasonal-halloween-theme.md", required: ["tokens/core", "tokens/shell", "standard/01-tokens"] },
    {
      id: "batch3-components-and-shell",
      file: "docs/consumption/patterns/batch3-components-and-shell.md",
      required: ["tokens/core", "tokens/shell", "assets/brand", "assets/icons", "pattern/shell-preferences"],
    },
  ];
  const rules: Rule[] = [{
    id: "global", kind: "global", required: ["tokens/core", "assets/fonts", "standard/01-tokens", "pattern/component-layout"], optional: ["pattern/customer-list-boundary", "pattern/seasonal-halloween-theme", "pattern/batch3-components-and-shell"],
    content: requireSource("docs/consumption/rules/global.md"),
  }];
  for (const board of approvedSource.boards) rules.push({
    id: `standard/${board.slug}`, kind: "standard",
    required: board.slug === "07a-shell-upper" ? ["standard/07b-shell-lower"] : [], optional: [],
    content: { ...requireSource(`docs/design/approved-site-v2/src/boards/${board.slug}/index.dc.html`), format: "text/html", status: `pinned-published-v${approvedSource.site.versionNumber}` },
  });
  const tokenClosure = (seeds: readonly AiToken[]) => {
    const selected = new Map(seeds.map(token => [token.variable, token]));
    for (const token of selected.values()) {
      for (const match of token.value.matchAll(/var\((--tcrn-[\w-]+)/g)) {
        const dependency = input.tokens.find(item => item.variable === match[1]);
        if (!dependency) throw new Error(`Missing token dependency ${match[1]}`);
        selected.set(dependency.variable, dependency);
      }
    }
    return [...selected.values()];
  };
  for (const [id, seeds] of [
    ["core", input.tokens.filter(token => !token.variable.startsWith("--tcrn-shell-"))],
    ["shell", input.tokens.filter(token => token.variable.startsWith("--tcrn-shell-"))],
  ] as const) rules.push({ id: `tokens/${id}`, kind: "tokens", required: [], optional: [], content: tokenClosure(seeds) });
  rules.push(
    { id: "assets/fonts", kind: "assets", required: ["standard/02-typography"], optional: [], content: { source: "packages/ui-tokens/fonts/manifest.json", css: "@tcrn/ui-tokens/fonts.css", files: input.fonts } },
    { id: "assets/icons", kind: "assets", required: ["standard/03-icons"], optional: [], content: { names: input.icons, viewBox: "0 0 20 20", strokeWidth: 1.25 } },
    { id: "assets/brand", kind: "assets", required: ["standard/04-brand"], optional: [], content: { products: input.products, variants: ["color", "mono", "tile-tint", "tile-deep"] } },
  );
  for (const { id, file, required } of patterns) rules.push({
    id: `pattern/${id}`, kind: "pattern",
    required, optional: [], content: requireSource(file),
  });
  for (const api of approvedApi) {
    const types = input.api.components[api.name];
    if (!types || types.extractionError || !types.source) throw new Error(`Required component type missing: ${api.name}`);
    const example = input.examples[api.name];
    if (!example?.snippet) throw new Error(`Executable component example missing: ${api.name}`);
    const states = componentStates[api.name as keyof typeof componentStates];
    if (!states?.length) throw new Error(`Required component stories missing: ${api.name}`);
    const board = requireSource(`docs/design/approved-site-v2/src/boards/${api.board}/index.dc.html`);
    const shell = api.name === "ProductShell" || api.name.startsWith("Shell");
    rules.push({
      id: `component/${api.name}`, kind: "component",
      required: ["global", `standard/${api.board}`, ...(shell ? ["pattern/shell-preferences"] : []), ...(api.board === "04-brand" ? ["assets/brand"] : []), ...(api.name === "Icon" || shell ? ["assets/icons"] : [])],
      optional: shell ? ["pattern/customer-list-boundary"] : [],
      content: {
        name: api.name, board: api.board, source: { path: board.path, sha256: board.sha256, line: api.line },
        normativeText: api.formal, readerSummary: api.summary, types,
        layout: componentLayouts[api.name as keyof typeof componentLayouts],
        implementationSource: { path: types.source.path, sha256: requireSource(types.source.path).sha256 },
        example: {
          ...example, sha256: requireSource(componentExamplesSource).sha256,
          snippetKind: "producer scenario excerpt; helpers and imports are in the source module",
          usage: componentUsage(api.name as keyof typeof componentStates),
          usageSource: { path: "apps/storybook/src/component-usage.ts", sha256: requireSource("apps/storybook/src/component-usage.ts").sha256 },
          contextSources: ["apps/storybook/src/docs.css", "apps/storybook/src/component-layout.ts", `packages/ui-react/src/styles/${componentLayouts[api.name as keyof typeof componentLayouts].implementation}`].map(path => ({ path, sha256: requireSource(path).sha256 })),
          hostLayout: needsHostFormColumn(api.name as keyof typeof componentStates) ? {
            required: true,
            owner: "target consumer project",
            inspectBeforeGeneration: "Read the target project's existing form-column token, layout rule or container component. Reuse it and record the source in declaration.fieldColumns; do not copy the documentation cap or invent a DS width token.",
            missing: "HOST_FORM_COLUMN_DECISION_REQUIRED: surface the missing host decision before generating the field layout.",
            templateInput: "formColumnClassName has no default. Bind it to the inspected host class; literal class/source bindings are checked statically, computed or indirect layouts also require the real browser check.",
            checks: ["scripts/consumer-contract-check.mjs", "scripts/consumer-layout-check.mjs"].map(path => ({ path, sha256: requireSource(path).sha256 })),
          } : null,
          productInputs: shell ? "Supply the typed component props and read pattern/shell-preferences; the snippet does not invent product data or a backend adapter." : null,
        },
        stories: states.map(state => ({ state, id: componentStoryId(api.name, state) })),
      },
    });
  }
  const batch3Specimen = requireSource("apps/storybook/src/voxward-batch3.stories.tsx");
  for (const name of ADOPTED_BATCH3_COMPONENTS) {
    const types = input.api.components[name];
    if (!types || types.extractionError || !types.source) throw new Error(`Required adopted Batch 3 component type missing: ${name}`);
    rules.push({
      id: `component/${name}`,
      kind: "adopted-component",
      required: ["global", "pattern/batch3-components-and-shell"],
      optional: ["pattern/seasonal-halloween-theme"],
      content: {
        name,
        status: "adopted-batch3-candidate",
        types,
        implementationSource: { path: types.source.path, sha256: requireSource(types.source.path).sha256 },
        specimenSource: { path: batch3Specimen.path, sha256: batch3Specimen.sha256 },
      },
    });
  }
  const sourceManifest = sources.map(({ content: _content, ...source }) => source).sort((a, b) => a.path.localeCompare(b.path));
  const sourceManifestBytes = aiJson(sourceManifest);
  const sourceDigest = aiHash(sourceManifestBytes);
  const identity = { packageVersions: input.packageVersions, standardSource: approvedSource.site, sourceDigest };
  const prefix = `ai/${candidate.version}`;
  const files = new Map<string, string>([[`${prefix}/sources.json`, sourceManifestBytes]]);
  const entries = rules.map(rule => {
    const path = `${prefix}/${rule.id}.json`;
    const bytes = aiJson({ schemaVersion: "tcrn.ai-rule.v1", identity, ...rule });
    files.set(path, bytes);
    return { id: rule.id, kind: rule.kind, path, sha256: aiHash(bytes), required: rule.required, optional: rule.optional };
  });
  const known = new Set(entries.map(entry => entry.id));
  const visit = (id: string, trail: string[]) => {
    if (!known.has(id)) throw new Error(`Missing rule dependency: ${id}`);
    if (trail.includes(id)) throw new Error(`Cyclic rule dependency: ${[...trail, id].join(" -> ")}`);
    const rule = entries.find(entry => entry.id === id)!;
    for (const dependency of rule.required) visit(dependency, [...trail, id]);
    for (const related of rule.optional) if (!known.has(related)) throw new Error(`Missing optional rule: ${related}`);
  };
  entries.forEach(entry => visit(entry.id, []));
  const index = {
    schemaVersion: "tcrn.ai-index.v1", identity, candidate, sourceManifest: { path: `${prefix}/sources.json`, sha256: sourceDigest },
    buildStatus: AI_BUILD_STATUS, globalRequired: ["global"], rules: entries,
    refresh: { invalidateOn: ["packageVersions", "standardSource", "sourceDigest", "shard sha256", "required dependency"], action: "Refresh the index and required closure atomically from one trusted producer build; rerun consumer-contract-check." },
    compatibility: "ai-consumption-contract.json", coverage: { formalComponents: approvedApi.length, engineeringExportsAreFormal: false },
  };
  files.set(`${prefix}/index.json`, aiJson(index));
  files.set("ai/index.json", aiJson(index));
  return { index, rules, files, identity };
}
