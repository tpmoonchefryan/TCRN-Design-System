import { useId, useState } from "react";
import {
  BottomTabBar, Button, CollapsibleRegion, Divider, FilterBar, FilterChip, Heading, Icon, NumberedPagination, Pagination, SegmentedNav,
  Select, SettingsLayout, SplitView, Surface, Switch, Text,
} from "@tcrn/ui-react/approved";
import type { DocsLocale } from "../approved-source.js";
import { docsCopy } from "../locales.js";
import type { ComponentFamily } from "./types.js";

/**
 * Adopted layout and navigation components. Each member takes the same template
 * fields as a formal component (see ComponentTemplate): summary, props, guidance,
 * layout, usage, states and render. A field left out stays listed in the shard's
 * template.missing and is not shown on the portal contract page.
 *
 * The renders below are the members' state stories and the portal's interactive
 * examples. SettingsLayout and SplitView measure their own container, and the
 * portal shares a row of example cells between a member's states, so each of the
 * two has one state that shows the wide arrangement and, in a 390px frame, the
 * narrow one.
 */
export const layoutNavigation = {
  id: "layout-navigation",
  group: "Layout and navigation",
  source: "apps/storybook/src/families/layout-navigation.tsx",
  specimen: "apps/storybook/src/voxward-batch3.stories.tsx",
  required: ["pattern/batch3-components-and-shell"],
  optional: ["pattern/seasonal-halloween-theme"],
  adopted: {
    Surface: {
      summary: {
        "zh-CN": "页面中一个区段的凸起面板，可带标题行与区段动作，子元素纵向排列。列表中的条目或整块可点的面板用 Card。",
        en: "A raised panel for one section of a page, with an optional heading row and actions; children stack in a column. Use Card for an item in a list or a panel that is one click target.",
        ja: "ページの一区画をまとめる浮き上がったパネルで、見出し行と操作を任意で置き、子要素は縦に並びます。一覧の項目や全体が1つのクリック対象のパネルには Card を使います。",
        ko: "페이지의 한 구역을 묶는 떠 있는 패널로, 제목 행과 동작을 선택적으로 두며 자식은 세로로 쌓입니다. 목록의 항목이나 전체가 하나의 클릭 대상인 패널에는 Card를 씁니다.",
        fr: "Un panneau en relief pour une section de page, avec une ligne de titre et des actions facultatives ; les enfants s’empilent en colonne. Pour un élément de liste ou un panneau cliquable d’un bloc, utiliser Card.",
      },
      props: ["heading", "actions", "children", "section attributes (aria-labelledby, aria-label, id)"],
      guidance: {
        purpose: "Group one section of a page on a raised panel, with an optional heading row and section actions.",
        use: [
          "A section of a settings, detail or overview page that needs its own panel.",
          "A section heading with one or two actions that apply to the whole section, such as Export or Invite.",
        ],
        avoid: [
          "An item in a list or grid, or a panel that is a single click target: use Card, which renders an article and has an interactive mode.",
          "Separating groups inside one panel: use Divider, or the gap Surface already puts between its children.",
        ],
        behavior: [
          "Renders a section element. It becomes a named region only when you pass aria-labelledby or aria-label; the heading is not linked to it for you.",
          "The header row is rendered only when heading or actions is given. Actions keep their content width at the end of the row and wrap below the heading when the surface is narrow.",
          "Children stack in a column with a token gap inside token padding; Surface sets no width or height of its own.",
        ],
      },
      layout: { sizing: "fill", constraint: "Fills the inline size its parent gives it, with token padding and a token gap between children; height follows content. The header row wraps the actions below the heading when the surface is narrow.", implementation: "layout.css.ts" },
      usage: {
        imports: ["Heading", "Button", "Text"],
        element: '<Surface heading={<Heading level={3}>Members</Heading>} actions={<Button variant="secondary" size="sm">Invite</Button>}><Text>The project has 12 members and 3 pending invitations.</Text></Surface>',
      },
      states: ["default", "actions", "no-header"],
      render: ({ state, locale }) => <SurfaceExample state={state} locale={locale} />,
    },
    Divider: {
      summary: {
        "zh-CN": "同一列中两组内容之间的 1px 横线。自身没有外边距，间距由父级的 gap 决定；只有横向形式。",
        en: "A 1px horizontal rule between two groups in one column. It has no margin, so the parent's gap sets the spacing; there is no vertical form.",
        ja: "同じ列の2つのまとまりの間に引く 1px の横線です。余白を持たないため間隔は親の gap で決まり、縦向きの形はありません。",
        ko: "같은 열의 두 묶음 사이에 긋는 1px 가로선입니다. 자체 여백이 없어 간격은 부모의 gap이 정하며 세로 형태는 없습니다.",
        fr: "Un filet horizontal de 1px entre deux groupes d’une même colonne. Sans marge propre, l’espacement vient du gap du parent ; il n’existe pas de version verticale.",
      },
      props: ["hr attributes (aria-hidden, className)"],
      guidance: {
        purpose: "Separate two groups of content in the same column with a 1px horizontal rule.",
        use: ["Between two groups inside a Surface, a dialog body or a page column, when the gap alone does not show where one group ends."],
        avoid: [
          "Separating items in a row: Divider is horizontal only.",
          "Lines between table rows: TableShell draws its own.",
          "Spacing alone: use the parent's gap.",
        ],
        behavior: [
          "Renders an hr, which screen readers announce as a separator; add aria-hidden when the line is decoration only.",
          "It has no margin: the parent's gap sets the space above and below it.",
          "It always takes the full inline size of its parent and has no vertical form, so it does not fit between items in a row.",
        ],
      },
      layout: { sizing: "fill", constraint: "Spans the full inline size of its parent at 1px, with no margin; the parent's gap sets the space around it. Horizontal only.", implementation: "layout.css.ts" },
      usage: {
        imports: ["Text"],
        element: "<Text>Seats are billed on the first day of each month.</Text>",
        after: ["<Divider />", "<Text>Deleted items can be restored for 30 days.</Text>"],
      },
      states: ["default"],
      render: ({ locale }) => <DividerExample locale={locale} />,
    },
    SettingsLayout: {
      summary: {
        "zh-CN": "设置页布局：220px 的本地导航与一份完整表单并排，最宽 1040px 并居中。自身宽度不超过 720px 时，导航堆叠到表单上方。",
        en: "Settings page layout: a 220px local navigation beside one complete form, at most 1040px wide and centred. At its own width of 720px or less the navigation stacks above the form.",
        ja: "設定ページのレイアウトです。220px のローカルナビと1つの完全なフォームを並べ、最大 1040px で中央に置きます。自身の幅が 720px 以下になると、ナビはフォームの上に積まれます。",
        ko: "설정 페이지 레이아웃입니다. 220px 로컬 탐색과 하나의 완전한 양식을 나란히 두며 최대 1040px로 가운데 정렬합니다. 자체 너비가 720px 이하이면 탐색이 양식 위로 쌓입니다.",
        fr: "Mise en page des réglages : une navigation locale de 220px à côté d’un formulaire complet, 1040px au plus et centrée. Quand sa propre largeur est de 720px ou moins, la navigation passe au-dessus du formulaire.",
      },
      props: ["navigation", "navigationLabel", "hostSwitcher", "contentLabel", "children", "div attributes"],
      guidance: {
        purpose: "Lay out a settings page: compact local navigation beside one complete settings form.",
        use: [
          "Settings with several sections that a reader moves between.",
          "Settings of one selected host, such as a workspace or an environment, chosen in the hostSwitcher row above the form.",
        ],
        avoid: [
          "A settings page with a single short form: stack Surface sections without the navigation column.",
          "Editing two hosts side by side: the layout shows one host's complete form at a time.",
          "A list beside the detail of its selected item: use SplitView.",
          "Navigation across the product: use ProductShell.",
        ],
        behavior: [
          "At most 1040px wide and centred in its parent.",
          "A 220px navigation column sits beside the content column. When the layout itself is 720px wide or narrower, the navigation stacks above the content; the layout measures its own width, not the viewport.",
          "navigation renders inside an aside named by navigationLabel. The layout keeps no selection: mark the current section on your own navigation items, for example a quiet Button with aria-pressed as in the example.",
          "contentLabel goes on the content column, a div with no landmark role, so screen readers may not announce it; start the form with a visible heading.",
          "hostSwitcher, when given, renders as a row above the form that wraps on a narrow column. children render in one form column with a token gap.",
        ],
      },
      layout: { sizing: "fill", constraint: "At most 1040px wide, centred in its parent. A 220px navigation column beside a fluid content column; at a layout width of 720px or less they stack, navigation first. The layout measures its own width, not the viewport.", implementation: "layout.css.ts" },
      usage: {
        imports: ["Button", "Surface", "Heading", "Switch"],
        element: '<SettingsLayout navigationLabel="Settings sections" contentLabel="Notification settings" navigation={<><Button variant="quiet" size="sm">Members</Button><Button variant="quiet" size="sm" aria-pressed>Notifications</Button></>}><Surface heading={<Heading level={3}>Notifications</Heading>}><Switch label="Email notifications" description="Applies immediately" /></Surface></SettingsLayout>',
      },
      states: ["default"],
      render: ({ locale }) => <SettingsLayoutExample locale={locale} />,
    },
    SplitView: {
      summary: {
        "zh-CN": "列表与所选条目的详情并排、等高。容器宽度不超过 720px 时上下堆叠：detailPopulated 为 false 时隐藏详情，为 true 时详情排在前面。",
        en: "A list beside the detail of its selected item, at equal height. At a container width of 720px or less they stack: detailPopulated={false} hides the detail, detailPopulated puts it first.",
        ja: "一覧と選択項目の詳細を同じ高さで並べます。コンテナー幅が 720px 以下では縦に積み、detailPopulated が false なら詳細を隠し、true なら詳細を先に出します。",
        ko: "목록과 선택 항목의 상세를 같은 높이로 나란히 둡니다. 컨테이너 너비가 720px 이하이면 세로로 쌓이며, detailPopulated가 false이면 상세를 숨기고 true이면 상세를 먼저 둡니다.",
        fr: "Une liste à côté du détail de l’élément choisi, à hauteur égale. À 720px de conteneur ou moins, ils s’empilent : detailPopulated={false} masque le détail, detailPopulated le place en premier.",
      },
      props: ["list", "detail", "label", "detailPopulated", "density compact|comfortable|dense", "locale"],
      guidance: {
        purpose: "Show a list and the detail of its selected item side by side, stacking when the container is narrow.",
        use: ["A queue, rule list or record list with an inspector or editor for the selected entry."],
        avoid: [
          "Sections of a settings page with local navigation: use SettingsLayout.",
          "More than two columns, or columns with set widths: build that grid in the host layout.",
          "A parent that sizes to its content, such as inline-block, a float or an auto grid track: SplitView would render at zero width.",
        ],
        behavior: [
          "It measures its own container, so it needs a parent with a definite inline size: block flow, a grid track or a stretched flex item. A shrink-to-fit parent leaves it at zero width.",
          "Above 720px of container width the list (at least 260px) and the detail share one row and the height of the taller one; a region's only child stretches to that height.",
          "At 720px or less the regions stack: with detailPopulated={false} the detail is hidden, with detailPopulated it comes first, and without the prop both show, list first.",
          "It renders a section named by label. Without label it uses the built-in name 'Split view' in the page's language, which can fall back to zh-CN in a server render; pass label.",
          "density sets the gap between the regions: dense, compact (the default) or comfortable.",
        ],
      },
      layout: { sizing: "fill", constraint: "Fills a parent of definite inline size; a shrink-to-fit parent leaves it at zero width. Above 720px of container width the list (at least 260px) and the detail share a row at the taller one's height; at 720px or less they stack.", implementation: "layout.css.ts" },
      usage: {
        imports: ["Surface", "Heading", "Text"],
        element: '<SplitView label="Rules and the selected rule" detailPopulated list={<Surface heading={<Heading level={3}>Rules</Heading>}><Text>Link quarantine</Text></Surface>} detail={<Surface heading={<Heading level={3}>Link quarantine</Heading>}><Text>Holds unverified links until a moderator approves them.</Text></Surface>} />',
      },
      states: ["default"],
      render: ({ locale }) => <SplitViewExample locale={locale} />,
    },
    CollapsibleRegion: {
      summary: {
        "zh-CN": "按你自己的 expanded 状态就地显示或隐藏内容。收起时隐藏且 inert，内容仍保持挂载；它不带开关按钮，也没有动画。",
        en: "Shows or hides content in place from your own expanded state. Collapsed, it is hidden and inert but stays mounted; it renders no toggle and has no animation.",
        ja: "自前の expanded 状態に従い、内容をその場で表示・非表示にします。閉じると非表示かつ inert になりますがマウントは保たれます。トグルは含まれず、アニメーションもありません。",
        ko: "직접 관리하는 expanded 상태에 따라 내용을 제자리에서 보이거나 숨깁니다. 접히면 숨겨지고 inert가 되지만 마운트는 유지됩니다. 토글 버튼과 애니메이션은 없습니다.",
        fr: "Affiche ou masque un contenu sur place selon votre état expanded. Replié, il est masqué et inerte mais reste monté ; il n’a ni bouton de bascule ni animation.",
      },
      props: ["expanded", "children", "id (for aria-controls)", "div attributes"],
      guidance: {
        purpose: "Show or hide a block of content in place, under a toggle the page controls.",
        use: [
          "Advanced or optional settings below the main fields.",
          "Details a reader opens on demand below a summary line.",
        ],
        avoid: [
          "Content that floats over the page: use Popover or Dialog.",
          "Switching between peer views: use SegmentedNav.",
          "Sections where opening one closes the others: CollapsibleRegion has no group behavior.",
        ],
        behavior: [
          "It renders no toggle. Pass expanded from your own state, and give your toggle button aria-expanded and aria-controls with the region's id.",
          "Collapsed, the region is hidden, inert and aria-hidden: it takes no space and its controls cannot be focused or clicked, while its content stays mounted, so field values and component state are kept.",
          "If focus is inside the region when it collapses, the focused element is blurred; move focus to the toggle yourself when the collapse did not start there.",
          "It opens and closes at once, with no height animation, in every motion setting.",
        ],
      },
      layout: { sizing: "fill", constraint: "Fills its parent and stacks its children with a token gap. Collapsed, it takes no space; it opens and closes at once.", implementation: "layout.css.ts" },
      usage: {
        typeImports: ['import { useState } from "react";'],
        imports: ["Button", "Text"],
        setup: ["const [expanded, setExpanded] = useState(false);"],
        element: '<Button variant="secondary" aria-expanded={expanded} aria-controls="advanced-thresholds" onClick={() => setExpanded(open => !open)}>Advanced thresholds</Button>',
        after: ['<CollapsibleRegion id="advanced-thresholds" expanded={expanded}><Text>Messages repeated within 120 seconds go to the shift lead.</Text></CollapsibleRegion>'],
      },
      states: ["default", "expanded"],
      render: ({ state, locale }) => <CollapsibleRegionExample state={state} locale={locale} />,
    },
    SegmentedNav: {
      summary: {
        "zh-CN": "在同一页面的几个平级视图之间切换。选中项由你通过 selected 与 onSelect 维护；它是带 aria-current 的导航，不是取值控件，也不是标签面板。",
        en: "Switches between a few peer views of the same page. You keep the selection through selected and onSelect; it is navigation with aria-current, not a value control or a tab panel.",
        ja: "同じページの少数の並列ビューを切り替えます。選択は selected と onSelect で自分で管理します。aria-current を持つナビゲーションで、値の入力やタブパネルではありません。",
        ko: "같은 페이지의 몇 가지 대등한 보기 사이를 전환합니다. 선택은 selected와 onSelect로 직접 관리하며, aria-current를 쓰는 탐색이지 값 선택 컨트롤이나 탭 패널이 아닙니다.",
        fr: "Bascule entre quelques vues parallèles d’une même page. Vous gérez la sélection avec selected et onSelect ; c’est une navigation avec aria-current, ni un contrôle de valeur ni un panneau d’onglets.",
      },
      props: ["items[{id,label,selected,icon,badge}]", "onSelect(id)", "label", "locale"],
      guidance: {
        purpose: "Switch between a few peer views of the same page or record, such as list, board and raw views.",
        use: [
          "A few stable views of the same content that a reader moves between.",
          "Sub-pages of one page that keep the same header.",
        ],
        avoid: [
          "Choosing a value in a form or a filter: use RadioGroup, Select or a ButtonGroup with aria-pressed. SegmentedNav reports the current view, not a value.",
          "Swapping panels with the ARIA tab pattern (a tablist with arrow-key movement): SegmentedNav is navigation and has neither.",
          "Actions: use Button or ButtonGroup.",
          "Navigation across the product: use ProductShell, or BottomTabBar on a phone.",
        ],
        behavior: [
          "It keeps no selection. Mark the current view with selected on its item and update it from onSelect; without onSelect the buttons do nothing.",
          "It renders a nav of buttons and gives the selected one aria-current=\"page\". There is no tablist role and no arrow-key movement: Tab moves through every view.",
          "The track takes its content width up to its parent's and never wraps or scrolls: segments shrink and their labels end in an ellipsis, with the full label in each button's title.",
          "Without label the nav is named 'Section navigation' in the built-in language: the surrounding ProductShell's, otherwise the page's, which can fall back to zh-CN in a server render. Pass label.",
          "A badge renders only when it is not empty; an icon is decorative (aria-hidden).",
        ],
      },
      layout: { sizing: "content", constraint: "The pill track takes its content width up to the parent's. It never wraps or scrolls: segments shrink and their labels end in an ellipsis, the full label kept in each segment's title.", implementation: "layout.css.ts" },
      usage: {
        typeImports: ['import { useState } from "react";'],
        imports: ["Text"],
        setup: ['const [view, setView] = useState("list");'],
        element: '<SegmentedNav label="Queue view" onSelect={setView} items={[{ id: "list", label: "List", selected: view === "list" }, { id: "board", label: "Board", selected: view === "board" }, { id: "raw", label: "Raw", selected: view === "raw" }]} />',
        after: ["<Text>Showing the {view} view.</Text>"],
        alignStart: true,
      },
      states: ["default", "icons-badges", "long-labels"],
      render: ({ state, locale }) => <SegmentedNavExample state={state} locale={locale} />,
    },
    Pagination: {
      summary: {
        "zh-CN": "游标分页：显示「已显示 / 总数」读数和上一页、下一页链接。已显示数不小于总数或缺少计数时不渲染；没有页码和每页条数。",
        en: "Cursor paging: a shown-of-total count with previous and next links. Nothing is rendered while shown is at least total or a count is missing; there are no page numbers or page sizes.",
        ja: "カーソル方式のページ送りです。表示件数／総数と前へ・次へのリンクを示します。表示件数が総数以上か件数がないときは何も描画せず、ページ番号や表示件数の選択はありません。",
        ko: "커서 방식 페이지 이동입니다. 표시 수/전체 수와 이전·다음 링크를 보여 줍니다. 표시 수가 전체 이상이거나 개수가 없으면 아무것도 렌더링하지 않으며, 페이지 번호와 페이지 크기는 없습니다.",
        fr: "Pagination par curseur : un compteur affiché sur total et des liens précédent et suivant. Rien n’est rendu tant que l’affiché atteint le total ou qu’un compte manque ; ni numéros ni taille de page.",
      },
      props: ["label", "shown", "total", "prevHref", "nextHref", "locale"],
      guidance: {
        purpose: "Page through a cursor-paged list: a shown-of-total count with previous and next links.",
        use: [
          "Keyset or cursor paged lists, where the data layer returns next and previous cursors and a total count but no page numbers.",
          "The foot of a table, card list or feed, below the rows it pages.",
        ],
        avoid: [
          "A list whose total is known, with page numbers, a page-size choice or a jump to a page: use NumberedPagination.",
          "Loading more rows in place: Pagination renders links only, with no click callback.",
        ],
        behavior: [
          "Renders nothing, not even its nav landmark, when shown or total is missing or when shown is greater than or equal to total. A missing count is not treated as zero.",
          "shown is the number of records the reader has reached so far and total the full count. On the last page shown equals total, so the whole control disappears, previous link included.",
          "Previous and next are plain links, rendered only when prevHref or nextHref is given. There is no disabled state and no click callback: your router or server resolves the cursor.",
          "The range text and the previous and next labels are built in for the five locales and cannot be replaced. Pass locale: without it they follow the page's language in the browser and can fall back to zh-CN in a server render.",
          "label names the nav landmark; give each Pagination on a page its own label.",
        ],
      },
      layout: { sizing: "fill", constraint: "A full-width row: the range text holds the start and pushes the links to the end; on a narrow parent the links wrap. When nothing is rendered it takes no space.", implementation: "data-display.css.ts" },
      usage: {
        element: '<Pagination label="Invoice pages" shown={100} total={137} prevHref="?before=inv_51" nextHref="?after=inv_100" locale="en" />',
      },
      states: ["default", "previous-and-next", "complete", "missing-count"],
      render: ({ state, locale }) => <PaginationExample state={state} locale={locale} />,
    },
    NumberedPagination: {
      summary: {
        "zh-CN": "知道总条数时的页码分页：读数、每页条数、上一页、页码和下一页在同一条。页码和每页条数由使用方掌握，onChange 给出下一组；改每页条数时回到第 1 页；首页、末页时上一页、下一页保留但禁用。游标分页用 Pagination。",
        en: "Page numbers for a list whose total is known: the count, a page-size choice, previous, the numbers and next in one bar. You keep the page and the page size and onChange gives the next pair; a new page size returns to page 1; at the ends previous and next stay, disabled. For cursor paging use Pagination.",
        ja: "総件数が分かる一覧のページ番号付きページ送りです。件数表示、表示件数、前へ、ページ番号、次へを 1 本に並べます。ページと表示件数は利用側が持ち、onChange が次の組を渡します。表示件数を変えると 1 ページ目に戻り、最初と最後のページでは前へ・次へが無効のまま残ります。カーソル方式には Pagination を使います。",
        ko: "전체 개수를 아는 목록의 페이지 번호식 페이지 이동입니다. 개수 표시, 페이지당 개수, 이전, 페이지 번호, 다음을 한 줄에 둡니다. 페이지와 페이지당 개수는 사용하는 쪽이 가지며 onChange가 다음 값을 줍니다. 페이지당 개수를 바꾸면 1페이지로 돌아가고, 처음과 마지막 페이지에서는 이전·다음이 비활성 상태로 남습니다. 커서 방식에는 Pagination을 씁니다.",
        fr: "Une pagination numérotée pour une liste dont le total est connu : le compte, le choix du nombre par page, précédent, les numéros et suivant sur une barre. Vous gardez la page et la taille de page, onChange donne la paire suivante ; une nouvelle taille revient à la page 1 ; aux extrémités, précédent et suivant restent, désactivés. Pour une pagination par curseur, utilisez Pagination.",
      },
      props: ["label", "page", "total", "pageSize", "pageSizeOptions", "onChange({page, pageSize})", "getPageHref(page, pageSize)", "loading", "locale"],
      guidance: {
        purpose: "Page through a list whose total is known: where the reader is, page numbers, previous and next, and an optional page-size choice.",
        use: [
          "Back-office tables, rosters and catalogues paged by offset, where the data layer returns the total and takes a page and a page size.",
          "Lists whose page and page size live in the URL: pass getPageHref, and the numbers, previous and next become links that open in a new tab and render on the server.",
        ],
        avoid: [
          "Cursor-paged lists and feeds without page numbers: use Pagination, which links to the previous and next cursor and says how far the reader has come.",
          "Loading more rows in place, such as a gallery's Load more: use a Button; neither paging component does this.",
          "Jumping to a page by typing its number: there is no page field.",
        ],
        behavior: [
          "It keeps no page of its own: pass page (from 1), pageSize and total, and onChange({ page, pageSize }) gives the next pair. Choosing a page size always gives page 1. A new search or filter is your state: set page 1 in the same update that applies it. A page past the end is shown as the last page.",
          "total 0 renders nothing, landmark included: the list's own empty state says why. With one page it shows only the count (8 in total) and the page-size choice.",
          "The numbers are the first and last page and one page on each side of the current one, at most seven places; a gap of one page shows that page, a longer gap an ellipsis that screen readers skip. Each number is named Page 4; the current one carries aria-current=\"page\" and the button's selected fill.",
          "At the first and last page, previous and next stay in place, disabled, with the reason (This is the first page) in their title and description. When a press on previous or next reaches an end and disables it, focus moves to the current page number.",
          "loading puts aria-busy on the landmark; previous, next and the numbers wait (aria-disabled, with the reason Loading) and keep focus, the page-size choice stays available, and the count shows the current page until you pass the next one.",
          "getPageHref(page, pageSize) renders the numbers, previous and next as links, and onChange then comes only from the page-size choice. A disabled previous or next, and every control while loading, stays a button.",
          "After the page or the page count changes, a polite status message says Page 5 of 7; the first render says nothing. Counts are grouped for the language (1,286; 1 286 in French).",
          "Pass locale. Without it the built-in text follows the surrounding ProductShell, otherwise the page's language, which a server render takes as zh-CN. label names the nav landmark; give each pagination on a page its own label.",
        ],
      },
      layout: { sizing: "fill", constraint: "A full-width bar: the count and the page-size choice at the start, previous, the numbers and next at the end, wrapping when they do not fit. At a component width of 720px or less it stacks in two rows and previous and next show only their arrows. It measures its own width, so it needs a parent of definite inline size; a shrink-to-fit parent leaves it at zero width.", implementation: "data-display.css.ts" },
      usage: {
        typeImports: ['import { useState } from "react";'],
        setup: ["const [paging, setPaging] = useState({ page: 1, pageSize: 20 });"],
        element: '<NumberedPagination\n        label="Invoice pages"\n        locale="en"\n        page={paging.page}\n        pageSize={paging.pageSize}\n        pageSizeOptions={[10, 20, 50]}\n        total={137}\n        onChange={setPaging}\n      />',
      },
      states: ["default", "first-and-last", "single-page", "many-pages", "page-size", "filter-reset", "loading", "links", "narrow"],
      render: ({ state, locale }) => <NumberedPaginationExample state={state} locale={locale} />,
    },
    BottomTabBar: {
      summary: {
        "zh-CN": "手机布局中三到五个顶层目的地之间的导航，停靠在滚动内容的底部。传入 activeId；给了 onSelect 时，每一项都渲染为按钮。",
        en: "Phone navigation between three to five top-level destinations, docked at the bottom of the scrolling content. Pass activeId; with onSelect every item renders as a button.",
        ja: "スマートフォンで3〜5個の最上位の行き先を切り替えるナビで、スクロール内容の下端に留まります。activeId を渡し、onSelect を渡すと全項目がボタンになります。",
        ko: "휴대폰 레이아웃에서 3~5개의 최상위 목적지를 오가는 탐색으로, 스크롤 내용의 아래쪽에 붙습니다. activeId를 전달하며 onSelect가 있으면 모든 항목이 버튼이 됩니다.",
        fr: "Navigation mobile entre trois à cinq destinations principales, ancrée en bas du contenu défilant. Passer activeId ; avec onSelect, chaque élément devient un bouton.",
      },
      props: ["items[{id,label,icon,badge,href}]", "activeId", "label", "onSelect(id)", "sticky (default true)", "nav attributes"],
      guidance: {
        purpose: "Primary navigation between three to five top-level destinations at the bottom of a phone layout.",
        use: ["The narrow, phone-sized layout of a product, a public site or a collectibles app."],
        avoid: [
          "Wide layouts: use ProductShell, or PublicSiteHeader on a public site. BottomTabBar has no breakpoint and shows at every width, so render it only in your phone layout.",
          "More than five destinations: the labels get too narrow; move the rest to a menu or a page.",
          "Views within one page: use SegmentedNav.",
          "Actions: use Button.",
        ],
        behavior: [
          "With onSelect every item renders as a button and href is ignored. Without onSelect, an item with href renders as a link and an item without href as a button that does nothing.",
          "The item whose id equals activeId gets aria-current=\"page\"; the bar keeps no selection of its own.",
          "sticky (the default) makes it position: sticky at the bottom of its scrolling container, so place it last in the scrolling content; it is not fixed to the viewport. Its bottom padding includes the device safe-area inset in every mode.",
          "Each item takes an equal share of the width and keeps its label on one line, ending in an ellipsis. A badge renders only when it is not empty; an icon is decorative (aria-hidden). label names the nav landmark.",
        ],
      },
      layout: { sizing: "fill", constraint: "Full width of its parent, one equal column per item, items at least 50px tall. Sticky by default at the bottom of its scrolling container and padded by the safe-area inset; no breakpoint of its own.", implementation: "collectibles.css.ts" },
      usage: {
        typeImports: ['import { useState } from "react";'],
        imports: ["Icon"],
        setup: ['const [tab, setTab] = useState("home");'],
        element: '<BottomTabBar label="Main sections" activeId={tab} onSelect={setTab} items={[{ id: "home", label: "Home", icon: <Icon name="home" size="sm" /> }, { id: "search", label: "Search", icon: <Icon name="search" size="sm" /> }, { id: "alerts", label: "Alerts", icon: <Icon name="bell" size="sm" />, badge: "3" }, { id: "settings", label: "Settings", icon: <Icon name="settings" size="sm" /> }]} />',
      },
      states: ["default", "links", "sticky"],
      render: ({ state, locale }) => <BottomTabBarExample state={state} locale={locale} />,
    },
  },
} as const satisfies ComponentFamily;

