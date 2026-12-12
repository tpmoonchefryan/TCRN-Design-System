import { adoptedGuidance } from "./adopted-guidance/index.js";
import { adoptedNote, adoptedStateLabel } from "./adopted-labels.js";
import { Heading, Text } from "@tcrn/ui-react/approved";
import { apiReaderDetails, apiReaderProps, apiReaderSummary, approvedApi } from "./approved-api.js";
import { approvedSource, type ApprovedBoardId, type DocsLocale } from "./approved-source.js";
import { ComponentOverview } from "./component-overview.js";
import { componentUsage, familyUsage } from "./component-usage.js";
import { componentFamily, componentLayouts } from "./component-layout.js";
import type { FormalComponentName } from "./component-catalog.js";
import { componentFamilies, type ComponentFamily, type ComponentTemplate } from "./families/index.js";
import { docsCopy } from "./locales.js";
import { pageHref, type DocsEntry } from "./portal-navigation.js";

const labels = {
  "zh-CN": { details: "要求、用途与行为", usage: "用法示例", examples: "交互示例", use: "用", avoid: "不用", behavior: "行为" },
  en: { details: "Requirements, use and behavior", usage: "Usage example", examples: "Interactive examples", use: "Use", avoid: "Do not use", behavior: "Behavior" },
  ja: { details: "要件・用途・動作", usage: "使用例", examples: "操作例", use: "使う場面", avoid: "使わない場面", behavior: "動作" },
  ko: { details: "요구 사항, 용도 및 동작", usage: "사용 예", examples: "인터랙션 예시", use: "사용", avoid: "사용하지 않음", behavior: "동작" },
  fr: { details: "Exigences, usages et comportement", usage: "Exemple d’utilisation", examples: "Exemples interactifs", use: "Utiliser", avoid: "Ne pas utiliser", behavior: "Comportement" },
};

/** An adopted member uses the formal template; a field its family file has not filled is left out. */
function AdoptedApi({ family, name, member, locale }: {
  family: ComponentFamily; name: string; member: ComponentTemplate; locale: DocsLocale;
}) {
  const copy = labels[locale];
  const usage = familyUsage(name, family, member);
  const { summary, props, layout, states, render } = member;
  const translation = locale === "en" ? undefined : adoptedGuidance(name, locale);
  const guidance = translation && locale !== "en" ? {
    purpose: adoptedNote(name, locale),
    use: [translation.use],
    avoid: [translation.avoid],
    behavior: [translation.behavior],
  } : member.guidance;
  return (
    <section id={`api-${name}`} className="tcrn-doc-api" data-adopted-api={name} data-api-family={family.id}>
      <Heading level={2} visualLevel={3}>{name}</Heading>
      {summary && <Text data-api-summary="" lang={locale}>{summary[locale]}</Text>}
      {props && <code className="tcrn-doc-code">{props.join(" · ")}</code>}
      {layout && <Text size="meta" data-api-layout="" lang={locale}>{translation?.layout ?? layout.constraint}</Text>}
      {usage !== null && <details><summary>{copy.usage}</summary>
        <pre className="tcrn-doc-code" data-api-example="">{usage}</pre>
      </details>}
      {render && states && <details data-shared-component-example="">
        <summary>{copy.examples}</summary>
        <div className="component-comparisons" lang={locale}>
          {states.map(state => <section className="component-comparison" key={state} data-component-example={name} data-example-state={state} data-example-sizing={layout?.sizing}>
            <Heading level={3} visualLevel={4}>{adoptedStateLabel(state, locale)}</Heading>
            {render({ state, locale })}
          </section>)}
        </div>
      </details>}
      {guidance && <details>
        <summary>{copy.details}</summary>
        <div className="tcrn-doc-prose" data-api-guidance="">
          <Text lang={locale}>{guidance.purpose}</Text>
          {(["use", "avoid", "behavior"] as const).filter(key => guidance[key].length > 0).map(key => <div key={key} data-api-section={key}>
            <Text tone="strong">{copy[key]}</Text>
            <ul lang={locale}>{guidance[key].map(item => <li key={item}>{item}</li>)}</ul>
          </div>)}
        </div>
      </details>}
    </section>
  );
}

