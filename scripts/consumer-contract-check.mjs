#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import { gunzipSync } from "node:zlib";
import ts from "typescript";
export { checkConsumerPage } from "./consumer-layout-check.mjs";
import { checkConsumerPage } from "./consumer-layout-check.mjs";
import { evaluateShellPreferenceEvidence } from "../packages/ui-react/dist/verification/ShellPreferenceEvidence.js";

const hash = bytes => createHash("sha256").update(bytes).digest("hex");
const json = (file, label) => {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (error) { throw new Error(`${label}: ${file}: ${error.message}`); }
};
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// Given `absent`, a path with nothing at it fails with that named message, not the file system's ENOENT.
function within(root, relative, absent) {
  if (typeof relative !== "string" || !relative || path.isAbsolute(relative)) throw new Error(`Expected relative path: ${relative}`);
  const absolute = path.resolve(root, relative);
  if (!absolute.startsWith(path.resolve(root) + path.sep)) throw new Error(`Path escapes its root: ${relative}`);
  const entry = fs.lstatSync(absolute, { throwIfNoEntry: absent === undefined });
  if (!entry) throw new Error(absent);
  if (entry.isSymbolicLink()) throw new Error(`Symbolic input is not supported: ${relative}`);
  const real = fs.realpathSync(absolute);
  if (!real.startsWith(fs.realpathSync(root) + path.sep)) throw new Error(`Real path escapes its root: ${relative}`);
  return absolute;
}