interface ExampleWords {
  notifications: string;
  reminderBody: string;
  environment: string;
  production: string;
  staging: string;
  settingsNav: string;
  settingsContent: string;
  narrowSettings: string;
  rules: string;
  linkRule: string;
  burstRule: string;
  linkRuleDetail: string;
  noSelection: string;
  splitLabel: string;
  narrowSplit: string;
  showAdvanced: string;
  hideAdvanced: string;
  advancedBody: string;
  escalate: string;
  viewLabel: string;
  list: string;
  board: string;
  raw: string;
  viewing: (view: string) => string;
  longApproval: string;
  longEscalated: string;
  longArchived: string;
  longCaption: string;
  pagesLabel: string;
  complete: string;
  missingCount: string;
  mainSections: string;
  home: string;
  searchTab: string;
  alerts: string;
  stickyCaption: string;
}

// Example text the documentation copy does not carry, in the five documentation locales.
const words: Record<DocsLocale, ExampleWords> = {
  "zh-CN": {
    notifications: "通知", reminderBody: "合约到期前 30 天提醒负责人。", environment: "环境", production: "生产环境", staging: "预发环境",
    settingsNav: "设置分区", settingsContent: "设置表单", narrowSettings: "在 390px 宽的容器里，导航堆叠在表单上方。",
    rules: "过滤规则", linkRule: "链接隔离", burstRule: "刷屏限速", linkRuleDetail: "未验证的链接会被暂扣，直到版主批准。",
    noSelection: "选择一条规则查看详情。", splitLabel: "规则与所选规则", narrowSplit: "在 390px 宽的容器里两个区域上下堆叠：已选的详情排在前面，空详情被隐藏。",
    showAdvanced: "显示高级阈值", hideAdvanced: "隐藏高级阈值", advancedBody: "120 秒内重复的消息会转给值班负责人。", escalate: "转交重复消息",
    viewLabel: "队列视图", list: "列表", board: "看板", raw: "原始数据", viewing: view => `当前显示「${view}」视图。`,
    longApproval: "等待版主批准", longEscalated: "已转给值班负责人", longArchived: "本周已归档", longCaption: "父级只有 260px 时，各段收窄并以省略号结尾，完整标签保留在 title 中。",
    pagesLabel: "发票分页", complete: "不渲染：已显示数已达到总数，上一页链接也一并消失。", missingCount: "不渲染：缺少 total；缺少的计数不按零处理。",
    mainSections: "主要分区", home: "首页", searchTab: "搜索", alerts: "提醒", stickyCaption: "sticky 让标签栏停在这个滚动框的底部。",
  },
  en: {
    notifications: "Notifications", reminderBody: "Owners are reminded 30 days before a contract expires.", environment: "Environment", production: "Production", staging: "Staging",
    settingsNav: "Settings sections", settingsContent: "Settings form", narrowSettings: "In a 390px container the navigation stacks above the form.",
    rules: "Filter rules", linkRule: "Link quarantine", burstRule: "Burst limiter", linkRuleDetail: "Holds unverified links until a moderator approves them.",
    noSelection: "Select a rule to see its details.", splitLabel: "Rules and the selected rule", narrowSplit: "In a 390px container the regions stack: a selected detail comes first, an empty one is hidden.",
    showAdvanced: "Show advanced thresholds", hideAdvanced: "Hide advanced thresholds", advancedBody: "Messages repeated within 120 seconds go to the shift lead.", escalate: "Escalate repeated messages",
    viewLabel: "Queue view", list: "List", board: "Board", raw: "Raw", viewing: view => `Showing the ${view} view.`,
    longApproval: "Waiting for moderator approval", longEscalated: "Escalated to the shift lead", longArchived: "Archived this week", longCaption: "In a 260px parent the segments shrink and end in an ellipsis; each keeps its full label as its title.",
    pagesLabel: "Invoice pages", complete: "Nothing is rendered: shown has reached total, so the previous link goes too.", missingCount: "Nothing is rendered: total is missing, and a missing count is not zero.",
    mainSections: "Main sections", home: "Home", searchTab: "Search", alerts: "Alerts", stickyCaption: "sticky keeps the bar at the bottom of this scrolling frame.",
  },
  ja: {
    notifications: "通知", reminderBody: "契約満了の30日前に担当者へ通知します。", environment: "環境", production: "本番", staging: "ステージング",
    settingsNav: "設定のセクション", settingsContent: "設定フォーム", narrowSettings: "幅 390px のコンテナーでは、ナビゲーションがフォームの上に積まれます。",
    rules: "フィルタールール", linkRule: "リンクの隔離", burstRule: "連投の制限", linkRuleDetail: "未確認のリンクはモデレーターが承認するまで保留します。",
    noSelection: "ルールを選ぶと詳細が表示されます。", splitLabel: "ルールと選択中のルール", narrowSplit: "幅 390px のコンテナーでは2つの領域が縦に積まれ、選択中の詳細が先に出て、空の詳細は隠れます。",
    showAdvanced: "詳細なしきい値を表示", hideAdvanced: "詳細なしきい値を隠す", advancedBody: "120秒以内に繰り返されたメッセージは当番リーダーに回します。", escalate: "繰り返しのメッセージを回す",
    viewLabel: "キューの表示", list: "一覧", board: "ボード", raw: "生データ", viewing: view => `「${view}」の表示です。`,
    longApproval: "モデレーターの承認待ち", longEscalated: "当番リーダーに回し済み", longArchived: "今週アーカイブ済み", longCaption: "親が 260px のとき、各セグメントは縮んで省略記号で終わり、完全なラベルは title に残ります。",
    pagesLabel: "請求書のページ", complete: "何も描画しません。表示件数が総数に達したため、前へのリンクも出ません。", missingCount: "何も描画しません。total がなく、件数がないことは 0 とは扱いません。",
    mainSections: "主なセクション", home: "ホーム", searchTab: "検索", alerts: "お知らせ", stickyCaption: "sticky でバーはこのスクロール枠の下端に留まります。",
  },
  ko: {
    notifications: "알림", reminderBody: "계약 만료 30일 전에 담당자에게 알립니다.", environment: "환경", production: "운영", staging: "스테이징",
    settingsNav: "설정 구역", settingsContent: "설정 양식", narrowSettings: "너비 390px 컨테이너에서는 탐색이 양식 위로 쌓입니다.",
    rules: "필터 규칙", linkRule: "링크 격리", burstRule: "도배 제한", linkRuleDetail: "확인되지 않은 링크는 진행자가 승인할 때까지 보류합니다.",
    noSelection: "규칙을 선택하면 상세가 표시됩니다.", splitLabel: "규칙과 선택한 규칙", narrowSplit: "너비 390px 컨테이너에서는 두 영역이 세로로 쌓이며, 선택된 상세가 먼저 오고 빈 상세는 숨겨집니다.",
    showAdvanced: "고급 임곗값 보기", hideAdvanced: "고급 임곗값 숨기기", advancedBody: "120초 안에 반복된 메시지는 당번 책임자에게 넘깁니다.", escalate: "반복 메시지 넘기기",
    viewLabel: "대기열 보기", list: "목록", board: "보드", raw: "원본", viewing: view => `지금은 '${view}' 보기입니다.`,
    longApproval: "진행자 승인 대기 중", longEscalated: "당번 책임자에게 넘김", longArchived: "이번 주 보관됨", longCaption: "부모가 260px이면 각 구간이 줄어 말줄임표로 끝나며, 전체 레이블은 title에 남습니다.",
    pagesLabel: "청구서 페이지", complete: "아무것도 렌더링하지 않습니다. 표시 수가 전체 수에 도달해 이전 링크도 사라집니다.", missingCount: "아무것도 렌더링하지 않습니다. total이 없으며, 없는 개수는 0으로 보지 않습니다.",
    mainSections: "주요 구역", home: "홈", searchTab: "검색", alerts: "알림", stickyCaption: "sticky로 탭 바가 이 스크롤 영역의 아래쪽에 머뭅니다.",
  },
  fr: {
    notifications: "Notifications", reminderBody: "Les responsables sont prévenus 30 jours avant la fin d’un contrat.", environment: "Environnement", production: "Production", staging: "Préproduction",
    settingsNav: "Sections des paramètres", settingsContent: "Formulaire des paramètres", narrowSettings: "Dans un conteneur de 390px, la navigation passe au-dessus du formulaire.",
    rules: "Règles de filtrage", linkRule: "Quarantaine des liens", burstRule: "Limite de rafale", linkRuleDetail: "Retient les liens non vérifiés jusqu’à l’accord d’un modérateur.",
    noSelection: "Choisissez une règle pour voir son détail.", splitLabel: "Règles et règle choisie", narrowSplit: "Dans un conteneur de 390px, les zones s’empilent : un détail choisi passe en premier, un détail vide est masqué.",
    showAdvanced: "Afficher les seuils avancés", hideAdvanced: "Masquer les seuils avancés", advancedBody: "Les messages répétés en moins de 120 secondes vont au responsable d’équipe.", escalate: "Transmettre les messages répétés",
    viewLabel: "Vue de la file", list: "Liste", board: "Tableau", raw: "Brut", viewing: view => `Vue affichée : ${view}.`,
    longApproval: "En attente d’un modérateur", longEscalated: "Transmis au responsable d’équipe", longArchived: "Archivés cette semaine", longCaption: "Dans un parent de 260px, les segments rétrécissent et finissent par des points de suspension ; chacun garde son libellé complet en title.",
    pagesLabel: "Pages des factures", complete: "Rien n’est rendu : l’affiché a atteint le total, le lien précédent disparaît aussi.", missingCount: "Rien n’est rendu : total manque, et un compte absent ne vaut pas zéro.",
    mainSections: "Sections principales", home: "Accueil", searchTab: "Recherche", alerts: "Alertes", stickyCaption: "sticky garde la barre en bas de ce cadre défilant.",
  },
};

