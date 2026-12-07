import type { ComponentFamily, UsageTemplate } from "./types.js";

// The members other than ProductShell take their typed props at the product boundary.
const typedProps: UsageTemplate = {
  typeImports: ['import type { ComponentProps } from "react";'],
  parameters: name => `props: ComponentProps<typeof ${name}>`,
  element: name => `<${name} {...props} />`,
};

/**
 * Formal application shell components of boards 07a-shell-upper and 07b-shell-lower.
 * ProductShell's example is a complete page with placeholder product data; the other
 * members' examples take typed props. Menu data, preferences and adapters belong to
 * the product.
 */
export const shell = {
  id: "shell",
  group: "Application shell",
  source: "apps/storybook/src/families/shell.ts",
  required: ["pattern/shell-preferences", "assets/icons"],
  optional: ["pattern/customer-list-boundary"],
  productInputs: "Read pattern/shell-preferences. ProductShell's example is a complete page: replace its placeholder product key, menu, labels and content, and keep \"shellPreferences\": \"browser-only\" only while no account backend keeps the pins. The other members take their typed props. No example invents a backend adapter.",
  formal: {
    ProductShell: {
      states: ["default", "menu", "dropdown", "phone", "overflow", "product-locales"],
      layout: { sizing: "fill", constraint: "The shell fills its viewport/container. Existing breakpoints select the narrow menu; page content owns its width, not action components.", implementation: "shell.css.ts" },
      // Type-checks and renders as written; pins, theme and language stay in the browser
      // (pattern/shell-preferences, "Without an account backend").
      usage: {
        typeImports: ['import { tcrnLocaleMetadata } from "@tcrn/ui-copy-state";'],
        imports: ["useProductShellController"],
        preamble: [
          "// Replace the placeholder product key, menu, labels and page content with the product's own.",
          "// Without an account backend the controller keeps pins, theme and language in this page:",
          "// declare \"shellPreferences\": \"browser-only\" (pattern/shell-preferences). With one, pass",
          "// requestPreferences.pins and onPinsChange to the controller and supply adapterEvidence.",
          "// Rendered on a server, the page passes its locale as initialLocale or the request's",
          "// Accept-Language as requestPreferences.acceptLanguage, so that hydration matches.",
          "// contentRole stays unset unless the shell sits inside a page with its own main landmark;",
          "// there, pass contentRole=\"region\".",
        ],
        setup: ["const controller = useProductShellController();"],
        element: [
          "<ProductShell",
          "  productName=\"TCRN TMS\"",
          "  brandProductId=\"tms\"",
          "  moduleName=\"Talent\"",
          "  currentRouteLabel=\"Customers\"",
          "  navGroups={[{ id: \"talent\", label: \"Talent\", items: [",
          "    { id: \"customers\", label: \"Customers\", href: \"/customers\", selected: true },",
          "    { id: \"roster\", label: \"Roster\", href: \"/roster\" },",
          "  ] }]}",
          "  locales={tcrnLocaleMetadata}",
          "  pageHeader={{ title: \"Customers\" }}",
          "  data-tcrn-theme={controller.theme}",
          "  {...controller.productShellControlProps}",
          ">",
          "  <p>Customer list</p>",
          "</ProductShell>",
        ].join("\n      "),
      },
    },
    ShellBrandButton: {
      states: ["default", "expanded", "v1", "v2"],
      layout: { sizing: "mixed", constraint: "Registered mark/toggle geometry and content determine the button, with the existing shell minimum. A standalone grid aligns its root to start; the shell owns the narrow touch geometry.", implementation: "shell.css.ts" },
      usage: { ...typedProps, alignStart: true },
    },
    ShellMenu: {
      states: ["default", "panel", "sheet", "search"],
      layout: { sizing: "mixed", constraint: "The shell owns anchored panel/sheet geometry and viewport collision. Search and columns fill their assigned space; do not fit the whole menu to a short item.", implementation: "shell.css.ts" },
      usage: typedProps,
    },
    ShellPins: {
      states: ["default", "overflow", "reorder"],
      layout: { sizing: "mixed", constraint: "Items follow content within the shell strip; at most six are visible, overflow stays in the menu and below 1024 the strip group hides.", implementation: "shell.css.ts" },
      usage: typedProps,
    },
    ShellDropdown: {
      states: ["default", "search", "cascade"],
      layout: { sizing: "mixed", constraint: "The shell owns anchored token-width columns, flip and viewport height. Level 3/4 columns use equal width and click-driven cascades.", implementation: "shell.css.ts" },
      usage: typedProps,
    },
    ShellIntro: {
      states: ["default", "replay"],
      layout: { sizing: "mixed", constraint: "Registered lockup and measured final shell mark define the animation; it owns no independent page width. Reduced motion ends directly at shell geometry.", implementation: "shell.css.ts" },
      usage: typedProps,
    },
  },
} as const satisfies ComponentFamily;
