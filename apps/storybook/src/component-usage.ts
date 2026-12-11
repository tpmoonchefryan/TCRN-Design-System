import { approvedApi } from "./approved-api.js";
import { familyMember, type ComponentFamily, type ComponentTemplate, type MemberText, type UsageTemplate } from "./families/index.js";

const resolve = (value: MemberText | undefined, name: string) => typeof value === "function" ? value(name) : value;

/** Complete consumer module. Shell inputs stay explicit at the product boundary. */
export function componentUsage(name: string): string | null {
  const { family, member } = familyMember(name);
  return familyUsage(name, family, member);
}

/**
 * The family data file supplies the parts: family defaults, then the host-column
 * template of fill fields, then the member's own. Null when no example is given.
 */
export function familyUsage(name: string, family: ComponentFamily, member: ComponentTemplate): string | null {
  const field = member.layout?.parent === "host-form-column";
  const parts = [family.usage, field ? family.hostColumn?.usage : undefined, member.usage]
    .filter((part): part is UsageTemplate => part !== undefined);
  const lines = (pick: (part: UsageTemplate) => readonly string[] | undefined) => parts.flatMap(part => pick(part) ?? []);
  const last = <T>(pick: (part: UsageTemplate) => T | undefined) => parts.reduce<T | undefined>((value, part) => pick(part) ?? value, undefined);
  const element = resolve(last(part => part.element), name) ?? approvedApi.find(api => api.name === name)?.example;
  if (!element) return null;
  const [open, close] = last(part => part.wrap) ?? ["", ""];
  const content = open + parts.flatMap(part => part.edits ?? []).reduce((jsx, [from, to]) => jsx.replace(from, to), element) + close;
  const declarations = [
    ...lines(part => part.typeImports),
    `import { ${[name, ...lines(part => part.imports), "tcrnComponentCss"].join(", ")} } from "@tcrn/ui-react/approved";`,
    'import { tcrnTokenCss } from "@tcrn/ui-tokens";',
    'import "@tcrn/ui-tokens/fonts.css";',
  ];
  const preamble = lines(part => part.preamble).map(line => `${line}\n`).join("");
  const setup = lines(part => part.setup).map(line => `  ${line}\n`).join("");
  const after = lines(part => part.after).map(line => `      ${line}\n`).join("");
  const alignment = last(part => part.alignStart) ? ' justifyItems: "start",' : "";
  return `${declarations.join("\n")}

${preamble}export function Example(${resolve(last(part => part.parameters), name) ?? ""}) {
${setup}  return <>
    <style>{tcrnTokenCss + "\\n" + tcrnComponentCss}</style>
    <div data-tcrn-root data-tcrn-theme="light"${last(part => part.rootAttributes) ?? ""} style={{ display: "grid",${alignment} gap: "var(--tcrn-space-2)" }}>
      ${content}
${after}    </div>
  </>;
}
`;
}