interface ExampleProps {
  state: string;
  locale: DocsLocale;
}

// Documentation frames only, not layout defaults: one column of examples with a token
// gap, and a 390px phone-width container for the narrow arrangement.
const column = { display: "grid", gap: "var(--tcrn-space-3)", minInlineSize: 0 } as const;
const phoneFrame = { inlineSize: "100%", maxInlineSize: "390px" } as const;

function SurfaceExample({ state, locale }: ExampleProps) {
  const c = docsCopy(locale);
  if (state === "no-header") return <Surface><Text>{c.reading}</Text></Surface>;
  return <Surface
    heading={<Heading level={4}>{c.members}</Heading>}
    actions={state === "actions" ? <><Button variant="secondary" size="sm">{c.export}</Button><Button variant="quiet" size="sm">{c.invite}</Button></> : undefined}
  >
    <Text>{c.body}</Text>
  </Surface>;
}

function DividerExample({ locale }: { locale: DocsLocale }) {
  const c = docsCopy(locale);
  return <Surface heading={<Heading level={4}>{c.settings}</Heading>}>
    <Text>{c.reading}</Text>
    <Divider />
    <Text>{c.strong}</Text>
  </Surface>;
}

function SettingsDemo({ locale, frame }: { locale: DocsLocale; frame?: string }) {
  const c = docsCopy(locale), w = words[locale];
  const [section, setSection] = useState("notifications");
  const sections = [
    { id: "members", label: c.members, body: <Text>{c.body}</Text> },
    { id: "notifications", label: w.notifications, body: <Switch label={c.notify} description={c.caption} defaultChecked /> },
    { id: "reminders", label: c.reminders, body: <Text>{w.reminderBody}</Text> },
  ];
  const current = sections.find(item => item.id === section) ?? sections[0];
  const name = (label: string) => frame ? `${label} · ${frame}` : label;
  return <SettingsLayout
    navigationLabel={name(w.settingsNav)}
    contentLabel={name(w.settingsContent)}
    navigation={sections.map(item => <Button variant="quiet" size="sm" aria-pressed={item.id === section} onClick={() => setSection(item.id)} key={item.id}>{item.label}</Button>)}
    hostSwitcher={<>
      <Text tone="strong">{w.environment}</Text>
      <Select aria-label={name(w.environment)} defaultValue="production" options={[{ value: "production", label: w.production }, { value: "staging", label: w.staging }]} />
    </>}
  >
    <Surface heading={<Heading level={4}>{current.label}</Heading>}>{current.body}</Surface>
  </SettingsLayout>;
}

