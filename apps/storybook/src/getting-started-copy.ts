import type { DocsLocale } from "./approved-source.js";

// {name} marks an inline value that the page supplies: a link, a command or a release fact.
type GettingStartedCopy = {
  intro: string;
  packages: Record<"tokens" | "react" | "copy" | "tools", string>;
  registry: string;
  agentsTitle: string;
  agents: string;
  factsTitle: string;
  factsIntro: string;
  factsPublished: string;
  factsReleasedRules: string;
  factsOtherRules: string;
  factsUnreleased: string;
  factsLatest: string;
  factsNewer: string;
  factsNone: string;
  factsFiles: string;
  factsElsewhere: string;
  dirty: string;
  beforeTitle: string;
  beforeChecker: string;
  procedure: string;
  beforeTools: string;
  downloadTitle: string;
  downloadSetup: string;
  downloadFiles: string;
  releases: string;
  downloadVerify: string;
  rulesTitle: string;
  rules: string;
  rulesKeep: string;
  installTitle: string;
  installNpm: string;
  installPnpm: string;
  installCommit: string;
  exampleTitle: string;
  exampleTool: string;
  exampleMain: string;
  exampleHtml: string;
  exampleRun: string;
  exampleBuild: string;
  examplePnpm: string;
  checkTitle: string;
  checkIdentity: string;
  checkDeclare: string;
  checkRun: string;
  checkResult: string;
};