/** Loads only the required task closure and verifies every byte/edge before use. */
export function loadRuleClosure(indexPath, declaration) {
  const index = json(indexPath, "AI_INDEX_UNREADABLE");
  if (index.schemaVersion !== "tcrn.ai-index.v1") throw new Error("AI_INDEX_SCHEMA_INVALID");
  if (!declaration || declaration.schemaVersion !== "tcrn.consumer-contract.v1") throw new Error("CONSUMER_DECLARATION_INVALID");
  if (!index.identity || !/^[a-f0-9]{64}$/.test(index.identity.sourceDigest ?? "") || !index.identity.standardSource?.sourceCommit || !index.identity.packageVersions || Object.keys(index.identity.packageVersions).length !== 3) throw new Error("AI_IDENTITY_INVALID");
  if (!equal(index.identity, declaration.identity)) throw new Error("AI_VERSION_OR_SOURCE_MISMATCH: refresh index and lock identity together");
  if (!Array.isArray(index.rules) || !Array.isArray(index.globalRequired) || !index.globalRequired.includes("global")) throw new Error("AI_REQUIRED_GLOBAL_MISSING");
  if (!Array.isArray(declaration.components) || !declaration.components.length || !Array.isArray(declaration.patterns)) throw new Error("CONSUMER_TASK_COMPONENTS_MISSING");
  const rules = new Map(index.rules.map(rule => [rule.id, rule]));
  if (rules.size !== index.rules.length) throw new Error("AI_DUPLICATE_RULE");
  // Index paths are relative to the published artifact root, independent of a
  // versioned index's own directory. This also supports an offline snapshot.
  let artifactRoot = path.dirname(indexPath);
  while (path.basename(artifactRoot) !== "ai" && path.dirname(artifactRoot) !== artifactRoot) artifactRoot = path.dirname(artifactRoot);
  if (path.basename(artifactRoot) !== "ai") throw new Error("AI_INDEX_LOCATION_INVALID: retain the producer ai/ layout");
  artifactRoot = path.dirname(artifactRoot);
  if (!index.sourceManifest || index.sourceManifest.sha256 !== index.identity.sourceDigest) throw new Error("AI_SOURCE_MANIFEST_IDENTITY_INVALID");
  const sourceManifest = within(artifactRoot, index.sourceManifest.path, `AI_SOURCE_MANIFEST_MISSING:${index.sourceManifest.path}`);
  const sourceBytes = fs.readFileSync(sourceManifest);
  if (hash(sourceBytes) !== index.identity.sourceDigest) throw new Error("AI_SOURCE_MANIFEST_DIGEST_MISMATCH");
  const provenance = json(sourceManifest, "AI_SOURCE_MANIFEST_UNREADABLE");
  if (!Array.isArray(provenance) || !provenance.length || provenance.some(source => typeof source.path !== "string" || !/^[a-f0-9]{64}$/.test(source.sha256))) throw new Error("AI_SOURCE_MANIFEST_INVALID");
  const loaded = new Map();
  const visit = (id, trail = []) => {
    if (trail.includes(id)) throw new Error(`AI_CYCLIC_REQUIRED_RULE:${[...trail, id].join(" -> ")}`);
    if (loaded.has(id)) return;
    const entry = rules.get(id);
    if (!entry || !Array.isArray(entry.required) || !Array.isArray(entry.optional) || !/^[a-f0-9]{64}$/.test(entry.sha256)) throw new Error(`AI_REQUIRED_RULE_MISSING:${id}`);
    const file = within(artifactRoot, entry.path, `AI_RULE_FILE_MISSING:${id}:${entry.path}`);
    const bytes = fs.readFileSync(file);
    if (hash(bytes) !== entry.sha256) throw new Error(`AI_RULE_DIGEST_MISMATCH:${id}`);
    const rule = json(file, "AI_RULE_UNREADABLE");
    if (rule.schemaVersion !== "tcrn.ai-rule.v1" || rule.id !== id || !equal(rule.identity, index.identity) || !equal(rule.required, entry.required) || !equal(rule.optional, entry.optional)) throw new Error(`AI_RULE_IDENTITY_OR_DEPENDENCY_MISMATCH:${id}`);
    if (rule.kind !== entry.kind) throw new Error(`AI_RULE_KIND_MISMATCH:${id}`);
    if (["global", "pattern", "standard"].includes(rule.kind) && (typeof rule.content?.content !== "string" || !rule.content.content.trim() || !/^[a-f0-9]{64}$/.test(rule.content.sha256 ?? ""))) throw new Error(`AI_RULE_CONTENT_INVALID:${id}`);
    if (["global", "pattern", "standard"].includes(rule.kind) && hash(rule.content.content) !== rule.content.sha256) throw new Error(`AI_SOURCE_CONTENT_DIGEST_MISMATCH:${id}`);
    if (rule.kind === "tokens" && (!Array.isArray(rule.content) || !rule.content.length || rule.content.some(token => typeof token.variable !== "string" || typeof token.value !== "string"))) throw new Error(`AI_RULE_CONTENT_INVALID:${id}`);
    if (rule.kind === "component" && (!rule.content?.name || !rule.content.normativeText || !Array.isArray(rule.content.types?.props) || !rule.content.example?.sha256 || !rule.content.stories?.length)) throw new Error(`AI_RULE_CONTENT_INVALID:${id}`);
    if (rule.kind === "adopted-component" && (!rule.content?.name || !Array.isArray(rule.content.types?.props) || !rule.content.implementationSource?.sha256 || !rule.content.specimenSource?.sha256 || !rule.required.includes("pattern/batch3-components-and-shell"))) throw new Error(`AI_RULE_CONTENT_INVALID:${id}`);
    for (const dependency of rule.required) visit(dependency, [...trail, id]);
    loaded.set(id, rule);
  };
  for (const id of [...index.globalRequired, ...declaration.components.map(name => `component/${name}`), ...declaration.patterns.map(name => `pattern/${name}`)]) visit(id);
  return { index, rules: loaded, artifactRoot };
}

function projectInputs(root, sourceRoots) {
  if (!Array.isArray(sourceRoots) || !sourceRoots.length) throw new Error("CONSUMER_SOURCE_ROOTS_MISSING");
  const files = new Set();
  const walk = file => {
    const stat = fs.lstatSync(file);
    if (stat.isSymbolicLink()) throw new Error(`Symbolic input is not supported: ${file}`);
    if (stat.isDirectory()) for (const entry of fs.readdirSync(file)) walk(path.join(file, entry));
    else if (/\.(?:[cm]?[jt]sx?|css)$/.test(file)) files.add(file);
  };
  for (const relative of sourceRoots) walk(within(root, relative, `CONSUMER_SOURCE_ROOT_MISSING:${relative}`));
  if (!files.size) throw new Error("CONSUMER_SOURCE_INPUTS_EMPTY");
  return [...files].sort();
}

