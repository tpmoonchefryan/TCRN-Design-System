import test from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import {
  Avatar,
  Card,
  DataGrid,
  Tree,
  DefinitionList,
  DictionaryTable,
  ContentScope,
  Progress,
  RawPayloadBox,
  Stepper,
  avatarInitials,
  TemplateGallery,
  StatCard,
  TableShell,
  TableToolbar,
  FilterBar,
  validateContentScope
} from "./DataDisplay.js";
import { dataDisplayCss } from "../../styles/data-display.css.js";
import { EmptyState, EnvironmentBanner, ErrorState, StateSurface } from "../Feedback/index.js";
import { ProductShell, TopBar } from "../Navigation/index.js";
import { JSDOM } from "jsdom";

test("standalone FilterBar preserves its named section and supplied controls", () => {
  const html = renderToStaticMarkup(<FilterBar label="Project filters"><button type="button" aria-pressed="true">Active</button><span>3 selected</span></FilterBar>);
  assert.match(html, /^<section class="tcrn-filter-bar" aria-label="Project filters">/);
  assert.match(html, /<button type="button" aria-pressed="true">Active<\/button><span>3 selected<\/span>/);
  assert.doesNotMatch(html, /tcrn-table-toolbar/);
});

test("stat cards and definition lists preserve their distinct display semantics", () => {
  const html = renderToStaticMarkup(
    <>
      <StatCard label="Open routes" value="12" note="Across the selected set" tone="positive" />
      <DefinitionList
        dense
        items={[
          { key: "term", term: "Readback", definition: "A recorded explanation of the current value." },
          { key: "scope", term: "Scope", definition: "The smallest surface covered by the route." }
        ]}
      />
    </>
  );

  assert.match(html, /data-stat-card="true" data-stat-tone="positive"/);
  assert.match(html, /class="tcrn-stat-card__value">12<\/strong>/);
  assert.match(html, /data-definition-list="true"/);
  assert.match(html, /class="tcrn-definition-list tcrn-definition-list--dense"/);
  assert.match(html, /<dt class="tcrn-definition-list__term">Readback<\/dt>/);
  assert.match(html, /<dd class="tcrn-definition-list__definition">A recorded explanation/);
  assert.doesNotMatch(html, /tcrn-key-value-list/);
});

test("STORY-115 dictionary tables render one category description and require each value explanation", () => {
  const valid = renderToStaticMarkup(
    <DictionaryTable
      category="Storage backend"
      categoryDescription="Choose the storage implementation for this fixture."
      tableLabel="Storage backend values"
      valueColumnLabel="Value"
      descriptionColumnLabel="Description"
      entries={[
        { value: "file", label: "File", description: "Uses one local file." },
        { value: "file-segmented", label: "File segmented", description: "Uses bounded local segments." }
      ]}
    />
  );
  assert.match(valid, /data-dictionary-category="true"/);
  assert.match(valid, /data-dictionary-valid="true"/);
  assert.equal((valid.match(/data-dictionary-category-description="true"/g) ?? []).length, 1);
  assert.equal((valid.match(/data-dictionary-entry="true"/g) ?? []).length, 2);
  assert.match(valid, /data-dictionary-entry-description-present="true"/);

  const invalid = renderToStaticMarkup(
    <DictionaryTable
      category="Backup cadence"
      categoryDescription="Choose when this fixture suggests a snapshot."
      tableLabel="Backup cadence values"
      valueColumnLabel="Value"
      descriptionColumnLabel="Description"
      entries={[
        { value: "gate-close", label: "Gate close", description: "At gate close." },
        { value: "gate-close", label: "Duplicate", description: null }
      ]}
    />
  );
  assert.match(invalid, /data-dictionary-valid="false"/);
  assert.match(invalid, /data-dictionary-duplicate-values="gate-close"/);
  assert.match(invalid, /data-dictionary-entry-description-present="false"/);

  const duplicateContent = renderToStaticMarkup(
    <DictionaryTable
      category="Duplicate content"
      categoryDescription="Review exact repeated reader-facing content."
      tableLabel="Duplicate content values"
      valueColumnLabel="Value"
      descriptionColumnLabel="Description"
      entries={[
        { value: "a", label: "Same label", description: "Same explanation." },
        { value: "b", label: "Same label", description: "Same explanation." }
      ]}
    />
  );
  assert.match(duplicateContent, /data-dictionary-valid="false"/);
  assert.match(duplicateContent, /data-dictionary-duplicate-labels="Same label"/);
  assert.match(duplicateContent, /data-dictionary-duplicate-descriptions="Same explanation\."/);

  const emptyElement = renderToStaticMarkup(
    <DictionaryTable
      category="Category"
      categoryDescription="Shared category explanation"
      tableLabel="Values"
      valueColumnLabel="Value"
      descriptionColumnLabel="Description"
      entries={[{ value: "a", label: "Alpha", description: <span /> }]}
    />
  );
  assert.match(emptyElement, /data-dictionary-valid="false"/);
  assert.match(emptyElement, /data-dictionary-content-certainty="unknown"/);
  assert.match(emptyElement, /data-dictionary-entry-description-present="false"/);

  const categoryReused = renderToStaticMarkup(
    <DictionaryTable
      category="Category"
      categoryDescription="Shared category explanation"
      tableLabel="Values"
      valueColumnLabel="Value"
      descriptionColumnLabel="Description"
      entries={[
        { value: "a", label: "Alpha", description: "Shared category explanation" },
        { value: "b", label: "Beta", description: "Beta-specific explanation" }
      ]}
    />
  );
  assert.match(categoryReused, /data-dictionary-valid="false"/);
  assert.match(categoryReused, /data-dictionary-category-description-reused="true"/);
});

