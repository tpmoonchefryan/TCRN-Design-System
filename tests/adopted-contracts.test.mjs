import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import test from "node:test";
import { chromium } from "@playwright/test";
import { build } from "esbuild";

const translations = {
  "zh-CN": ["隐藏", "不会截短或缩小", "上一页", "不播报", "焦点", "溢出"],
  ja: ["表示されません", "縮小もされない", "前へ", "読み上げられない", "フォーカス", "はみ出し"],
  ko: ["숨겨집니다", "축소되지", "이전", "읽히지", "초점", "넘칠"],
  fr: ["disparaît", "ne rétrécit", "précédent", "annoncé", "focus", "déborder"],
};

test("adopted contracts carry local decisions, behavior and sizing without consulting another page", async t => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  for (const [locale, terms] of Object.entries(translations)) {
    const html = readFileSync(`apps/storybook/storybook-static/${locale}/api.html`, "utf8");
    const rows = await page.evaluate(source => {
      const doc = new DOMParser().parseFromString(source, "text/html");
      return Object.fromEntries([...doc.querySelectorAll("[data-adopted-api]")].map(section => {
        const text = selector => section.querySelector(selector)?.textContent.trim();
        const list = key => text(`[data-api-section="${key}"] ul`);
        return [section.dataset.adoptedApi, {
          purpose: text("[data-api-guidance] > :first-child"),
          use: list("use"), avoid: list("avoid"), behavior: list("behavior"),
          layout: text("[data-api-layout]"),
        }];
      }));
    }, html);
    assert.equal(Object.keys(rows).length, 62);
    for (const [name, fields] of Object.entries(rows)) {
      const language = { "zh-CN": /\p{Script=Han}/u, ja: /[ぁ-んァ-ン]/, ko: /[가-힣]/, fr: /[a-z]{3}/ }[locale];
      for (const [key, text] of Object.entries(fields)) {
        assert.ok(text && language.test(text), `${locale} ${name} ${key}: ${text}`);
      }
    }
    const samples = [rows.StatCard.behavior, rows.StatCard.layout, rows.Pagination.behavior,
      rows.SettingsLayout.behavior, rows.CollectibleStage.behavior, rows.EditorialArticle.behavior];
    for (const [i, text] of samples.entries()) {
      assert.ok(text.includes(terms[i]), `${locale}: missing ${terms[i]} in ${text}`);
    }
    assert.match(rows.StatCard.behavior, /note.*0/);
    assert.match(rows.Pagination.behavior, /shown ≥ total/);
    assert.match(rows.SettingsLayout.behavior, /contentLabel.*div/);
    assert.match(rows.CollectibleStage.behavior, /Esc/);
    assert.match(rows.EditorialArticle.behavior, /h3/);
  }
});

test("retained pagination, settings, stage and article limits match browser behavior", async t => {
  const { outputFiles } = await build({
    stdin: {
      resolveDir: process.cwd(), loader: "tsx",
      contents: `
        import { createRoot } from "react-dom/client";
        import { Pagination, SettingsLayout, EditorialArticle, CollectibleStage, StatCard,
          tcrnComponentCss } from "./packages/ui-react/dist/approved.js";
        import { tcrnTokenCss } from "./packages/ui-tokens/dist/index.js";
        const paging = { total: 20, prevHref: "?before=10", label: "Results", locale: "en" };
        createRoot(document.getElementById("app")).render(<div data-tcrn-root data-tcrn-theme="light">
          <style>{tcrnTokenCss + tcrnComponentCss}</style>
          <div id="middle"><Pagination {...paging} shown={10} /></div>
          <div id="last"><Pagination {...paging} shown={20} /></div>
          <SettingsLayout navigationLabel="Sections" contentLabel="Preferences" navigation="Account">
            <h2>Account</h2>
          </SettingsLayout>
          <div style={{ width: 300 }}>
            <EditorialArticle title="Terms"><p id="url">{"https://example.org/" + "w".repeat(256)}</p></EditorialArticle>
            <div id="zero"><StatCard label="Count" value="One" note={0}/></div>
            <div id="text"><StatCard label="Count" value="One" note="0"/></div>
          </div>
          <button id="outside">Outside</button>
          <CollectibleStage presentation="fullscreen" title="Collection"><button id="inside">Card</button></CollectibleStage>
        </div>);
      `,
    },
    bundle: true, write: false, jsx: "automatic", define: { "process.env.NODE_ENV": '"production"' },
  });
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  await page.setContent('<div id="app"></div>');
  await page.addScriptTag({ content: outputFiles[0].text });
  await page.waitForSelector("#inside");
  assert.equal(await page.locator("#middle a").count(), 1);
  assert.equal(await page.locator("#last").innerHTML(), "");
  const content = page.locator("[data-settings-content]");
  assert.equal(await content.getAttribute("aria-label"), "Preferences");
  assert.equal(await content.evaluate(el => el.tagName), "DIV");
  assert.equal(await content.getAttribute("role"), null);
  assert.equal(await content.getByRole("heading").innerText(), "Account");
  assert.ok(await page.locator("#url").evaluate(el => el.scrollWidth > el.clientWidth));
  assert.doesNotMatch(await page.locator("#zero").textContent(), /0/);
  assert.match(await page.locator("#text").textContent(), /0/);
  assert.equal(await page.getByRole("dialog").count(), 0);
  await page.focus("#inside");
  await page.keyboard.press("Escape");
  assert.ok(await page.locator("#inside").isVisible());
  await page.keyboard.press("Shift+Tab");
  assert.equal(await page.evaluate(() => document.activeElement.id), "outside");
});