function SettingsLayoutExample({ locale }: { locale: DocsLocale }) {
  return <div style={column}>
    <SettingsDemo locale={locale} />
    <Text size="meta">{words[locale].narrowSettings}</Text>
    <div style={phoneFrame}><SettingsDemo locale={locale} frame="390px" /></div>
  </div>;
}

function SplitViewExample({ locale }: { locale: DocsLocale }) {
  const w = words[locale];
  const list = <Surface heading={<Heading level={4}>{w.rules}</Heading>}>
    <Text tone="strong">{w.linkRule}</Text>
    <Text>{w.burstRule}</Text>
  </Surface>;
  const detail = <Surface heading={<Heading level={4}>{w.linkRule}</Heading>}><Text>{w.linkRuleDetail}</Text></Surface>;
  const empty = <Surface><Text>{w.noSelection}</Text></Surface>;
  return <div style={column}>
    <SplitView label={w.splitLabel} detailPopulated list={list} detail={detail} locale={locale} />
    <Text size="meta">{w.narrowSplit}</Text>
    <div className="tcrn-doc-row" style={{ alignItems: "start" }}>
      <div style={{ ...phoneFrame, ...column }}>
        <Text size="meta"><code>detailPopulated</code></Text>
        <SplitView label={`${w.splitLabel} · 390px`} detailPopulated list={list} detail={detail} locale={locale} />
      </div>
      <div style={{ ...phoneFrame, ...column }}>
        <Text size="meta"><code>{"detailPopulated={false}"}</code></Text>
        <SplitView label={`${w.rules} · 390px`} detailPopulated={false} list={list} detail={empty} locale={locale} />
      </div>
    </div>
  </div>;
}