export const gettingStartedCopy = {
  "zh-CN": {
    intro: "TCRN Design System 为 TCRN 产品提供设计令牌与字体、React 组件和界面文案，也提供 AI 代理写代码前要读的规则，以及按这些规则检查项目的检查器。",
    packages: {
      tokens: "以 CSS 自定义属性提供的设计令牌，浅色、夜间与季节主题，以及字体",
      react: "适用于 React 18.3 和 19 的组件；视觉组件从 {approved} 导入",
      copy: "五种内置语言的显示状态文案和语言解析工具",
      tools: "{check} 命令",
    },
    registry: "这些包是每个 GitHub Release 附带的归档，不在 npm 注册表上，所以 {npm} 会失败。",
    agentsTitle: "给 AI 代理",
    agents: "从 {llms} 开始：它用命令列出本页的步骤，并给出当前的发布事实。规则的索引是 {index}。先读 {global}，再读任务所用组件和模式要求（required）的规则；{optional} 链接是延伸阅读。",
    factsTitle: "发布事实",
    factsIntro: "每个版本在读回它的 GitHub Release 之后记录；版本是否已发布，以 Git 标签和 Release 为准。",
    factsPublished: "版本 {version} 已发布：{release}，发布时间 {date}。标签 {tag} 指向提交 {commit}。",
    factsReleasedRules: "本站提供的 AI 规则就是 {tag} 发布的规则。",
    factsOtherRules: "本站构建自提交 {commit}，AI 规则与 {tag} 发布的不同，所以本站的 {path} 不是已发布的规则集。",
    factsUnreleased: "本站构建自版本 {version} 的提交 {commit}；这个版本没有发布记录，所以不是已发布的版本。",
    factsLatest: "最新已发布版本：{version}，{release}，发布时间 {date}。标签 {tag} 指向提交 {commit}。",
    factsNewer: "已有更新的版本记录：{release}。",
    factsNone: "还没有已记录的发布。",
    factsFiles: "发布文件的 SHA-256",
    factsElsewhere: "已发布站点的发布事实见 {llms}。",
    dirty: "（含未提交的改动）",
    beforeTitle: "开始之前",
    beforeChecker: "以下步骤需要 4.2.0 之后版本的 {check}。4.2.0 的检查器只接受精确写成 4.2.0 的版本声明；要安装 4.2.0，请按它的 {procedure}操作。",
    procedure: "pnpm overrides 安装办法",
    beforeTools: "需要 Node 22 或更高版本、npm 或 pnpm，以及 React 18.3 或 19。请在项目根目录的同一个终端里执行命令：后面的步骤沿用变量 {version} 和 {vendor}。",
    downloadTitle: "1. 下载并校验",
    downloadSetup: "把 {version} 设为要安装的版本，并新建它的目录。目录必须是新的；请把它随项目保留，新的检出和 CI 都从这里安装。",
    downloadFiles: "从这个版本的 {releases} 下载下面七个文件到该目录。上面的发布事实列出了最新版本各文件的链接。",
    releases: "GitHub Release",
    downloadVerify: "然后校验；没有 {sha256sum} 时改用 {shasum}。",
    rulesTitle: "2. 留存 AI 规则",
    rules: "{archive} 是这个版本的 AI 规则，已和其他文件一起校验。把它解开到同一目录，得到与本站相同的 {ai} 目录结构：",
    rulesKeep: "本站只提供当前版本的规则，所以固定在某个版本的项目要留存这份副本：它在 vendor 目录里，随项目一起提交。副本丢失时，对同一版本重新执行第 1、2 步，从该版本的 {releases} 取回同样的文件。",
    installTitle: "3. 安装",
    installNpm: "用 npm 时，一条命令装上四个归档：",
    installPnpm: "用 pnpm 时，先让 {react} 的两个内部依赖指向归档：在 {pkg} 旁边的 {workspace} 中加入下面的 overrides，把 {placeholder} 换成你的版本。然后添加四个归档：",
    installCommit: "提交 {pkg}、锁文件、用 pnpm 时的 {workspace} 和 vendor 目录；{npmci} 或 {pnpmci} 会据此重新安装。",
    exampleTitle: "4. 最小示例",
    exampleTool: "示例用 esbuild 构建；任何能解析包的 exports 和 CSS 导入的打包工具都可以。先安装它：",
    exampleMain: "新建 {file}：",
    exampleHtml: "新建 {file}：",
    exampleRun: "构建并启动本地服务，然后打开它显示的地址（默认是 {url}）。页面会用 TCRN 的字体和样式显示一个标题、一段文字和一个按钮。",
    exampleBuild: "去掉 {servedir} 时，同一条命令只把文件写到 {public}，不启动服务；esbuild 的服务也会在标准输入关闭时停止。",
    examplePnpm: "用 pnpm 时，改用 {pnpmAdd} 和 {pnpmExec}；其中 {allowBuild} 允许 esbuild 运行安装脚本，pnpm 11 默认会拒绝它。",
    checkTitle: "5. 检查",
    checkIdentity: "把发行清单里的 {identity} 对象复制到 {declaration}。这条命令会打印它：",
    checkDeclare: "声明页面用到的组件和模式、源码目录和发行清单：",
    checkRun: "然后运行已安装的检查器：",
    checkResult: "没有发现问题时它以 0 退出；否则会列出问题，例如未登记的令牌，或与发行清单不一致的归档。改正后再运行一次。它按发布核对你的源码和已安装的包；类型、浏览器中的行为和无障碍需要另行检查。",
  },
  "en": {
    intro: "TCRN Design System gives TCRN products their design tokens and fonts, React components and interface copy, together with the rules that AI agents read before writing code and a checker that verifies a project against those rules.",
    packages: {
      tokens: "design tokens as CSS custom properties, the light, dark and seasonal themes, and the fonts",
      react: "components for React 18.3 and 19; import visual components from {approved}",
      copy: "display-state labels and locale helpers for the five built-in languages",
      tools: "the {check} command",
    },
    registry: "The packages are archives attached to each GitHub Release. They are not on the npm registry, so {npm} fails.",
    agentsTitle: "For AI agents",
    agents: "Start with {llms}: it lists the steps of this page as commands and states the current release facts. The rules are indexed at {index}. Read {global}, then the rules that the components and patterns of your task require; {optional} links are further reading.",
    factsTitle: "Release facts",
    factsIntro: "Each release is recorded after its GitHub Release has been read back; the Git tag and the Release establish publication.",
    factsPublished: "Version {version} is published: {release}, on {date}. Tag {tag} points to commit {commit}.",
    factsReleasedRules: "This site carries the AI rules released in {tag}.",
    factsOtherRules: "This site was built from commit {commit}, and its AI rules differ from those released in {tag}, so {path} on this site is not the released rule set.",
    factsUnreleased: "This site was built from version {version} at commit {commit}. That version has no release record, so it is not a published release.",
    factsLatest: "Latest published release: {version}, {release}, on {date}. Tag {tag} points to commit {commit}.",
    factsNewer: "A newer release is recorded: {release}.",
    factsNone: "No published release is recorded.",
    factsFiles: "SHA-256 of the release files",
    factsElsewhere: "The release facts of the published site are in {llms}.",
    dirty: " (with uncommitted changes)",
    beforeTitle: "Before you start",
    beforeChecker: "These steps need the {check} of a release after 4.2.0. The 4.2.0 checker accepts only exact 4.2.0 declarations; to install 4.2.0, follow its {procedure}.",
    procedure: "pnpm override procedure",
    beforeTools: "You need Node 22 or later, npm or pnpm, and React 18.3 or 19. Run the commands from the project root in one shell: later steps reuse the {version} and {vendor} variables.",
    downloadTitle: "1. Download and verify",
    downloadSetup: "Set {version} to the release you install and create its directory. The directory must be new; keep it with the project, because fresh checkouts and CI install from it.",
    downloadFiles: "Download these seven files of that version's {releases} into the directory. The release facts above link the files of the latest release.",
    releases: "GitHub Release",
    downloadVerify: "Then verify them; use {shasum} where {sha256sum} is missing.",
    rulesTitle: "2. Keep the AI rules",
    rules: "{archive}, verified with the other files, holds the release's AI rules. Unpack it into the same directory to get the {ai} layout of this site:",
    rulesKeep: "This site serves only the rules of its current release, so a project pinned to a version keeps this copy: it is in the vendor directory, which you commit with the project. If the copy is lost, run steps 1 and 2 again for the same version to get the same files back from its {releases}.",
    installTitle: "3. Install",
    installNpm: "With npm, install the four archives in one command:",
    installPnpm: "With pnpm, first point the two internal dependencies of {react} at the archives: add these overrides to {workspace} beside {pkg}, with your version in place of {placeholder}. Then add the four archives:",
    installCommit: "Commit {pkg}, the lock file, {workspace} if you use pnpm, and the vendor directory; {npmci} and {pnpmci} reinstall from them.",
    exampleTitle: "4. Minimal example",
    exampleTool: "The example is built with esbuild; any bundler that resolves package exports and CSS imports works. Install it:",
    exampleMain: "Create {file}:",
    exampleHtml: "Create {file}:",
    exampleRun: "Build and serve it, then open the address it prints ({url} by default). The page shows a heading, a paragraph and a button in the TCRN fonts and styles.",
    exampleBuild: "Without {servedir}, the same command only writes the files to {public}; esbuild also stops serving when its standard input closes.",
    examplePnpm: "With pnpm, use {pnpmAdd} and {pnpmExec} instead; {allowBuild} approves the install script of esbuild, which pnpm 11 refuses by default.",
    checkTitle: "5. Check",
    checkIdentity: "Copy the {identity} object of the release manifest into {declaration}. This prints it:",
    checkDeclare: "Declare the components and patterns the page uses, the source roots and the release manifest:",
    checkRun: "Then run the installed checker:",
    checkResult: "It exits 0 when it reports no findings. Otherwise it lists them, for example an unregistered token or an archive that differs from the release manifest; fix them and run it again. It checks your sources and the installed packages against the release; types, browser behavior and accessibility need their own checks.",
  },
  "ja": {
    intro: "TCRN Design System は、TCRN の製品にデザイントークンとフォント、React コンポーネント、画面の文言を提供します。あわせて、AI エージェントがコードを書く前に読むルールと、プロジェクトをそのルールに照らして確認するチェッカーも提供します。",
    packages: {
      tokens: "CSS カスタムプロパティのデザイントークン、ライト・ナイト・季節のテーマ、フォント",
      react: "React 18.3 と 19 向けのコンポーネント。表示用のコンポーネントは {approved} から読み込みます",
      copy: "5 つの組み込み言語の表示状態ラベルと言語解決のヘルパー",
      tools: "{check} コマンド",
    },
    registry: "パッケージは各 GitHub Release に添付されたアーカイブです。npm レジストリにはないため、{npm} は失敗します。",
    agentsTitle: "AI エージェント向け",
    agents: "{llms} から始めてください。このページの手順をコマンドで示し、現在のリリース情報を記載しています。ルールの索引は {index} です。まず {global} を読み、次にタスクで使うコンポーネントとパターンが必要とする（required）ルールを読みます。{optional} のリンクは参考資料です。",
    factsTitle: "リリース情報",
    factsIntro: "各リリースは GitHub Release を読み戻したあとで記録されます。公開を確定するのは Git タグと Release です。",
    factsPublished: "バージョン {version} は公開済みです：{release}、{date} 公開。タグ {tag} はコミット {commit} を指しています。",
    factsReleasedRules: "このサイトの AI ルールは {tag} で公開されたものです。",
    factsOtherRules: "このサイトはコミット {commit} からビルドされており、AI ルールが {tag} で公開されたものと異なります。このサイトの {path} は公開済みのルールセットではありません。",
    factsUnreleased: "このサイトはバージョン {version} のコミット {commit} からビルドされています。このバージョンにはリリース記録がないため、公開済みのリリースではありません。",
    factsLatest: "最新の公開リリース：{version}、{release}、{date} 公開。タグ {tag} はコミット {commit} を指しています。",
    factsNewer: "より新しいリリースが記録されています：{release}。",
    factsNone: "記録された公開リリースはありません。",
    factsFiles: "リリースファイルの SHA-256",
    factsElsewhere: "公開サイトのリリース情報は {llms} にあります。",
    dirty: "（未コミットの変更あり）",
    beforeTitle: "始める前に",
    beforeChecker: "この手順には 4.2.0 より後のリリースの {check} が必要です。4.2.0 のチェッカーは 4.2.0 を正確に指定した宣言しか受け付けません。4.2.0 をインストールする場合は、その {procedure}に従ってください。",
    procedure: "pnpm overrides による手順",
    beforeTools: "Node 22 以降、npm または pnpm、React 18.3 または 19 が必要です。コマンドはプロジェクトのルートで、同じシェルで実行してください。後の手順で変数 {version} と {vendor} を使います。",
    downloadTitle: "1. ダウンロードと検証",
    downloadSetup: "{version} にインストールするリリースを設定し、そのディレクトリを作成します。ディレクトリは新規である必要があります。新しいチェックアウトや CI はここからインストールするので、プロジェクトと一緒に保管してください。",
    downloadFiles: "そのバージョンの {releases} から、次の 7 つのファイルをディレクトリにダウンロードします。上のリリース情報に、最新リリースの各ファイルへのリンクがあります。",
    releases: "GitHub Release",
    downloadVerify: "次に検証します。{sha256sum} がない環境では {shasum} を使います。",
    rulesTitle: "2. AI ルールを保管する",
    rules: "{archive} はこのリリースの AI ルールで、ほかのファイルと一緒に検証済みです。同じディレクトリに展開すると、このサイトと同じ {ai} の構成になります：",
    rulesKeep: "このサイトは現在のリリースのルールしか配信しないため、特定のバージョンに固定するプロジェクトはこのコピーを保管してください。コピーは vendor ディレクトリにあり、プロジェクトと一緒にコミットします。失った場合は、同じバージョンで手順 1 と 2 をもう一度実行すると、そのバージョンの {releases} から同じファイルを取り戻せます。",
    installTitle: "3. インストール",
    installNpm: "npm では、4 つのアーカイブを 1 つのコマンドでインストールします：",
    installPnpm: "pnpm では、まず {react} の 2 つの内部依存関係をアーカイブに向けます。{pkg} と同じ場所の {workspace} に次の overrides を追加し、{placeholder} をバージョンに置き換えます。そのうえで 4 つのアーカイブを追加します：",
    installCommit: "{pkg}、ロックファイル、pnpm の場合は {workspace}、そして vendor ディレクトリをコミットします。{npmci} や {pnpmci} はそこから再インストールします。",
    exampleTitle: "4. 最小の例",
    exampleTool: "この例は esbuild でビルドします。パッケージの exports と CSS の読み込みを解決できるバンドラーであれば、どれでも使えます。まずインストールします：",
    exampleMain: "{file} を作成します：",
    exampleHtml: "{file} を作成します：",
    exampleRun: "ビルドしてローカルサーバーを起動し、表示されたアドレス（既定は {url}）を開きます。見出し、段落、ボタンが TCRN のフォントとスタイルで表示されます。",
    exampleBuild: "{servedir} を外すと、同じコマンドはファイルを {public} に書き出すだけで、サーバーは起動しません。また、esbuild のサーバーは標準入力が閉じると停止します。",
    examplePnpm: "pnpm では代わりに {pnpmAdd} と {pnpmExec} を使います。{allowBuild} は esbuild のインストールスクリプトを許可します。pnpm 11 は既定でこれを拒否します。",
    checkTitle: "5. チェック",
    checkIdentity: "リリースマニフェストの {identity} オブジェクトを {declaration} にコピーします。次のコマンドで表示できます：",
    checkDeclare: "ページで使うコンポーネントとパターン、ソースのルート、リリースマニフェストを宣言します：",
    checkRun: "続いて、インストールしたチェッカーを実行します：",
    checkResult: "指摘がなければ終了コード 0 で終わります。指摘がある場合は、未登録のトークンやリリースマニフェストと異なるアーカイブなどを一覧表示します。修正してから再実行してください。チェッカーはソースとインストール済みのパッケージをリリースと照合します。型、ブラウザーでの動作、アクセシビリティは別途確認が必要です。",
  },
  "ko": {
    intro: "TCRN Design System은 TCRN 제품에 디자인 토큰과 글꼴, React 컴포넌트, 화면 문구를 제공합니다. 또한 AI 에이전트가 코드를 쓰기 전에 읽는 규칙과, 프로젝트를 그 규칙에 맞춰 확인하는 검사 도구를 함께 제공합니다.",
    packages: {
      tokens: "CSS 사용자 지정 속성으로 된 디자인 토큰, 라이트·나이트·시즌 테마와 글꼴",
      react: "React 18.3 및 19용 컴포넌트. 시각 컴포넌트는 {approved}에서 가져옵니다",
      copy: "다섯 가지 기본 언어의 표시 상태 문구와 언어 결정 도우미",
      tools: "{check} 명령",
    },
    registry: "패키지는 각 GitHub Release에 첨부된 아카이브입니다. npm 레지스트리에는 없으므로 {npm} 명령은 실패합니다.",
    agentsTitle: "AI 에이전트용",
    agents: "{llms}에서 시작하세요. 이 페이지의 단계를 명령으로 보여 주고 현재 릴리스 정보를 담고 있습니다. 규칙 색인은 {index}에 있습니다. 먼저 {global} 규칙을 읽고, 작업에 쓰는 컴포넌트와 패턴이 요구하는(required) 규칙을 읽으세요. {optional} 링크는 참고 자료입니다.",
    factsTitle: "릴리스 정보",
    factsIntro: "각 릴리스는 GitHub Release를 다시 읽어 확인한 뒤 기록됩니다. 게시를 확정하는 것은 Git 태그와 Release입니다.",
    factsPublished: "버전 {version} 게시: {release}, {date}. 태그 {tag}의 커밋: {commit}.",
    factsReleasedRules: "이 사이트의 AI 규칙은 {tag}에서 게시된 규칙과 같습니다.",
    factsOtherRules: "이 사이트는 커밋 {commit}에서 빌드되었으며 AI 규칙이 {tag}에서 게시된 규칙과 다릅니다. 따라서 이 사이트의 {path} 경로는 게시된 규칙 세트가 아닙니다.",
    factsUnreleased: "이 사이트는 버전 {version}의 커밋 {commit}에서 빌드되었습니다. 이 버전에는 릴리스 기록이 없으므로 게시된 릴리스가 아닙니다.",
    factsLatest: "최신 게시 릴리스: {version}, {release}, {date}. 태그 {tag}의 커밋: {commit}.",
    factsNewer: "더 새로운 릴리스가 기록되어 있습니다: {release}.",
    factsNone: "기록된 게시 릴리스가 없습니다.",
    factsFiles: "릴리스 파일의 SHA-256",
    factsElsewhere: "게시된 사이트의 릴리스 정보는 {llms}에 있습니다.",
    dirty: " (커밋되지 않은 변경 포함)",
    beforeTitle: "시작하기 전에",
    beforeChecker: "이 단계에는 4.2.0 이후 릴리스의 {check} 도구가 필요합니다. 4.2.0 검사 도구는 정확히 4.2.0으로 적은 선언만 받습니다. 4.2.0을 설치하려면 그 {procedure}를 따르세요.",
    procedure: "pnpm overrides 설치 절차",
    beforeTools: "Node 22 이상, npm 또는 pnpm, React 18.3 또는 19가 필요합니다. 명령은 프로젝트 루트에서 같은 셸로 실행하세요. 이후 단계에서 {version}, {vendor} 변수를 다시 사용합니다.",
    downloadTitle: "1. 다운로드 및 검증",
    downloadSetup: "{version} 변수를 설치할 릴리스로 정하고 그 디렉터리를 만듭니다. 디렉터리는 새로 만들어야 합니다. 새 체크아웃과 CI가 여기서 설치하므로 프로젝트와 함께 보관하세요.",
    downloadFiles: "해당 버전의 {releases}에서 아래 일곱 파일을 디렉터리에 내려받습니다. 위 릴리스 정보에 최신 릴리스의 각 파일 링크가 있습니다.",
    releases: "GitHub Release",
    downloadVerify: "그런 다음 검증합니다. {sha256sum} 명령이 없으면 {shasum} 명령을 사용하세요.",
    rulesTitle: "2. AI 규칙 보관",
    rules: "{archive} 파일은 이 릴리스의 AI 규칙이며 다른 파일과 함께 검증되었습니다. 같은 디렉터리에 풀면 이 사이트와 같은 {ai} 구조가 됩니다:",
    rulesKeep: "이 사이트는 현재 릴리스의 규칙만 제공하므로, 특정 버전에 고정한 프로젝트는 이 사본을 보관해야 합니다. 사본은 vendor 디렉터리에 있으며 프로젝트와 함께 커밋합니다. 사본을 잃어버렸다면 같은 버전으로 1단계와 2단계를 다시 실행해 그 버전의 {releases}에서 같은 파일을 다시 받으세요.",
    installTitle: "3. 설치",
    installNpm: "npm에서는 네 아카이브를 한 명령으로 설치합니다:",
    installPnpm: "pnpm에서는 먼저 {react}의 두 내부 의존성이 아카이브를 가리키도록 합니다. {pkg} 옆의 {workspace} 파일에 아래 overrides를 추가하고 {placeholder} 자리에 버전을 넣습니다. 그런 다음 네 아카이브를 추가합니다:",
    installCommit: "{pkg}, 잠금 파일, pnpm을 쓰는 경우 {workspace} 파일, 그리고 vendor 디렉터리를 커밋하세요. {npmci} 또는 {pnpmci} 명령이 이를 바탕으로 다시 설치합니다.",
    exampleTitle: "4. 최소 예제",
    exampleTool: "예제는 esbuild로 빌드합니다. 패키지 exports와 CSS 가져오기를 해석하는 번들러라면 무엇이든 쓸 수 있습니다. 먼저 설치합니다:",
    exampleMain: "{file} 파일을 만듭니다:",
    exampleHtml: "{file} 파일을 만듭니다:",
    exampleRun: "빌드하고 로컬 서버를 실행한 뒤 출력된 주소(기본값 {url})를 엽니다. 제목, 문단, 버튼이 TCRN 글꼴과 스타일로 표시됩니다.",
    exampleBuild: "{servedir} 옵션을 빼면 같은 명령이 서버를 띄우지 않고 파일만 {public}에 씁니다. esbuild 서버는 표준 입력이 닫혀도 멈춥니다.",
    examplePnpm: "pnpm에서는 대신 {pnpmAdd} 명령과 {pnpmExec} 명령을 사용하세요. {allowBuild} 옵션은 esbuild의 설치 스크립트를 허용하며, pnpm 11은 기본적으로 이를 거부합니다.",
    checkTitle: "5. 검사",
    checkIdentity: "릴리스 매니페스트의 {identity} 객체를 {declaration} 파일에 복사합니다. 다음 명령으로 출력할 수 있습니다:",
    checkDeclare: "페이지가 쓰는 컴포넌트와 패턴, 소스 루트, 릴리스 매니페스트를 선언합니다:",
    checkRun: "그런 다음 설치된 검사 도구를 실행합니다:",
    checkResult: "발견 사항이 없으면 종료 코드 0으로 끝납니다. 있으면 등록되지 않은 토큰이나 릴리스 매니페스트와 다른 아카이브 같은 발견 사항을 나열하니, 고친 뒤 다시 실행하세요. 검사 도구는 소스와 설치된 패키지를 릴리스와 대조합니다. 타입, 브라우저 동작, 접근성은 따로 확인해야 합니다.",
  },
  "fr": {
    intro: "TCRN Design System fournit aux produits TCRN leurs tokens de design et leurs polices, leurs composants React et leurs textes d’interface, ainsi que les règles que les agents d’IA lisent avant d’écrire du code et un outil qui vérifie un projet au regard de ces règles.",
    packages: {
      tokens: "les tokens de design en propriétés personnalisées CSS, les thèmes clair, nuit et saisonnier, et les polices",
      react: "les composants pour React 18.3 et 19 ; importez les composants visuels depuis {approved}",
      copy: "les libellés d’état et les utilitaires de langue pour les cinq langues intégrées",
      tools: "la commande {check}",
    },
    registry: "Les paquets sont des archives jointes à chaque GitHub Release. Ils ne sont pas sur le registre npm : {npm} échoue.",
    agentsTitle: "Pour les agents d’IA",
    agents: "Commencez par {llms} : il donne les étapes de cette page sous forme de commandes et indique les informations de publication actuelles. Les règles sont indexées dans {index}. Lisez {global}, puis les règles requises (required) par les composants et les modèles de votre tâche ; les liens {optional} sont des lectures complémentaires.",
    factsTitle: "Informations de publication",
    factsIntro: "Chaque version est enregistrée après la relecture de sa GitHub Release ; la balise Git et la Release établissent la publication.",
    factsPublished: "La version {version} est publiée : {release}, le {date}. La balise {tag} pointe vers le commit {commit}.",
    factsReleasedRules: "Ce site sert les règles d’IA publiées dans {tag}.",
    factsOtherRules: "Ce site a été construit à partir du commit {commit} et ses règles d’IA diffèrent de celles publiées dans {tag} : {path} sur ce site n’est pas l’ensemble de règles publié.",
    factsUnreleased: "Ce site a été construit à partir de la version {version}, au commit {commit}. Cette version n’a pas d’enregistrement de publication : ce n’est pas une version publiée.",
    factsLatest: "Dernière version publiée : {version}, {release}, le {date}. La balise {tag} pointe vers le commit {commit}.",
    factsNewer: "Une version plus récente est enregistrée : {release}.",
    factsNone: "Aucune version publiée n’est enregistrée.",
    factsFiles: "SHA-256 des fichiers de la version",
    factsElsewhere: "Les informations de publication du site publié figurent dans {llms}.",
    dirty: " (avec des modifications non validées)",
    beforeTitle: "Avant de commencer",
    beforeChecker: "Ces étapes nécessitent le {check} d’une version postérieure à 4.2.0. L’outil de 4.2.0 n’accepte que des déclarations exactes en 4.2.0 ; pour installer 4.2.0, suivez sa {procedure}.",
    procedure: "procédure avec les overrides pnpm",
    beforeTools: "Il faut Node 22 ou ultérieur, npm ou pnpm, et React 18.3 ou 19. Lancez les commandes depuis la racine du projet, dans un même shell : les étapes suivantes réutilisent les variables {version} et {vendor}.",
    downloadTitle: "1. Télécharger et vérifier",
    downloadSetup: "Donnez à {version} la version à installer et créez son répertoire. Le répertoire doit être nouveau ; conservez-le avec le projet, car les nouvelles copies de travail et la CI installent depuis lui.",
    downloadFiles: "Téléchargez dans ce répertoire les sept fichiers suivants de la {releases} de cette version. Les informations de publication ci-dessus renvoient vers les fichiers de la dernière version.",
    releases: "GitHub Release",
    downloadVerify: "Vérifiez-les ensuite ; utilisez {shasum} si {sha256sum} est absent.",
    rulesTitle: "2. Conserver les règles d’IA",
    rules: "{archive}, vérifié avec les autres fichiers, contient les règles d’IA de la version. Décompressez-le dans le même répertoire pour obtenir l’arborescence {ai} de ce site :",
    rulesKeep: "Ce site ne sert que les règles de sa version actuelle : un projet épinglé à une version conserve donc cette copie. Elle se trouve dans le répertoire vendor, que vous validez avec le projet. Si elle est perdue, relancez les étapes 1 et 2 pour la même version afin de récupérer les mêmes fichiers depuis sa {releases}.",
    installTitle: "3. Installer",
    installNpm: "Avec npm, installez les quatre archives en une seule commande :",
    installPnpm: "Avec pnpm, faites d’abord pointer les deux dépendances internes de {react} vers les archives : ajoutez ces overrides à {workspace}, à côté de {pkg}, en remplaçant {placeholder} par votre version. Ajoutez ensuite les quatre archives :",
    installCommit: "Validez {pkg}, le fichier de verrouillage, {workspace} si vous utilisez pnpm, et le répertoire vendor ; {npmci} et {pnpmci} réinstallent à partir d’eux.",
    exampleTitle: "4. Exemple minimal",
    exampleTool: "L’exemple est construit avec esbuild ; tout bundler qui résout les exports des paquets et les imports CSS convient. Installez-le :",
    exampleMain: "Créez {file} :",
    exampleHtml: "Créez {file} :",
    exampleRun: "Construisez-le et servez-le, puis ouvrez l’adresse affichée ({url} par défaut). La page affiche un titre, un paragraphe et un bouton avec les polices et les styles TCRN.",
    exampleBuild: "Sans {servedir}, la même commande écrit seulement les fichiers dans {public} ; esbuild arrête aussi de servir quand son entrée standard se ferme.",
    examplePnpm: "Avec pnpm, utilisez plutôt {pnpmAdd} et {pnpmExec} ; {allowBuild} autorise le script d’installation d’esbuild, que pnpm 11 refuse par défaut.",
    checkTitle: "5. Vérifier",
    checkIdentity: "Copiez l’objet {identity} du manifeste de version dans {declaration}. Cette commande l’affiche :",
    checkDeclare: "Déclarez les composants et les modèles utilisés par la page, les racines des sources et le manifeste de version :",
    checkRun: "Lancez ensuite l’outil installé :",
    checkResult: "Il se termine avec le code 0 lorsqu’il ne signale rien. Sinon, il liste ses constats, par exemple un token non enregistré ou une archive différente du manifeste de version ; corrigez-les et relancez-le. Il confronte vos sources et les paquets installés à la version ; les types, le comportement dans le navigateur et l’accessibilité demandent leurs propres vérifications.",
  },
} as const satisfies Record<DocsLocale, GettingStartedCopy>;