const documented = (name: string, family: ComponentFamily, member: ComponentTemplate) =>
  Boolean(member.summary || member.props || member.layout || member.guidance || member.states?.length) || familyUsage(name, family, member) !== null;

export function ApiReference({ locale, board, entry = "static", families = componentFamilies }: {
  locale: DocsLocale;
  board?: ApprovedBoardId;
  entry?: DocsEntry;
  families?: readonly ComponentFamily[];
}) {
  const copy = labels[locale];
  const titles = docsCopy(locale).boardTitles;
  const apis = approvedApi.filter(api => !board || api.board === board);
  return (
    <div data-published-api-reference="">
      {apis.map(api => (
        <section id={`api-${api.name}`} key={api.name} className="tcrn-doc-api" data-approved-api={api.name} data-api-board={api.board}>
          <Heading level={2} visualLevel={3}>{api.name}</Heading>
          <Text data-api-summary="" lang={locale}>{apiReaderSummary(api, locale)}</Text>
          <code className="tcrn-doc-code">{apiReaderProps(api).join(" · ")}</code>
          <Text size="meta" lang="en">{componentFamily(api.name as FormalComponentName)} · {componentLayouts[api.name as FormalComponentName].sizing}: {componentLayouts[api.name as FormalComponentName].constraint}</Text>
          <details><summary>{copy.usage}</summary>
            <pre className="tcrn-doc-code" data-api-example="">{componentUsage(api.name as FormalComponentName)}</pre>
          </details>
          <details data-shared-component-example="">
            <summary>{copy.examples}</summary>
            <ComponentOverview name={api.name as FormalComponentName} locale={locale} />
          </details>
          <details>
            <summary>{copy.details}</summary>
            <p lang={locale} data-api-formal="">{apiReaderDetails(api.name, api.formal, locale)}</p>
          </details>
          {!board && (
            <a className="tcrn-link" href={pageHref(locale, api.board, entry)}>
              {copy.examples} · {titles[approvedSource.boards.findIndex(item => item.slug === api.board)]}
            </a>
          )}
        </section>
      ))}
      {!board && <section id="adopted-support" className="tcrn-doc-api" lang="en">
        <Heading level={2} visualLevel={3}>Adopted support · awaiting publication</Heading>
        <Text>Customer table/cards, pagination, five business states, confirmation and product locale copy: Owner-adopted under minutes:6f3e0a9a1e07e3980867d82e#D2. Formal source publication is deferred; the 28-component catalogue and five built-in locales remain unchanged.</Text>
        <div className="tcrn-doc-row">
          <a className="tcrn-link" href={pageHref(locale, "seasonal-halloween", entry)}>Seasonal Halloween theme</a>
          <a className="tcrn-link" href={pageHref(locale, "brand-voxward", entry)}>VoxWard brand mark</a>
          <a className="tcrn-link" href={pageHref(locale, "feedback-data", entry)}>Feedback &amp; Data Display</a>
          <a className="tcrn-link" href={pageHref(locale, "layout-overlays", entry)}>Layout &amp; Overlays</a>
          <a className="tcrn-link" href={pageHref(locale, "shell-extended", entry)}>Extended shell · VoxWard</a>
        </div>
        <div className="tcrn-doc-row">
          <a className="tcrn-link" href="/ai/4.3.0/pattern/customer-list-boundary.json">Customer list support contract</a>
          <a className="tcrn-link" href="/ai/4.3.0/pattern/seasonal-halloween-theme.json">Seasonal Halloween theme contract</a>
          <a className="tcrn-link" href="/ai/4.3.0/pattern/batch3-components-and-shell.json">Batch 3 components and VoxWard shell contract</a>
        </div>
      </section>}
      {!board && families.flatMap(family => Object.entries(family.adopted ?? {})
        .filter(([name, member]) => documented(name, family, member))
        .map(([name, member]) => <AdoptedApi key={name} family={family} name={name} member={member} locale={locale} />))}
    </div>
  );
}