// Run against the published bytes after packing by setting TCRN_RULES_ARCHIVE.
test("formal and adopted rules use the same default reader language", async t => {
  const archive = process.env.TCRN_RULES_ARCHIVE;
  const site = archive ? "apps/storybook/distribution-static" : "apps/storybook/storybook-static";
  const read = path => JSON.parse(archive
    ? execFileSync("tar", ["-xOzf", archive, path], { encoding: "utf8" })
    : readFileSync(site + "/" + path, "utf8"));
  const { version } = JSON.parse(readFileSync("package.json", "utf8"));
  const index = read("ai/" + version + "/index.json");
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  const sections = await page.evaluate(html => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    return Object.fromEntries([...doc.querySelectorAll('[id^="api-"]')].map(el => {
      const text = selector => el.querySelector(selector)?.textContent.trim();
      const list = key => [...el.querySelectorAll('[data-api-section="' + key + '"] li')].map(li => li.textContent.trim());
      return [el.id.slice(4), {
        formal: text("[data-api-formal]"),
        guidance: {
          purpose: text("[data-api-guidance] > :first-child"),
          use: list("use"), avoid: list("avoid"), behavior: list("behavior"),
        },
        layout: text("[data-api-layout]"),
      }];
    }));
  }, readFileSync(site + "/zh-CN/api.html", "utf8"));
  const counts = { component: 0, "adopted-component": 0 };
  for (const { kind, path } of index.rules) {
    if (!Object.hasOwn(counts, kind)) continue;
    counts[kind]++;
    const { content } = read(path);
    const row = sections[content.name];
    assert.ok(row, path);
    if (kind === "component") {
      assert.equal(content.normativeText.trim(), row.formal, path);
    } else {
      assert.deepEqual(content.guidance, row.guidance, path);
      assert.equal(content.layout.constraint, row.layout, path);
    }
  }
  assert.deepEqual(counts, { component: 28, "adopted-component": 62 });
});

// The portal and its rules can agree while both omit states. Check an independent
// contract in the first use item, without counting examples or fallback prose.
test("governance consumers enumerate the ten accepted states in each locale and shard", async t => {
  const expected = [
    "ready", "local_only", "fixture_only", "external_proof_needed", "proof_required",
    "review_required", "blocked", "unavailable", "not_claimed", "not_configured",
  ];
  const names = ["StatusBadge", "RecordTable", "StagePipeline", "EnvironmentBanner"];
  const check = (text, where) => {
    const words = new Set(text.match(/[a-z_]+/g));
    assert.deepEqual(expected.filter(state => !words.has(state)), [], where);
    assert.ok(!words.has("unknown"), where);
  };
  const archive = process.env.TCRN_RULES_ARCHIVE;
  const site = archive ? "apps/storybook/distribution-static" : "apps/storybook/storybook-static";
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage();
  for (const locale of ["zh-CN", "en", "ja", "ko", "fr"]) {
    const html = readFileSync(`${site}/${locale}/api.html`, "utf8");
    const values = await page.evaluate(({ html, names }) => {
      const doc = new DOMParser().parseFromString(html, "text/html");
      return names.map(name => doc.querySelector(`#api-${name} [data-api-section="use"] li`).textContent);
    }, { html, names });
    names.forEach((name, i) => check(values[i], `${locale} ${name}`));
  }
  const { version } = JSON.parse(readFileSync("package.json", "utf8"));
  for (const name of names) {
    const path = `ai/${version}/component/${name}.json`;
    const bytes = archive ? execFileSync("tar", ["-xOzf", archive, path]) : readFileSync(`${site}/${path}`);
    check(JSON.parse(bytes).content.guidance.use[0], path);
  }
});