function CollapsibleRegionExample({ state, locale }: ExampleProps) {
  const c = docsCopy(locale), w = words[locale];
  const [expanded, setExpanded] = useState(state === "expanded");
  const id = useId();
  return <div style={column}>
    <div className="tcrn-doc-row">
      <Button variant="secondary" size="sm" aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(open => !open)}>
        {expanded ? w.hideAdvanced : w.showAdvanced}
      </Button>
    </div>
    <CollapsibleRegion id={id} expanded={expanded}>
      <Surface>
        <Text>{w.advancedBody}</Text>
        <Switch label={w.escalate} description={c.caption} />
      </Surface>
    </CollapsibleRegion>
  </div>;
}

function SegmentedNavExample({ state, locale }: ExampleProps) {
  const w = words[locale];
  const [view, setView] = useState("list");
  const views = state === "long-labels"
    ? [{ id: "list", label: w.longApproval }, { id: "board", label: w.longEscalated }, { id: "raw", label: w.longArchived }]
    : [{ id: "list", label: w.list }, { id: "board", label: w.board }, { id: "raw", label: w.raw }];
  const icons = { list: "layers", board: "layout-grid", raw: "database" } as const;
  const badges: Record<string, string> = { list: "12", board: "3" };
  const items = views.map(item => ({
    ...item,
    selected: item.id === view,
    ...(state === "icons-badges" ? { icon: <Icon name={icons[item.id as keyof typeof icons]} size="sm" />, badge: badges[item.id] } : {}),
  }));
  const nav = <SegmentedNav label={w.viewLabel} locale={locale} onSelect={setView} items={items} />;
  const shown = views.find(item => item.id === view)?.label ?? view;
  return <div style={column}>
    {state === "long-labels" ? <div style={{ inlineSize: "100%", maxInlineSize: "260px" }}>{nav}</div> : <div>{nav}</div>}
    <Text size="meta">{state === "long-labels" ? w.longCaption : w.viewing(shown)}</Text>
  </div>;
}

