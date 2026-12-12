import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { ROOT,readApprovedSource,extractTokens,extractPackageBindings,extractBrandSuffixTokens,extractMarks,extractIcons,extractFontFaces,extractMatrixOccurrences,cssRule,normalizeSvgBody,decodeHtml,sha256 } from "./approved-site-source.mjs";
import { APPROVED_SITE,APPROVED_BOARD_IDS } from "./approved-site-pins.mjs";
import { listFiles } from "./generated-output.mjs";

export const OLD_MOTHER_SHA256="5f28f17c599c63a05a51c81be03f9ef7845299af1940ebe6aef61f7af47fc25b";
export const OLD_MOTHER_GEOMETRY_SHA256="12704ec78903e1609d0bf0dcfbb833ad3a5f9d2a4827f823608fe9d27b2e2089";
// Review records copied into generated files and proof reports. They cover Owner decisions and the
// author source only; DS release facts come from the public entries listed by buildStatus.releaseFacts.
export const FORMAL_REVIEW_STATUS = Object.freeze({
  unconfirmedProposals: [],
  proposalState: "owner-adopted; author source v2 published",
  proposalMinutes: {
    K1K5: "minutes:876fc874ed2380b3daddb0aa#D1-D4",
    C01: "minutes:3d37207504a1caf4af9aca05#D1-D4",
  },
  ownerClarificationMinute: "minutes:3244c7ac6adef4fc078d413e#D1-D4",
  publicationRequest: "author-source-published",
  ownerVisualAcceptance: "scoped-to-recorded-source",
  ownerVisualAcceptanceMinute: "minutes:b34cc50d61d03ab4bb4e2b40#D1",
  ownerVisualAcceptanceCommit: "ca0c8c199cb394377f1b6328244d0c8d7efe8d8e",
  ownerVisualAcceptanceScope: "mixed light/dark documentation headings/descriptions, launch/view controls, standalone-mark paper carriers and complete intro animation; only at the recorded commit, not a later candidate HEAD or future visual changes",
  adoptedAmendments: {
    ids: ["K1", "K5", "S03-C01"],
    minute: "minutes:6f3e0a9a1e07e3980867d82e#D1",
    authorSourceCommit: "e76b7272d98c0359a57c42d49bf70d64e5b4c2ad",
    sourcePublication: "published-v2; deployment-succeeded",
    publicationMinute: "minutes:024a8b72088fac0970916091#D2",
    publicationReadbackMinute: "minutes:59b6c4ee489ab487482ca51b#D1",
    priorPublicationHoldMinute: "minutes:00710c786ec8423e5dce0186#D1-D2",
  },
  adoptedSupport: {
    minute: "minutes:6f3e0a9a1e07e3980867d82e#D2",
    state: "owner-adopted",
    patterns: ["pattern/customer-list-boundary", "pattern/product-locales"],
    formalComponents: 28,
    builtInLocales: 5,
    productLocales: ["en", "zh_HANS", "zh_HANT", "ja", "ko", "fr"],
  },
});
export const LOCALES=["zh-CN","en","ja","ko","fr"];
const publishedApiBoards={Heading:"02-typography",Text:"02-typography",Highlight:"02-typography",Icon:"03-icons",ProductLogo:"04-brand",ProductLockup:"04-brand",Button:"05-actions",IconButton:"05-actions",LinkButton:"05-actions",ClipboardCopyButton:"05-actions",ButtonGroup:"05-actions",Input:"06-inputs",Textarea:"06-inputs",SearchInput:"06-inputs",SuggestInput:"06-inputs",Select:"06-inputs",MultiSelect:"06-inputs",NumberInput:"06-inputs",DatePicker:"06-inputs",Checkbox:"06-inputs",RadioGroup:"06-inputs",Switch:"06-inputs",ProductShell:"07b-shell-lower",ShellBrandButton:"07a-shell-upper",ShellMenu:"07b-shell-lower",ShellPins:"07b-shell-lower",ShellDropdown:"07b-shell-lower",ShellIntro:"07a-shell-upper"};
export const APPROVED_API_BOARDS=Object.freeze(publishedApiBoards);
export function sourceIdentityIssues(actual,label="source"){return Object.entries(APPROVED_SITE).filter(([key,value])=>actual?.[key]!==value).map(([key])=>`${label}: wrong published ${key}`);}
const read=(root,rel)=>fs.readFileSync(path.join(root,rel),"utf8");
export async function compiled(root,rel){return import(`${pathToFileURL(path.join(root,rel)).href}?published-proof=${Date.now()}`);}
export function checkSource(root=ROOT){const s=readApprovedSource(root);return {site:s.manifest.site,boardCount:s.boards.length,sourceFiles:s.manifest.files.length,fontFiles:s.manifest.fontFiles.length,sourceManifestSha256:sha256(read(root,"docs/design/approved-site-v2/source-manifest.json"))};}
export function formalApiContracts(source=readApprovedSource()){
 const locations=JSON.parse(fs.readFileSync(new URL('./api-source-lines.json',import.meta.url),'utf8'));
 return Object.fromEntries(Object.entries(locations).map(([name,{board,lines}])=>{
  if(publishedApiBoards[name]!==board)throw new Error(`Wrong formal API source ${name}`);
  const html=source.board(board).html.split('\n');
  const formal=lines.map(line=>decodeHtml(html[line-1].replace(/<[^>]+>/g,' ')).replace(/\s+/g,' ').trim()).join('\n');
  return [name,{board,line:lines[0],lines,formal}];
 }));
}
export function checkProjection(registry,apis,{source=readApprovedSource()}={}){
  const issues=[],ids=Object.keys(APPROVED_BOARD_IDS),formal=formalApiContracts(source);
  if(registry.length!==8||registry.some((r,i)=>r.id!==ids[i]||r.sourceId!==APPROVED_BOARD_IDS[r.id]))issues.push("Registry is not the fixed eight published board identities in source order");
  if(apis.length!==Object.keys(publishedApiBoards).length)issues.push("API reference membership differs from explicit published contracts");
  for(const api of apis){
    const expected=formal[api.name];
    if(publishedApiBoards[api.name]!==api.board||!expected||api.formal!==expected.formal||api.line!==expected.line)issues.push(`Unpublished or incomplete normative API contract ${api.name}`);
    if(!LOCALES.every(locale=>typeof api.summary?.[locale]==='string'&&api.summary[locale].length>20)||new Set(Object.values(api.summary??{})).size!==5)issues.push(`API reader-language summaries missing ${api.name}`);
    if(!api.example?.includes(`<${api.name}`)||!Array.isArray(api.props)||!api.props.length)issues.push(`Missing concrete API usage ${api.name}`);
    if(api.name==='IconButton'&&(!api.props.some(p=>p.includes('children'))||!api.example.includes('</IconButton>')))issues.push('IconButton visible-label contract missing');
  }
  if(new Set(apis.map(a=>a.name)).size!==apis.length)issues.push("Duplicate API contracts");
  return issues;
}
const applicationScenarioSource = "application-scenarios.stories.tsx";
const applicationScenarioNames = new Map([
  ["application-scenarios--vox-ward", "VoxWard"],
  ["application-scenarios--astra-v", "AstraV"],
]);