test("table shell records arbitrary column counts for responsive layout", () => {
  const oneColumn = renderToStaticMarkup(
    <TableShell label="Single column fixture" columns={[{ key: "item", label: "Item" }]} rows={[]} emptyState="No rows" />
  );
  assert.match(oneColumn, /aria-label="Single column fixture"/);
  assert.match(oneColumn, /--tcrn-table-column-count:1/);
  assert.match(oneColumn, /--tcrn-table-shell-columns:minmax\(0, 1fr\)/);
  assert.match(oneColumn, /--tcrn-table-shell-min-width:100%/);
  assert.match(oneColumn, /tabindex="0"/);
  assert.match(oneColumn, /role="row" class="tcrn-table-shell__empty-row"/);
  assert.match(oneColumn, /role="cell" aria-colspan="1" class="tcrn-table-shell__empty"/);

  const fourColumns = renderToStaticMarkup(
    <TableShell
      label="Four column fixture"
      columns={[
        { key: "a", label: "A", width: "96px", align: "start" },
        { key: "b", label: "B", width: "minmax(180px, 1.6fr)" },
        { key: "c", label: "C", align: "center" },
        { key: "d", label: "D", width: "1fr", align: "end" }
      ]}
      rows={[{ a: "A1", b: "B1", c: "C1", d: "D1" }]}
    />
  );
  assert.match(fourColumns, /--tcrn-table-column-count:4/);
  assert.match(fourColumns, /--tcrn-table-shell-columns:96px minmax\(180px, 1\.6fr\) minmax\(0, 1fr\) 1fr/);
  assert.match(fourColumns, /--tcrn-table-shell-min-width:100%/);
  assert.match(fourColumns, /data-align="end"/);
  assert.match(fourColumns, /data-label="D"/);
});

test("STORY-117 validates each content scope independently and keeps count meaning explicit", () => {
  const content = {
    scope: "scope-a",
    dataSource: "source-a",
    phase: "content" as const,
    shownCount: 4,
    totalCount: 4,
    hasContent: true
  };
  const empty = {
    scope: "scope-b",
    dataSource: "source-b",
    phase: "empty" as const,
    shownCount: 0,
    totalCount: 0,
    hasContent: false
  };
  assert.equal(validateContentScope(content).valid, true);
  assert.equal(validateContentScope(empty).valid, true);
  assert.equal(validateContentScope({ ...content, dataSource: "", shownCount: 0 }).valid, false);
  assert.equal(validateContentScope({ ...content, totalCount: 3 }).valid, false);
  assert.equal(validateContentScope({ ...empty, phase: "loading", totalCount: 4 }).valid, false);
  assert.equal(validateContentScope({ ...empty, phase: "error", hasContent: true }).valid, false);
  assert.equal(validateContentScope({ ...empty, phase: "loading", staleContent: true, hasContent: true, shownCount: 4, totalCount: 4 }).valid, true);
  assert.equal(validateContentScope({ ...empty, phase: "content", hasContent: true, shownCount: 0 }).valid, false);
});