function PaginationExample({ state, locale }: ExampleProps) {
  const w = words[locale];
  if (state === "complete" || state === "missing-count") {
    const complete = state === "complete";
    return <div style={column}>
      <Text size="meta"><code>{complete ? "shown={137} total={137}" : "shown={50}"}</code></Text>
      {complete
        ? <Pagination label={w.pagesLabel} shown={137} total={137} prevHref="?before=inv_101" locale={locale} />
        : <Pagination label={w.pagesLabel} shown={50} nextHref="?after=inv_50" locale={locale} />}
      <Text>{complete ? w.complete : w.missingCount}</Text>
    </div>;
  }
  return state === "previous-and-next"
    ? <Pagination label={w.pagesLabel} shown={100} total={137} prevHref="?before=inv_51" nextHref="?after=inv_100" locale={locale} />
    : <Pagination label={w.pagesLabel} shown={50} total={137} nextHref="?after=inv_50" locale={locale} />;
}

// Example text of the NumberedPagination states, in the five documentation locales.
interface PagingWords {
  label: string;
  firstLast: string;
  single: string;
  none: string;
  many: string;
  pageSize: string;
  filterGroup: string;
  filters: readonly [string, string, string];
  filterReset: string;
  loading: string;
  links: string;
  narrow: string;
}