export const CURRENT_STORY_SOURCE_FILES = Object.freeze([
  applicationScenarioSource,
  "DocsTopicNav.tsx",
  "api-reference.tsx",
  "adopted-labels.ts",
  "adopted-guidance/index.ts",
  "adopted-guidance/fr.ts",
  "adopted-guidance/ja.ts",
  "adopted-guidance/ko.ts",
  "adopted-guidance/zh-CN.ts",
  "app.tsx",
  "approved-api.ts",
  "approved-source.ts",
  "build.tsx",
  "build/ai-consumption-contract.ts",
  "build/ai-rule-bundle.ts",
  "build/design-authority.ts",
  "build/write-static.tsx",
  "client.tsx",
  "component-catalog.ts",
  "component-examples.tsx",
  "component-layout.ts",
  "component-overview.tsx",
  "component-usage.ts",
  "components/ActionDrawer.stories.tsx",
  "components/Button.stories.tsx",
  "components/ButtonGroup.stories.tsx",
  "components/Checkbox.stories.tsx",
  "components/ClipboardCopyButton.stories.tsx",
  "components/DatePicker.stories.tsx",
  "components/DateRangePicker.stories.tsx",
  "components/DetailDrawer.stories.tsx",
  "components/Field.stories.tsx",
  "components/FileUpload.stories.tsx",
  "components/FormColumn.stories.tsx",
  "components/Heading.stories.tsx",
  "components/Highlight.stories.tsx",
  "components/Icon.stories.tsx",
  "components/IconButton.stories.tsx",
  "components/Input.stories.tsx",
  "components/LinkButton.stories.tsx",
  "components/MultiSelect.stories.tsx",
  "components/NumberInput.stories.tsx",
  "components/ProductLockup.stories.tsx",
  "components/ProductLogo.stories.tsx",
  "components/ProductShell.stories.tsx",
  "components/RadioGroup.stories.tsx",
  "components/SearchInput.stories.tsx",
  "components/Select.stories.tsx",
  "components/ShellBrandButton.stories.tsx",
  "components/ShellDropdown.stories.tsx",
  "components/ShellIntro.stories.tsx",
  "components/ShellMenu.stories.tsx",
  "components/ShellPins.stories.tsx",
  "components/SuggestInput.stories.tsx",
  "components/Switch.stories.tsx",
  "components/Text.stories.tsx",
  "components/Textarea.stories.tsx",
  "components/TimeInput.stories.tsx",
  "components/story.tsx",
  "contract-stories/gplus/generated/matrices.generated.ts",
  "contract-stories/kernel.ts",
  "docs.css",
  "families/actions.ts",
  "families/brand.ts",
  "families/data-display.tsx",
  "families/feedback.tsx",
  "families/icons.ts",
  "families/index.ts",
  "families/inputs.tsx",
  "families/layout-navigation.tsx",
  "families/overlays.tsx",
  "families/public-site-collectibles.tsx",
  "families/shell.ts",
  "families/types.ts",
  "families/typography.ts",
  "getting-started-copy.ts",
  "getting-started.tsx",
  "locales.ts",
  "portal-copy.ts",
  "portal-navigation.ts",
  "portal-specimens.tsx",
  "portal.tsx",
  "seasonal-halloween.stories.tsx",
  "smoke.test.ts",
  "source-matrices.tsx",
  "specimen-copy.ts",
  "specimens.tsx",
  "standards.stories.tsx",
  "support.stories.tsx",
  "storybook.css",
  "voxward-batch3.stories.tsx"
]);
export const CURRENT_CSF_FILES = Object.freeze([
  applicationScenarioSource,
  "components/ActionDrawer.stories.tsx",
  "components/Button.stories.tsx",
  "components/ButtonGroup.stories.tsx",
  "components/Checkbox.stories.tsx",
  "components/ClipboardCopyButton.stories.tsx",
  "components/DatePicker.stories.tsx",
  "components/DateRangePicker.stories.tsx",
  "components/DetailDrawer.stories.tsx",
  "components/Field.stories.tsx",
  "components/FileUpload.stories.tsx",
  "components/FormColumn.stories.tsx",
  "components/Heading.stories.tsx",
  "components/Highlight.stories.tsx",
  "components/Icon.stories.tsx",
  "components/IconButton.stories.tsx",
  "components/Input.stories.tsx",
  "components/LinkButton.stories.tsx",
  "components/MultiSelect.stories.tsx",
  "components/NumberInput.stories.tsx",
  "components/ProductLockup.stories.tsx",
  "components/ProductLogo.stories.tsx",
  "components/ProductShell.stories.tsx",
  "components/RadioGroup.stories.tsx",
  "components/SearchInput.stories.tsx",
  "components/Select.stories.tsx",
  "components/ShellBrandButton.stories.tsx",
  "components/ShellDropdown.stories.tsx",
  "components/ShellIntro.stories.tsx",
  "components/ShellMenu.stories.tsx",
  "components/ShellPins.stories.tsx",
  "components/SuggestInput.stories.tsx",
  "components/Switch.stories.tsx",
  "components/Text.stories.tsx",
  "components/Textarea.stories.tsx",
  "components/TimeInput.stories.tsx",
  "seasonal-halloween.stories.tsx",
  "standards.stories.tsx",
  "support.stories.tsx",
  "voxward-batch3.stories.tsx"
]);
export const AI_OUTPUT_FILES = Object.freeze([
  "ai/4.3.0/assets/brand.json",
  "ai/4.3.0/assets/fonts.json",
  "ai/4.3.0/assets/icons.json",
  "ai/4.3.0/component/ActionDrawer.json",
  "ai/4.3.0/component/Avatar.json",
  "ai/4.3.0/component/Badge.json",
  "ai/4.3.0/component/BottomTabBar.json",
  "ai/4.3.0/component/BrandIcon.json",
  "ai/4.3.0/component/Button.json",
  "ai/4.3.0/component/ButtonGroup.json",
  "ai/4.3.0/component/Card.json",
  "ai/4.3.0/component/CardDeckStack.json",
  "ai/4.3.0/component/Checkbox.json",
  "ai/4.3.0/component/ClipboardCopyButton.json",
  "ai/4.3.0/component/CollectibleStage.json",
  "ai/4.3.0/component/CollapsibleRegion.json",
  "ai/4.3.0/component/ConfirmActionDialog.json",
  "ai/4.3.0/component/DataGrid.json",
  "ai/4.3.0/component/DatePicker.json",
  "ai/4.3.0/component/DateRangePicker.json",
  "ai/4.3.0/component/DetailDrawer.json",
  "ai/4.3.0/component/Dialog.json",
  "ai/4.3.0/component/Divider.json",
  "ai/4.3.0/component/EditorialArticle.json",
  "ai/4.3.0/component/EditorialNote.json",
  "ai/4.3.0/component/EmptyState.json",
  "ai/4.3.0/component/EnvironmentBanner.json",
  "ai/4.3.0/component/ErrorState.json",
  "ai/4.3.0/component/Field.json",
  "ai/4.3.0/component/FileUpload.json",
  "ai/4.3.0/component/FilterBar.json",
  "ai/4.3.0/component/FilterChip.json",
  "ai/4.3.0/component/FoilPack.json",
  "ai/4.3.0/component/FormColumn.json",
  "ai/4.3.0/component/Grid.json",
  "ai/4.3.0/component/Heading.json",
  "ai/4.3.0/component/Highlight.json",
  "ai/4.3.0/component/Icon.json",
  "ai/4.3.0/component/IconButton.json",
  "ai/4.3.0/component/Inline.json",
  "ai/4.3.0/component/InlineAlert.json",
  "ai/4.3.0/component/InlineConfirmBar.json",
  "ai/4.3.0/component/Input.json",
  "ai/4.3.0/component/KeyValueList.json",
  "ai/4.3.0/component/LinkButton.json",
  "ai/4.3.0/component/Menu.json",
  "ai/4.3.0/component/MultiSelect.json",
  "ai/4.3.0/component/NumberInput.json",
  "ai/4.3.0/component/NumberedPagination.json",
  "ai/4.3.0/component/Pagination.json",
  "ai/4.3.0/component/Popover.json",
  "ai/4.3.0/component/ProductLockup.json",
  "ai/4.3.0/component/ProductLogo.json",
  "ai/4.3.0/component/ProductShell.json",
  "ai/4.3.0/component/Progress.json",
  "ai/4.3.0/component/PublicSiteFooter.json",
  "ai/4.3.0/component/PublicSiteHeader.json",
  "ai/4.3.0/component/RadioGroup.json",
  "ai/4.3.0/component/RarityBadge.json",
  "ai/4.3.0/component/RawPayloadBox.json",
  "ai/4.3.0/component/RecordTable.json",
  "ai/4.3.0/component/SearchInput.json",
  "ai/4.3.0/component/SegmentedNav.json",
  "ai/4.3.0/component/Select.json",
  "ai/4.3.0/component/SettingsLayout.json",
  "ai/4.3.0/component/ShellBrandButton.json",
  "ai/4.3.0/component/ShellDropdown.json",
  "ai/4.3.0/component/ShellIntro.json",
  "ai/4.3.0/component/ShellMenu.json",
  "ai/4.3.0/component/ShellPins.json",
  "ai/4.3.0/component/SidebarLayout.json",
  "ai/4.3.0/component/Skeleton.json",
  "ai/4.3.0/component/SplitView.json",
  "ai/4.3.0/component/Stack.json",
  "ai/4.3.0/component/StagePipeline.json",
  "ai/4.3.0/component/StatCard.json",
  "ai/4.3.0/component/StateSurface.json",
  "ai/4.3.0/component/StatusBadge.json",
  "ai/4.3.0/component/StatusDot.json",
  "ai/4.3.0/component/Stepper.json",
  "ai/4.3.0/component/SuggestInput.json",
  "ai/4.3.0/component/Surface.json",
  "ai/4.3.0/component/Switch.json",
  "ai/4.3.0/component/TableShell.json",
  "ai/4.3.0/component/TableToolbar.json",
  "ai/4.3.0/component/Tabs.json",
  "ai/4.3.0/component/TactileCard.json",
  "ai/4.3.0/component/Text.json",
  "ai/4.3.0/component/Textarea.json",
  "ai/4.3.0/component/TimeInput.json",
  "ai/4.3.0/component/Toast.json",
  "ai/4.3.0/component/ToastRegion.json",
  "ai/4.3.0/component/Tooltip.json",
  "ai/4.3.0/global.json",
  "ai/4.3.0/index.json",
  "ai/4.3.0/pattern/batch3-components-and-shell.json",
  "ai/4.3.0/pattern/component-layout.json",
  "ai/4.3.0/pattern/customer-list-boundary.json",
  "ai/4.3.0/pattern/product-locales.json",
  "ai/4.3.0/pattern/seasonal-halloween-theme.json",
  "ai/4.3.0/pattern/shell-preferences.json",
  "ai/4.3.0/sources.json",
  "ai/4.3.0/standard/01-tokens.json",
  "ai/4.3.0/standard/02-typography.json",
  "ai/4.3.0/standard/03-icons.json",
  "ai/4.3.0/standard/04-brand.json",
  "ai/4.3.0/standard/05-actions.json",
  "ai/4.3.0/standard/06-inputs.json",
  "ai/4.3.0/standard/07a-shell-upper.json",
  "ai/4.3.0/standard/07b-shell-lower.json",
  "ai/4.3.0/tokens/core.json",
  "ai/4.3.0/tokens/shell.json",
  "ai/index.json"
]);
// Adopted members register their state stories with `states` in their family data file
// (apps/storybook/src/families). The build publishes those states as the `stories` of the
// member's AI shard, so the closures read them there instead of from lists in this file:
// such a member adds its CSF module components/<Name>.stories.tsx, titled
// Components/<family group>/<Name>, and the Manager serves exactly the listed stories.
export function adoptedStateStories(root = ROOT, output = path.join(root, "apps/storybook/storybook-static")) {
  const label = `Adopted state stories (${path.basename(output)})`;
  const indexPath = path.join(output, "ai/index.json");
  if (!fs.existsSync(indexPath)) return { issues: [`${label}: AI index missing`], members: [] };
  const issues = [], members = [];
  for (const rule of JSON.parse(fs.readFileSync(indexPath, "utf8")).rules ?? []) {
    if (rule.kind !== "adopted-component") continue;
    const file = path.join(output, rule.path);
    const bytes = fs.existsSync(file) ? fs.readFileSync(file) : null;
    if (!bytes || sha256(bytes) !== rule.sha256) { issues.push(`${label}: ${rule.id} shard is missing or differs from the index`); continue; }
    const { name, stories = [], familySource } = JSON.parse(bytes).content ?? {};
    if (!stories.length) continue;
    const own = [], key = String(name).toLowerCase();
    if (rule.id !== `component/${name}` || Object.keys(APPROVED_API_BOARDS).some(formal => formal.toLowerCase() === key)) own.push(`${rule.id} is not an adopted member`);
    const familyFile = familySource?.path ? path.join(root, familySource.path) : null;
    const family = familyFile && fs.existsSync(familyFile) ? fs.readFileSync(familyFile) : null;
    const groups = family ? [...family.toString("utf8").matchAll(/^  group: "([^"\n]+)",$/gm)].map(match => match[1]) : [];
    if (!family || sha256(family) !== familySource.sha256) own.push(`${name} family data file ${familySource?.path} differs from the build`);
    else if (groups.length !== 1) own.push(`${name} family data file ${familySource.path} has no single group`);
    const ids = stories.map(story => story?.id), prefix = `components-${key}--`;
    for (const id of ids) if (typeof id !== "string" || !id.startsWith(prefix) || id === prefix) own.push(`${name} lists story ${id}, which is not its own`);
    if (own.length) issues.push(...own.map(issue => `${label}: ${issue}`));
    else members.push({ name, group: groups[0], file: `components/${name}.stories.tsx`, stories: ids });
  }
  const ids = members.flatMap(member => member.stories);
  if (new Set(ids).size !== ids.length) issues.push(`${label}: a story id is listed twice`);
  return { issues, members };
}
export function checkStorySourceMembers(actual,adopted=[]){return validateOutputMembers(actual,[...CURRENT_STORY_SOURCE_FILES,...adopted.map(member=>member.file)]);}
export function checkCsfMembers(actual,adopted=[]){return validateOutputMembers(actual,[...CURRENT_CSF_FILES,...adopted.map(member=>member.file)]);}
export function retiredLockupLabelIssues(text,label="source"){
 return ["productSuffix","productShellCaption"].filter(key=>new RegExp(`\\b${key}\\b`).test(text)).map(key=>`${label}: retired unregistered lockup label ${key}`);
}
export function checkSourceClosure(root=ROOT){
  const adopted=adoptedStateStories(root);
  const issues=[...adopted.issues,...checkStorySourceMembers(listFiles(path.join(root,"apps/storybook/src")),adopted.members)];
  for(const rel of ["docs/design/gplus-2026-10","docs/design/visual-standard","docs/contract/clauses.md","docs/contract/families.json","docs/contract/exemptions.json","docs/contract/roles.json","scripts/lib/story-budget.mjs","scripts/lib/visual-signature.mjs","apps/storybook/assets/tcrn-brand-mark.svg","apps/storybook/src/internal-dev","apps/storybook/src/contract-stories/groups","apps/storybook/src/contract-stories/content","apps/storybook/src/contract-stories/visual-instances","apps/storybook/src/contract-stories/gplus/samples"]){if(fs.existsSync(path.join(root,rel)))issues.push(`Retired executable source remains: ${rel}`);}
  const formal=readApprovedSource(root);const expectedSnapshot=[...formal.manifest.files.map(f=>f.path),...formal.manifest.fontFiles.map(f=>f.sourcePath),"source-manifest.json","provenance.json","package-bindings.json","retired-content.json"].sort();
  issues.push(...validateOutputMembers(listFiles(formal.base),expectedSnapshot).map(i=>`Formal input snapshot: ${i}`));
  const main=read(root,"apps/storybook/.storybook/main.ts");
  const storyDeclaration = /stories:\s*\[([^\]]*)\]/.exec(main)?.[1];
  const declaredStories = storyDeclaration ? [...storyDeclaration.matchAll(/"([^"\n]+)"/g)].map(match => match[1]) : [];
  const managerEntries = ["../src/standards.stories.tsx", `../src/${applicationScenarioSource}`, "../src/support.stories.tsx", "../src/seasonal-halloween.stories.tsx", "../src/voxward-batch3.stories.tsx", "../src/components/*.stories.tsx"];
  if (JSON.stringify(declaredStories) !== JSON.stringify(managerEntries) || /tcrn-brand-mark|staticDirs[^\n]*assets\//.test(main)) issues.push("Manager CSF/asset closure is not the explicit approved entrypoint");
  const csf = listFiles(path.join(root, "apps/storybook/src")).filter(file => file.endsWith(".stories.tsx"));
  issues.push(...checkCsfMembers(csf, adopted.members).map(issue => `CSF source closure: ${issue}`));
  for(const rel of ["scripts/contract-generate.mjs","apps/storybook/src/build.tsx","apps/storybook/src/build/write-static.tsx","apps/storybook/.storybook/main.ts","apps/storybook/.storybook/preview.ts"]){const text=read(root,rel);if(/gplus-2026-10|visual-standard\/boards|tcrn-brand-mark\.svg|tcrnRetiredComponentCss/.test(text))issues.push(`Retired input reaches current build: ${rel}`);}
  const defaultSheet=read(root,"packages/ui-react/src/styles/index.ts");if(/base\.css|retiredNavigation|RetiredComponent|typography\.css/.test(defaultSheet))issues.push("Current stylesheet assembles unapproved legacy modules");
  const nav=read(root,"packages/ui-react/src/components/Navigation/Navigation.tsx");if(/src\s*=\s*"tcrn-brand|aos:\s*\{|<TcrnBrandMark\s+src=|suffix\?:\s*string/.test(nav))issues.push("Unregistered brand fallback or free-suffix API returned");
  issues.push(...retiredLockupLabelIssues(nav,"Navigation source"));
  return issues;
}
const BATCH3_ADOPTED_TOKENS = [
  { cssVar: "--tcrn-color-warn-bg", group: "color", light: "rgba(138,90,8,.08)", dark: "rgba(217,171,82,.10)", halloween: "rgba(235,181,82,.11)" },
  { cssVar: "--tcrn-color-ok-bg", group: "color", light: "rgba(47,107,58,.08)", dark: "rgba(111,207,151,.10)", halloween: "rgba(109,214,156,.11)" },
  { cssVar: "--tcrn-brand-suffix-voxward", group: "brand", light: "#0b6b65", dark: "#3fc7b7", halloween: "#f58a33" },
  { cssVar: "--tcrn-brand-suffix-platform", group: "brand", light: "#0b6b65", dark: "#3fc7b7", halloween: "#f58a33" }
];
// The adopted layout tokens of TCRN-DS-STORY-187 (minutes:335068597a3de2efd84b29ba#D1), theme-independent.
const LAYOUT_ADOPTED_TOKENS = [
  { cssVar: "--tcrn-space-5", group: "space", value: "20px" },
  { cssVar: "--tcrn-space-6", group: "space", value: "24px" },
  { cssVar: "--tcrn-space-7", group: "space", value: "28px" },
  { cssVar: "--tcrn-space-8", group: "space", value: "32px" },
  { cssVar: "--tcrn-space-10", group: "space", value: "40px" },
  { cssVar: "--tcrn-space-12", group: "space", value: "48px" },
  { cssVar: "--tcrn-breakpoint-md", group: "breakpoint", value: "720px" },
  { cssVar: "--tcrn-breakpoint-lg", group: "breakpoint", value: "1024px" },
  { cssVar: "--tcrn-layout-sidebar-sm", group: "container", value: "220px" },
  { cssVar: "--tcrn-layout-sidebar-md", group: "container", value: "320px" }
];
// FormColumn's width (TCRN-DS-STORY-184, minutes:335068597a3de2efd84b29ba#D1 and D3): one theme-independent token.
const FORM_ADOPTED_TOKENS = [
  { cssVar: "--tcrn-form-column-max-w", group: "container", value: "28rem" }
];
const COLLECTIBLES_CONTRAST_PAIRS = [
  { role: "stage-ink", inkVar: "--tcrn-stage-ink", fillVar: "--tcrn-stage-bg", carrier: "stage-bg" },
  { role: "stage-ink", inkVar: "--tcrn-stage-ink", fillVar: "--tcrn-stage-surface", carrier: "stage-surface" },
  { role: "stage-ink", inkVar: "--tcrn-stage-ink", fillVar: "--tcrn-stage-surface-2", carrier: "stage-surface-2" },
  { role: "stage-ink-2", inkVar: "--tcrn-stage-ink-2", fillVar: "--tcrn-stage-bg", carrier: "stage-bg" },
  { role: "stage-ink-2", inkVar: "--tcrn-stage-ink-2", fillVar: "--tcrn-stage-surface", carrier: "stage-surface" },
  { role: "stage-ink-2", inkVar: "--tcrn-stage-ink-2", fillVar: "--tcrn-stage-surface-2", carrier: "stage-surface-2" },
  { role: "rarity-n-deep", inkVar: "--tcrn-rarity-n-deep", fillVar: "--tcrn-rarity-n-surface", carrier: "rarity-n-surface" },
  { role: "rarity-r-deep", inkVar: "--tcrn-rarity-r-deep", fillVar: "--tcrn-rarity-r-surface", carrier: "rarity-r-surface" },
  { role: "rarity-sr-deep", inkVar: "--tcrn-rarity-sr-deep", fillVar: "--tcrn-rarity-sr-surface", carrier: "rarity-sr-surface" },
  { role: "rarity-ssr-deep", inkVar: "--tcrn-rarity-ssr-deep", fillVar: "--tcrn-rarity-ssr-surface", carrier: "rarity-ssr-surface" },
  { role: "rarity-ur-deep", inkVar: "--tcrn-rarity-ur-deep", fillVar: "--tcrn-rarity-ur-surface", carrier: "rarity-ur-surface" },
];
export async function checkTokens(root=ROOT){
  const source=readApprovedSource(root),expected=extractTokens(source),bindings=extractPackageBindings(source),issues=[];
  const token=await compiled(root,"packages/ui-tokens/dist/index.js");
  const collectibles=token.tcrnAdoptedCollectiblesTokens??[];
  const light=token.createResolvedTokenMap("light"),dark=token.createResolvedTokenMap("dark"),halloween=token.createResolvedTokenMap("halloween");
  for(const row of expected.themed){if(light[row.cssVar]!==row.light||dark[row.cssVar]!==row.dark)issues.push(`Published theme value drift ${row.cssVar}`);}
  const variables=new Set([...expected.themed,...expected.fixed,...bindings,...extractBrandSuffixTokens(source),...BATCH3_ADOPTED_TOKENS,...collectibles,...LAYOUT_ADOPTED_TOKENS,...FORM_ADOPTED_TOKENS].map(t=>t.cssVar));
  for (const adopted of LAYOUT_ADOPTED_TOKENS) {
    const registered = token.tcrnTokens.find((t) => t.variable === adopted.cssVar);
    if (!registered) issues.push(`Missing adopted layout token ${adopted.cssVar}`);
    else if (registered.group !== adopted.group || registered.scope !== "fixed") issues.push(`Adopted layout token metadata drift ${adopted.cssVar}`);
    if (light[adopted.cssVar] !== adopted.value || dark[adopted.cssVar] !== adopted.value || halloween[adopted.cssVar] !== adopted.value) issues.push(`Adopted layout token value drift ${adopted.cssVar}`);
  }
  if (JSON.stringify(token.tcrnBreakpoints) !== JSON.stringify(Object.fromEntries(LAYOUT_ADOPTED_TOKENS.filter((t) => t.group === "breakpoint").map((t) => [t.cssVar.slice("--tcrn-breakpoint-".length), t.value])))) issues.push("Breakpoint table differs from the adopted breakpoint tokens");
  for (const adopted of FORM_ADOPTED_TOKENS) {
    const registered = token.tcrnTokens.find((t) => t.variable === adopted.cssVar);
    if (!registered) issues.push(`Missing adopted form token ${adopted.cssVar}`);
    else if (registered.group !== adopted.group || registered.scope !== "fixed") issues.push(`Adopted form token metadata drift ${adopted.cssVar}`);
    if (light[adopted.cssVar] !== adopted.value || dark[adopted.cssVar] !== adopted.value || halloween[adopted.cssVar] !== adopted.value) issues.push(`Adopted form token value drift ${adopted.cssVar}`);
  }
  for(const expectedRow of [...expected.fixed,...bindings,...extractBrandSuffixTokens(source)])if(token.tcrnTokens.find(t=>t.variable===expectedRow.cssVar)?.value!==expectedRow.value)issues.push(`Published fixed or bound value drift ${expectedRow.cssVar}`);
  for (const suffix of extractBrandSuffixTokens(source)) {
    if (light[suffix.cssVar] !== suffix.value || dark[suffix.cssVar] !== suffix.dark) issues.push(`Published suffix theme drift ${suffix.cssVar}`);
  }
  for (const adopted of BATCH3_ADOPTED_TOKENS) {
    const registered = token.tcrnTokens.find((t) => t.variable === adopted.cssVar);
    if (!registered) issues.push(`Missing Batch 3 adopted token ${adopted.cssVar}`);
    else if (registered.group !== adopted.group) issues.push(`Batch 3 adopted token group drift ${adopted.cssVar}`);
    if (light[adopted.cssVar] !== adopted.light || dark[adopted.cssVar] !== adopted.dark || halloween[adopted.cssVar] !== adopted.halloween) {
      issues.push(`Batch 3 adopted token value drift ${adopted.cssVar}`);
    }
  }
  for (const ext of collectibles) {
    const registered = token.tcrnTokens.find((t) => t.variable === ext.cssVar);
    if (!registered) issues.push(`Missing Collectibles adopted token ${ext.cssVar}`);
    else if (registered.group !== ext.group || registered.scope !== "fixed") issues.push(`Collectibles adopted token metadata drift ${ext.cssVar}`);
    if (light[ext.cssVar] !== ext.value || dark[ext.cssVar] !== ext.value || halloween[ext.cssVar] !== ext.value) {
      issues.push(`Collectibles adopted token value drift ${ext.cssVar}`);
    }
  }
  for (const pair of COLLECTIBLES_CONTRAST_PAIRS) {
    const ink = light[pair.inkVar], fill = light[pair.fillVar];
    if (!ink || !fill) { issues.push(`Missing Collectibles contrast token pair ${pair.inkVar}/${pair.fillVar}`); continue; }
    const ratio = contrast(ink, fill);
    if (ratio < 4.5) issues.push(`Collectibles contrast ${pair.role}/${pair.carrier} ${ratio.toFixed(2)} < 4.5`);
  }
  for(const row of token.tcrnTokens)if(!variables.has(row.variable))issues.push(`Unpublished emitted token ${row.variable}`);
  for(const variable of variables)if(!token.tcrnTokens.some(t=>t.variable===variable))issues.push(`Missing published role token ${variable}`);
  if(token.tcrnDeprecatedTokens.length)issues.push("Retired aliases are emitted by the current token registry");
  const comparison=token.compareTokenThemeBlocks(token.tcrnTokenCss);if(!comparison.ok)issues.push("Theme key sets differ");
  const seasonalComparison=token.compareSeasonalThemeBlock(token.tcrnTokenCss,token.tcrnHalloweenThemeStylesheet);if(!seasonalComparison.ok)issues.push("Halloween seasonal theme key sets differ");
  return {issues,themed:expected.themed.length,fixed:expected.fixed.length,bindings:bindings.length,adopted:BATCH3_ADOPTED_TOKENS.length,collectibles:collectibles.length,layout:LAYOUT_ADOPTED_TOKENS.length,form:FORM_ADOPTED_TOKENS.length};
}
export function rgba(value){
  if(/^#[a-f\d]{6}$/i.test(value))return [1,3,5].map(i=>parseInt(value.slice(i,i+2),16)/255).concat(1);
  if(/^#[a-f\d]{3,4}$/i.test(value)){const a=[...value.slice(1)].map(x=>parseInt(x+x,16)/255);return a.length===3?[...a,1]:a;}
  if(value==="transparent")return [0,0,0,0];
  const parts=/^rgba?\(([^)]+)\)$/.exec(value)?.[1].split(/[, /]+/).map(Number);if(!parts)throw new Error(`Unsupported color ${value}`);return [parts[0]/255,parts[1]/255,parts[2]/255,parts[3]??1];
}
const composite=(top,bottom)=>[0,1,2].map(i=>top[i]*top[3]+bottom[i]*(1-top[3])).concat(1);
const luminance=c=>c.slice(0,3).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
export function contrast(ink,fill,surface="#ffffff"){const bg=composite(rgba(fill),rgba(surface)),fg=composite(rgba(ink),bg),a=luminance(fg),b=luminance(bg);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);}
export function publishedShortcutContexts(source=readApprovedSource()){
  return [["06-inputs",".sw>kbd"],["07a-shell-upper",".ts-srch kbd"],["07b-shell-lower",".ts-srch kbd"]].map(([board,selector])=>({board,selector,color:cssRule(source.board(board).css,selector).color}));
}
export function checkContrast(root=ROOT){
  const source=readApprovedSource(root),tokens=extractTokens(source),themes={light:Object.fromEntries(tokens.themed.map(t=>[t.key,t.light])),dark:Object.fromEntries(tokens.themed.map(t=>[t.key,t.dark]))},issues=[],measurements=[];
  for(const [theme,values] of Object.entries(themes))for(const role of ["ink","ink-2","ink-3","acc","red","ok","warn","bad"])for(const carrier of ["bg","panel"]){const ratio=contrast(values[role],values[carrier]);measurements.push({theme,role,carrier,ink:values[role],fill:values[carrier],ratio,min:4.5});if(ratio<4.5)issues.push(`Text contrast ${theme}/${role}/${carrier} ${ratio.toFixed(2)} < 4.5`);}
  for (const suffix of [
    ...extractBrandSuffixTokens(source),
    ...["--tcrn-brand-suffix-voxward", "--tcrn-brand-suffix-platform"].map((cssVar) => {
      const token = BATCH3_ADOPTED_TOKENS.find((t) => t.cssVar === cssVar);
      return { key: cssVar.slice("--tcrn-".length), ...token, value: token.light };
    }),
  ]) for (const [theme, values] of Object.entries(themes)) for (const carrier of ["bg", "panel", "hover"]) {
    const ink = theme === "dark" ? suffix.dark : suffix.value;
    const surface = carrier === "hover" ? values.bg : values[carrier];
    const ratio = contrast(ink, values[carrier], surface);
    const productId = suffix.key.slice("brand-suffix-".length);
    measurements.push({ conflict: "K1", theme, role: `${productId} suffix text`, carrier, ink, fill: values[carrier], surface, ratio, min: 4.5 });
    if (ratio < 4.5) issues.push(`K1 text contrast ${theme}/${productId}/${carrier} ${ratio.toFixed(2)} < 4.5`);
  }
  for (const [theme, values] of Object.entries(themes)) {
    for (const [role, fillCssVar] of [["warn", "--tcrn-color-warn-bg"], ["ok", "--tcrn-color-ok-bg"]]) {
      const fill = BATCH3_ADOPTED_TOKENS.find((t) => t.cssVar === fillCssVar)[theme];
      for (const surface of ["bg", "panel", "panel-2"]) {
        const ratio = contrast(values[role], fill, values[surface]);
        measurements.push({ theme, role, carrier: `${fillCssVar.slice("--tcrn-color-".length)} on ${surface}`, ink: values[role], fill, surface: values[surface], ratio, min: 4.5 });
        if (ratio < 4.5) issues.push(`Semantic composite contrast ${theme}/${role}/${fillCssVar}/${surface} ${ratio.toFixed(2)} < 4.5`);
      }
    }
    const avRatio = contrast(values["av-ink"], values["av-bg"]);
    measurements.push({ theme, role: "av-ink", carrier: "av-bg", ink: values["av-ink"], fill: values["av-bg"], ratio: avRatio, min: 4.5 });
    if (avRatio < 4.5) issues.push(`Avatar contrast ${theme}/av-ink/av-bg ${avRatio.toFixed(2)} < 4.5`);
  }
  const shortcutContexts=publishedShortcutContexts(source);
  for(const context of shortcutContexts)for(const [theme,values] of Object.entries(themes)){
    const ink=values[/var\(--([\w-]+)\)/.exec(context.color)?.[1]],ratio=contrast(ink,values.wash,values.panel);
    measurements.push({conflict:'S03-C01',...context,theme,role:'shortcut text',state:'idle',carrier:'wash on panel',ink,fill:values.wash,surface:values.panel,ratio,min:4.5,method:'source-only nominal sRGB composition; not browser/grain measurement'});
    if(ratio<4.5)issues.push(`S03-C01 nominal ${context.board} ${theme}/idle shortcut ${ratio.toFixed(6)} < 4.5`);
  }
  return {issues,measurements,shortcutContexts,thresholds:{text:4.5,icon:3,edge:3},sourceThresholdConflicts:[...new Set(measurements.filter(row=>row.conflict&&row.ratio<row.min).map(row=>row.conflict))],sourceWordingAmbiguities:source.board("02-typography").html.includes("强调加字重不换色")?["K5"]:[],...FORMAL_REVIEW_STATUS};
}
export async function checkSeasonalHalloweenContrast(root=ROOT){
  const token=await compiled(root,"packages/ui-tokens/dist/index.js");
  const values=token.createResolvedTokenMap("halloween");
  const get=name=>values[`--tcrn-color-${name}`];
  const issues=[],measurements=[];
  for(const role of ["ink","ink-2","ink-3","acc","red","ok","warn","bad"])for(const carrier of ["bg","panel","panel-2"]){
    const ratio=contrast(get(role),get(carrier));
    measurements.push({theme:"halloween",role,carrier,ink:get(role),fill:get(carrier),ratio,min:4.5});
    if(ratio<4.5)issues.push(`Seasonal Halloween text contrast ${role}/${carrier} ${ratio.toFixed(2)} < 4.5`);
  }
  for(const fill of ["acc","acc-2","acc-3"]){
    const ratio=contrast(get("on-acc"),get(fill),get("bg"));
    measurements.push({theme:"halloween",role:"on-acc",carrier:fill,ink:get("on-acc"),fill:get(fill),ratio,min:4.5});
    if(ratio<4.5)issues.push(`Seasonal Halloween on-acc contrast ${fill} ${ratio.toFixed(2)} < 4.5`);
  }
  for(const [role,fillName,surface] of [["red","red-bg","panel"],["red","red-bg-2","panel"],["bad","bad-bg","panel"],["ink-2","wash","panel"],["warn","warn-bg","bg"],["warn","warn-bg","panel"],["warn","warn-bg","panel-2"],["ok","ok-bg","bg"],["ok","ok-bg","panel"],["ok","ok-bg","panel-2"]]){
    const ratio=contrast(get(role),get(fillName),get(surface));
    measurements.push({theme:"halloween",role,carrier:`${fillName} on ${surface}`,ink:get(role),fill:get(fillName),surface:get(surface),ratio,min:4.5});
    if(ratio<4.5)issues.push(`Seasonal Halloween composite contrast ${role}/${fillName}/${surface} ${ratio.toFixed(2)} < 4.5`);
  }
  const avRatio=contrast(get("av-ink"),get("av-bg"));
  measurements.push({theme:"halloween",role:"av-ink",carrier:"av-bg",ink:get("av-ink"),fill:get("av-bg"),ratio:avRatio,min:4.5});
  if(avRatio<4.5)issues.push(`Seasonal Halloween avatar contrast av-ink/av-bg ${avRatio.toFixed(2)} < 4.5`);
  for(const variable of ["--tcrn-brand-suffix-tms","--tcrn-brand-suffix-design-system","--tcrn-brand-suffix-voxward","--tcrn-brand-suffix-platform"])for(const carrier of ["bg","panel","hover"]){
    const surface=carrier==="hover"?get("bg"):get(carrier);
    const ratio=contrast(values[variable],get(carrier),surface);
    measurements.push({theme:"halloween",role:variable,carrier,ink:values[variable],fill:get(carrier),surface,ratio,min:4.5});
    if(ratio<4.5)issues.push(`Seasonal Halloween brand suffix contrast ${variable}/${carrier} ${ratio.toFixed(2)} < 4.5`);
  }
  for(const carrier of ["bg","panel","panel-2"]){
    const ratio=contrast(get("line-ctl"),get(carrier));
    measurements.push({theme:"halloween",role:"line-ctl",carrier,ink:get("line-ctl"),fill:get(carrier),ratio,min:3});
    if(ratio<3)issues.push(`Seasonal Halloween control edge contrast line-ctl/${carrier} ${ratio.toFixed(2)} < 3`);
  }
  return {issues,measurements,theme:"halloween",thresholds:{text:4.5,edge:3}};
}
const VOXWARD_WING_PATH = "M10.5 12.75L18 12.75L24 30.75L30 12.75L37.5 12.75L27.375 38.25L20.625 38.25Z";
const VOXWARD_DIAMOND_PATH = "M24 9.75L27.75 15L24 20.25L20.25 15Z";
export const ADOPTED_VOXWARD_MARK = Object.freeze({
  id: "voxward",
  productId: "voxward",
  source: "minutes:577fa880f7f1b73b76eb2d0e#D1",
  colorBody: `<rect fill="var(--tcrn-color-acc, #0b6b65)" height="48" rx="12" width="48"/><path d="${VOXWARD_WING_PATH}" fill="var(--tcrn-color-on-acc, #ffffff)"/><path d="${VOXWARD_DIAMOND_PATH}" fill="var(--tcrn-color-on-acc, #ffffff)"/>`,
  inkBody: `<rect fill="none" height="45" rx="10.5" stroke="currentColor" stroke-width="3" width="45" x="1.5" y="1.5"/><path d="${VOXWARD_WING_PATH}" fill="currentColor"/><path d="${VOXWARD_DIAMOND_PATH}" fill="currentColor"/>`,
  tileTintBody: `<rect fill="#e3f3f1" height="48" rx="12" width="48"/><path d="${VOXWARD_WING_PATH}" fill="#0b6b65"/><path d="${VOXWARD_DIAMOND_PATH}" fill="#0b6b65"/>`,
  tileDeepBody: `<rect fill="#0b6b65" height="48" rx="12" width="48"/><path d="${VOXWARD_WING_PATH}" fill="#ffffff"/><path d="${VOXWARD_DIAMOND_PATH}" fill="#ffffff"/>`,
  taglines: Object.freeze({
    "zh-CN": "直播互动审核系统",
    en: "Live chat moderation system",
    ja: "配信チャットモデレーションシステム",
    ko: "라이브 채팅 모더레이션 시스템",
    fr: "Système de modération du chat en direct",
  }),
});
export const VOXWARD_BRAND_DIGEST = sha256(normalizeSvgBody(ADOPTED_VOXWARD_MARK.colorBody));

export const ADOPTED_PLATFORM_MARK = Object.freeze({
  id: "platform",
  productId: "platform",
  source: "adopted-tcrn-platform-mother-mark",
  colorBody: `<rect fill="var(--tcrn-color-ink, #16150f)" height="18" rx="4" width="9" x="6" y="10"/><rect fill="var(--tcrn-color-ink, #16150f)" height="18" rx="4" width="9" x="33" y="10"/><rect fill="var(--tcrn-color-acc, #0b6b65)" height="16" rx="4" width="10" x="19" y="6"/><rect fill="var(--tcrn-color-ink, #16150f)" height="10" rx="4" width="36" x="6" y="32"/>`,
  inkBody: `<rect fill="currentColor" height="18" rx="4" width="9" x="6" y="10"/><rect fill="currentColor" height="18" rx="4" width="9" x="33" y="10"/><rect fill="currentColor" height="16" rx="4" width="10" x="19" y="6"/><rect fill="currentColor" height="10" rx="4" width="36" x="6" y="32"/>`,
  tileTintBody: `<rect fill="#e3f3f1" height="48" rx="11" width="48"/><g transform="translate(7.2 7.2) scale(0.7)"><rect fill="#16150f" height="18" rx="4" width="9" x="6" y="10"/><rect fill="#16150f" height="18" rx="4" width="9" x="33" y="10"/><rect fill="#0b6b65" height="16" rx="4" width="10" x="19" y="6"/><rect fill="#16150f" height="10" rx="4" width="36" x="6" y="32"/></g>`,
  tileDeepBody: `<rect fill="#0b6b65" height="48" rx="11" width="48"/><g transform="translate(7.2 7.2) scale(0.7)"><rect fill="#ffffff" height="18" rx="4" width="9" x="6" y="10"/><rect fill="#ffffff" height="18" rx="4" width="9" x="33" y="10"/><rect fill="#ffffff" height="16" rx="4" width="10" x="19" y="6"/><rect fill="#ffffff" height="10" rx="4" width="36" x="6" y="32"/></g>`,
  taglines: Object.freeze({
    "zh-CN": "官方平台与统一身份",
    en: "Unified platform & identity",
    ja: "統合プラットフォーム・認証",
    ko: "통합 플랫폼 및 인증",
    fr: "Plateforme unifiée et identité",
  }),
});
export const PLATFORM_BRAND_DIGEST = sha256(normalizeSvgBody(ADOPTED_PLATFORM_MARK.colorBody));

export async function checkBrand(root = ROOT, overrides = {}) {
  const source = readApprovedSource(root);
  const marks = extractMarks(source);
  const icons = extractIcons(source);
  const ui = overrides.ui ?? await compiled(root, "packages/ui-react/dist/approved.js");
  const nav = overrides.nav ?? await compiled(root, "packages/ui-react/dist/components/Navigation/Navigation.js");
  const issues = [];
  const adoptedMarks = [
    { mark: ADOPTED_VOXWARD_MARK, digest: VOXWARD_BRAND_DIGEST, label: "VoxWard" },
    { mark: ADOPTED_PLATFORM_MARK, digest: PLATFORM_BRAND_DIGEST, label: "Platform" },
  ];
  const expectedProductIds = [...marks.map(m => m.productId), ...adoptedMarks.map(entry => entry.mark.productId)].sort();
  if (JSON.stringify(Object.keys(nav.tcrnProductLogoRegistry ?? {}).sort()) !== JSON.stringify(expectedProductIds)) {
    issues.push("Product registry has an unapproved identity or misses a formal/adopted mark");
  }
  for (const m of marks) {
    for (const [variant, body] of [["color", m.colorBody], ["mono", m.inkBody], ["tile-tint", m.tileTintBody], ["tile-deep", m.tileDeepBody]]) {
      const svg = ui.tcrnProductMarkSvg(m.productId, variant);
      const actual = svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
      if (normalizeSvgBody(actual) !== normalizeSvgBody(body)) issues.push(`Formal SVG rendition drift ${m.productId}/${variant}`);
    }
  }
  for (const { mark, digest, label } of adoptedMarks) {
    for (const [variant, body] of [
      ["color", mark.colorBody],
      ["mono", mark.inkBody],
      ["tile-tint", mark.tileTintBody],
      ["tile-deep", mark.tileDeepBody],
    ]) {
      const svg = ui.tcrnProductMarkSvg(mark.productId, variant);
      const actual = svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
      if (normalizeSvgBody(actual) !== normalizeSvgBody(body)) issues.push(`Adopted ${label} SVG rendition drift ${mark.productId}/${variant}`);
      if (variant === "color" && sha256(normalizeSvgBody(actual)) !== digest) {
        issues.push(`Adopted ${label} brandDigest mismatch`);
      }
    }
    const taglines = LOCALES.map(locale => ui.tcrnProductTagline(mark.productId, locale));
    for (const locale of LOCALES) {
      const actualTagline = ui.tcrnProductTagline(mark.productId, locale);
      if (actualTagline !== mark.taglines[locale]) {
        issues.push(`Adopted ${label} tagline drift ${locale}`);
      }
    }
    if (new Set(taglines).size !== LOCALES.length) {
      issues.push(`Adopted ${label} 5-locale taglines must be distinct across all locales`);
    }
  }
  const compiledIcons = await compiled(root, "packages/ui-react/dist/components/Icon/icon-paths.generated.js");
  for (const icon of icons) {
    if (normalizeSvgBody(compiledIcons.tcrnIconPaths[icon.name] ?? "", { geometryOnly: true }) !== icon.body) {
      issues.push(`Formal icon geometry drift ${icon.name}`);
    }
  }
  return {
    issues,
    marks: [
      ...marks.map(m => ({ id: m.id, productId: m.productId, source: m.source, colorGeometrySha256: sha256(m.colorBody) })),
      ...adoptedMarks.map(({ mark, digest }) => ({ id: mark.id, productId: mark.productId, source: mark.source, colorGeometrySha256: digest })),
    ],
    iconCount: icons.length,
  };
}
import { hangulFont, hangulCss } from "./hangul-font.mjs";
export function checkFonts(root=ROOT){const source=readApprovedSource(root),faces=extractFontFaces(source),expected=[...new Map(faces.map(f=>[f.file,f])).values()],issues=[],base=path.join(root,"packages/ui-tokens/fonts");
  const manifest=JSON.parse(fs.readFileSync(path.join(base,"manifest.json"),"utf8"));if(manifest.site?.sourceCommit!==APPROVED_SITE.sourceCommit)issues.push("Font manifest declares the wrong published source");
  expected.push(hangulFont);
  const allowed=[...expected.map(f=>f.file),"fonts.css","manifest.json"].sort();if(JSON.stringify(listFiles(base))!==JSON.stringify(allowed))issues.push("Font root has unreferenced or missing files");
  for(const font of expected){const p=path.join(base,font.file);if(!fs.existsSync(p)||sha256(fs.readFileSync(p))!==font.sha256)issues.push(`Unmapped or changed font bytes ${font.file}`);}
  if(JSON.stringify(manifest.faces)!==JSON.stringify(faces))issues.push("Font family/weight/Unicode source mappings differ");
  const css=fs.readFileSync(path.join(base,"fonts.css"),"utf8");const expectedCss=source.fontCss.replace(/url\(([^)]+)\)/g,(_m,url)=>{const sourcePath=url.replace(/['"]/g,"").replace(/^\//,"");const font=source.manifest.fontFiles.find(f=>f.sourcePath===sourcePath);if(!font)throw new Error(`Unmapped formal font URL ${sourcePath}`);return `url("./${font.file}")`;});if(css!==expectedCss + hangulCss)issues.push("Font CSS face/weight/Unicode bindings drift from the actual publication");if(/https?:|data:|fonts\.googleapis/.test(css))issues.push("Font CSS contains a network or inline source");
  for(const name of ["hanken-grotesk-OFL.txt","source-serif-4-OFL.txt","ibm-plex-mono-OFL.txt","noto-sans-sc-OFL.txt","noto-serif-sc-OFL.txt","approved-site-original-notice.txt","noto-sans-kr-OFL.txt"]){const p=path.join(root,"packages/ui-tokens/licenses",name);if(!fs.existsSync(p)||!fs.readFileSync(p,"utf8").includes("OPEN FONT LICENSE"))issues.push(`Missing SIL OFL notice ${name}`);}
  return {issues,files:expected.length,faces:faces.length,families:[...new Set(faces.map(f=>f.family))]};
}
export const EXTRA_DOCS_PAGES = Object.freeze([
  "getting-started",
  "seasonal-halloween",
  "brand-tms",
  "brand-einzbern",
  "brand-mana-orchestrate",
  "brand-design-system",
  "brand-voxward",
  "brand-platform",
  "feedback-data",
  "layout-overlays",
  "public-site",
  "collectibles",
  "shell-extended",
]);
export function expectedOutputPaths(root=ROOT){const source=readApprovedSource(root),faces=extractFontFaces(source),fonts=[...new Set(faces.map(f=>f.file))];return ["index.html","storybook.js","storybook.css","assets/ds-tile-deep.svg","fonts/fonts.css","fonts/manifest.json","ai-consumption-contract.json","design-authority.json","llms.txt","provenance.txt","robots.txt","output-manifest.json",...AI_OUTPUT_FILES,...LOCALES.flatMap(l=>["index",...Object.keys(APPROVED_BOARD_IDS),...EXTRA_DOCS_PAGES,"api"].map(p=>`${l}/${p}.html`)),`fonts/${hangulFont.file}`,...fonts.map(f=>`fonts/${f}`),...["hanken-grotesk-OFL.txt","source-serif-4-OFL.txt","ibm-plex-mono-OFL.txt","noto-sans-sc-OFL.txt","noto-serif-sc-OFL.txt","approved-site-original-notice.txt","noto-sans-kr-OFL.txt"].map(f=>`licenses/${f}`)].sort();}
export function validateOutputMembers(actual,expected){return [...actual.filter(f=>!expected.includes(f)).map(f=>`Stale or unpublished output file: ${f}`),...expected.filter(f=>!actual.includes(f)).map(f=>`Missing current output file: ${f}`)];}
export function rejectedSvgGeometry(text){return [...text.replace(/\\"/g,'"').matchAll(/<svg\b[^>]*>([\s\S]*?)<\/svg>/g)].some(svg=>sha256([...svg[1].matchAll(/<path[^>]*\bd="([^"]+)"/g)].map(m=>m[1].replace(/[\s,]/g,"")).sort().join("|"))===OLD_MOTHER_GEOMETRY_SHA256);}
const retiredSourceDestination = /\/(?:zh-CN|en|ja|ko|fr)\/source\.html\b|published-standards--source\b/;
// The AI contract quotes complete immutable boards as inert normative data.
// Remove only those exact authenticated quotations from executable-asset scanning.
export function executableOutputText(text, relative, source) {
  if (relative !== "ai-consumption-contract.json" && !AI_OUTPUT_FILES.includes(relative)) return text;
  const document = JSON.parse(text);
  const rules = document.rules ?? [document];
  for (const rule of rules) {
    if (rule.kind !== "standard" || !rule.id?.startsWith("standard/")) continue;
    const board = rule.id.slice("standard/".length);
    if (!Object.hasOwn(APPROVED_BOARD_IDS, board)) continue;
    const content = rule.content;
    const expected = source.board(board).html;
    if (content?.path === `docs/design/approved-site-v2/src/boards/${board}/index.dc.html` &&
        content.content === expected && content.sha256 === sha256(expected)) {
      content.content = "[exact pinned published normative quotation]";
    }
  }
  return JSON.stringify(document);
}
export function checkOutput(root=ROOT,output=path.join(root,"apps/storybook/storybook-static")){
  const issues=[],actual=listFiles(output),expected=expectedOutputPaths(root),source=readApprovedSource(root);
  issues.push(...validateOutputMembers(actual,expected));
  const manifest=JSON.parse(fs.readFileSync(path.join(output,"output-manifest.json"),"utf8"));if(manifest.standardSource?.sourceCommit!==APPROVED_SITE.sourceCommit)issues.push("Output inventory has wrong source commit");
  if(JSON.stringify(manifest.files.map(f=>f.path).sort())!==JSON.stringify(expected.filter(f=>f!=="output-manifest.json")))issues.push("Output inventory omits or invents a file");
  for(const row of manifest.files){const p=path.join(output,row.path);if(!fs.existsSync(p)||sha256(fs.readFileSync(p))!==row.sha256)issues.push(`Output bytes differ from candidate inventory ${row.path}`);}
  for(const rel of actual){const bytes=fs.readFileSync(path.join(output,rel));if(sha256(bytes)===OLD_MOTHER_SHA256)issues.push(`Rejected mother asset bytes returned under ${rel}`);if(/\.(?:html|js|css|svg|json|txt)$/.test(rel)){const text=executableOutputText(bytes.toString("utf8"),rel,source);if(retiredSourceDestination.test(text))issues.push(`Retired source destination returned in static output ${rel}`);issues.push(...retiredLockupLabelIssues(text,`Static output ${rel}`));if(rejectedSvgGeometry(text))issues.push(`Rejected inline SVG geometry returned under ${rel}`);if(/tcrn-brand-mark\.svg|tcrn-aos-two-line|data-brand-asset="tcrn-brand-mark"|tcrnRetiredComponentCss|\/reference-components-|Style Guide/.test(text))issues.push(`Rejected asset/standard route returned under ${rel}`);if(rel.endsWith(".html")&&(!text.includes(APPROVED_SITE.sourceCommit)||!text.includes('/assets/ds-tile-deep.svg')))issues.push(`HTML lacks published source or formal favicon ${rel}`);}}
  const formalFavicon=extractMarks(source).find(m=>m.id==="ds").tileDeepBody;
  const favicon=fs.readFileSync(path.join(output,"assets/ds-tile-deep.svg"),"utf8").replace(/^<svg[^>]*>/,"").replace(/<\/svg>\s*$/,"");
  if(normalizeSvgBody(favicon)!==normalizeSvgBody(formalFavicon))issues.push("Favicon changed independently of the published DS deep tile");
  for(const font of [...source.manifest.fontFiles,hangulFont]){const p=path.join(output,"fonts",font.file);if(!fs.existsSync(p)||sha256(fs.readFileSync(p))!==font.sha256)issues.push(`Published output font changed ${font.file}`);}
  const contract=JSON.parse(fs.readFileSync(path.join(output,"ai-consumption-contract.json"),"utf8"));issues.push(...sourceIdentityIssues(contract.standardSource,"AI contract"));const authority=JSON.parse(fs.readFileSync(path.join(output,"design-authority.json"),"utf8"));issues.push(...sourceIdentityIssues(authority.standardSource,"design authority"));if(JSON.stringify(contract.boards.map(b=>[b.slug,b.sourceId]))!==JSON.stringify(Object.entries(APPROVED_BOARD_IDS)))issues.push("Machine contract changed source identities");
  issues.push(...checkProjection(Object.entries(APPROVED_BOARD_IDS).map(([id,sourceId])=>({id,sourceId})),contract.components??[]));
  issues.push(...checkAIOutput(root, output));
  return {issues,files:actual.length,manifestSha256:sha256(fs.readFileSync(path.join(output,"output-manifest.json")))};
}
export async function checkRoutes(root=ROOT){const registry=await compiled(root,"apps/storybook/dist/contract-stories/kernel.js"),api=await compiled(root,"apps/storybook/dist/approved-api.js"),metadata=await compiled(root,"apps/storybook/dist/approved-source.js");return {issues:[...checkSourceClosure(root),...sourceIdentityIssues(metadata.approvedSource.site,"compiled documentation"),...checkProjection(registry.contractStories,api.approvedApi)],stories:registry.contractStories.length,apis:api.approvedApi.length};}
export function finish(label,result){const issues=result.issues??[];console.log(JSON.stringify({proof:label,...result},null,2));if(issues.length)process.exitCode=1;return result;}

export const MANAGER_STORY_IDS = Object.freeze([
  ...Object.entries(APPROVED_API_BOARDS).filter(([name, board]) => board === "06-inputs" && name !== "Switch").map(([name]) => `components-${name.toLowerCase()}--form-submission`),
  "adopted-support-batch-3-components-and-voxward-shell--collectibles-extension",
  "adopted-support-batch-3-components-and-voxward-shell--feedback-and-data-display",
  "adopted-support-batch-3-components-and-voxward-shell--layout-and-overlays",
  "adopted-support-batch-3-components-and-voxward-shell--public-site-and-editorial",
  "adopted-support-batch-3-components-and-voxward-shell--shell-and-brand",
  "adopted-support-customer-list-boundary--overview",
  "adopted-support-seasonal-halloween-theme--interactive-workspace",
  "adopted-support-seasonal-halloween-theme--overview",
  ...applicationScenarioNames.keys(),
  "components-button--active",
  "components-button--default",
  "components-button--disabled",
  "components-button--focus",
  "components-button--hover",
  "components-button--loading",
  "components-button--selected",
  "components-button--sizes",
  "components-button--variants",
  "components-buttongroup--default",
  "components-buttongroup--five-actions",
  "components-buttongroup--quiet",
  "components-buttongroup--sizes",
  "components-checkbox--checked",
  "components-checkbox--default",
  "components-checkbox--disabled",
  "components-checkbox--error",
  "components-checkbox--focus",
  "components-checkbox--indeterminate",
  "components-clipboardcopybutton--copied",
  "components-clipboardcopybutton--copying",
  "components-clipboardcopybutton--default",
  "components-clipboardcopybutton--failed",
  "components-clipboardcopybutton--interaction",
  "components-clipboardcopybutton--unsupported",
  "components-datepicker--bounds",
  "components-datepicker--default",
  "components-datepicker--disabled",
  "components-datepicker--error",
  "components-datepicker--readonly",
  "components-heading--default",
  "components-heading--levels",
  "components-heading--truncated",
  "components-highlight--case-sensitive",
  "components-highlight--default",
  "components-highlight--empty",
  "components-icon--default",
  "components-icon--meaningful",
  "components-icon--sizes",
  "components-iconbutton--active",
  "components-iconbutton--default",
  "components-iconbutton--disabled",
  "components-iconbutton--focus",
  "components-iconbutton--hover",
  "components-iconbutton--labelled",
  "components-iconbutton--loading",
  "components-iconbutton--selected",
  "components-iconbutton--sizes",
  "components-input--default",
  "components-input--disabled",
  "components-input--error",
  "components-input--error-focus",
  "components-input--filled",
  "components-input--focus",
  "components-input--hover",
  "components-input--readonly",
  "components-linkbutton--default",
  "components-linkbutton--external",
  "components-linkbutton--focus",
  "components-linkbutton--variants",
  "components-multiselect--checkboxes",
  "components-multiselect--default",
  "components-multiselect--disabled",
  "components-multiselect--empty",
  "components-multiselect--error",
  "components-multiselect--native",
  "components-numberinput--bounds",
  "components-numberinput--default",
  "components-numberinput--disabled",
  "components-numberinput--error",
  "components-numberinput--readonly",
  "components-productlockup--default",
  "components-productlockup--first-line",
  "components-productlockup--products",
  "components-productlockup--rail",
  "components-productlogo--default",
  "components-productlogo--products",
  "components-productlogo--variants",
  "components-productshell--default",
  "components-productshell--dropdown",
  "components-productshell--menu",
  "components-productshell--overflow",
  "components-productshell--phone",
  "components-productshell--product-locales",
  "components-radiogroup--default",
  "components-radiogroup--disabled",
  "components-radiogroup--error",
  "components-radiogroup--selected",
  "components-searchinput--default",
  "components-searchinput--disabled",
  "components-searchinput--error",
  "components-searchinput--filled",
  "components-searchinput--focus",
  "components-searchinput--readonly",
  "components-select--default",
  "components-select--disabled",
  "components-select--error",
  "components-select--focus",
  "components-shellbrandbutton--default",
  "components-shellbrandbutton--expanded",
  "components-shellbrandbutton--v-1",
  "components-shellbrandbutton--v-2",
  "components-shelldropdown--cascade",
  "components-shelldropdown--default",
  "components-shelldropdown--search",
  "components-shellintro--default",
  "components-shellintro--replay",
  "components-shellmenu--default",
  "components-shellmenu--panel",
  "components-shellmenu--search",
  "components-shellmenu--sheet",
  "components-shellpins--default",
  "components-shellpins--overflow",
  "components-shellpins--reorder",
  "components-suggestinput--default",
  "components-suggestinput--disabled",
  "components-suggestinput--error",
  "components-suggestinput--filled",
  "components-suggestinput--readonly",
  "components-switch--checked",
  "components-switch--default",
  "components-switch--disabled",
  "components-switch--small",
  "components-text--caps",
  "components-text--default",
  "components-text--numeral",
  "components-text--sizes",
  "components-text--strong",
  "components-textarea--default",
  "components-textarea--disabled",
  "components-textarea--error",
  "components-textarea--filled",
  "components-textarea--focus",
  "components-textarea--readonly",
  "published-standards--actions",
  "published-standards--api",
  "published-standards--brand",
  "published-standards--brand-design-system",
  "published-standards--brand-einzbern",
  "published-standards--brand-mana-orchestrate",
  "published-standards--brand-platform",
  "published-standards--brand-tms",
  "published-standards--brand-voxward",
  "published-standards--collectibles",
  "published-standards--feedback-data",
  "published-standards--getting-started",
  "published-standards--home",
  "published-standards--icons",
  "published-standards--inputs",
  "published-standards--layout-overlays",
  "published-standards--public-site",
  "published-standards--seasonal-halloween",
  "published-standards--shell-extended",
  "published-standards--shell-lower",
  "published-standards--shell-upper",
  "published-standards--tokens",
  "published-standards--typography"
]);
// adopted: the registered state stories of adopted members (adoptedStateStories().members).
export function managerIndexIssues(index, adopted = []) {
  const entries = Object.entries(index.entries ?? {});
  const adoptedStories = new Map(adopted.flatMap(member => member.stories.map(id => [id, member])));
  const issues = validateOutputMembers(entries.map(([id]) => id), [...MANAGER_STORY_IDS, ...adoptedStories.keys()]).map(issue => `Manager stories: ${issue}`);
  for (const [id, story] of entries) {
    if (story.id !== id || story.type !== "story") issues.push(`Invalid Manager story ${id}`);
    const applicationScenarioName = applicationScenarioNames.get(id);
    if (applicationScenarioName !== undefined) {
      if (story.title !== "应用场景" || story.name !== applicationScenarioName || story.importPath !== `./src/${applicationScenarioSource}`) {
        issues.push(`Unapproved manager CSF module ${id}`);
      }
      continue;
    }
    const family = Object.keys(APPROVED_API_BOARDS).find(name => id.startsWith(`components-${name.toLowerCase()}--`));
    const member = adoptedStories.get(id);
    const support = id === "adopted-support-customer-list-boundary--overview";
    const seasonalHalloween = id.startsWith("adopted-support-seasonal-halloween-theme--");
    const voxwardBatch3 = id.startsWith("adopted-support-batch-3-components-and-voxward-shell--");
    const expectedPath = family ? `./src/components/${family}.stories.tsx` : member ? `./src/${member.file}` : support ? "./src/support.stories.tsx" : seasonalHalloween ? "./src/seasonal-halloween.stories.tsx" : voxwardBatch3 ? "./src/voxward-batch3.stories.tsx" : "./src/standards.stories.tsx";
    const board = APPROVED_API_BOARDS[family];
    const group = board === "05-actions" ? "Actions" : board === "06-inputs" ? "Inputs and selection" : board?.startsWith("07") ? "Application shell" : "Foundations";
    const expectedTitle = family ? `Components/${group}/${family}` : member ? `Components/${member.group}/${member.name}` : support ? "Adopted support/Customer list boundary" : seasonalHalloween ? "Adopted support/Seasonal Halloween theme" : voxwardBatch3 ? "Adopted support/Batch 3 components and VoxWard shell" : "Published standards";
    if (story.title !== expectedTitle || story.importPath !== expectedPath) issues.push(`Unapproved manager CSF module ${id}`);
  }
  return issues;
}
export function checkAIOutput(root, output) {
  const issues = validateOutputMembers(listFiles(path.join(output, "ai")).map(file => `ai/${file}`), AI_OUTPUT_FILES);
  const indexBytes = fs.readFileSync(path.join(output, "ai/index.json"));
  const index = JSON.parse(indexBytes);
  const version = JSON.parse(read(root, "packages/ui-react/package.json")).version;
  if (!indexBytes.equals(fs.readFileSync(path.join(output, `ai/${version}/index.json`)))) issues.push("AI index aliases differ");
  for (const name of ["ui-react", "ui-tokens", "ui-copy-state"]) {
    const manifest = JSON.parse(read(root, `packages/${name}/package.json`));
    if (index.identity?.packageVersions?.[manifest.name] !== manifest.version) issues.push(`AI package version drift ${manifest.name}`);
  }
  issues.push(...sourceIdentityIssues(index.identity?.standardSource, "AI index"));
  const actualRules = index.rules?.map(rule => rule.path) ?? [];
  issues.push(...validateOutputMembers(actualRules, AI_OUTPUT_FILES.filter(file => !file.endsWith("/index.json") && !file.endsWith("/sources.json"))));
  if (new Set(actualRules).size !== actualRules.length) issues.push("Duplicate AI rule paths");
  const sourceBytes = fs.readFileSync(path.join(output, `ai/${version}/sources.json`));
  if (sha256(sourceBytes) !== index.identity?.sourceDigest || index.sourceManifest?.sha256 !== index.identity?.sourceDigest || index.sourceManifest?.path !== `ai/${version}/sources.json`) issues.push("AI source manifest identity drift");
  for (const rule of index.rules ?? []) {
    if (!AI_OUTPUT_FILES.includes(rule.path)) continue;
    const file = path.join(output, rule.path);
    if (!fs.existsSync(file) || sha256(fs.readFileSync(file)) !== rule.sha256) issues.push(`AI rule byte drift ${rule.id}`);
    else if (JSON.stringify(JSON.parse(fs.readFileSync(file, "utf8")).identity) !== JSON.stringify(index.identity)) issues.push(`AI rule identity drift ${rule.id}`);
  }
  return issues;
}
export function checkManagerOutput(root=ROOT){
 const output=path.join(root,'apps/storybook/storybook-preview-static'),indexPath=path.join(output,'index.json');
 if(!fs.existsSync(indexPath)||!fs.existsSync(path.join(output,'iframe.html'))||!fs.existsSync(path.join(output,'index.html')))return {issues:['Actual manager output is missing; its declared pnpm build prerequisite and manager build have not produced this entry'],entry:'manager',files:0};
 const actual=listFiles(output),index=JSON.parse(fs.readFileSync(indexPath,'utf8')),adopted=adoptedStateStories(root,output),issues=[...adopted.issues,...managerIndexIssues(index,adopted.members)],source=readApprovedSource(root);
 for(const rel of actual){
  const bytes=fs.readFileSync(path.join(output,rel));
  if(sha256(bytes)===OLD_MOTHER_SHA256)issues.push(`Manager rejected mother bytes: ${rel}`);
  if(rel.endsWith('.html')&&!['index.html','iframe.html'].includes(rel))issues.push(`Manager unregistered HTML entry: ${rel}`);
  if(/\.(?:html|js|css|svg|json|txt)$/.test(rel)){
   const text=executableOutputText(bytes.toString('utf8'),rel,source);if(retiredSourceDestination.test(text))issues.push(`Retired source destination returned in Manager output ${rel}`);issues.push(...retiredLockupLabelIssues(text,`Manager output ${rel}`));if(rejectedSvgGeometry(text)||/tcrn-brand-mark\.svg|tcrn-aos-two-line|tcrnRetiredComponentCss|\/reference-components-/.test(text))issues.push(`Manager rejected inline, renamed or unlinked source: ${rel}`);
  }
 }
 issues.push(...checkAIOutput(root, output));
 const expectedFonts=[hangulFont.file,...source.manifest.fontFiles.map(f=>f.file),'fonts.css','manifest.json'];
 issues.push(...validateOutputMembers(listFiles(path.join(output,'fonts')),expectedFonts).map(i=>`Manager font closure: ${i}`));
 for(const font of [...source.manifest.fontFiles,hangulFont]){const file=path.join(output,'fonts',font.file);if(!fs.existsSync(file)||sha256(fs.readFileSync(file))!==font.sha256)issues.push(`Manager formal font bytes drift: ${font.file}`);}
 for(const file of ['fonts.css','manifest.json']){const emitted=path.join(output,'fonts',file),current=path.join(root,'packages/ui-tokens/fonts',file);if(!fs.existsSync(emitted)||sha256(fs.readFileSync(emitted))!==sha256(fs.readFileSync(current)))issues.push(`Manager font ${file} not from current generated set`);}
 const legal=['hanken-grotesk-OFL.txt','source-serif-4-OFL.txt','ibm-plex-mono-OFL.txt','noto-sans-sc-OFL.txt','noto-serif-sc-OFL.txt','approved-site-original-notice.txt','noto-sans-kr-OFL.txt'];
 issues.push(...validateOutputMembers(listFiles(path.join(output,'licenses')),legal).map(i=>`Manager license closure: ${i}`));
 for(const name of legal){const file=path.join(output,'licenses',name);if(!fs.existsSync(file)||sha256(fs.readFileSync(file))!==sha256(fs.readFileSync(path.join(root,'packages/ui-tokens/licenses',name))))issues.push(`Manager license drift ${name}`);}
 const favicon=path.join(output,'assets/ds-tile-deep.svg'),formal=extractMarks(source).find(m=>m.id==='ds').tileDeepBody;
 if(!fs.existsSync(favicon)||normalizeSvgBody(fs.readFileSync(favicon,'utf8').replace(/^<svg[^>]*>/,'').replace(/<\/svg>\s*$/,''))!==normalizeSvgBody(formal))issues.push('Manager favicon is not the formal DS deep tile');
 return {issues,entry:'manager',stories:Object.values(index.entries??{}).map(e=>e.id),sourceCommit:source.manifest.site.sourceCommit,files:actual.length,inventory:actual.map(rel=>{const bytes=fs.readFileSync(path.join(output,rel));return {path:rel,bytes:bytes.length,sha256:sha256(bytes)};})};
}

export function checkPairReferences(css){
 const text=css.replace(/\/\*[\s\S]*?\*\//g,''),declared=new Set([...text.matchAll(/(--tcrn-pair-[a-z0-9-]+)\s*:/g)].map(m=>m[1]));
 return [...new Set([...text.matchAll(/var\((--tcrn-pair-[a-z0-9-]+)/g)].map(m=>m[1]))].filter(name=>!declared.has(name)).map(name=>`Undeclared current state pair ${name}`);
}
