import { Fragment, type ReactNode } from "react";
import { Heading, Text } from "@tcrn/ui-react/approved";
import type { DocsLocale } from "./approved-source.js";
import { gettingStartedCopy } from "./getting-started-copy.js";

// The GitHub Releases of this repository carry the archives. The page uses it in links
// only; reader-facing text names a Release by its tag, never by the repository path.
export const releaseRepository = "https://github.com/tpmoonchefryan/TCRN-Design-System";
export const docsSite = "https://design.tcrn-platform.com";
// The 4.2.0 checker accepts only exact declarations; its own procedure installs 4.2.0.
export const procedure420 = `${releaseRepository}/blob/v4.2.0/docs/releases/4.0.0/public-distribution.md#four-archives-and-verified-download-installation`;

/** The steps of docs/releases/install.md, shared by this page and /llms.txt. */
export const installCode = {
  download: String.raw`version=<version>
release_base="${releaseRepository}/releases/download/v$version"
vendor="vendor/tcrn-ds/$version"
mkdir -p vendor/tcrn-ds
mkdir "$vendor"
for file in SHA256SUMS release-manifest.json "tcrn-ui-tokens-$version.tgz" "tcrn-ui-copy-state-$version.tgz" \
  "tcrn-ui-react-$version.tgz" "tcrn-ds-consumer-tools-$version.tgz"; do
  curl --fail --location "$release_base/$file" -o "$vendor/$file"
done
(cd "$vendor" && sha256sum -c SHA256SUMS)`,
  // The page downloads through links, so it shows the download block without the loop.
  setup: String.raw`version=<version>
vendor="vendor/tcrn-ds/$version"
mkdir -p vendor/tcrn-ds
mkdir "$vendor"`,
  verify: String.raw`(cd "$vendor" && sha256sum -c SHA256SUMS)`,
  files: ["SHA256SUMS", "release-manifest.json", "tcrn-ui-tokens-<version>.tgz", "tcrn-ui-copy-state-<version>.tgz", "tcrn-ui-react-<version>.tgz", "tcrn-ds-consumer-tools-<version>.tgz"],
  rules: String.raw`site=${docsSite}
curl --fail --location --create-dirs "$site/ai/$version/index.json" -o "$vendor/ai/$version/index.json"
node -e 'const index = require(process.argv[1]); for (const entry of [index.sourceManifest, ...index.rules]) console.log(entry.path)' \
  "./$vendor/ai/$version/index.json" | while read -r file; do
  curl --fail --location --create-dirs "$site/$file" -o "$vendor/$file"
done`,
  npm: String.raw`npm install --save-exact "./$vendor/tcrn-ui-tokens-$version.tgz" "./$vendor/tcrn-ui-copy-state-$version.tgz" \
  "./$vendor/tcrn-ui-react-$version.tgz" "./$vendor/tcrn-ds-consumer-tools-$version.tgz" react react-dom`,
  pnpmOverrides: `overrides:
  '@tcrn/ui-tokens@<version>': file:./vendor/tcrn-ds/<version>/tcrn-ui-tokens-<version>.tgz
  '@tcrn/ui-copy-state@<version>': file:./vendor/tcrn-ds/<version>/tcrn-ui-copy-state-<version>.tgz`,
  pnpm: String.raw`pnpm add --save-exact "./$vendor/tcrn-ui-tokens-$version.tgz" "./$vendor/tcrn-ui-copy-state-$version.tgz" \
  "./$vendor/tcrn-ui-react-$version.tgz" "./$vendor/tcrn-ds-consumer-tools-$version.tgz" react react-dom`,
  identity: `node -p 'JSON.stringify(require(process.argv[1]).identity, null, 2)' "./$vendor/release-manifest.json"`,
  declaration: `{
  "schemaVersion": "tcrn.consumer-contract.v1",
  "identity": "<the identity object printed above>",
  "components": ["Button", "Heading", "Text"],
  "patterns": [],
  "sourceRoots": ["src"],
  "releaseManifest": "vendor/tcrn-ds/<version>/release-manifest.json"
}`,
  check: `./node_modules/.bin/tcrn-ds-check --project . --index "$vendor/ai/$version/index.json" --declaration .tcrn-ds.json`,
  exampleTool: "npm install --save-dev esbuild",
  exampleMain: `import "@tcrn/ui-tokens/tokens.css";
import "@tcrn/ui-tokens/fonts.css";
import "@tcrn/ui-react/styles.css";
import { createRoot } from "react-dom/client";
import { Button, Heading, Text } from "@tcrn/ui-react/approved";

function App() {
  return (
    <main data-tcrn-root data-tcrn-theme="light">
      <Heading>Customers</Heading>
      <Text>Review the customers who joined this week.</Text>
      <Button type="button">Refresh</Button>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<App />);`,
  exampleHtml: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>TCRN Design System example</title>
    <link rel="stylesheet" href="/main.css">
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/main.js"></script>
  </body>
</html>`,
  exampleRun: "npx esbuild src/main.tsx --bundle --jsx=automatic --loader:.woff2=file --outdir=public --servedir=public",
  examplePnpmAdd: "pnpm add --save-dev --allow-build=esbuild esbuild",
  examplePnpmExec: "pnpm exec esbuild",
  exampleUrl: "http://127.0.0.1:8000",
} as const;

export interface ReleaseFile { file: string; bytes: number; sha256: string }
/** A docs/releases/<version>/release-facts.json record without its AI identity. */
export interface ReleaseRecord {
  version: string;
  tag: string;
  commit: string;
  release: { url: string; publishedAt: string };
  releaseManifest: ReleaseFile;
  checksums: ReleaseFile;
  archives: readonly ReleaseFile[];
}
/** The release facts of a build, read from the release records when the site is built. */
export interface ReleaseStatus {
  build: { version: string; commit: string; dirty: boolean };
  /** The record of the build's version, when that version is published. */
  current: ReleaseRecord | null;
  /** The newest record. */
  latest: ReleaseRecord | null;
  /** Whether the build carries the AI identity recorded for its version. */
  releasedRules: boolean;
}

/** Fill the {name} marks of a copy string with inline values. */
function rich(template: string, values: Record<string, ReactNode>): ReactNode[] {
  return template.split(/\{(\w+)\}/).map((piece, index) => {
    if (index % 2 === 0) return <Fragment key={index}>{piece}</Fragment>;
    if (!Object.hasOwn(values, piece)) throw new Error(`Getting started copy has no value for {${piece}}`);
    return <Fragment key={index}>{values[piece]}</Fragment>;
  });
}

const code = (text: string) => <code className="tcrn-doc-code" translate="no">{text}</code>;
const link = (href: string, text: ReactNode) => <a className="tcrn-link" href={href}>{text}</a>;
const block = (text: string, name: string) => <pre className="tcrn-doc-code" translate="no" data-getting-started-code={name}>{text}</pre>;
const downloadUrl = (record: ReleaseRecord, file: string) => `${record.release.url.replace("/releases/tag/", "/releases/download/")}/${file}`;

function ReleaseFacts({ locale, releases }: { locale: DocsLocale; releases?: ReleaseStatus }) {
  const c = gettingStartedCopy[locale];
  if (!releases) return <Text>{rich(c.factsElsewhere, { llms: link("/llms.txt", "/llms.txt") })}</Text>;
  const { build, current, latest, releasedRules } = releases;
  const buildCommit = <>{code(build.commit)}{build.dirty && c.dirty}</>;
  const facts = (record: ReleaseRecord) => ({
    version: record.version,
    release: link(record.release.url, `GitHub Release ${record.tag}`),
    date: <time dateTime={record.release.publishedAt}>{record.release.publishedAt.replace("T", " ").replace("Z", " UTC")}</time>,
    tag: code(record.tag),
    commit: code(record.commit),
  });
  const shown = current ?? latest;
  return (
    <>
      <Text>{c.factsIntro}</Text>
      {current ? (
        <>
          <Text tone="strong" data-release-status="published">{rich(c.factsPublished, facts(current))}</Text>
          <Text data-release-rules={releasedRules ? "released" : "other"}>
            {releasedRules
              ? rich(c.factsReleasedRules, { tag: code(current.tag) })
              : rich(c.factsOtherRules, { commit: buildCommit, tag: code(current.tag), path: code(`/ai/${current.version}/`) })}
          </Text>
          {latest && latest.version !== current.version && (
            <Text>{rich(c.factsNewer, { release: link(latest.release.url, `GitHub Release ${latest.tag}`) })}</Text>
          )}
        </>
      ) : (
        <>
          <Text tone="strong" data-release-status="unreleased">{rich(c.factsUnreleased, { version: build.version, commit: buildCommit })}</Text>
          <Text>{latest ? rich(c.factsLatest, facts(latest)) : c.factsNone}</Text>
        </>
      )}
      {shown && (
        <>
          <Text tone="strong">{c.factsFiles}</Text>
          <ul data-release-files={shown.version}>
            {[shown.releaseManifest, shown.checksums, ...shown.archives].map(file => (
              <li key={file.file}>{link(downloadUrl(shown, file.file), file.file)} {code(file.sha256)}</li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

export function GettingStarted({ locale, releases }: { locale: DocsLocale; releases?: ReleaseStatus }) {
  const c = gettingStartedCopy[locale];
  const steps = [
    {
      id: "download", title: c.downloadTitle, body: <>
        <Text>{rich(c.downloadSetup, { version: code("version") })}</Text>
        {block(installCode.setup, "setup")}
        <Text>{rich(c.downloadFiles, { releases: link(`${releaseRepository}/releases`, c.releases) })}</Text>
        <ul>{installCode.files.map(file => <li key={file}>{code(file)}</li>)}</ul>
        <Text>{rich(c.downloadVerify, { shasum: code("shasum -a 256 -c SHA256SUMS"), sha256sum: code("sha256sum") })}</Text>
        {block(installCode.verify, "verify")}
      </>,
    },
    {
      id: "rules", title: c.rulesTitle, body: <>
        <Text>{rich(c.rules, { ai: code("ai/") })}</Text>
        {block(installCode.rules, "rules")}
      </>,
    },
    {
      id: "install", title: c.installTitle, body: <>
        <Text>{c.installNpm}</Text>
        {block(installCode.npm, "npm")}
        <Text>{rich(c.installPnpm, { react: code("@tcrn/ui-react"), workspace: code("pnpm-workspace.yaml"), pkg: code("package.json"), placeholder: code("<version>") })}</Text>
        {block(installCode.pnpmOverrides, "pnpm-overrides")}
        {block(installCode.pnpm, "pnpm")}
        <Text>{rich(c.installCommit, { pkg: code("package.json"), workspace: code("pnpm-workspace.yaml"), npmci: code("npm ci"), pnpmci: code("pnpm install --frozen-lockfile") })}</Text>
      </>,
    },
    {
      id: "example", title: c.exampleTitle, body: <>
        <Text>{c.exampleTool}</Text>
        {block(installCode.exampleTool, "example-tool")}
        <Text>{rich(c.exampleMain, { file: code("src/main.tsx") })}</Text>
        {block(installCode.exampleMain, "example-main")}
        <Text>{rich(c.exampleHtml, { file: code("public/index.html") })}</Text>
        {block(installCode.exampleHtml, "example-html")}
        <Text>{rich(c.exampleRun, { url: code(installCode.exampleUrl) })}</Text>
        {block(installCode.exampleRun, "example-run")}
        <Text>{rich(c.exampleBuild, { servedir: code("--servedir=public"), public: code("public/") })}</Text>
        <Text>{rich(c.examplePnpm, { pnpmAdd: code(installCode.examplePnpmAdd), pnpmExec: code(installCode.examplePnpmExec), allowBuild: code("--allow-build=esbuild") })}</Text>
      </>,
    },
    {
      id: "check", title: c.checkTitle, body: <>
        <Text>{rich(c.checkIdentity, { identity: code("identity"), declaration: code(".tcrn-ds.json") })}</Text>
        {block(installCode.identity, "identity")}
        <Text>{c.checkDeclare}</Text>
        {block(installCode.declaration, "declaration")}
        <Text>{c.checkRun}</Text>
        {block(installCode.check, "check")}
        <Text>{c.checkResult}</Text>
      </>,
    },
  ];
  return (
    <>
      <section className="tcrn-doc-section" data-getting-started="overview">
        <Text size="reading">{c.intro}</Text>
        <ul>
          <li>{code("@tcrn/ui-tokens")} · {c.packages.tokens}</li>
          <li>{code("@tcrn/ui-react")} · {rich(c.packages.react, { approved: code("@tcrn/ui-react/approved") })}</li>
          <li>{code("@tcrn/ui-copy-state")} · {c.packages.copy}</li>
          <li>{code("@tcrn/ds-consumer-tools")} · {rich(c.packages.tools, { check: code("tcrn-ds-check") })}</li>
        </ul>
        <Text>{rich(c.registry, { npm: code("npm install @tcrn/ui-react") })}</Text>
      </section>
      <section className="tcrn-doc-section" data-getting-started="agents">
        <Heading level={2} visualLevel={3}>{c.agentsTitle}</Heading>
        <Text>{rich(c.agents, { llms: link("/llms.txt", "/llms.txt"), index: link("/ai/index.json", "/ai/index.json"), global: code("global"), optional: code("optional") })}</Text>
      </section>
      <section className="tcrn-doc-section" data-getting-started="facts">
        <Heading level={2} visualLevel={3}>{c.factsTitle}</Heading>
        <ReleaseFacts locale={locale} releases={releases} />
      </section>
      <section className="tcrn-doc-section" data-getting-started="before">
        <Heading level={2} visualLevel={3}>{c.beforeTitle}</Heading>
        <Text>{rich(c.beforeChecker, { check: code("tcrn-ds-check"), procedure: link(procedure420, c.procedure) })}</Text>
        <Text>{rich(c.beforeTools, { version: code("version"), vendor: code("vendor") })}</Text>
      </section>
      {steps.map(step => (
        <section className="tcrn-doc-section" data-getting-started={step.id} key={step.id}>
          <Heading level={2} visualLevel={3}>{step.title}</Heading>
          {step.body}
        </section>
      ))}
    </>
  );
}