const designProperty = /^(?:color|background(?:Color|Image)?|border(?:Color|Width|Radius)?|boxShadow|font(?:Family|Size|Weight)?|lineHeight|letterSpacing|fill|stroke)$/;
const bareColor = /#[a-f0-9]{3,8}\b|\b(?:rgba?|hsla?|oklch|lab|color)\s*\(/i;
// gap, padding and margin take --tcrn-space-* tokens. A spacing value is bare when, with its --tcrn-* references
// set aside, it still holds a non-zero length or percentage, or another custom property. Zero, auto, keywords and
// the unitless factors of a calc() are not lengths.
const spacingCssProperty = /^(?:(?:row-|column-|grid-(?:row-|column-)?)?gap|(?:padding|margin)(?:-(?:top|right|bottom|left|inline|block)(?:-(?:start|end))?)?)$/;
const spacingProperty = /^(?:(?:row|column|grid(?:Row|Column)?)?[gG]ap|(?:padding|margin)(?:Top|Right|Bottom|Left|Inline(?:Start|End)?|Block(?:Start|End)?)?)$/;
function bareSpacing(value) {
  const rest = value.replace(/!important\s*$/i, "").replace(/var\(\s*--tcrn-[\w-]+\s*(?:,[^()]*)?\)/g, " ");
  if (/var\(/i.test(rest)) return true;
  return [...rest.matchAll(/(?:^|[^\w.#-])(-?(?:\d+\.?\d*|\.\d+))(?:[a-z]+|%)/gi)].some(match => Number(match[1]) !== 0);
}
const bareSpacingFinding = property => `BARE_DESIGN_VALUE:${property}: gap, padding and margin take var(--tcrn-space-*) tokens; for page layout use Stack, Inline, Grid or SidebarLayout`;
// A DS Grid is the form column of the fields in its cells when its literal columns prop gives more than one column
// at some width: every cell is then one equal track of the grid. One column, or a value the checker cannot read,
// bounds nothing.
function gridColumnBound(opening) {
  const attribute = opening.attributes.properties.find(attribute => ts.isJsxAttribute(attribute) && attribute.name.getText() === "columns");
  let value = attribute?.initializer;
  if (value && ts.isJsxExpression(value)) value = value.expression;
  if (value && ts.isNumericLiteral(value)) return Number(value.text) > 1;
  return Boolean(value && ts.isObjectLiteralExpression(value) && value.properties.some(property => ts.isPropertyAssignment(property) && ts.isNumericLiteral(property.initializer) && Number(property.initializer.text) > 1));
}
// A prototype or static site without an account backend declares that its shell
// preferences stay in the browser; it then needs no account adapter or its evidence.
const browserOnlyShell = declaration => declaration.shellPreferences === "browser-only";
export function checkConsumerSources(files, declaration, closure, projectRoot) {
  const findings = [];
  const usedComponents = new Set();
  const knownTokens = new Set([...closure.rules.values()].filter(rule => rule.kind === "tokens").flatMap(rule => rule.content.map(token => token.variable)));
  const formalNames = new Set(closure.index.rules.filter(rule => rule.kind === "component" || rule.kind === "adopted-component").map(rule => rule.id.slice("component/".length)));
  let shellInstances = 0;
  let controllers = 0;
  const report = (file, message) => findings.push(`${file}: ${message}`);
  const browserOnly = browserOnlyShell(declaration);
  if (declaration.shellPreferences !== undefined && !browserOnly) findings.push(`SHELL_PREFERENCES_INVALID:${JSON.stringify(declaration.shellPreferences)}: the only declared value is "browser-only"`);
  const fieldColumns = new Set();
  for (const binding of declaration.fieldColumns ?? []) {
    if (!projectRoot || typeof binding?.className !== "string" || !/^[a-zA-Z_][\w-]*$/.test(binding.className) || typeof binding.source !== "string") {
      findings.push("HOST_FIELD_COLUMN_BINDING_INVALID");
      continue;
    }
    const sourceFile = within(projectRoot, binding.source, `COLUMN_SOURCE_MISSING:${binding.source}`);
    if (!files.includes(sourceFile) || !sourceFile.endsWith(".css")) {
      findings.push(`HOST_FIELD_COLUMN_SOURCE_NOT_SELECTED:${binding.source}`);
      continue;
    }
    // A traceable literal class is the supported static boundary. The browser
    // check resolves its tokens/cascade and measures the actual assigned column.
    const source = fs.readFileSync(sourceFile, "utf8");
    const rule = new RegExp(`\\.${binding.className}(?![\\w-])[^{}]*\\{([^{}]+)\\}`, "g");
    const bounded = [...source.matchAll(rule)].some(match => {
      const limit = /(?:^|;)\s*max-(?:inline-size|width)\s*:\s*([^;]+)/.exec(match[1])?.[1].trim();
      return limit && !/^(?:none|initial|unset|inherit|100%|100(?:d|s|l)?vw)$/.test(limit);
    });
    if (!bounded) findings.push(`HOST_FIELD_COLUMN_BOUND_UNRESOLVED:${binding.source}:${binding.className}`);
    else fieldColumns.add(binding.className);
  }
  for (const file of files) {
    const source = fs.readFileSync(file, "utf8");
    for (const match of source.matchAll(/--tcrn-[\w-]+/g)) if (!knownTokens.has(match[0])) report(file, `UNREGISTERED_TOKEN:${match[0]}`);
    if (/--tcrn-[\w-]+\s*:/.test(source)) report(file, "TOKEN_OVERRIDE");
    if (file.endsWith(".css")) {
      if (bareColor.test(source)) report(file, "BARE_COLOR");
      for (const match of source.matchAll(/(?:^|[;{])\s*(?:color|background(?:-color)?|border-color|fill|stroke)\s*:\s*([^;{}]+)/g)) {
        if (!match[1].includes("var(--tcrn-") && !["inherit", "transparent", "currentColor", "none"].includes(match[1].trim())) report(file, "BARE_DESIGN_VALUE");
      }
      for (const match of source.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/(?:^|[;{])\s*([a-z-]+)\s*:\s*([^;{}]+)/g)) {
        if (spacingCssProperty.test(match[1]) && bareSpacing(match[2])) report(file, bareSpacingFinding(match[1]));
      }
      if (/\.tcrn-(?!doc)[\w-]+/.test(source)) report(file, "COMPONENT_STYLE_OVERRIDE");
      continue;
    }
    const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, /x$/.test(file) ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    if (ast.parseDiagnostics.length) report(file, "SOURCE_PARSE_ERROR");
    const imports = new Map();
    const namespaces = new Set();
    for (const statement of ast.statements) {
      if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
      const from = statement.moduleSpecifier.text;
      if (!from.startsWith("@tcrn/ui-react")) continue;
      const clause = statement.importClause;
      if (clause?.isTypeOnly) continue;
      const bindings = clause?.namedBindings;
      if (bindings && ts.isNamedImports(bindings)) for (const binding of bindings.elements) {
        if (binding.isTypeOnly) continue;
        const name = binding.propertyName?.text ?? binding.name.text;
        imports.set(binding.name.text, name);
        if (/^[A-Z]/.test(name) && (!formalNames.has(name) || from !== "@tcrn/ui-react/approved")) report(file, `UNPUBLISHED_COMPONENT_FAMILY:${name}`);
      }
      if (bindings && ts.isNamespaceImport(bindings)) {
        if (from !== "@tcrn/ui-react/approved") report(file, "UNPUBLISHED_NAMESPACE_ENTRY");
        namespaces.add(bindings.name.text);
      }
    }
    const imported = expression => {
      if (ts.isIdentifier(expression)) return imports.get(expression.text);
      if (ts.isPropertyAccessExpression(expression) && ts.isIdentifier(expression.expression) && namespaces.has(expression.expression.text)) return expression.name.text;
      return undefined;
    };
    const visit = node => {
      if (ts.isCallExpression(node) && imported(node.expression) === "useProductShellController") {
        controllers++;
        const options = node.arguments[0];
        const properties = options && ts.isObjectLiteralExpression(options) ? options.properties.map(property => property.name?.getText()).filter(Boolean) : [];
        if (browserOnly) {
          // These inputs connect an account store, which a browser-only declaration has no evidence for.
          const request = options && ts.isObjectLiteralExpression(options) ? options.properties.find(property => property.name?.getText() === "requestPreferences") : undefined;
          const requestPins = request && ts.isPropertyAssignment(request) && ts.isObjectLiteralExpression(request.initializer) && request.initializer.properties.some(property => property.name?.getText() === "pins");
          if (properties.includes("onPinsChange") || requestPins) report(file, "SHELL_ACCOUNT_SYNC_WITHOUT_EVIDENCE: onPinsChange and requestPreferences.pins connect an account store; omit them for a browser-only shell, or remove shellPreferences and supply adapterEvidence");
        } else {
          if (!properties.includes("requestPreferences") || !properties.includes("onPinsChange")) report(file, "SHELL_CONTROLLER_ADAPTER_MISSING");
          if (properties.includes("productId") && !properties.includes("pinsStorageKey")) report(file, "ANONYMOUS_PIN_FALLBACK");
        }
      }
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        const component = imported(node.tagName);
        const attributes = node.attributes.properties.filter(ts.isJsxAttribute);
        const names = attributes.map(attribute => attribute.name.getText());
        if (component) {
          if (!formalNames.has(component)) report(file, `UNPUBLISHED_COMPONENT_FAMILY:${component}`);
          else usedComponents.add(component);
          if (!declaration.components.includes(component)) report(file, `TASK_RULE_NOT_SELECTED:${component}`);
          if (closure.rules.get(`component/${component}`)?.content.layout?.parent === "host-form-column") {
            let ancestor = ts.isJsxOpeningElement(node) ? node.parent.parent : node.parent;
            let hostColumn = false;
            while (ancestor) {
              if (ts.isJsxElement(ancestor)) {
                // The DS default column, FormColumn from @tcrn/ui-react/approved, is a form column
                // by itself; a project's own column is a literal class recorded in fieldColumns.
                hostColumn ||= imported(ancestor.openingElement.tagName) === "FormColumn";
                const attribute = ancestor.openingElement.attributes.properties.find(attribute => ts.isJsxAttribute(attribute) && attribute.name.getText() === "className");
                let value = attribute?.initializer;
                if (value && ts.isJsxExpression(value)) value = value.expression;
                if (value && (ts.isStringLiteral(value) || ts.isNoSubstitutionTemplateLiteral(value))) {
                  hostColumn ||= value.text.split(/\s+/).some(name => fieldColumns.has(name));
                }
                hostColumn ||= imported(ancestor.openingElement.tagName) === "Grid" && gridColumnBound(ancestor.openingElement);
              }
              ancestor = ancestor.parent;
            }
            if (!hostColumn) report(file, "HOST_FIELD_COLUMN_MISSING: put the field in a form column. If the target project has a bounded form-column rule of its own, use it and record its class and CSS source in fieldColumns; otherwise put the field in FormColumn from @tcrn/ui-react/approved. An unconstrained viewport root is not a form column.");
          }
          if (component === "ProductShell") {
            shellInstances++;
            const direct = ["pinnedIds", "onPinnedChange", "onPinsReorder"].every(name => names.includes(name));
            const spread = node.attributes.properties.some(attribute => ts.isJsxSpreadAttribute(attribute) && /\.productShellControlProps$/.test(attribute.expression.getText()));
            if (!direct && !spread) report(file, "SHELL_PIN_CALLBACKS_MISSING");
          }
          for (const attribute of attributes) if (attribute.name.getText() === "style") report(file, "COMPONENT_STYLE_OVERRIDE");
          if (["Button", "LinkButton", "IconButton", "ClipboardCopyButton", "ButtonGroup"].includes(component)) {
            const parent = ts.isJsxOpeningElement(node) ? node.parent.parent : node.parent;
            if (ts.isJsxElement(parent)) {
              const style = parent.openingElement.attributes.properties.find(attribute => ts.isJsxAttribute(attribute) && attribute.name.getText() === "style");
              const expression = style?.initializer && ts.isJsxExpression(style.initializer) ? style.initializer.expression : undefined;
              if (expression && ts.isObjectLiteralExpression(expression)) {
                const literals = new Map(expression.properties.filter(ts.isPropertyAssignment).map(property => [property.name.getText().replace(/["']/g, ""), ts.isStringLiteral(property.initializer) ? property.initializer.text : undefined]));
                const gridStretch = literals.get("display") === "grid" && !["start", "flex-start"].includes(literals.get("justifyItems"));
                const flexStretch = literals.get("display") === "flex" && ["column", "column-reverse"].includes(literals.get("flexDirection")) && !["start", "flex-start"].includes(literals.get("alignItems"));
                if (gridStretch || flexStretch) report(file, "ACTION_PARENT_STRETCH: align action children to start; fields retain their fill contract");
              }
            }
          }
        }
        // Published root markers identify ShellPins even beside a valid ProductShell.
        let classExpression = attributes.find(attribute => attribute.name.getText() === "className")?.initializer;
        if (classExpression && ts.isJsxExpression(classExpression)) classExpression = classExpression.expression;
        const pinsClass = classExpression && (ts.isStringLiteral(classExpression) || ts.isNoSubstitutionTemplateLiteral(classExpression))
          && classExpression.text.split(/\s+/).includes("tcrn-shell-pins");
        const nativePins = ts.isIdentifier(node.tagName) && /^[a-z]/.test(node.tagName.text)
          && (names.includes("data-pins") || pinsClass);
        if (component !== "ShellPins" && (names.includes("data-ds-shell-pins") || nativePins)) report(file, "SHELL_PINS_SUBSTITUTED");
      }
      if (ts.isPropertyAssignment(node) && designProperty.test(node.name.getText().replace(/["']/g, ""))) {
        const value = node.initializer.getText();
        if (bareColor.test(value) || (ts.isStringLiteral(node.initializer) && !/^var\(--tcrn-/.test(node.initializer.text) && !["inherit", "transparent", "currentColor"].includes(node.initializer.text))) report(file, "BARE_DESIGN_VALUE");
      }
      if (ts.isPropertyAssignment(node)) {
        const property = node.name.getText().replace(/["']/g, "");
        if (spacingProperty.test(property) || spacingCssProperty.test(property)) {
          const value = node.initializer;
          const text = ts.isStringLiteral(value) || ts.isNoSubstitutionTemplateLiteral(value) ? value.text : undefined;
          // React writes a number as pixels.
          const pixels = ts.isNumericLiteral(value) ? Number(value.text)
            : ts.isPrefixUnaryExpression(value) && value.operator === ts.SyntaxKind.MinusToken && ts.isNumericLiteral(value.operand) ? -Number(value.operand.text) : undefined;
          if ((text !== undefined && bareSpacing(text)) || (pixels !== undefined && pixels !== 0)) report(file, bareSpacingFinding(property));
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(ast);
    if (/localStorage[\s\S]{0,180}(?:pins|shell)/i.test(source)) report(file, "LOCAL_STORAGE_IS_NOT_ACCOUNT_SYNC");
  }
  const shellUsed = [...usedComponents, ...declaration.components].some(name => name === "ProductShell" || name.startsWith("Shell"));
  if (!usedComponents.size) findings.push("DS_COMPONENT_USE_MISSING");
  if (shellUsed && !shellInstances) findings.push("SHELL_COMPOSITION_MISSING: render ProductShell and its real family");
  if (shellUsed && !controllers && !declaration.adapterEvidence && !browserOnly) findings.push("SHELL_ADAPTER_MISSING");
  return { findings, usedComponents: [...usedComponents].sort(), shellUsed };
}

/** The release manifest that local archive installations are checked against. */
function readReleaseManifest(root, relative) {
  // Relative to the project root; it may lead to a vendor directory that a workspace shares.
  if (typeof relative !== "string" || !relative || path.isAbsolute(relative)) throw new Error("RELEASE_MANIFEST_PATH_INVALID: give release-manifest.json relative to the project root");
  const release = json(path.resolve(root, relative), "RELEASE_MANIFEST_UNREADABLE");
  if (release?.schemaVersion !== "tcrn.release-candidate.v1" || !Array.isArray(release.packages) || release.packages.some(row => typeof row?.name !== "string" || typeof row.version !== "string" || !/^[a-f0-9]{64}$/.test(row.sha256 ?? ""))) throw new Error("RELEASE_MANIFEST_INVALID");
  return release;
}

/** Regular files of an npm-packed .tgz, keyed by their path below its top-level directory. */
function archiveFiles(bytes) {
  const tar = gunzipSync(bytes);
  const files = new Map();
  let longName;
  for (let offset = 0; offset + 512 <= tar.length;) {
    const header = tar.subarray(offset, offset + 512);
    if (header.every(byte => byte === 0)) break;
    const field = (start, length) => header.toString("utf8", start, start + length).replace(/\0[\s\S]*$/, "");
    const size = Number.parseInt(field(124, 12).trim() || "0", 8);
    if (!Number.isSafeInteger(size)) throw new Error("ARCHIVE_HEADER_INVALID");
    const body = tar.subarray(offset + 512, offset + 512 + size);
    const type = header[156] ? String.fromCharCode(header[156]) : "0";
    offset += 512 + Math.ceil(size / 512) * 512;
    if (type === "L") longName = body.toString("utf8").replace(/\0[\s\S]*$/, "");
    else if (type === "x") {
      // A pax record is "<length> <key>=<value>\n"; its path names the next entry.
      for (let at = 0; at < body.length;) {
        const space = body.indexOf(0x20, at);
        const length = Number.parseInt(body.toString("utf8", at, space), 10);
        if (space < 0 || !(length > space - at + 1)) throw new Error("ARCHIVE_HEADER_INVALID");
        const record = body.toString("utf8", space + 1, at + length - 1);
        if (record.startsWith("path=")) longName = record.slice("path=".length);
        at += length;
      }
    } else {
      const prefix = header.toString("latin1", 257, 263) === "ustar\0" ? field(345, 155) : "";
      const name = longName ?? (prefix ? `${prefix}/${field(0, 100)}` : field(0, 100));
      longName = undefined;
      if (type === "0") files.set(name.slice(name.indexOf("/") + 1), body);
    }
  }
  return files;
}

/** Archive files that are missing from, or differ in, the installed package directory. */
function archiveDrift(files, directory) {
  const read = file => { try { return fs.readFileSync(file); } catch { return undefined; } };
  return [...files].filter(([file, bytes]) => {
    const target = path.resolve(directory, file);
    return !target.startsWith(directory + path.sep) || !read(target)?.equals(bytes);
  }).map(([file]) => file);
}

export function checkConsumerContract({ projectRoot, indexPath, declarationPath }) {
  const root = path.resolve(projectRoot);
  const declaration = json(path.resolve(root, declarationPath), "CONSUMER_DECLARATION_UNREADABLE");
  const closure = loadRuleClosure(path.resolve(indexPath), declaration);
  const files = projectInputs(root, declaration.sourceRoots);
  const manifest = json(path.join(root, "package.json"), "CONSUMER_PACKAGE_UNREADABLE");
  const findings = [];
  const release = declaration.releaseManifest === undefined ? undefined : readReleaseManifest(root, declaration.releaseManifest);
  if (release && !equal(release.identity, closure.index.identity)) findings.push("RELEASE_MANIFEST_IDENTITY_MISMATCH: use the release-manifest.json of the release whose AI index is pinned");
  const require = createRequire(path.join(root, "package.json"));
  for (const [name, version] of Object.entries(closure.index.identity.packageVersions)) {
    const installed = manifest.dependencies?.[name] ?? manifest.devDependencies?.[name];
    // npm and pnpm record an installed local archive as file:<path from package.json>.
    const archive = typeof installed === "string" && installed.startsWith("file:") ? path.resolve(root, installed.slice("file:".length)) : undefined;
    const stat = archive && fs.statSync(archive, { throwIfNoEntry: false });
    let archived;
    if (installed !== version) {
      if (!stat?.isFile()) findings.push(archive && !stat ? `PACKAGE_ARCHIVE_UNREADABLE:${name}:${installed}` : `PACKAGE_VERSION_MISMATCH:${name}:${installed ?? "missing"}:${version}`);
      else if (!release) findings.push(`RELEASE_MANIFEST_REQUIRED:${name}:${installed}: declare the release's release-manifest.json as releaseManifest`);
      else {
        const bytes = fs.readFileSync(archive);
        const digest = hash(bytes);
        const expected = release.packages.find(row => row.name === name && row.version === version)?.sha256;
        if (!expected) findings.push(`RELEASE_MANIFEST_PACKAGE_MISSING:${name}:${version}`);
        else if (digest !== expected) findings.push(`PACKAGE_ARCHIVE_DIGEST_MISMATCH:${name}:${digest}:${expected}`);
        else archived = archiveFiles(bytes);
      }
    }
    try {
      let directory = path.dirname(require.resolve(name));
      let actual;
      while (path.dirname(directory) !== directory) {
        const file = path.join(directory, "package.json");
        if (fs.existsSync(file)) {
          const candidate = json(file, "INSTALLED_PACKAGE_UNREADABLE");
          if (candidate.name === name) { actual = candidate.version; break; }
        }
        directory = path.dirname(directory);
      }
      if (actual !== version) findings.push(`INSTALLED_PACKAGE_VERSION_MISMATCH:${name}:${actual ?? "unresolved"}:${version}`);
      // The release digest identifies the archive; the installed package must be its bytes.
      const drift = archived && actual !== undefined ? archiveDrift(archived, directory) : [];
      if (drift.length) findings.push(`INSTALLED_PACKAGE_ARCHIVE_MISMATCH:${name}:${drift.length}:${drift[0]}`);
    } catch (error) { findings.push(`INSTALLED_PACKAGE_UNREADABLE:${name}:${error.message}`); }
  }
  const scanned = checkConsumerSources(files, declaration, closure, root);
  findings.push(...scanned.findings);
  if (scanned.shellUsed) {
    if (browserOnlyShell(declaration)) {
      if (declaration.adapterEvidence) findings.push("SHELL_PREFERENCES_CONFLICT: browser-only states that no account backend keeps the pins; remove shellPreferences or adapterEvidence");
    } else if (!declaration.adapterEvidence) findings.push("SHELL_ADAPTER_EVIDENCE_MISSING");
    else {
      const evidence = json(within(root, declaration.adapterEvidence, `SHELL_ADAPTER_EVIDENCE_MISSING:${declaration.adapterEvidence}`), "SHELL_ADAPTER_EVIDENCE_UNREADABLE");
      findings.push(...evaluateShellPreferenceEvidence(evidence).findings);
    }
  }
  return {
    ok: findings.length === 0, findings, identity: closure.index.identity,
    requiredRules: [...closure.rules.keys()], files: files.map(file => path.relative(root, file)),
    usedComponents: scanned.usedComponents,
    limits: ["Selected source roots and explicit imports/JSX only; run TypeScript for types and indirect/dynamic wiring.", "Native ShellPins markers are explicit data-pins attributes and literal className tokens, including unused JSX; computed values, spreads and runtime reachability are not resolved.", "Adapter observations are caller-supplied, not authenticated by this checker; retain raw HTTP/session evidence.", "shellPreferences \"browser-only\" is the consumer's own statement that no account backend keeps shell preferences; beside it the checker rejects the controller's account inputs and adapterEvidence, but it does not see other code that sends pins to a server.", "Local archive installations are checked against the declared release-manifest.json, which this checker does not authenticate; download it from the GitHub Release itself.", "Static field checks accept an explicit approved FormColumn ancestor and trace literal ancestor classes to selected host CSS max-width/max-inline-size rules; they do not prove prior host approval or resolve indirect layout or the CSS cascade. Bind indirect layouts to their actual host rule and measure them. Static pass does not measure layout. Use --layout-url for real action and fill-field geometry at desktop/narrow sizes; keyboard/focus, permissions, publication and future model behavior remain outside this check.", "An ancestor DS Grid whose literal columns prop gives more than one column also counts as a field's form column; --layout-url measures the actual cell.", "Spacing is read from gap, padding and margin declarations in selected CSS and from literal object properties of those names in TS/TSX; computed, spread and indirect values are not resolved."],
  };
}

async function run() {
  const args = process.argv.slice(2);
  const allowed = ["--project", "--index", "--declaration", "--layout-url"];
  if (![6, 8].includes(args.length) || !["--project", "--index", "--declaration"].every(flag => args.includes(flag)) || args.filter((arg, index) => index % 2 === 0).some(arg => !allowed.includes(arg)) || new Set(args.filter((_, index) => index % 2 === 0)).size !== args.length / 2) throw new Error("Usage: node scripts/consumer-contract-check.mjs --project <consumer> --index <producer>/ai/index.json --declaration <relative.json> [--layout-url <consumer-page>]");
  const values = Object.fromEntries(allowed.map(flag => [flag, args.includes(flag) ? args[args.indexOf(flag) + 1] : undefined]));
  const result = checkConsumerContract({ projectRoot: values["--project"], indexPath: values["--index"], declarationPath: values["--declaration"] });
  if (values["--layout-url"]) {
    result.layout = await checkConsumerPage(values["--layout-url"]);
    result.ok = result.ok && result.layout.ok;
  }
  console.log(JSON.stringify(result, null, 2));
  if (!result.ok) process.exitCode = 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try { await run(); } catch (error) { console.error(JSON.stringify({ ok: false, error: error.message })); process.exitCode = 1; }
}