test("STORY-117 renders content, empty, loading, error, and invalid states from the owning scope", () => {
  const html = renderToStaticMarkup(
    <>
      <ContentScope model={{ scope: "scope-a", dataSource: "source-a", phase: "content", shownCount: 2, totalCount: 4, filtered: true, hasContent: true }}>
        <ul><li>Alpha</li><li>Beta</li></ul>
      </ContentScope>
      <ContentScope
        model={{ scope: "scope-b", dataSource: "source-b", phase: "empty", shownCount: 0, totalCount: 0, hasContent: false }}
        emptyState={<EmptyState title="No items in this scope" action={<button type="button">Add item</button>} />}
      />
      <ContentScope
        model={{ scope: "scope-c", dataSource: "source-c", phase: "loading", shownCount: 0, totalCount: 0, hasContent: false }}
        loadingState={<StateSurface title="Loading scope" />}
      />
      <ContentScope
        model={{ scope: "scope-d", dataSource: "source-d", phase: "error", shownCount: 0, totalCount: 0, hasContent: false }}
        errorState={<ErrorState title="Scope unavailable" />}
      />
      <ContentScope
        model={{ scope: "scope-invalid", dataSource: "source-invalid", phase: "empty", shownCount: 1, totalCount: 1, hasContent: false }}
        invalidState={<ErrorState title="Invalid scope evidence" />}
      />
    </>
  );
  assert.match(html, /data-content-scope="scope-a"[^>]*data-content-valid="true"/);
  assert.match(html, /data-content-count-kind="filtered"/);
  assert.match(html, /Alpha/);
  assert.match(html, /data-content-scope="scope-b"[^>]*data-content-phase="empty"/);
  assert.match(html, /No items in this scope/);
  assert.match(html, /data-content-scope="scope-c"[^>]*data-content-phase="loading"/);
  assert.match(html, /Loading scope/);
  assert.match(html, /data-content-scope="scope-d"[^>]*data-content-phase="error"/);
  assert.match(html, /Scope unavailable/);
  assert.match(html, /data-content-scope="scope-invalid"[^>]*data-content-valid="false"/);
  assert.match(html, /Invalid scope evidence/);
});

function DynamicScopeContent() {
  return <span>Rendered after the scope component runs.</span>;
}

test("STORY-117 rejects definitely empty fragments while distinguishing unknown dynamic output from verified content", () => {
  const emptyFragment = renderToStaticMarkup(
    <ContentScope
      model={{ scope: "empty-fragment", dataSource: "source", phase: "content", shownCount: 1, totalCount: 1, hasContent: true }}
      invalidState={<ErrorState title="Content was not rendered" />}
    >
      <></>
    </ContentScope>
  );
  assert.match(emptyFragment, /data-content-model-valid="true"/);
  assert.match(emptyFragment, /data-content-valid="false"/);
  assert.match(emptyFragment, /data-content-rendered="empty"/);
  assert.match(emptyFragment, /Content was not rendered/);

  const nestedEmpty = renderToStaticMarkup(
    <ContentScope model={{ scope: "nested-empty", dataSource: "source", phase: "content", shownCount: 1, totalCount: 1, hasContent: true }}>
      <div><span /></div>
    </ContentScope>
  );
  assert.match(nestedEmpty, /data-content-valid="false"/);
  assert.match(nestedEmpty, /data-content-rendered="empty"/);

  const accessibleNonText = renderToStaticMarkup(
    <ContentScope model={{ scope: "image-content", dataSource: "source", phase: "content", shownCount: 1, totalCount: 1, hasContent: true }}>
      <img src="fixture.png" alt="A content diagram" />
    </ContentScope>
  );
  assert.match(accessibleNonText, /data-content-valid="true"/);
  assert.match(accessibleNonText, /data-content-rendered="verified"/);

  const dynamic = renderToStaticMarkup(
    <ContentScope model={{ scope: "dynamic-content", dataSource: "source", phase: "content", shownCount: 1, totalCount: 1, hasContent: true }}>
      <DynamicScopeContent />
    </ContentScope>
  );
  assert.match(dynamic, /data-content-model-valid="true"/);
  assert.match(dynamic, /data-content-valid="false"/);
  assert.match(dynamic, /data-content-rendered="unknown"/);
  assert.match(dynamic, /Rendered after the scope component runs/);
});

