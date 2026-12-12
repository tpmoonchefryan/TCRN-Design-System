import { createElement } from "react";
import { tcrnLocaleMetadata } from "@tcrn/ui-copy-state";
import "../src/storybook.css";
import "../src/docs.css";

export const parameters = {
  layout: "fullscreen",
  options: { storySort: { order: ["Published standards", ["Home", "*", "Component contracts"], "应用场景", ["VoxWard", "AstraV"], "Components", ["Foundations", "Actions", "Inputs and selection", "Application shell"], "Adopted support"] } },
};
const languages = typeof navigator === "undefined" ? [] :
  navigator.languages?.length ? navigator.languages : [navigator.language];
const browserLocale = languages.map(tag => tag.toLowerCase().split(/[-_]/)[0])
  .map(language => tcrnLocaleMetadata.find(({ locale }) => locale.toLowerCase().split("-")[0] === language))
  .find(Boolean);
export const initialGlobals = { locale: browserLocale?.locale ?? "zh-CN", theme: "light" };
export const decorators = [(
  Story: () => ReturnType<typeof createElement>,
  context: { globals: Record<string, unknown>; parameters: Record<string, unknown> },
) => {
  if (!context.parameters.formalComponent && !context.parameters.adoptedSupport && !context.parameters.applicationScenario) return createElement(Story);
  return createElement("div", {
    className: "component-story-canvas",
    "data-tcrn-root": "",
    "data-tcrn-theme": context.globals.theme === "dark" ? "dark" : context.globals.theme === "halloween" ? "halloween" : "light",
  }, createElement(Story));
}];
export const globalTypes = {
  theme: {
    description: "Component theme",
    toolbar: { icon: "circlehollow", items: ["light", "dark", "halloween"], dynamicTitle: true },
  },
  locale: {
    description: "Documentation language",
    toolbar: {
      icon: "globe",
      items: tcrnLocaleMetadata.map(({ locale, nativeName }) => ({ value: locale, title: nativeName })),
      dynamicTitle: true,
    },
  },
};