const pagingWords: Record<DocsLocale, PagingWords> = {
  "zh-CN": {
    label: "结算单分页", firstLast: "首页和末页：上一页、下一页保留但禁用，原因写在 title 和读屏描述里。", single: "只有一页：只显示条数和每页条数。",
    none: "total 为 0：整条不渲染，由列表自己的空状态说明。", many: "1,286 条、每页 20 条，共 65 页：第 1、33、65 页。",
    pageSize: "选另一个每页条数时，组件给出第 1 页。", filterGroup: "结算状态", filters: ["全部", "待复核", "已付款"],
    filterReset: "筛选是使用方的状态：切换筛选时在同一次更新里把 page 设回 1。", loading: "加载中：上一页、下一页和页码暂不可用并保留焦点，每页条数仍可用。",
    links: "传了 getPageHref：页码、上一页和下一页是链接，可以新开页。", narrow: "在 390px 宽的框里分两行，上一页和下一页只显示图标。",
  },
  en: {
    label: "Settlement pages", firstLast: "First and last page: previous and next stay, disabled, with the reason in their title and description.", single: "One page: only the count and the page-size choice.",
    none: "total 0: nothing is rendered; the list's own empty state says why.", many: "1,286 records, 20 a page, 65 pages: pages 1, 33 and 65.",
    pageSize: "Choosing another page size gives page 1.", filterGroup: "Settlement status", filters: ["All", "In review", "Paid"],
    filterReset: "Filters are your state: set page 1 in the same update that changes them.", loading: "Loading: previous, next and the numbers wait and keep focus; the page size stays available.",
    links: "With getPageHref the numbers, previous and next are links that open in a new tab.", narrow: "In a 390px frame the bar takes two rows and previous and next show only their arrows.",
  },
  ja: {
    label: "精算書のページ", firstLast: "最初と最後のページ：前へ・次へは無効のまま残り、理由を title と読み上げの説明に示します。", single: "1 ページだけ：件数と表示件数だけを表示します。",
    none: "total が 0：何も描画せず、一覧自身の空の状態で説明します。", many: "1,286 件、1 ページ 20 件で 65 ページ：1、33、65 ページ目。",
    pageSize: "表示件数を変えると 1 ページ目になります。", filterGroup: "精算の状態", filters: ["すべて", "確認待ち", "支払済み"],
    filterReset: "絞り込みは利用側の状態です。切り替えるのと同じ更新で page を 1 に戻します。", loading: "読み込み中：前へ・次へとページ番号は待機してフォーカスを保ち、表示件数は使えます。",
    links: "getPageHref を渡すと、ページ番号と前へ・次へはリンクになり、新しいタブで開けます。", narrow: "幅 390px の枠では 2 行になり、前へ・次へは矢印だけになります。",
  },
  ko: {
    label: "정산서 페이지", firstLast: "처음과 마지막 페이지: 이전·다음은 비활성 상태로 남고 이유는 title과 화면 낭독 설명에 있습니다.", single: "한 페이지: 개수와 페이지당 개수만 보여 줍니다.",
    none: "total이 0이면 아무것도 렌더링하지 않으며, 목록의 빈 상태가 이유를 알립니다.", many: "1,286개, 페이지당 20개로 65페이지: 1, 33, 65페이지.",
    pageSize: "페이지당 개수를 바꾸면 1페이지가 됩니다.", filterGroup: "정산 상태", filters: ["전체", "검토 대기", "결제 완료"],
    filterReset: "필터는 사용하는 쪽의 상태입니다. 필터를 바꾸는 같은 업데이트에서 page를 1로 돌립니다.", loading: "불러오는 중: 이전·다음과 페이지 번호는 기다리며 포커스를 유지하고, 페이지당 개수는 쓸 수 있습니다.",
    links: "getPageHref를 주면 페이지 번호와 이전·다음이 링크가 되어 새 탭에서 열 수 있습니다.", narrow: "너비 390px 틀에서는 두 줄이 되고 이전·다음은 화살표만 보입니다.",
  },
  fr: {
    label: "Pages des relevés", firstLast: "Première et dernière page : précédent et suivant restent, désactivés, avec la raison dans leur title et leur description.", single: "Une seule page : seulement le compte et le choix du nombre par page.",
    none: "total à 0 : rien n’est rendu ; l’état vide de la liste en dit la raison.", many: "1\u202f286 relevés, 20 par page, 65 pages : pages 1, 33 et 65.",
    pageSize: "Choisir un autre nombre par page donne la page 1.", filterGroup: "État des relevés", filters: ["Tous", "À vérifier", "Payés"],
    filterReset: "Les filtres sont votre état : remettez page à 1 dans la même mise à jour.", loading: "Chargement : précédent, suivant et les numéros attendent et gardent le focus ; le nombre par page reste disponible.",
    links: "Avec getPageHref, les numéros, précédent et suivant sont des liens qui s’ouvrent dans un nouvel onglet.", narrow: "Dans un cadre de 390px, la barre passe sur deux lignes et précédent et suivant ne gardent que leur flèche.",
  },
};

