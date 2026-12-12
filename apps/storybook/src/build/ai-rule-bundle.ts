import { createHash } from "node:crypto";
import { adoptedDetails } from "../adopted-guidance/index.js";
import { familyUsage } from "../component-usage.js";
import { apiReaderDetails, approvedApi } from "../approved-api.js";
import { approvedSource, supportedLocales } from "../approved-source.js";
import { componentStoryId, componentExamplesSource } from "../component-catalog.js";
import { adoptedComponentNames, familyMember, formalComponentNames, type ComponentFamily, type ComponentTemplate } from "../families/index.js";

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

// The adopted members of every family data file; write-static extracts their types.
export const ADOPTED_BATCH3_COMPONENTS = adoptedComponentNames;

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
  // Required edges carry what a task must read. Boards behind an asset rule, the
  // per-file font digests and family-specific patterns stay optional or source reading.
  const patterns = [
    { id: "component-layout", file: "docs/consumption/rules/layout.md", required: [], optional: [] },
    {
      id: "shell-preferences", file: "docs/consumption/patterns/shell-preferences-and-navigation.md",
      required: ["tokens/shell", "assets/brand", "standard/07a-shell-upper", "pattern/product-locales"], optional: [],
    },
    { id: "product-locales", file: "docs/consumption/patterns/product-shell-locales.md", required: [], optional: [] },
    // The ledger's table is a TableShell and its paging a NumberedPagination, so reading the pattern reads
    // those components' rules (TCRN-DS-STORY-189, TCRN-DS-STORY-190).
    { id: "customer-list-boundary", file: "docs/consumption/patterns/customer-list-support.md", required: ["pattern/product-locales", "component/TableShell", "component/NumberedPagination"], optional: [] },
    { id: "seasonal-halloween-theme", file: "docs/consumption/patterns/seasonal-halloween-theme.md", required: ["tokens/core", "tokens/shell", "standard/01-tokens"], optional: [] },
    {
      id: "batch3-components-and-shell",
      file: "docs/consumption/patterns/batch3-components-and-shell.md",
      required: ["tokens/core"], optional: ["tokens/shell", "assets/brand", "assets/icons", "pattern/shell-preferences"],
    },
  ];
  const rules: Rule[] = [{
    id: "global", kind: "global", required: ["tokens/core", "assets/fonts", "pattern/component-layout"],
    optional: ["standard/01-tokens", "pattern/customer-list-boundary", "pattern/seasonal-halloween-theme", "pattern/batch3-components-and-shell"],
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
  const fontManifest = requireSource("packages/ui-tokens/fonts/manifest.json");
  const fontInventory = JSON.parse(fontManifest.content) as { families: string[]; licenses: string[]; files: unknown[] };
  if (fontInventory.files.length !== input.fonts.length) throw new Error("AI font files differ from their manifest");
  rules.push(
    {
      id: "assets/fonts", kind: "assets", required: [], optional: ["standard/02-typography"],
      content: {
        css: "@tcrn/ui-tokens/fonts.css", families: fontInventory.families, licenses: fontInventory.licenses,
        fileManifest: {
          package: "@tcrn/ui-tokens/fonts/manifest.json", path: fontManifest.path, sha256: fontManifest.sha256, files: input.fonts.length,
          readWhen: "Only to vendor or verify individual font files: it lists each file's SHA-256. fonts.css already loads every file.",
        },
      },
    },
    { id: "assets/icons", kind: "assets", required: [], optional: ["standard/03-icons"], content: { names: input.icons, viewBox: "0 0 20 20", strokeWidth: 1.25 } },
    { id: "assets/brand", kind: "assets", required: [], optional: ["standard/04-brand"], content: { products: input.products, variants: ["color", "mono", "tile-tint", "tile-deep"] } },
  );
  for (const { id, file, required, optional } of patterns) rules.push({
    id: `pattern/${id}`, kind: "pattern",
    required, optional, content: requireSource(file),
  });
  // Each family's data file gives its members' rule dependencies and template fields.
  const sourceRef = (path: string) => ({ path, sha256: requireSource(path).sha256 });
  const usageExample = (name: string, family: ComponentFamily, member: ComponentTemplate) => {
    const usage = familyUsage(name, family, member);
    if (usage === null) return null;
    const field = member.layout?.parent === "host-form-column";
    if (field && !family.hostColumn) throw new Error(`Host form column template missing: ${family.id}/${name}`);
    const { checks, ...hostColumn } = family.hostColumn?.contract ?? { checks: [] };
    return {
      usage,
      usageSource: sourceRef("apps/storybook/src/component-usage.ts"),
      contextSources: ["apps/storybook/src/docs.css", "apps/storybook/src/component-layout.ts", ...(member.layout ? [`packages/ui-react/src/styles/${member.layout.implementation}`] : [])].map(sourceRef),
      hostLayout: field ? { required: true, ...hostColumn, checks: checks.map(sourceRef) } : null,
      productInputs: family.productInputs ?? null,
    };
  };
  const template = (fields: Record<string, boolean>) => ({
    fields: Object.keys(fields), missing: Object.entries(fields).flatMap(([field, present]) => present ? [] : [field]),
  });
  for (const name of adoptedComponentNames) if (approvedApi.some(api => api.name === name)) throw new Error(`Adopted member has a formal API contract: ${name}`);
  for (const name of formalComponentNames) if (!approvedApi.some(api => api.name === name)) throw new Error(`Formal member without a published API contract: ${name}`);
  for (const api of approvedApi) {
    const { family, member, adopted } = familyMember(api.name);
    if (adopted) throw new Error(`Formal component listed as adopted: ${family.id}/${api.name}`);
    const types = input.api.components[api.name];
    if (!types || types.extractionError || !types.source) throw new Error(`Required component type missing: ${api.name}`);
    const example = input.examples[api.name];
    if (!example?.snippet) throw new Error(`Executable component example missing: ${api.name}`);
    const states = member.states;
    if (!states?.length) throw new Error(`Required component stories missing: ${api.name}`);
    if (!member.layout) throw new Error(`Required component layout missing: ${api.name}`);
    const usage = usageExample(api.name, family, member);
    if (!usage) throw new Error(`Required component usage missing: ${api.name}`);
    const board = requireSource(`docs/design/approved-site-v2/src/boards/${api.board}/index.dc.html`);
    rules.push({
      id: `component/${api.name}`, kind: "component",
      required: ["global", `standard/${api.board}`, ...family.required, ...(member.required ?? [])],
      optional: [...family.optional, ...(member.optional ?? [])],
      content: {
        name: api.name, family: family.id, board: api.board, source: { path: board.path, sha256: board.sha256, line: api.line },
        // The portal's reading of the pinned line: references to unpublished components
        // are replaced or removed. `source` locates the exact pinned text.
        normativeText: apiReaderDetails(api.name, api.formal), readerSummary: api.summary, types,
        layout: member.layout,
        implementationSource: sourceRef(types.source.path),
        example: {
          ...example, sha256: requireSource(componentExamplesSource).sha256,
          snippet: usage.usage,
          snippetKind: "standalone TSX consumer example",
          ...usage,
        },
        stories: states.map(state => ({ state, id: componentStoryId(api.name, state) })),
        template: template({ readerSummary: true, normativeText: true, layout: true, example: true, stories: true }),
        familySource: sourceRef(family.source),
      },
    });
  }
  for (const name of ADOPTED_BATCH3_COMPONENTS) {
    const { family, member } = familyMember(name);
    const types = input.api.components[name];
    if (!types || types.extractionError || !types.source) throw new Error(`Required adopted Batch 3 component type missing: ${name}`);
    if (!family.specimen) throw new Error(`Specimen module missing for adopted member ${family.id}/${name}`);
    const required = ["global", ...family.required, ...(member.required ?? [])];
    // The consumer checker accepts an adopted shard only with this shared pattern.
    if (!required.includes("pattern/batch3-components-and-shell")) throw new Error(`Adopted component must require pattern/batch3-components-and-shell: ${name}`);
    const { guidance, layout } = adoptedDetails(name, member);
    const example = usageExample(name, family, member);
    rules.push({
      id: `component/${name}`,
      kind: "adopted-component",
      required,
      optional: [...family.optional, ...(member.optional ?? [])],
      content: {
        name,
        family: family.id,
        status: "adopted-batch3-candidate",
        readerSummary: member.summary ?? null,
        guidance: guidance ?? null,
        layout: layout ?? null,
        example,
        stories: (member.states ?? []).map(state => ({ state, id: componentStoryId(name, state) })),
        template: template({ readerSummary: Boolean(member.summary), guidance: Boolean(guidance), layout: Boolean(layout), example: example !== null, stories: Boolean(member.states?.length) }),
        types,
        implementationSource: sourceRef(types.source.path),
        specimenSource: sourceRef(family.specimen),
        familySource: sourceRef(family.source),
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