test("TableToolbar declares its host-wiring contract", () => {
  const html = renderToStaticMarkup(
    <TableToolbar
      label="Demo table tools"
      controlsId="demo-table"
      searchLabel="Search demo rows"
      filterOptions={[{ id: "caveat", label: "With caveats" }]}
      allFilterLabel="All"
      collapseLabel="Collapse table"
      expandLabel="Expand table"
    />
  );
  assert.match(html, /data-table-toolbar="true"/);
  assert.match(html, /data-table-toolbar-target="demo-table"/);
  assert.match(html, /data-table-toolbar-search="true"/);
  assert.match(html, /aria-controls="demo-table"/);
  assert.match(html, /aria-pressed="true"[^>]*data-table-toolbar-filter=""/);
  assert.match(html, /aria-pressed="false"[^>]*data-table-toolbar-filter="caveat"/);
  assert.match(html, /data-table-toolbar-count="\{shown\} \/ \{total\}"/);
  assert.match(html, /data-table-toolbar-collapse="true"/);
  assert.match(html, /data-table-toolbar-collapse-label="collapse"/);
  assert.match(html, /data-table-toolbar-collapse-label="expand"/);
});

test("STORY-092 an interactive card is reachable by keyboard and a plain one is not", () => {
  const interactive = renderToStaticMarkup(<Card interactive>body</Card>);
  const plain = renderToStaticMarkup(<Card>body</Card>);
  assert.match(interactive, /tabindex="0"/);
  assert.doesNotMatch(plain, /tabindex=/, "a non-interactive card must not enter the tab order");
  // The consumer keeps ownership of a supplied tabIndex rather than having it overwritten.
  assert.match(renderToStaticMarkup(<Card interactive tabIndex={-1}>body</Card>), /tabindex="-1"/);
});

test("STORY-092 an avatar without a picture still carries the name, and says it once", () => {
  const withoutImage = renderToStaticMarkup(<Avatar name="Ada Lovelace" />);
  assert.match(withoutImage, /role="img"/);
  assert.match(withoutImage, /aria-label="Ada Lovelace"/);
  assert.match(withoutImage, />AL</, "initials are the fallback, not an empty circle");
  const withImage = renderToStaticMarkup(<Avatar name="Ada Lovelace" src="/a.png" />);
  // The wrapper already announces the name; a non-empty alt would read it twice.
  assert.match(withImage, /alt=""/);
  assert.equal((withImage.match(/Ada Lovelace/g) ?? []).length, 1);
});

test("STORY-092 initials take the first and last word, not the first two", () => {
  // A column of these is scanned, and the middle name is the part nobody uses.
  assert.equal(avatarInitials("Ada Lovelace King"), "AK");
  assert.equal(avatarInitials("Ada"), "A");
  assert.equal(avatarInitials("   "), "");
});

test("STORY-092 an indeterminate progress bar reports no value at all", () => {
  const determinate = renderToStaticMarkup(<Progress label="Upload" value={40} />);
  assert.match(determinate, /role="progressbar"/);
  assert.match(determinate, /aria-valuenow="40"/);
  assert.match(determinate, /aria-valuemax="100"/);
  const indeterminate = renderToStaticMarkup(<Progress label="Upload" />);
  // Rendering 0% for "extent unknown" is a claim, and it is the wrong one.
  assert.doesNotMatch(indeterminate, /aria-valuenow=/);
  assert.match(indeterminate, /role="progressbar"/);
});

test("STORY-092 progress clamps a value outside its range instead of overflowing", () => {
  assert.match(renderToStaticMarkup(<Progress label="x" value={140} />), /aria-valuenow="100"/);
  assert.match(renderToStaticMarkup(<Progress label="x" value={-5} />), /aria-valuenow="0"/);
});

test("STORY-092 the current step is announced, and completion is a separate fact from position", () => {
  const html = renderToStaticMarkup(
    <Stepper
      label="Setup"
      currentId="two"
      steps={[
        { id: "one", label: "Choose", complete: true },
        { id: "two", label: "Confirm" },
        { id: "three", label: "Done" }
      ]}
    />
  );
  assert.match(html, /aria-current="step"/);
  assert.equal((html.match(/aria-current="step"/g) ?? []).length, 1, "exactly one step is current");
  assert.match(html, /data-step-state="complete"/);
  assert.match(html, /data-step-state="upcoming"/);
  // A reader who jumped back leaves a completed step after the current one, so
  // "complete" cannot be derived from position.
  const jumped = renderToStaticMarkup(
    <Stepper label="Setup" currentId="one" steps={[{ id: "one", label: "A" }, { id: "two", label: "B", complete: true }]} />
  );
  assert.match(jumped, /data-step-state="complete"/);
});