const pageSizes = [10, 20, 50, 100] as const;

function PagingDemo({ locale, total = 137, initial = { page: 4, pageSize: 20 }, loading = false, links = false }: {
  locale: DocsLocale; total?: number; initial?: { page: number; pageSize: number }; loading?: boolean; links?: boolean;
}) {
  const [paging, setPaging] = useState(initial);
  return <NumberedPagination label={pagingWords[locale].label} locale={locale} total={total} page={paging.page} pageSize={paging.pageSize}
    pageSizeOptions={pageSizes} onChange={setPaging} loading={loading}
    getPageHref={links ? (page, size) => `#settlements-page-${page}-size-${size}` : undefined} />;
}

function FilterResetDemo({ locale }: { locale: DocsLocale }) {
  const w = pagingWords[locale];
  const totals = [137, 31, 64] as const;
  const [filter, setFilter] = useState(0);
  const [paging, setPaging] = useState({ page: 4, pageSize: 20 });
  return <>
    <FilterBar label={w.filterGroup}>
      {w.filters.map((name, index) => <FilterChip key={name} selected={filter === index}
        onClick={() => { setFilter(index); setPaging(current => ({ ...current, page: 1 })); }}>{name}</FilterChip>)}
    </FilterBar>
    <NumberedPagination label={w.label} locale={locale} total={totals[filter] ?? totals[0]} page={paging.page} pageSize={paging.pageSize}
      pageSizeOptions={pageSizes} onChange={setPaging} />
    <Text size="meta">{w.filterReset}</Text>
  </>;
}

function NumberedPaginationExample({ state, locale }: ExampleProps) {
  const w = pagingWords[locale];
  if (state === "first-and-last") return <div style={column}>
    <PagingDemo locale={locale} initial={{ page: 1, pageSize: 20 }} />
    <PagingDemo locale={locale} initial={{ page: 7, pageSize: 20 }} />
    <Text size="meta">{w.firstLast}</Text>
  </div>;
  if (state === "single-page") return <div style={column}>
    <PagingDemo locale={locale} total={8} initial={{ page: 1, pageSize: 20 }} />
    <Text size="meta">{w.single}</Text>
    <PagingDemo locale={locale} total={0} initial={{ page: 1, pageSize: 20 }} />
    <Text size="meta">{w.none}</Text>
  </div>;
  if (state === "many-pages") return <div style={column}>
    {[1, 33, 65].map(page => <PagingDemo key={page} locale={locale} total={1286} initial={{ page, pageSize: 20 }} />)}
    <Text size="meta">{w.many}</Text>
  </div>;
  if (state === "page-size") return <div style={column}><PagingDemo locale={locale} /><Text size="meta">{w.pageSize}</Text></div>;
  if (state === "filter-reset") return <div style={column}><FilterResetDemo locale={locale} /></div>;
  if (state === "loading") return <div style={column}><PagingDemo locale={locale} loading /><Text size="meta">{w.loading}</Text></div>;
  if (state === "links") return <div style={column}><PagingDemo locale={locale} links /><Text size="meta">{w.links}</Text></div>;
  if (state === "narrow") return <div style={column}>
    <Text size="meta">{w.narrow}</Text>
    <div style={phoneFrame}><PagingDemo locale={locale} /></div>
  </div>;
  return <PagingDemo locale={locale} />;
}

function BottomTabBarExample({ state, locale }: ExampleProps) {
  const c = docsCopy(locale), w = words[locale];
  const [tab, setTab] = useState("home");
  const items = [
    { id: "home", label: w.home, icon: <Icon name="home" size="sm" /> },
    { id: "search", label: w.searchTab, icon: <Icon name="search" size="sm" /> },
    { id: "alerts", label: w.alerts, icon: <Icon name="bell" size="sm" />, badge: "3" },
    { id: "settings", label: c.settings, icon: <Icon name="settings" size="sm" /> },
  ];
  if (state === "links") {
    return <div style={phoneFrame}>
      <BottomTabBar label={w.mainSections} activeId="search" sticky={false} items={items.map(item => ({ ...item, href: `#bottom-tab-${item.id}` }))} />
    </div>;
  }
  if (state === "sticky") {
    const rows = [c.agreement, c.contracts, c.schedule, c.settlements, c.events, c.reports, c.audit, c.reminders];
    return <div style={column}>
      <div style={{ ...phoneFrame, blockSize: "240px", overflowY: "auto", border: "1px solid var(--tcrn-color-line)", borderRadius: "var(--tcrn-radius-control)" }}>
        <div style={{ display: "grid", gap: "var(--tcrn-space-3)", padding: "var(--tcrn-space-3)" }}>
          {rows.map(row => <Text key={row}>{row}</Text>)}
        </div>
        <BottomTabBar label={w.mainSections} activeId={tab} onSelect={setTab} items={items} />
      </div>
      <Text size="meta">{w.stickyCaption}</Text>
    </div>;
  }
  return <div style={phoneFrame}>
    <BottomTabBar label={w.mainSections} activeId={tab} onSelect={setTab} sticky={false} items={items} />
  </div>;
}