/**
 * TCRN-DS-STORY-192: the promoted Stepper is no landmark: an ordered list named by its label, whose
 * completed and upcoming steps say so in hidden text, in the five built-in languages, the shell's when it
 * sits in one; a completed step shows a check, the current and the upcoming steps their number.
 */
test("STORY-192 Stepper is a named ordered list with hidden step states in five languages and a check on completed steps (TCRN-DS-STORY-192)", () => {
  const steps = [
    { id: "details", label: "Details", description: "Contact information", complete: true },
    { id: "documents", label: "Documents" },
    { id: "contract", label: "Contract" },
    { id: "account", label: "Account" }
  ];
  const document = new JSDOM(renderToStaticMarkup(<Stepper label="Account setup" currentId="documents" steps={steps} locale="en" data-testid="setup" />)).window.document;
  const root = document.querySelector(".tcrn-stepper");
  assert.ok(root);
  assert.equal(root.localName, "div", "the root is no nav landmark");
  assert.equal(root.getAttribute("data-testid"), "setup", "other attributes reach the root");
  assert.equal(root.getAttribute("aria-label"), null);
  assert.equal(document.querySelector("nav"), null);
  const list = root.querySelector(":scope > ol.tcrn-stepper__list");
  assert.equal(list?.getAttribute("aria-label"), "Account setup", "the list carries the name");
  const items = [...document.querySelectorAll("li.tcrn-stepper__step")];
  assert.deepEqual(items.map((item) => item.getAttribute("data-step-state")), ["complete", "current", "upcoming", "upcoming"]);
  assert.deepEqual(items.map((item) => item.getAttribute("aria-current")), [null, "step", null, null]);
  // Hidden words after the label; the current step has none, aria-current says it.
  assert.deepEqual(items.map((item) => item.querySelector(".tcrn-stepper__label .tcrn-sr-only")?.textContent ?? null), [", completed", null, ", not started", ", not started"]);
  assert.deepEqual(items.map((item) => item.querySelector(".tcrn-stepper__label")?.textContent), ["Details, completed", "Documents", "Contract, not started", "Account, not started"]);
  // The marker is decorative: a check on a completed step, the number elsewhere.
  for (const item of items) assert.equal(item.querySelector(".tcrn-stepper__marker")?.getAttribute("aria-hidden"), "true");
  assert.equal(items[0].querySelector(".tcrn-stepper__marker svg")?.getAttribute("data-icon-name"), "check");
  assert.deepEqual(items.slice(1).map((item) => item.querySelector(".tcrn-stepper__marker")?.textContent), ["2", "3", "4"]);
  assert.equal(items[0].querySelector(".tcrn-stepper__description")?.textContent, "Contact information");
  // A reader who went back is on a completed step again: it is drawn and announced as current.
  const revisit = new JSDOM(renderToStaticMarkup(<Stepper label="Setup" currentId="details" steps={[...steps.slice(0, 1), { ...steps[1], complete: true }, ...steps.slice(2)]} locale="en" />)).window.document;
  const revisited = [...revisit.querySelectorAll("li")];
  assert.deepEqual(revisited.map((item) => item.getAttribute("data-step-state")), ["current", "complete", "upcoming", "upcoming"]);
  assert.equal(revisited[0].querySelector(".tcrn-sr-only"), null);
  assert.equal(revisited[0].querySelector(".tcrn-stepper__marker")?.textContent, "1");
  assert.ok(revisited[0].classList.contains("tcrn-stepper__step--current") && revisited[0].classList.contains("tcrn-stepper__step--complete"));
  // Five languages, from locale or from the shell the stepper sits in.
  const words: Record<string, [string, string]> = {
    "zh-CN": ["，已完成", "，未开始"], en: [", completed", ", not started"], ja: ["、完了", "、未着手"], ko: [", 완료", ", 시작 전"], fr: [", terminée", ", non commencée"]
  };
  const stateWords = (html: string) => [...new JSDOM(html).window.document.querySelectorAll(".tcrn-stepper .tcrn-sr-only")].map((node) => node.textContent);
  for (const [locale, [complete, upcoming]] of Object.entries(words)) {
    assert.deepEqual(stateWords(renderToStaticMarkup(<Stepper label="Setup" currentId="documents" steps={steps} locale={locale} />)), [complete, upcoming, upcoming], locale);
    const shell = renderToStaticMarkup(
      <ProductShell productName="Onboarding" moduleName="Setup" brandProductId="tms" currentRouteLabel="Setup" pageHeader={{ title: "Setup" }}
        currentLocale={locale} locales={[{ locale, nativeName: locale }]} navGroups={[{ id: "setup", label: "Setup", items: [{ id: "steps", label: "Steps", href: "/steps", selected: true }] }]} menuShortcut={false}>
        <Stepper label="Setup" currentId="documents" steps={steps} />
      </ProductShell>
    );
    assert.deepEqual(stateWords(shell), [complete, upcoming, upcoming], `${locale} shell`);
  }
  // The styles: ink markers, connectors and the stacked arrangement at 720px of its own width.
  for (const rule of [
    /\.tcrn-stepper \{\n  container: tcrn-stepper \/ inline-size;/,
    /\.tcrn-stepper__list \{\n  display: grid;\n  grid-auto-flow: column;\n  grid-auto-columns: minmax\(0, 1fr\);\n  margin: 0;\n  padding: 0;\n  list-style: none;/,
    /\.tcrn-stepper__step--complete \.tcrn-stepper__marker \{\n  background: var\(--tcrn-color-wash\);\n  box-shadow: none;\n  color: var\(--tcrn-color-ink-2\);/,
    /\.tcrn-stepper__step--current \.tcrn-stepper__marker \{\n  background: var\(--tcrn-color-rule\);\n  box-shadow: none;\n  color: var\(--tcrn-color-panel\);/,
    /\.tcrn-stepper__step--complete:not\(:last-child\)::after \{\n  background: var\(--tcrn-color-rule\);/,
    /@container tcrn-stepper \(max-width: 720px\) \{\n  \.tcrn-stepper__list \{\n    grid-auto-flow: row;/
  ]) assert.match(dataDisplayCss, rule);
  // The current rules follow the completed ones, so a revisited step is drawn as current.
  assert.ok(dataDisplayCss.indexOf(".tcrn-stepper__step--current .tcrn-stepper__marker") > dataDisplayCss.indexOf(".tcrn-stepper__step--complete .tcrn-stepper__marker"));
});


test("STORY-092 a tree reports position in the hierarchy, not just indentation", () => {
  const html = renderToStaticMarkup(
    <Tree label="Pages" expandedIds={["a"]} selectedId="a1"
      nodes={[
        { id: "a", label: "A", children: [{ id: "a1", label: "A1" }, { id: "a2", label: "A2" }] },
        { id: "b", label: "B" }
      ]} />
  );
  assert.match(html, /role="tree"/);
  assert.match(html, /role="group"/);
  // Indentation is visual only; these are the facts a reader who cannot see it needs.
  assert.match(html, /aria-level="1"[^>]*aria-setsize="2"[^>]*aria-posinset="1"/);
  assert.match(html, /aria-level="2"/);
  assert.match(html, /aria-expanded="true"/);
  assert.match(html, /aria-selected="true"/);
  // A leaf has no aria-expanded at all: "collapsed" would be a claim about children
  // it does not have.
  assert.equal((html.match(/aria-expanded=/g) ?? []).length, 1);
});

test("STORY-092 a data grid declares its sort in aria-sort, not in an arrow glyph", () => {
  const html = renderToStaticMarkup(
    <DataGrid label="Rows" sortColumnId="name" sortDirection="ascending" onSort={() => {}}
      columns={[{ id: "name", header: "Name", sortable: true }, { id: "note", header: "Note" }]}
      rows={[{ id: "r1", cells: ["a", "b"] }]} />
  );
  assert.match(html, /role="grid"/);
  assert.match(html, /aria-rowcount="2"/);
  assert.match(html, /aria-colcount="2"/);
  assert.match(html, /aria-sort="ascending"/);
  // A non-sortable column carries no aria-sort at all rather than "none", which
  // would announce it as sortable-but-unsorted.
  assert.equal((html.match(/aria-sort=/g) ?? []).length, 1);
  assert.match(html, /role="gridcell"/);
});

const settlementColumns = [
  { id: "no", header: "Number", sortable: true },
  { id: "status", header: "Status" },
  { id: "amount", header: "Amount", sortable: true, align: "end" as const },
];
const settlementRows = [
  { id: "a", cells: ["A-1", "Paid", "1,200.00"] },
  { id: "b", cells: ["A-2", "Open", "300.00"] },
];

test("STORY-189 DataGrid sits in the scrolling frame, aligns its columns and gives a sort button and aria-sort only where a column can sort", () => {
  const html = renderToStaticMarkup(
    <DataGrid label="Settlements" className="product-grid" sortColumnId="amount" sortDirection="descending" onSort={() => {}}
      columns={settlementColumns} rows={settlementRows} />
  );
  // The frame owns the scrolling; the table keeps role grid, the name, the DOM counts and the caller's class.
  assert.match(html, /^<div class="tcrn-data-grid" data-data-grid="true"><table /);
  assert.doesNotMatch(html, /data-scrollable/, "a server render has no measured frame");
  assert.match(html, /<table role="grid" aria-label="Settlements" aria-rowcount="3" aria-colcount="3" class="tcrn-data-grid__table product-grid">/);
  assert.equal((html.match(/<button type="button" class="tcrn-data-grid__sort"/g) ?? []).length, 2);
  assert.equal((html.match(/aria-sort="none"/g) ?? []).length, 1);
  assert.equal((html.match(/aria-sort="descending"/g) ?? []).length, 1);
  assert.equal((html.match(/aria-sort=/g) ?? []).length, 2, "the plain Status column carries no aria-sort");
  // The sorted column shows its direction; the unsorted sortable one keeps an ascending arrow for hover and focus.
  assert.match(html, /aria-sort="descending" data-align="end"|data-align="end" aria-sort="descending"/);
  assert.match(html, /<th role="columnheader" scope="col" data-align="end" aria-sort="descending"><button[^>]*><span class="tcrn-data-grid__header-label">Amount<\/span><svg[^>]*data-icon-name="chevron-down"/);
  assert.match(html, /<th role="columnheader" scope="col" aria-sort="none"><button[^>]*><span class="tcrn-data-grid__header-label">Number<\/span><svg[^>]*data-icon-name="chevron-up"/);
  assert.equal((html.match(/data-align="end"/g) ?? []).length, 3, "the header and both cells of the amount column");
  // One Tab stop for the whole grid: the first body cell; the headers are -1 until the arrows reach them.
  assert.equal((html.match(/tabindex="0"/g) ?? []).length, 1);
  assert.match(html, /<td role="gridcell" tabindex="0">A-1<\/td>/);
  assert.match(html, /<th role="columnheader" scope="col" tabindex="-1">Status<\/th>/);
  // The status message is empty until the order changes.
  assert.match(html, /<span class="tcrn-live-region" role="status"><\/span><\/div>$/);
});

test("STORY-189 a sortable column without onSort is a plain header, and a grid without rows keeps its headers above one empty row", () => {
  const plain = renderToStaticMarkup(<DataGrid label="Settlements" columns={settlementColumns} rows={settlementRows} sortColumnId="no" sortDirection="ascending" />);
  assert.doesNotMatch(plain, /aria-sort=|tcrn-data-grid__sort/);

  const empty = renderToStaticMarkup(<DataGrid label="Settlements" locale="en" columns={settlementColumns} rows={[]} onSort={() => {}} />);
  assert.match(empty, /aria-rowcount="2" aria-colcount="3"/);
  assert.match(empty, /<tr role="row" class="tcrn-data-grid__empty-row"><td role="gridcell" colSpan="3" class="tcrn-data-grid__empty" tabindex="-1"><div class="tcrn-data-grid__empty-content"><section[^>]*data-state-surface-kind="empty"[^>]*><h4[^>]*>No data<\/h4><\/section><\/div><\/td><\/tr>/);
  // With no rows the Tab stop is the first header, here its sort button.
  assert.equal((empty.match(/tabindex="0"/g) ?? []).length, 1);
  assert.match(empty, /<button type="button" class="tcrn-data-grid__sort" tabindex="0"><span class="tcrn-data-grid__header-label">Number</);

  const defaults = { "zh-CN": "暂无数据", en: "No data", ja: "データがありません", ko: "데이터가 없습니다", fr: "Aucune donnée" } as const;
  for (const [locale, text] of Object.entries(defaults)) {
    assert.ok(renderToStaticMarkup(<DataGrid label="Settlements" locale={locale} columns={settlementColumns} rows={[]} />).includes(`>${text}</h4>`), locale);
  }
  const custom = renderToStaticMarkup(<DataGrid label="Settlements" columns={settlementColumns} rows={[]}
    emptyState={<EmptyState headingLevel={4} title="No settlements match" description="Clear the filters and try again." />} />);
  assert.match(custom, /<h4[^>]*>No settlements match<\/h4>/);
  assert.doesNotMatch(custom, /暂无数据|No data/);
});

test("STORY-189 dataDisplayCss styles the grid from tokens: frame, sort arrows, cell focus, the empty row and the fixed first column", () => {
  const start = dataDisplayCss.indexOf(".tcrn-data-grid {");
  const end = dataDisplayCss.indexOf(".tcrn-table-toolbar {");
  assert.ok(start > 0 && end > start);
  const grid = dataDisplayCss.slice(start, end);
  assert.match(grid, /\.tcrn-data-grid \{[^}]*border: 1px solid var\(--tcrn-color-line-2\);[^}]*border-radius: var\(--tcrn-radius-panel\);/);
  assert.match(grid, /th\[aria-sort="none"\] \.tcrn-data-grid__sort-icon \{\s*visibility: hidden;/);
  assert.match(grid, /:is\(td, th\)\[tabindex\]:focus-visible \{[^}]*box-shadow: inset 0 0 0 var\(--tcrn-space-0h\) var\(--tcrn-color-acc\);/);
  assert.match(grid, /\.tcrn-data-grid\[data-scrollable="true"\] \.tcrn-data-grid__table :is\(th, td\):first-child:not\(\.tcrn-data-grid__empty\) \{[^}]*position: sticky;/);
  assert.match(grid, /\.tcrn-data-grid__empty-content \{[^}]*position: sticky;/);
  for (const name of ["tcrn-data-grid__header-label", "tcrn-data-grid__sort-icon", "tcrn-data-grid__empty-row", "tcrn-data-grid__empty-content"]) assert.ok(grid.includes(`.${name}`), name);
  assert.doesNotMatch(grid, /#[0-9a-f]{3,8}\b|rgba?\(/i, "colours come from tokens");
});

test("STORY-160 STORY-161 STORY-162 Avatar short sizes, TableShell selection, TableToolbar bulk actions, RawPayloadBox, and dataDisplayCss", () => {
  const smAvatar = renderToStaticMarkup(<Avatar name="Ada Lovelace" size="sm" />);
  assert.match(smAvatar, /class="tcrn-avatar tcrn-avatar--sm"/);
  assert.match(smAvatar, /data-avatar-size="sm"/);

  const selectableTable = renderToStaticMarkup(
    <TableShell
      label="Selectable table"
      selectableRows
      selectedRowIds={["r1"]}
      columns={[{ key: "name", label: "Name" }]}
      rows={[{ id: "r1", name: "First" }, { id: "r2", name: "Second" }]}
    />
  );
  assert.match(selectableTable, /class="tcrn-checkbox tcrn-table-shell__checkbox"/);
  assert.match(selectableTable, /aria-checked="mixed"/);
  assert.match(selectableTable, /data-selected="true"/);

  const toolbarBulk = renderToStaticMarkup(
    <TableToolbar
      label="Bulk tools"
      controlsId="tbl"
      searchLabel="Search"
      selectedCount={2}
      bulkActions={<button type="button">Archive</button>}
      onClearSelection={() => {}}
    />
  );
  assert.match(toolbarBulk, /data-table-toolbar-bulk="true"/);
  assert.match(toolbarBulk, /data-selected-count="2"/);
  assert.match(toolbarBulk, /2 selected/);
  assert.match(toolbarBulk, /Archive/);
  assert.match(toolbarBulk, /tcrn-table-toolbar__clear-selection/);

  const raw = renderToStaticMarkup(
    <RawPayloadBox
      label="Webhook body"
      payload={'{"token":"very_long_unbroken_string_without_spaces"}\nline2'}
      maxHeight="240px"
      copyable
    />
  );
  assert.match(raw, /data-raw-payload="true"/);
  assert.match(raw, /class="tcrn-raw-payload__pre"/);
  assert.match(raw, /max-height:240px/);
  assert.match(raw, /tcrn-button/);

  assert.doesNotMatch(dataDisplayCss, /`/);
  assert.doesNotMatch(dataDisplayCss, /\.tcrn-surface/);
  assert.doesNotMatch(dataDisplayCss, /\.tcrn-divider/);
  assert.match(dataDisplayCss, /--tcrn-color-av-bg/);
  assert.match(dataDisplayCss, /--tcrn-color-av-ink/);
  assert.match(dataDisplayCss, /--tcrn-type-family-mono/);
});
