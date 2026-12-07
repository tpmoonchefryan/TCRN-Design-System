import { useEffect, useMemo, useRef, useState } from "react";
import {
  Avatar,
  Badge,
  BrandIcon,
  Button,
  ButtonGroup,
  Card,
  CardDeckStack,
  Checkbox,
  CollectibleStage,
  CollapsibleRegion,
  ConfirmActionDialog,
  Dialog,
  Divider,
  EditorialArticle,
  EditorialNote,
  EmptyState,
  EnvironmentBanner,
  ErrorState,
  FilterChip,
  FoilPack,
  Heading,
  Highlight,
  Icon,
  IconButton,
  InlineAlert,
  InlineConfirmBar,
  Input,
  KeyValueList,
  LinkButton,
  Menu,
  MultiSelect,
  Popover,
  ProductLockup,
  ProductShell,
  PublicSiteFooter,
  PublicSiteHeader,
  RarityBadge,
  RawPayloadBox,
  RecordTable,
  SearchInput,
  SegmentedNav,
  Select,
  SettingsLayout,
  ShellThemeToggle,
  SplitView,
  StagePipeline,
  StatCard,
  StateSurface,
  StatusBadge,
  StatusDot,
  Surface,
  Switch,
  TableShell,
  TableToolbar,
  Tabs,
  TactileCard,
  Text,
  Tooltip,
  productShellCopyFor,
  tcrnCollectibleBackingSpecs,
  tcrnCollectibleCardBackSpecs,
  tcrnCollectibleRarities,
  tcrnCollectibleTierSpecs,
  useProductShellController,
  useTcrnGyro,
  type CardDeckItem,
  type CollectibleEmblemKind,
  type CollectibleRarity,
  type CollectibleStageHandle,
  type ProductShellNavGroup,
  type ShellThemeMode,
} from "@tcrn/ui-react/approved";
import {
  tcrnDarkThemeTokens,
  tcrnGplusThemedTokens,
  tcrnHalloweenThemeTokens,
  type AnyThemeMode,
} from "@tcrn/ui-tokens";
import type { DocsLocale } from "./approved-source.js";
import { docsCopy } from "./locales.js";
import { pageHref, type DocsEntry } from "./portal-navigation.js";
import { specimenCopy } from "./specimen-copy.js";
import { rosterGroups } from "./specimens.js";

const threeThemes: readonly AnyThemeMode[] = ["light", "dark", "halloween"];
const darkByVar = new Map<string, string>(tcrnDarkThemeTokens.map((entry) => [entry.variable, entry.value]));
const halloweenByVar = new Map<string, string>(tcrnHalloweenThemeTokens.map((entry) => [entry.variable, entry.value]));

const halloweenChoiceOptions = [
  { value: "lantern", label: "Lantern relay" },
  { value: "cauldron", label: "Potion ledger" },
  { value: "midnight", label: "Archive curfew", disabled: true },
];

const voxwardNavGroups: readonly ProductShellNavGroup[] = [
  {
    id: "ward",
    label: "Live ward",
    items: [
      { id: "stream-queue", label: "Stream queue", href: "#stream-queue", iconName: "layers", selected: true },
      { id: "triage-rules", label: "Triage rules", href: "#triage-rules", iconName: "shield-check" },
      { id: "ward-metrics", label: "Ward metrics", href: "#ward-metrics", iconName: "layout-grid" },
    ],
  },
  {
    id: "backoffice",
    label: "Backoffice",
    align: "end",
    items: [
      { id: "moderation-log", label: "Moderation log", href: "#moderation-log", iconName: "history" },
      { id: "obs-handbook", label: "OBS guide", href: "https://example.com/obs-guide", external: true, iconName: "book-open" },
      { id: "archive-export", label: "Archive export", href: "#archive-export", disabled: true, disabledReason: "Restricted in sandbox mode", iconName: "database" },
    ],
  },
];

function SeasonalThemeCard({ theme, locale }: { theme: AnyThemeMode; locale: DocsLocale }) {
  const c = docsCopy(locale);
  const themeLabel = specimenCopy[locale].themes[theme];
  const [selectedChoices, setSelectedChoices] = useState<string[]>(["lantern"]);
  const [groupIndex, setGroupIndex] = useState(0);

  return (
    <div className="tcrn-doc-pane" data-tcrn-theme={theme} data-formal-theme={theme}>
      <Heading level={2} visualLevel={4}>{themeLabel}</Heading>
      <div className="tcrn-doc-paper">
        <div className="tcrn-doc-row">
          <ProductLockup productId="tms" locale={locale} scale="rail" />
          <ProductLockup productId="voxward" locale={locale} scale="rail" />
        </div>
        <Heading level={3}>Pumpkin Lantern Dispatch</Heading>
        <Text>
          <Highlight text="Harvest festival cue · PRJ-2026-1031" query="1031" />
        </Text>
        <div className="tcrn-doc-row">
          <Button variant="primary">Publish cue</Button>
          <Button variant="secondary">Inspect</Button>
          <Button variant="quiet">Cancel</Button>
          <Button variant="danger">Banish</Button>
          <IconButton ariaLabel={`${c.settings} (${themeLabel})`} iconName="palette" />
        </div>
        <ButtonGroup ariaLabel={`View mode ${theme}`} size="sm" variant="secondary">
          {(["All", "Ready", "Paused"] as const).map((label, index) => (
            <Button key={label} aria-pressed={groupIndex === index} onClick={() => setGroupIndex(index)}>
              {label}
            </Button>
          ))}
        </ButtonGroup>
        <div className="tcrn-doc-seasonal-fields component-example-field-column">
          <Input name={`portal-seasonal-title-${theme}`} aria-label={`Cue label (${theme})`} defaultValue="Spectral batch #31" />
          <SearchInput name={`portal-seasonal-search-${theme}`} aria-label={`Filter cues (${theme})`} placeholder="Search seasonal cues" shortcut="auto" />
          <Select name={`portal-seasonal-route-${theme}`} aria-label={`Primary route (${theme})`} options={halloweenChoiceOptions} defaultValue="lantern" />
          <MultiSelect
            name={`portal-seasonal-tags-${theme}`}
            aria-label={`Active channels (${theme})`}
            options={halloweenChoiceOptions}
            value={selectedChoices}
            onChange={setSelectedChoices}
            presentation="dropdown"
            emptySelectionLabel="Choose channels"
            clearSelectionLabel="Clear"
          />
          <label className="component-choice-label">
            <Checkbox name={`portal-seasonal-confirm-${theme}`} defaultChecked />
            Acknowledge AA surface check
          </label>
          <Switch name={`portal-seasonal-enable-${theme}`} label="Seasonal surface active" defaultChecked={theme === "halloween"} className="tcrn-switch--sm" />
        </div>
      </div>
    </div>
  );
}

export function SeasonalHalloweenSpecimen({ locale }: { locale: DocsLocale }) {
  const { tokens, themes } = specimenCopy[locale];
  const [activeTheme, setActiveTheme] = useState<AnyThemeMode>("halloween");
  const [selectedTab, setSelectedTab] = useState("all");
  const [channels, setChannels] = useState<string[]>(["lantern"]);
  const c = docsCopy(locale);
  const controller = useProductShellController({
    initialLocale: "en_PRODUCT",
    initialTheme: "halloween",
    seasonalThemes: ["halloween"],
    localeDefinitions: [{ locale: "en_PRODUCT", lang: "en", copy: productShellCopyFor("en") }] as const,
    requestPreferences: { pins: ["roster"], theme: "halloween" },
  });

  const handleThemeSelect = (mode: AnyThemeMode) => {
    setActiveTheme(mode);
    controller.setTheme(mode);
  };

  return (
    <>
      <section className="tcrn-doc-section" data-doc-seasonal-overview="">
        <Text>
          <code className="tcrn-doc-code">@tcrn/ui-tokens/halloween.css</code> ·{" "}
          <code className="tcrn-doc-code">data-tcrn-theme="halloween"</code>
        </Text>
        <div className="tcrn-doc-themes tcrn-doc-themes--three">
          {threeThemes.map((theme) => (
            <SeasonalThemeCard key={theme} theme={theme} locale={locale} />
          ))}
        </div>
      </section>

      <section className="tcrn-doc-section" data-doc-seasonal-shell="">
        <div className="tcrn-doc-brand-scales__head">
          <Heading level={2} visualLevel={3}>{themes.halloween} · ProductShell</Heading>
          <ButtonGroup ariaLabel="Active seasonal preview theme" size="sm" variant="secondary">
            {threeThemes.map((mode) => (
              <Button key={mode} aria-pressed={activeTheme === mode} onClick={() => handleThemeSelect(mode)}>
                {themes[mode]}
              </Button>
            ))}
          </ButtonGroup>
        </div>
        <div className="tcrn-doc-seasonal-shell" data-tcrn-theme={activeTheme}>
          <ProductShell
            productName="TCRN TMS"
            brandProductId="tms"
            moduleName={c.roster}
            currentRouteLabel={c.roster}
            navGroups={rosterGroups(locale)}
            locales={[{ locale: "en_PRODUCT", nativeName: "English", lang: "en" }]}
            seasonalThemes={["halloween"]}
            {...controller.productShellControlProps}
            currentTheme={activeTheme}
            onThemeChange={handleThemeSelect}
            landmarkLabel="Seasonal workspace"
            contentId="portal-seasonal-shell-workspace"
            contentRole="region"
            pageHeader={{
              title: "Seasonal theme shell check",
              description: `Rendering ProductShell inside data-tcrn-theme="${activeTheme}"`,
              headingLevel: 2,
              actions: (
                <div className="tcrn-doc-row">
                  <Button variant="primary" size="sm">Confirm cue</Button>
                  <Button variant="danger" size="sm">Reset</Button>
                </div>
              ),
            }}
          >
            <Tabs
              label="Cue queues"
              selectedId={selectedTab}
              onSelect={setSelectedTab}
              items={[
                { id: "all", label: "All 12" },
                { id: "active", label: "Active 8" },
                { id: "paused", label: "Paused 4" },
              ]}
            >
              <div className="tcrn-doc-seasonal-fields component-example-field-column">
                <SearchInput name="portal-shell-search" aria-label="Search queues" placeholder="Filter queues" shortcut="auto" />
                <MultiSelect
                  name="portal-shell-channels"
                  aria-label="Shell channels"
                  options={halloweenChoiceOptions}
                  value={channels}
                  onChange={setChannels}
                  presentation="dropdown"
                  emptySelectionLabel="Select channels"
                  clearSelectionLabel="Clear"
                />
                <Text size="meta">
                  <Icon name="palette" size="sm" /> Active surface attribute: <code className="tcrn-doc-code">{activeTheme}</code>
                </Text>
              </div>
            </Tabs>
          </ProductShell>
        </div>
      </section>

      <section className="tcrn-doc-section" data-doc-seasonal-tokens="">
        <Heading level={2} visualLevel={3}>{tokens.themed}</Heading>
        <div className="tcrn-doc-table-wrap">
          <table className="tcrn-doc-table">
            <thead>
              <tr>
                <th scope="col">{tokens.token}</th>
                <th scope="col">{themes.light}</th>
                <th scope="col">{themes.dark}</th>
                <th scope="col">{themes.halloween}</th>
              </tr>
            </thead>
            <tbody>
              {tcrnGplusThemedTokens.map((entry) => {
                const dark = darkByVar.get(entry.cssVar) ?? entry.dark;
                const halloween = halloweenByVar.get(entry.cssVar) ?? entry.light;
                return (
                  <tr key={entry.key}>
                    <td title={entry.cssVar}><code>{entry.key}</code></td>
                    <td title={entry.light}><span className="tcrn-doc-swatch" style={{ background: entry.light }} />{entry.light}</td>
                    <td title={dark}><span className="tcrn-doc-swatch" style={{ background: dark }} />{dark}</td>
                    <td title={halloween}><span className="tcrn-doc-swatch" style={{ background: halloween }} />{halloween}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="tcrn-doc-row">
        <a className="tcrn-link" href="/ai/4.3.0/pattern/seasonal-halloween-theme.json">
          Seasonal Halloween theme contract (JSON)
        </a>
      </div>
    </>
  );
}

function FeedbackDataPane({ theme, locale }: { theme: AnyThemeMode; locale: DocsLocale }) {
  const [selectedIds, setSelectedIds] = useState<string[]>(["msg-101"]);
  const themeLabel = specimenCopy[locale].themes[theme];

  const tableRows = [
    {
      id: "msg-101",
      author: (
        <span className="tcrn-doc-row">
          <Avatar name="Hoshino Hikari" size="sm" />
          <span>Hoshino Hikari</span>
        </span>
      ),
      channel: "Main stage",
      status: <StatusDot tone="positive" label="Cleared" />,
      score: "0.04",
    },
    {
      id: "msg-102",
      author: (
        <span className="tcrn-doc-row">
          <Avatar name="Kenji Sato" size="sm" />
          <span>Kenji Sato</span>
        </span>
      ),
      channel: "Member relay",
      status: <StatusDot tone="warning" label="Held for review" />,
      score: "0.78",
    },
  ];

  return (
    <div className="tcrn-doc-pane" data-tcrn-theme={theme} data-formal-theme={theme}>
      <Heading level={2} visualLevel={4}>{themeLabel}</Heading>
      <div className="tcrn-doc-paper">
        <Surface heading={<Heading level={3}>Feedback family</Heading>}>
          <div className="tcrn-doc-row">
            <Badge tone="neutral">Neutral</Badge>
            <Badge tone="positive">Cleared</Badge>
            <Badge tone="warning">Slow mode</Badge>
            <Badge tone="danger">Blocked</Badge>
            <Badge tone="accent">Pinned</Badge>
            <StatusBadge state={{ state: "ready" }} locale={locale} />
          </div>
          <div className="tcrn-doc-row">
            <StatusDot tone="neutral" label="Standby" />
            <StatusDot tone="positive" label="Connected" />
            <StatusDot tone="warning" label="Rate limited" />
            <StatusDot tone="danger" label="Disconnected" />
            <StatusDot tone="accent" aria-label={`Active indicator (${theme})`} />
          </div>
          <InlineAlert tone="warning" role="status">
            High chat velocity detected; automated phrase hold threshold lowered.
          </InlineAlert>
          <EnvironmentBanner label="Replay verification environment" state={{ state: "local_only", label: "Replay" }} tone="accent" locale={locale} />
          <StateSurface
            tone="positive"
            title="Ward boundary synchronized"
            description="All moderation filters match the active stream policy."
          />
          <div className="tcrn-doc-grid">
            <EmptyState
              title="No held messages"
              description="Messages matching hold rules will appear in this queue."
              action={<Button variant="secondary" size="sm">Refresh queue</Button>}
            />
            <ErrorState
              title="Relay stream interrupted"
              description="Reconnect the chat ingest socket to resume live moderation."
              action={<Button variant="primary" size="sm">Reconnect</Button>}
            />
          </div>
        </Surface>

        <Divider />

        <Surface heading={<Heading level={3}>DataDisplay family</Heading>}>
          <div className="tcrn-doc-row">
            <StatCard label="Processed / min" value="1,420" note="+12% vs baseline" tone="positive" />
            <StatCard label="Held in ward" value="7" note="2 awaiting moderator" tone="warning" />
            <StatCard label="Blocked bursts" value="19" note="Auto-muted" tone="danger" />
          </div>
          <div className="tcrn-doc-row">
            <Card tone="neutral">
              <Heading level={4}>Neutral card</Heading>
              <Text size="meta">1px hairline panel carrier</Text>
            </Card>
            <Card tone="raised">
              <Heading level={4}>Raised card</Heading>
              <Text size="meta">Tight s1 elevation carrier</Text>
            </Card>
            <Card tone="quiet">
              <Heading level={4}>Quiet card</Heading>
              <Text size="meta">Wash background carrier</Text>
            </Card>
          </div>
          <div className="tcrn-doc-row">
            <Avatar name="Aoi Takahashi" size="sm" />
            <Avatar name="Mika Lindqvist" size="md" />
            <Avatar name="Sora Takanashi" size="lg" />
          </div>
          <TableToolbar
            label={`Moderation toolbar (${theme})`}
            controlsId={`portal-moderation-table-${theme}`}
            searchLabel={`Filter stream messages (${theme})`}
            searchPlaceholder="Search author or channel"
            filterLabel="Message status"
            filterOptions={[
              { id: "held", label: "Held" },
              { id: "cleared", label: "Cleared" },
            ]}
            selectedCount={selectedIds.length}
            onClearSelection={() => setSelectedIds([])}
            bulkActions={<Button size="sm" variant="secondary">Approve selected</Button>}
            matchCountFormat={`${tableRows.length} messages`}
            locale={locale}
          />
          <div className="tcrn-doc-table-wrap">
            <TableShell
              label={`Moderation queue (${theme})`}
              selectableRows
              selectedRowIds={selectedIds}
              onSelectedRowIdsChange={setSelectedIds}
              columns={[
                { key: "author", label: "Author", width: "minmax(160px, 1.4fr)" },
                { key: "channel", label: "Channel", width: "minmax(110px, 1fr)" },
                { key: "status", label: "Status", width: "minmax(130px, 1fr)" },
                { key: "score", label: "Risk score", width: "96px", align: "end" },
              ]}
              rows={tableRows}
            />
          </div>
          <RecordTable
            locale={locale}
            selectableRows
            selectedRowIds={selectedIds.slice(0, 1)}
            onSelectedRowIdsChange={setSelectedIds}
            rows={[
              {
                id: "msg-101",
                title: "Phrase filter · main stage",
                summary: "Rule #14 matched burst cadence",
                state: { state: "ready" },
                owner: "Ward auto-triage",
                fields: [{ key: "updated", label: "Updated", value: "2m ago" }],
              },
            ]}
          />
          <KeyValueList
            items={[
              { key: "room", label: "Broadcast room", value: "Stage Alpha" },
              { key: "latency", label: "Ingest latency", value: "42 ms" },
              { key: "mode", label: "Protection mode", value: "Strict keyword + slow-mode" },
            ]}
          />
          <StagePipeline
            locale={locale}
            label={`Ingest pipeline (${theme})`}
            stages={[
              { id: "ingest", label: "Chat ingest", state: { state: "ready" }, owner: "Ingest worker", references: ["VW-PIPE-01"], nextAction: "Forward to classifier" },
              { id: "classify", label: "Classifier", state: { state: "ready" }, owner: "Policy engine", references: ["VW-PIPE-02"], nextAction: "Emit ward decision" },
              { id: "publish", label: "Overlay relay", state: { state: "local_only", label: "Standby" }, owner: "Stage sink", references: ["VW-PIPE-03"] },
            ]}
          />
          <RawPayloadBox
            label="Normalized event payload"
            copyLabel={`Copy payload ${theme}`}
            payload={'{\n  "event": "chat.message.held",\n  "channel": "stage-alpha",\n  "riskScore": 0.78\n}'}
          />
        </Surface>
      </div>
    </div>
  );
}

export function FeedbackDataSpecimen({ locale }: { locale: DocsLocale }) {
  const { themes } = specimenCopy[locale];
  const [filterTheme, setFilterTheme] = useState<"all" | AnyThemeMode>("all");
  const visibleThemes = filterTheme === "all" ? threeThemes : [filterTheme];

  return (
    <>
      <div className="tcrn-doc-row">
        <ButtonGroup ariaLabel="Filter preview theme" size="sm" variant="secondary">
          <Button aria-pressed={filterTheme === "all"} onClick={() => setFilterTheme("all")}>
            {docsCopy(locale).all}
          </Button>
          {threeThemes.map((mode) => (
            <Button key={mode} aria-pressed={filterTheme === mode} onClick={() => setFilterTheme(mode)}>
              {themes[mode]}
            </Button>
          ))}
        </ButtonGroup>
      </div>
      <div className="tcrn-doc-themes tcrn-doc-themes--stack">
        {visibleThemes.map((theme) => (
          <FeedbackDataPane key={theme} theme={theme} locale={locale} />
        ))}
      </div>
      <div className="tcrn-doc-row">
        <a className="tcrn-link" href="/ai/4.3.0/pattern/batch3-components-and-shell.json">
          Feedback &amp; DataDisplay contract (JSON)
        </a>
      </div>
    </>
  );
}

function LayoutOverlayPane({ theme, locale }: { theme: AnyThemeMode; locale: DocsLocale }) {
  const themeLabel = specimenCopy[locale].themes[theme];
  const [segment, setSegment] = useState("live");
  const [expanded, setExpanded] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [inlineConfirmArmed, setInlineConfirmArmed] = useState(true);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const popoverTriggerRef = useRef<HTMLButtonElement>(null);
  const dialogTriggerRef = useRef<HTMLButtonElement>(null);
  const confirmTriggerRef = useRef<HTMLButtonElement>(null);

  return (
    <div className="tcrn-doc-pane" data-tcrn-theme={theme} data-formal-theme={theme} data-batch3-overlay-pane={theme}>
      <Heading level={2} visualLevel={4}>{themeLabel}</Heading>
      <div className="tcrn-doc-paper">
        <SettingsLayout
          navigationLabel={`Ward settings sections (${theme})`}
          contentLabel={`Ward settings form (${theme})`}
          navigation={
            <>
              <Button variant="quiet" size="sm" aria-pressed>Ingest policy</Button>
              <Button variant="quiet" size="sm">Moderator roles</Button>
              <Button variant="quiet" size="sm">Webhook sinks</Button>
            </>
          }
          hostSwitcher={
            <>
              <Text tone="strong">Active room: Stage Alpha</Text>
              <SegmentedNav
                label={`Stream mode (${theme})`}
                onSelect={setSegment}
                items={[
                  { id: "live", label: "Live", selected: segment === "live" },
                  { id: "rehearsal", label: "Rehearsal", selected: segment === "rehearsal" },
                  { id: "standby", label: "Standby", selected: segment === "standby" },
                ]}
              />
            </>
          }
        >
          <SplitView
            label={`Rule list and inspector (${theme})`}
            detailPopulated
            list={
              <Card tone="neutral">
                <Heading level={4}>Active filter rules</Heading>
                <Text>1. Burst flood limiter (8 msg / 5s)</Text>
                <Text>2. Repeated link quarantine</Text>
              </Card>
            }
            detail={
              <Card tone="neutral">
                <Heading level={4}>Selected rule inspector</Heading>
                <Text>Quarantines unverified external links until moderator approval.</Text>
                <div className="component-example-field-column">
                  <Input name={`portal-threshold-${theme}`} aria-label={`Cooldown seconds (${theme})`} defaultValue="30" />
                </div>
              </Card>
            }
          />

          <div className="tcrn-doc-row">
            <Button variant="secondary" size="sm" aria-expanded={expanded} onClick={() => setExpanded((prev) => !prev)}>
              {expanded ? "Collapse advanced thresholds" : "Expand advanced thresholds"}
            </Button>
          </div>
          <CollapsibleRegion expanded={expanded}>
            <Card tone="quiet">
              <Text>Advanced escalation window: 120 seconds rolling burst memory.</Text>
            </Card>
          </CollapsibleRegion>
        </SettingsLayout>

        <Divider />

        <Surface
          heading={<Heading level={3}>Overlay family</Heading>}
          actions={
            <>
              <Button
                ref={menuTriggerRef}
                variant="secondary"
                size="sm"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                data-batch3-menu-trigger={theme}
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                Actions
              </Button>
              <Menu
                open={menuOpen}
                onOpenChange={setMenuOpen}
                triggerRef={menuTriggerRef}
                placement="bottom-end"
                label={`Moderation actions (${theme})`}
                items={[
                  { id: "approve", label: "Approve message", description: "Release immediately to live stage overlay" },
                  { id: "hold", label: "Escalate to lead", description: "Keep muted and notify shift lead" },
                  { id: "ban", label: "Ban sender", description: "Block account across current broadcast", tone: "danger" },
                ]}
              />
              <Button
                ref={popoverTriggerRef}
                variant="secondary"
                size="sm"
                aria-haspopup="dialog"
                aria-expanded={popoverOpen}
                data-batch3-popover-trigger={theme}
                onClick={() => setPopoverOpen((prev) => !prev)}
              >
                Limits
              </Button>
              <Popover
                title="Rate limit window"
                open={popoverOpen}
                onOpenChange={setPopoverOpen}
                triggerRef={popoverTriggerRef}
                placement="bottom-end"
              >
                <Text>Current bucket allows 4 messages per 10 seconds per viewer.</Text>
              </Popover>
            </>
          }
        >
          <div className="tcrn-doc-row">
            <Tooltip content="Anchored supplemental guidance" placement="top">
              <Button variant="quiet" size="sm">Hover or focus tooltip</Button>
            </Tooltip>
            <Button ref={dialogTriggerRef} variant="secondary" size="sm" onClick={() => setDialogOpen(true)}>
              Open policy modal
            </Button>
            <Dialog title="Broadcast ward policy" open={dialogOpen} onOpenChange={setDialogOpen} triggerRef={dialogTriggerRef}>
              <div className="tcrn-dialog__body">
                <Text>Changes apply immediately to connected ingest workers without dropping active sockets.</Text>
              </div>
              <div className="tcrn-dialog__actions">
                <Button variant="quiet" size="sm" onClick={() => setDialogOpen(false)}>Close</Button>
              </div>
            </Dialog>
            <Button ref={confirmTriggerRef} variant="danger" size="sm" onClick={() => setConfirmOpen(true)}>
              Purge held queue
            </Button>
            <ConfirmActionDialog
              open={confirmOpen}
              onOpenChange={setConfirmOpen}
              triggerRef={confirmTriggerRef}
              tone="danger"
              title="Purge 7 held messages?"
              message="Purged messages are removed from the moderation queue and will not reach the broadcast overlay."
              confirmLabel="Purge queue"
              cancelLabel="Cancel"
              onConfirm={() => setConfirmOpen(false)}
            />
          </div>
          <div data-batch3-following-flow={theme}>
            <Text size="meta">In-flow status line following anchored Menu and Popover triggers (0px shift invariant).</Text>
          </div>
          {inlineConfirmArmed ? (
            <InlineConfirmBar
              tone="warning"
              title="Reset slow-mode cooldown?"
              message="Viewers in Stage Alpha will immediately return to standard posting cadence."
              confirmLabel="Confirm reset"
              cancelLabel="Keep cooldown"
              onConfirm={() => setInlineConfirmArmed(false)}
              onCancel={() => setInlineConfirmArmed(false)}
            />
          ) : (
            <div className="tcrn-doc-row">
              <Button variant="secondary" size="sm" onClick={() => setInlineConfirmArmed(true)}>
                Arm inline confirmation bar
              </Button>
            </div>
          )}
        </Surface>
      </div>
    </div>
  );
}

export function LayoutOverlaySpecimen({ locale }: { locale: DocsLocale }) {
  const { themes } = specimenCopy[locale];
  const [filterTheme, setFilterTheme] = useState<"all" | AnyThemeMode>("all");
  const visibleThemes = filterTheme === "all" ? threeThemes : [filterTheme];

  return (
    <>
      <div className="tcrn-doc-row">
        <ButtonGroup ariaLabel="Filter preview theme" size="sm" variant="secondary">
          <Button aria-pressed={filterTheme === "all"} onClick={() => setFilterTheme("all")}>
            {docsCopy(locale).all}
          </Button>
          {threeThemes.map((mode) => (
            <Button key={mode} aria-pressed={filterTheme === mode} onClick={() => setFilterTheme(mode)}>
              {themes[mode]}
            </Button>
          ))}
        </ButtonGroup>
      </div>
      <div className="tcrn-doc-themes tcrn-doc-themes--stack">
        {visibleThemes.map((theme) => (
          <LayoutOverlayPane key={theme} theme={theme} locale={locale} />
        ))}
      </div>
      <div className="tcrn-doc-row">
        <a className="tcrn-link" href="/ai/4.3.0/pattern/batch3-components-and-shell.json">
          Layout &amp; Overlays contract (JSON)
        </a>
      </div>
    </>
  );
}

function ExtendedShellCard({ initialTheme, locale }: { initialTheme: ShellThemeMode; locale: DocsLocale }) {
  const [bannerVisible, setBannerVisible] = useState(true);
  const themeNames = specimenCopy[locale].themes;
  const controller = useProductShellController({
    initialLocale: "en_VW",
    initialTheme,
    seasonalThemes: ["halloween"],
    localeDefinitions: [{ locale: "en_VW", lang: "en", copy: productShellCopyFor("en") }] as const,
    requestPreferences: {
      pins: ["stream-queue", "triage-rules", "moderation-log", "obs-handbook", "archive-export"],
      theme: initialTheme,
    },
  });

  return (
    <section className="tcrn-doc-section" data-doc-extended-shell={initialTheme}>
      <Heading level={2} visualLevel={4}>{themeNames[controller.theme]}</Heading>
      <div className="tcrn-doc-seasonal-shell" data-tcrn-theme={controller.theme} data-batch3-shell-theme={initialTheme}>
        <ProductShell
          productName="VoxWard"
          brandProductId="voxward"
          moduleName="Stream queue"
          currentRouteLabel="Stream queue"
          navGroups={voxwardNavGroups}
          locales={[{ locale: "en_VW", nativeName: "English", lang: "en" }]}
          seasonalThemes={["halloween"]}
          {...controller.productShellControlProps}
          topBanner={
            bannerVisible ? (
              <EnvironmentBanner
                label="Sandbox stream relay · synthetic moderation feed"
                state={{ state: "local_only", label: "Sandbox" }}
                tone="warning"
                locale={locale}
              />
            ) : undefined
          }
          account={{ name: "Kaito Mori", initials: "KM" }}
          notifications={{ unread: 2 }}
          landmarkLabel={`VoxWard ${initialTheme}`}
          contentId={`portal-voxward-shell-${initialTheme}`}
          contentRole="region"
          pageHeader={{
            title: "Live stream moderation queue",
            description: `VoxWard shell specimen (${themeNames[controller.theme]})`,
            headingLevel: 2,
            actions: (
              <div className="tcrn-doc-row">
                <Button variant="secondary" size="sm" onClick={() => setBannerVisible((prev) => !prev)}>
                  {bannerVisible ? "Hide sandbox bar" : "Show sandbox bar"}
                </Button>
                <Button variant="primary" size="sm">
                  <Icon name="shield-check" size="sm" />
                  Apply ward rule
                </Button>
              </div>
            ),
          }}
        >
          <Surface
            heading={<Heading level={3}>Active channel guard</Heading>}
            actions={<StatusBadge state={{ state: "ready" }} locale={locale} />}
          >
            <Text>
              Left primary pins and right backoffice pins share identical internal spacing, separated by a 1×16 divider with external-link and disabled pin semantics.
            </Text>
          </Surface>
        </ProductShell>
      </div>
    </section>
  );
}

export function ExtendedShellSpecimen({ locale, entry }: { locale: DocsLocale; entry: DocsEntry }) {
  return (
    <>
      {threeThemes.map((theme) => (
        <ExtendedShellCard key={theme} initialTheme={theme} locale={locale} />
      ))}
      <div className="tcrn-doc-row">
        <LinkButton variant="secondary" size="sm" href={pageHref(locale, "brand-voxward", entry)}>
          VoxWard · {specimenCopy[locale].brand.openProduct}
          <Icon name="arrow-right" size="sm" />
        </LinkButton>
        <a className="tcrn-link" href="/ai/4.3.0/pattern/batch3-components-and-shell.json">
          Extended ProductShell contract (JSON)
        </a>
      </div>
    </>
  );
}

function PublicSitePane({ theme, locale }: { theme: AnyThemeMode; locale: DocsLocale }) {
  const themeLabel = specimenCopy[locale].themes[theme];
  return (
    <div className="tcrn-doc-pane" data-tcrn-theme={theme} data-formal-theme={theme}>
      <Heading level={2} visualLevel={4}>{themeLabel}</Heading>
      <div className="tcrn-doc-paper">
        <PublicSiteHeader
          productId="platform"
          locale={locale}
          homeHref="#public-site-overview"
          navLabel={`Public site navigation (${theme})`}
          navItems={[
            { id: "overview", label: "Overview", href: "#overview" },
            { id: "privacy", label: "Privacy", href: "#privacy", current: true },
            { id: "identity", label: "Identity", href: "#identity" },
            { id: "terms", label: "Terms", href: "#terms" },
          ]}
          controls={
            <ShellThemeToggle
              currentTheme={theme === "halloween" ? "dark" : theme}
              onThemeChange={() => {}}
              locale={locale}
              variant="quiet"
            />
          }
        />
        <EditorialArticle
          title="Privacy Policy & Hosted Service Data Handling"
          meta="Effective 2026-11-25 · TCRN Platform · contact@tcrn-platform.com"
          lead="How official hosted TCRN Platform services verify account ownership and keep third-party identity data minimal."
          backLink={{ label: "Back to TCRN Platform", href: "#overview" }}
          relatedLinks={[
            { id: "identity", label: "Unified Identity", href: "#identity" },
            { id: "terms", label: "Terms of Service", href: "#terms" },
          ]}
        >
          <section>
            <h2>1. Scope of Official Hosted Services</h2>
            <p>
              This policy applies only to official hosted deployments operated under TCRN Platform. Local tools and static packages run exclusively on your own machine.
            </p>
            <ul>
              <li>Minimal account identifier and verified email for sign-in sessions.</li>
              <li>No third-party advertising trackers or cross-site profiling cookies.</li>
            </ul>
            <EditorialNote>
              <strong>Zero built-in telemetry:</strong> all open-source TCRN repositories ship without analytics beacons or background network telemetry.
            </EditorialNote>
          </section>
        </EditorialArticle>
        <div className="tcrn-doc-row">
          <BrandIcon name="github" size="sm" title="GitHub 14px" />
          <BrandIcon name="github" size="md" title="GitHub 16px" />
          <BrandIcon name="github" size="lg" title="GitHub 20px" />
          <LinkButton variant="secondary" size="sm" href="https://github.com/The-Cloud-River-Network">
            <BrandIcon name="github" size="sm" />
            GitHub
          </LinkButton>
        </div>
        <PublicSiteFooter
          copyright="© 2026 TCRN Platform"
          navLabel={`Footer links (${theme})`}
          links={[
            { id: "privacy", label: "Privacy", href: "#privacy" },
            { id: "identity", label: "Identity", href: "#identity" },
            { id: "terms", label: "Terms", href: "#terms" },
            {
              id: "github",
              label: "GitHub",
              href: "https://github.com/The-Cloud-River-Network",
              external: true,
              icon: <BrandIcon name="github" size="sm" />,
            },
          ]}
        />
      </div>
    </div>
  );
}

export function PublicSiteSpecimen({ locale, entry }: { locale: DocsLocale; entry: DocsEntry }) {
  const { themes } = specimenCopy[locale];
  const [filterTheme, setFilterTheme] = useState<"all" | AnyThemeMode>("all");
  const visibleThemes = filterTheme === "all" ? threeThemes : [filterTheme];

  return (
    <>
      <div className="tcrn-doc-row">
        <ButtonGroup ariaLabel="Filter preview theme" size="sm" variant="secondary">
          <Button aria-pressed={filterTheme === "all"} onClick={() => setFilterTheme("all")}>
            {docsCopy(locale).all}
          </Button>
          {threeThemes.map((mode) => (
            <Button key={mode} aria-pressed={filterTheme === mode} onClick={() => setFilterTheme(mode)}>
              {themes[mode]}
            </Button>
          ))}
        </ButtonGroup>
      </div>
      <div className="tcrn-doc-themes tcrn-doc-themes--stack">
        {visibleThemes.map((theme) => (
          <PublicSitePane key={theme} theme={theme} locale={locale} />
        ))}
      </div>
      <div className="tcrn-doc-row">
        <LinkButton variant="secondary" size="sm" href={pageHref(locale, "brand-platform", entry)}>
          TCRN Platform · {specimenCopy[locale].brand.openProduct}
          <Icon name="arrow-right" size="sm" />
        </LinkButton>
        <a className="tcrn-link" href="/ai/4.3.0/pattern/batch3-components-and-shell.json">
          Public Site &amp; Editorial contract (JSON)
        </a>
      </div>
    </>
  );
}

type CollectiblesTab = "studio" | "tokens" | "packs" | "frames" | "backs";
type PackGalleryCategory = "general" | "series" | "select" | "envelope";

interface StudioPackPreset {
  id: string;
  category: PackGalleryCategory;
  variant: "foil" | "envelope";
  rarity: CollectibleRarity;
  base: string;
  accent: string;
  foil: string;
  crest: CollectibleEmblemKind;
  eyebrow: string;
  labelZh: string;
  labelEn: string;
  titleZh: string;
  titleEn: string;
  subZh: string;
  subEn: string;
  backIndex: number;
}

const STUDIO_PACK_PRESETS: readonly StudioPackPreset[] = [
  { id: "archive", category: "general", variant: "foil", rarity: "n", base: "#133c3b", accent: "#5cb5aa", foil: "#e8d5a3", crest: "radio", eyebrow: "ARCHIVE · I", labelZh: "全集基础包", labelEn: "Archive Basic", titleZh: "典藏星图·基础包", titleEn: "Archive · Basic", subZh: "通用典藏系列 · 全收录", subEn: "General Archival Series", backIndex: 0 },
  { id: "prism", category: "series", variant: "foil", rarity: "sr", base: "#1b2b46", accent: "#d95264", foil: "#f0d7b8", crest: "prism", eyebrow: "SERIES · PRISM", labelZh: "光学棱镜稀有包", labelEn: "Prism Rare", titleZh: "光学棱镜·稀有包", titleEn: "Prism · Rare", subZh: "系列雕花 · 虹彩光学棱镜", subEn: "Optical Prism Crest", backIndex: 6 },
  { id: "celestial", category: "series", variant: "foil", rarity: "ssr", base: "#123b58", accent: "#4db8e3", foil: "#dff5ff", crest: "tri_star", eyebrow: "SERIES · STAGE", labelZh: "双星天幕精选包", labelEn: "Twin-Star Premier", titleZh: "双星天幕·精选包", titleEn: "Twin-Star · Premier", subZh: "系列雕花 · 双星天幕舞台", subEn: "Twin-Star Stage Crest", backIndex: 7 },
  { id: "reticle", category: "series", variant: "foil", rarity: "ur", base: "#211c37", accent: "#d63a7c", foil: "#f2cde0", crest: "crosshair", eyebrow: "SERIES · RETICLE", labelZh: "战术准星特别包", labelEn: "Reticle Special", titleZh: "战术准星·特别包", titleEn: "Reticle · Special", subZh: "系列雕花 · 疾风战术准星", subEn: "Tactical Reticle Crest", backIndex: 8 },
  { id: "petal", category: "series", variant: "foil", rarity: "sr", base: "#3a1e30", accent: "#e892a8", foil: "#f5e3c2", crest: "constellation", eyebrow: "SERIES · CONSTELLATION", labelZh: "星云轨道雕花包", labelEn: "Constellation Crest", titleZh: "星云轨道·稀有包", titleEn: "Constellation · Rare", subZh: "系列雕花 · 星轨六芒浮雕", subEn: "Constellation Crest", backIndex: 9 },
  { id: "compass", category: "series", variant: "foil", rarity: "r", base: "#1b3328", accent: "#5cb896", foil: "#e7d8a8", crest: "compass", eyebrow: "SERIES · COMPASS", labelZh: "星盘罗经雕花包", labelEn: "Compass Crest", titleZh: "星盘罗经·精印包", titleEn: "Compass · Fine", subZh: "系列雕花 · 航海八分罗经", subEn: "Archival Compass Crest", backIndex: 10 },
  { id: "crown", category: "select", variant: "foil", rarity: "ur", base: "#45182d", accent: "#e06d88", foil: "#f7dfad", crest: "crown", eyebrow: "SELECT · CROWN", labelZh: "精选星冠特印包", labelEn: "Crown Special", titleZh: "星冠特印·特别包", titleEn: "Crown · Special", subZh: "双杖星冠 · 特印典藏", subEn: "Ceremonial Crown Edition", backIndex: 12 },
  { id: "envelope", category: "envelope", variant: "envelope", rarity: "ssr", base: "#1c3c4a", accent: "#e8c474", foil: "#f5e3b0", crest: "compass", eyebrow: "GIFT SEAL", labelZh: "火漆星缄礼封", labelEn: "Wax-Sealed Gift", titleZh: "火漆星缄礼封", titleEn: "Wax-Sealed Gift", subZh: "拆开赠卡封缄", subEn: "Unseal Gifted Card", backIndex: 13 },
];

const STUDIO_HEADER_PRESET_IDS = ["archive", "prism", "celestial", "reticle", "crown", "envelope"] as const;

function buildDemoTenDeck(isZh: boolean): CardDeckItem[] {
  const baseRows: Array<{
    id: string;
    rarity: CollectibleRarity;
    titleZh: string;
    titleEn: string;
    editionZh: string;
    editionEn: string;
    metaZh: string;
    metaEn: string;
    serial: string;
    backingIdx: number;
    stats: readonly [number, number, number, number, number, number];
    quoteZh: string;
    quoteEn: string;
  }> = [
    { id: "d01", rarity: "r", titleZh: "普鲁士星图", titleEn: "Prussian Chart", editionZh: "精印一版", editionEn: "Edition I", metaZh: "系列 I · 钴蓝珐琅 · 1:2 标本", metaEn: "Series I · Cobalt Enamel · 1:2", serial: "NO. 001020301", backingIdx: 6, stats: [54, 58, 62, 50, 56, 55], quoteZh: "钴蓝珐琅与拉丝黄铜铆边。", quoteEn: "Prussian cobalt enamel and brushed brass studs." },
    { id: "d02", rarity: "sr", titleZh: "紫晶绒面版", titleEn: "Amethyst Velvet", editionZh: "银叶特印", editionEn: "Silver Foil", metaZh: "系列 II · 925 银叶 · 1:2 标本", metaEn: "Series II · 925 Silver · 1:2", serial: "NO. 001020302", backingIdx: 16, stats: [72, 76, 78, 74, 75, 73], quoteZh: "紫晶星痕裂空，Art Deco 银扣。", quoteEn: "Amethyst velvet with Art Deco silver corner reliefs." },
    { id: "d03", rarity: "n", titleZh: "档案石纸版", titleEn: "Archival Stone", editionZh: "素压常驻", editionEn: "Standard", metaZh: "系列 I · 暖白亚麻 · 1:2 标本", metaEn: "Series I · Warm Linen · 1:2", serial: "NO. 001020303", backingIdx: 0, stats: [34, 38, 42, 30, 36, 38], quoteZh: "TCRN 暖白棉纸与双细线盲压。", quoteEn: "Warm cotton cardstock with blind-debossed rules." },
    { id: "d04", rarity: "ssr", titleZh: "佛罗伦萨鎏金", titleEn: "Florentine Gold", editionZh: "日冕浮雕", editionEn: "Corona Relief", metaZh: "系列 III · 鎏金箔面 · 1:2 标本", metaEn: "Series III · Gold Leaf · 1:2", serial: "NO. 001020304", backingIdx: 5, stats: [88, 90, 92, 89, 87, 86], quoteZh: "双阶建筑浮雕与鎏金太阳日冕。", quoteEn: "Stepped relief frame with burnished gold corona." },
    { id: "d05", rarity: "r", titleZh: "青瓷云母版", titleEn: "Celadon Mica", editionZh: "精印二版", editionEn: "Edition II", metaZh: "系列 I · 钴蓝珐琅 · 1:2 标本", metaEn: "Series I · Cobalt Enamel · 1:2", serial: "NO. 001020305", backingIdx: 4, stats: [56, 60, 58, 52, 54, 57], quoteZh: "青海波微雕底纹映衬钴蓝外框。", quoteEn: "Wave micro-engraving framed in Prussian enamel." },
    { id: "d06", rarity: "sr", titleZh: "王庭百合锦", titleEn: "Fleur Damask", editionZh: "银叶典藏", editionEn: "Silver Reserve", metaZh: "系列 II · 925 银叶 · 1:2 标本", metaEn: "Series II · 925 Silver · 1:2", serial: "NO. 001020306", backingIdx: 15, stats: [74, 75, 80, 71, 77, 74], quoteZh: "暗纹锦缎配纯银菱形角扣。", quoteEn: "Damask backdrop with sterling diamond studs." },
    { id: "d07", rarity: "r", titleZh: "森林藤叶版", titleEn: "Forest Canopy", editionZh: "精印三版", editionEn: "Edition III", metaZh: "系列 I · 钴蓝珐琅 · 1:2 标本", metaEn: "Series I · Cobalt Enamel · 1:2", serial: "NO. 001020307", backingIdx: 17, stats: [55, 59, 64, 49, 58, 56], quoteZh: "森林藤叶底纸与微缩档案视窗。", quoteEn: "Botanical filigree paper with archival specimen window." },
    { id: "d08", rarity: "ur", titleZh: "绯红蛋白石", titleEn: "Crimson Opal", editionZh: "虹彩星冕", editionEn: "Prism Crown", metaZh: "系列 IV · 全息光栅 · 1:2 标本", metaEn: "Series IV · Opal Prism · 1:2", serial: "NO. 001020308", backingIdx: 19, stats: [95, 96, 100, 97, 98, 96], quoteZh: "绯红蛋白石全息棱镜与双翼星冕。", quoteEn: "Crimson opal diffraction prism with dual wing crown." },
    { id: "d09", rarity: "sr", titleZh: "深海波光珠", titleEn: "Abyssal Pearl", editionZh: "银叶二版", editionEn: "Silver II", metaZh: "系列 II · 925 银叶 · 1:2 标本", metaEn: "Series II · 925 Silver · 1:2", serial: "NO. 001020309", backingIdx: 14, stats: [71, 77, 76, 73, 74, 75], quoteZh: "深海折射光纹与银叶切角边框。", quoteEn: "Caustic deep-sea refraction with mitered silver trim." },
    { id: "d10", rarity: "r", titleZh: "鎏金五线谱", titleEn: "Gilded Staff", editionZh: "乐章精印", editionEn: "Score Print", metaZh: "系列 I · 钴蓝珐琅 · 1:2 标本", metaEn: "Series I · Cobalt Enamel · 1:2", serial: "NO. 001020310", backingIdx: 9, stats: [58, 61, 60, 54, 57, 59], quoteZh: "五线谱微雕纸面与黄铜铆钉。", quoteEn: "Engraved musical staff cardstock with brass rivets." },
  ];
  return baseRows.map((row) => {
    const tier = tcrnCollectibleTierSpecs[row.rarity];
    const bk = tcrnCollectibleBackingSpecs[row.backingIdx] ?? tcrnCollectibleBackingSpecs[0];
    return {
      id: row.id,
      rarity: row.rarity,
      title: isZh ? row.titleZh : row.titleEn,
      edition: isZh ? row.editionZh : row.editionEn,
      metaLine: isZh ? row.metaZh : row.metaEn,
      serial: row.serial,
      backingSpec: bk,
      snapshot: isZh
        ? [
            { label: "版次", value: row.editionZh.slice(0, 4) },
            { label: "工艺", value: tier.labelZh },
            { label: "纸基", value: bk.nameZh.slice(0, 4) },
          ]
        : [
            { label: "EDITION", value: row.editionEn.slice(0, 8) },
            { label: "FINISH", value: tier.labelEn },
            { label: "STOCK", value: bk.nameEn.slice(0, 8) },
          ],
      quoteLabel: isZh ? "档案注记" : "ARCHIVAL NOTE",
      quote: isZh ? row.quoteZh : row.quoteEn,
      statLabels: isZh ? ["质感", "雕花", "箔泽", "留白", "对称", "对比"] : ["TEX", "ENG", "FOIL", "AIR", "SYM", "CTR"],
      stats: row.stats,
      tagLabel: isZh ? "特征" : "TRAITS",
      tags: tier.demoTags,
      moreLabel: tier.demoMore > 0 ? (isZh ? `更多 ${tier.demoMore}` : `+${tier.demoMore}`) : "",
    };
  });
}

function MaterialSwatchCard({
  label,
  background,
  color,
  holo,
  gyroController,
}: {
  label: string;
  background: string;
  color: string;
  holo: boolean;
  gyroController: ReturnType<typeof useTcrnGyro>["controller"];
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    return gyroController.register(ref.current, { scale: 1, parallaxPx: 6 });
  }, [gyroController]);

  return (
    <div
      ref={ref}
      className={`tcrn-material-swatch tcrn-tactile-tilt${active ? " tcrn-tactile-tilt--active" : ""}`}
      style={{ background, color }}
      onPointerMove={(event) => {
        if (!ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const px = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
        const py = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
        setActive(true);
        gyroController.setPointerOverride(ref.current, true);
        ref.current.style.setProperty("--rx", `${((0.5 - py) * 14).toFixed(2)}deg`);
        ref.current.style.setProperty("--ry", `${((px - 0.5) * 16).toFixed(2)}deg`);
        ref.current.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
        ref.current.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
        ref.current.style.setProperty("--sheen-op", "1");
      }}
      onPointerLeave={() => {
        if (!ref.current) return;
        setActive(false);
        gyroController.setPointerOverride(ref.current, false);
        if (!gyroController.enabled) {
          ref.current.style.setProperty("--rx", "0deg");
          ref.current.style.setProperty("--ry", "0deg");
          ref.current.style.setProperty("--sheen-op", "0");
        }
      }}
    >
      <span className="tcrn-material-swatch__label">{label}</span>
      <div className="tcrn-tactile-sheen" aria-hidden="true" />
      {holo ? <div className="tcrn-tactile-holo" aria-hidden="true" /> : null}
    </div>
  );
}

export function CollectiblesSpecimen({ locale }: { locale: DocsLocale }) {
  const isZh = locale === "zh-CN";
  const [tab, setTab] = useState<CollectiblesTab>("studio");
  const [packPresetId, setPackPresetId] = useState<string>("archive");
  const [simTier, setSimTier] = useState<CollectibleRarity>("ur");
  const [studioMode, setStudioMode] = useState<"single" | "ten">("single");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [stagePhase, setStagePhase] = useState<"pack" | "reveal">("pack");
  const [packTorn, setPackTorn] = useState(false);
  const [singleFlipped, setSingleFlipped] = useState(true);
  const [fxFrames, setFxFrames] = useState(0);
  const [gyroFrames, setGyroFrames] = useState(0);
  const [packGalleryCat, setPackGalleryCat] = useState<PackGalleryCategory>("series");
  const [packGallerySeriesId, setPackGallerySeriesId] = useState<string>("prism");
  const [backingIndex, setBackingIndex] = useState(17);
  const [zoomItem, setZoomItem] = useState<CardDeckItem | null>(null);

  const stageRef = useRef<CollectibleStageHandle | null>(null);
  const packRef = useRef<{ triggerAutoTear: () => void } | null>(null);
  const padRef = useRef<HTMLDivElement | null>(null);
  const padDragRef = useRef(false);
  const zoomTriggerRef = useRef<HTMLButtonElement | null>(null);

  const { controller, state: gyroState } = useTcrnGyro({
    onFrame: () => setGyroFrames((count) => count + 1),
    onIdle: () => setGyroFrames(0),
  });

  const demoTenDeck = useMemo(() => buildDemoTenDeck(isZh), [isZh]);
  const totalActiveFrames = fxFrames + gyroFrames;

  const headerPresets = useMemo(
    () => STUDIO_HEADER_PRESET_IDS.map((id) => STUDIO_PACK_PRESETS.find((item) => item.id === id)!),
    []
  );
  const seriesPresets = useMemo(
    () => STUDIO_PACK_PRESETS.filter((item) => item.category === "series"),
    []
  );

  const activePreset = STUDIO_PACK_PRESETS.find((item) => item.id === packPresetId) ?? STUDIO_PACK_PRESETS[0];
  const activeGalleryPreset =
    packGalleryCat === "general"
      ? STUDIO_PACK_PRESETS.find((item) => item.id === "archive")!
      : packGalleryCat === "select"
        ? STUDIO_PACK_PRESETS.find((item) => item.id === "crown")!
        : packGalleryCat === "envelope"
          ? STUDIO_PACK_PRESETS.find((item) => item.id === "envelope")!
          : seriesPresets.find((item) => item.id === packGallerySeriesId) ?? seriesPresets[0];
  const activeTierSpec = tcrnCollectibleTierSpecs[simTier];
  const activeBacking = tcrnCollectibleBackingSpecs[backingIndex] ?? tcrnCollectibleBackingSpecs[0];

  const resetStudio = (nextMode?: "single" | "ten", nextTier?: CollectibleRarity, nextPack?: string) => {
    stageRef.current?.clearEffects();
    if (nextMode) setStudioMode(nextMode);
    if (nextTier) setSimTier(nextTier);
    if (nextPack) setPackPresetId(nextPack);
    setPackTorn(false);
    setStagePhase("pack");
    setSingleFlipped(true);
  };

  const handlePackRupture = () => {
    const previewTier: CollectibleRarity = studioMode === "ten" ? "ur" : simTier;
    setPackTorn(true);
    stageRef.current?.triggerTearSlash(previewTier);
    stageRef.current?.fireParticles(previewTier, 0.25, "shrapnel");
    window.setTimeout(() => {
      setStagePhase("reveal");
      if (studioMode === "single") {
        setSingleFlipped(true);
        const delay =
          stageRef.current?.playCutIn(simTier, {
            sr: isZh ? "✦ SR 特别演出 · 紫晶星痕裂空 ✦" : "✦ SR CEREMONY · AMETHYST CROSS SLASH ✦",
            ssr: isZh ? "❖ SSR 特别演出 · 佛罗伦萨鎏金日冕 ❖" : "❖ SSR CEREMONY · FLORENTINE GOLD CORONA ❖",
            ur: isZh ? "★ UR 极境破封 · 绯红蛋白石虹彩星冕 ★" : "★ UR ASCENSION · CRIMSON OPAL PRISM CROWN ★",
          }) ?? 140;
        window.setTimeout(() => {
          stageRef.current?.triggerBurst(simTier);
          setSingleFlipped(false);
        }, delay);
      }
    }, reducedMotion ? 160 : 520);
  };

  const moveGyroFromPad = (clientX: number, clientY: number) => {
    if (!padRef.current) return;
    const rect = padRef.current.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height) * 2 - 1));
    controller.setSimulatedTilt(-ny * 14, nx * 14);
  };

  const dotLeft = `${(50 + (gyroState.ry / 14) * 38).toFixed(1)}%`;
  const dotTop = `${(50 - (gyroState.rx / 14) * 38).toFixed(1)}%`;

  const gyroStatusLabel =
    gyroState.mode === "simulated"
      ? isZh ? "桌面模拟中" : "Simulated"
      : gyroState.mode === "native"
        ? isZh ? "原生陀螺仪已监听" : "Native active"
        : gyroState.mode === "denied"
          ? isZh ? "陀螺仪权限未授予 · 请用桌面摇杆" : "Gyro denied · use desktop pad"
          : gyroState.mode === "unsupported"
            ? isZh ? "当前环境无陀螺仪 · 请用桌面摇杆" : "Gyro unsupported · use desktop pad"
            : isZh ? "待机 · 指针倾斜就绪" : "Idle · pointer tilt ready";

  return (
    <>
      <div className="tcrn-doc-row" style={{ justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" }}>
        <ButtonGroup ariaLabel={isZh ? "收藏品扩展验收模块" : "Collectibles acceptance sections"} size="sm" variant="secondary">
          {([
            ["studio", isZh ? "1. 互动撕封与五档翻牌演播厅" : "1. Live Motion Studio"],
            ["tokens", isZh ? "2. 扩展 Token 与触感材质板" : "2. Tokens & Materials"],
            ["packs", isZh ? "3. 高精度矢量卡包与礼封" : "3. Vector Packs"],
            ["frames", isZh ? "4. 1∶2 五档卡框与 24 底纹" : "4. 1:2 Frames & 24 Backings"],
            ["backs", isZh ? "5. 14 款对称雕花卡背" : "5. 14 Engraved Backs"],
          ] as const).map(([key, label]) => (
            <Button key={key} aria-pressed={tab === key} onClick={() => setTab(key)}>
              {label}
            </Button>
          ))}
        </ButtonGroup>
        <Badge tone={totalActiveFrames > 0 ? "accent" : "neutral"}>
          {totalActiveFrames > 0
            ? isZh
              ? `活跃绘制 rAF: ${totalActiveFrames} 帧（限时自动停止）`
              : `Active rAF: ${totalActiveFrames} frames (auto-stop)`
            : isZh
              ? "空闲绘制 rAF: 0/s（静止零重绘）"
              : "Idle rAF: 0/s (zero idle repaint)"}
        </Badge>
      </div>

      {tab === "studio" ? (
        <section className="tcrn-doc-section" data-collectibles-section="studio">
          <CollectibleStage
            ref={stageRef}
            ambientRarity={studioMode === "ten" ? "ur" : simTier}
            reducedMotion={reducedMotion}
            onFxFrame={(active, count) => setFxFrames(active ? count : 0)}
            eyebrow={isZh ? "暗室开包演播厅 · 2D 跟手撕封 / 5 档翻卡 / SR·SSR·UR 特别演出" : "ARCHIVAL MOTION STUDIO · 2D TEAR / 5-TIER FLIP / CUT-IN CEREMONIES"}
            title={isZh ? "互动撕封与五档翻牌演播厅" : "Interactive Tear & Tiered Flip Studio"}
            actions={
              <div className="tcrn-doc-row" style={{ gap: "var(--tcrn-space-2)", flexWrap: "wrap" }}>
                <div className="tcrn-doc-row" style={{ gap: "var(--tcrn-space-1)" }}>
                  {headerPresets.map((preset) => (
                    <Button
                      key={preset.id}
                      size="sm"
                      variant={packPresetId === preset.id ? "primary" : "secondary"}
                      aria-pressed={packPresetId === preset.id}
                      onClick={() => resetStudio(undefined, undefined, preset.id)}
                    >
                      {isZh ? preset.labelZh : preset.labelEn}
                    </Button>
                  ))}
                </div>
                <ButtonGroup ariaLabel="Simulated rarity tier" size="sm" variant="secondary">
                  {tcrnCollectibleRarities.map((tier) => (
                    <Button
                      key={tier}
                      aria-pressed={simTier === tier}
                      onClick={() => resetStudio(undefined, tier, undefined)}
                    >
                      {tier.toUpperCase()}
                    </Button>
                  ))}
                </ButtonGroup>
                <ButtonGroup ariaLabel="Studio mode" size="sm" variant="secondary">
                  <Button aria-pressed={studioMode === "single"} onClick={() => resetStudio("single")}>
                    {isZh ? "单包撕封" : "Single pull"}
                  </Button>
                  <Button aria-pressed={studioMode === "ten"} onClick={() => resetStudio("ten")}>
                    {isZh ? "十连牌堆划走翻开" : "10-pull swipe stack"}
                  </Button>
                </ButtonGroup>
                <label style={{ display: "inline-flex", alignItems: "center", gap: "var(--tcrn-space-1h)", color: "var(--tcrn-stage-ink-2)", cursor: "pointer" }}>
                  <Checkbox
                    checked={reducedMotion}
                    onChange={(event) => setReducedMotion(event.currentTarget.checked)}
                  />
                  <span>{isZh ? "减少动态效果" : "Reduced motion"}</span>
                </label>
              </div>
            }
            gyroBar={
              <>
                <span style={{ color: "var(--tcrn-stage-ink)", fontWeight: 600 }}>
                  {isZh ? "原生陀螺仪联动（卡包 + 卡片）" : "Native Gyroscope (Packs + Cards)"}
                </span>
                <Button size="sm" variant="primary" onClick={() => { void controller.enableNative(); }}>
                  {isZh ? "启用手机陀螺仪" : "Enable device gyro"}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    controller.calibrate();
                    setGyroFrames(0);
                  }}
                >
                  {isZh ? "重新归零校准" : "Recalibrate"}
                </Button>
                <Badge tone={gyroState.mode === "denied" || gyroState.mode === "unsupported" ? "warning" : gyroState.enabled ? "accent" : "neutral"}>
                  {gyroStatusLabel}
                </Badge>
                <div style={{ display: "inline-flex", alignItems: "center", gap: "var(--tcrn-space-2)", marginInlineStart: "auto" }}>
                  <div
                    ref={padRef}
                    className="tcrn-gyro-pad"
                    title={isZh ? "按住拖动模拟手机陀螺仪三维倾斜" : "Drag to simulate 3D device orientation"}
                    onPointerDown={(event) => {
                      padDragRef.current = true;
                      event.currentTarget.setPointerCapture?.(event.pointerId);
                      moveGyroFromPad(event.clientX, event.clientY);
                    }}
                    onPointerMove={(event) => {
                      if (padDragRef.current) moveGyroFromPad(event.clientX, event.clientY);
                    }}
                    onPointerUp={() => { padDragRef.current = false; }}
                    onPointerCancel={() => { padDragRef.current = false; }}
                  >
                    <div className="tcrn-gyro-pad__dot" style={{ left: dotLeft, top: dotTop }} />
                  </div>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <span style={{ color: "var(--tcrn-stage-ink)", fontWeight: 600 }}>
                      {isZh ? "桌面陀螺仪模拟摇杆" : "Desktop tilt joystick"}
                    </span>
                    <span style={{ fontFamily: "var(--tcrn-type-family-mono)" }}>
                      X: {gyroState.rx >= 0 ? "+" : ""}{gyroState.rx.toFixed(1)}° · Y: {gyroState.ry >= 0 ? "+" : ""}{gyroState.ry.toFixed(1)}°
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      controller.disable();
                      setGyroFrames(0);
                    }}
                  >
                    {isZh ? "回正" : "Reset"}
                  </Button>
                </div>
              </>
            }
          >
            {stagePhase === "pack" ? (
              <>
                <FoilPack
                  ref={packRef}
                  variant={activePreset.variant}
                  rarity={studioMode === "ten" && activePreset.rarity === "n" ? "sr" : activePreset.rarity}
                  previewRarity={studioMode === "ten" ? "ur" : simTier}
                  crest={activePreset.crest}
                  eyebrow={activePreset.eyebrow}
                  title={isZh ? activePreset.titleZh : activePreset.titleEn}
                  subtitle={isZh ? activePreset.subZh : activePreset.subEn}
                  tierPillLabel={activePreset.variant === "envelope" ? (isZh ? "火漆礼封" : "GIFT SEAL") : (isZh ? tcrnCollectibleTierSpecs[activePreset.rarity].packName : tcrnCollectibleTierSpecs[activePreset.rarity].packNameEn)}
                  countLabel={studioMode === "ten" ? "10 CARDS" : "1 CARD"}
                  cornerBadge={studioMode === "ten" ? (isZh ? "×10 连抽" : "×10 PULL") : undefined}
                  hintText={
                    studioMode === "ten"
                      ? isZh ? "拖拽顶封撕开 ×10 豪华包（拖过 35% 迸发预告火花）" : "Drag top seal right (>35% sparks, ≥62% tears)"
                      : isZh ? "按住顶部虚线向右拖拽撕封（支持手机陀螺仪晃动反光）" : "Drag right across top perforation to tear"
                  }
                  palette={{ base: activePreset.base, accent: activePreset.accent, foil: activePreset.foil }}
                  torn={packTorn}
                  reducedMotion={reducedMotion}
                  onTearSpark={(progress) => stageRef.current?.emitTearSpark(progress, studioMode === "ten" ? "ur" : simTier)}
                  onTearComplete={handlePackRupture}
                  gyroController={controller}
                />
                <div className="tcrn-doc-row">
                  <Button variant="primary" size="sm" onClick={() => packRef.current?.triggerAutoTear()}>
                    {studioMode === "ten"
                      ? isZh ? "一键撕开十连包 → 进入牌堆逐张翻开" : "Auto-tear ×10 pack → open swipe deck"
                      : isZh ? "一键演示完整撕封 + 特别演出 →" : "Demo smooth tear + ceremony →"}
                  </Button>
                  <span style={{ fontFamily: "var(--tcrn-type-family-mono)", color: "var(--tcrn-stage-ink-2)" }}>
                    {studioMode === "ten"
                      ? isZh ? "含 SR / SSR / UR 特别演出 · 10 张牌堆可点击/划走" : "Includes SR / SSR / UR ceremonies · swipeable 10-card stack"
                      : isZh
                        ? `当前演示：${activePreset.titleZh} → 出货 ${activeTierSpec.code}${["sr", "ssr", "ur"].includes(simTier) ? "（触发专属特别动画）" : "（轻快直翻）"}`
                        : `Demo: ${activePreset.titleEn} → ${activeTierSpec.code}`}
                  </span>
                </div>
              </>
            ) : studioMode === "single" ? (
              <>
                <TactileCard
                  rarity={simTier}
                  size="lg"
                  title={isZh ? activeTierSpec.labelZh + "典藏版" : activeTierSpec.labelEn + " Specimen"}
                  edition={isZh ? "建筑雕花框" : "Archival Frame"}
                  metaLine={isZh ? `${activeTierSpec.subtitleZh} · 1:2 严格比例` : `${activeTierSpec.subtitleEn} · Strict 1:2`}
                  serial="NO. 0042010808"
                  backingSpec={activeBacking}
                  cardBackSpec={tcrnCollectibleCardBackSpecs[activePreset.backIndex]}
                  snapshot={
                    isZh
                      ? [
                          { label: "版次", value: "第一版" },
                          { label: "工艺", value: activeTierSpec.labelZh },
                          { label: "纸基", value: activeBacking.nameZh.slice(0, 4) },
                        ]
                      : undefined
                  }
                  quoteLabel={isZh ? "档案注记" : "ARCHIVAL NOTE"}
                  statLabels={isZh ? ["质感", "雕花", "箔泽", "留白", "对称", "对比"] : ["TEX", "ENG", "FOIL", "AIR", "SYM", "CTR"]}
                  stats={activeTierSpec.demoStats}
                  tagLabel={isZh ? "特征" : "TRAITS"}
                  tags={activeTierSpec.demoTags}
                  moreLabel={activeTierSpec.demoMore > 0 ? (isZh ? `更多 ${activeTierSpec.demoMore}` : `+${activeTierSpec.demoMore}`) : ""}
                  quote={isZh ? "暖白档案棉纸、矿物箔色板与零静止重绘光栅。" : "Archival cotton cardstock, mineral foil relief, and zero-idle sheen."}
                  flipped={singleFlipped}
                  urSpin={simTier === "ur"}
                  reducedMotion={reducedMotion}
                  showSweep={!singleFlipped}
                  flippable
                  onFlipChange={setSingleFlipped}
                  gyroController={controller}
                />
                <div className="tcrn-doc-row">
                  <Button variant="primary" size="sm" onClick={() => resetStudio("single")}>
                    {isZh ? "撕下一包（重播撕封与特别演出）" : "Tear next pack (replay ceremony)"}
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => setSingleFlipped((prev) => !prev)}>
                    {isZh ? "正反面翻看" : "Flip front / back"}
                  </Button>
                </div>
              </>
            ) : (
              <CardDeckStack
                items={demoTenDeck}
                skipLabel={isZh ? "跳过剩余，直达十连总览" : "Skip to 10-card summary"}
                flipActionLabel={isZh ? "点击翻开当前卡" : "Flip top card"}
                nextLabel={isZh ? "划走看下一张 →" : "Swipe next →"}
                replayLabel={isZh ? "再撕一包十连" : "Replay 10-pull deck"}
                summaryTitle={isZh ? "十连开包总览（点击任意卡面放大检视）" : "10-Card Summary (Click any card to inspect)"}
                hintLabel={isZh ? "点击卡背翻开（SR 以上触发特别演出）· 向左/右/上划走切下一张（支持 Space / → / ←）" : "Click to flip (SR+ triggers ceremony) · drag or press Space / →"}
                deckProgressLabel={isZh ? "十连抽卡进度" : "Deck progress"}
                reducedMotion={reducedMotion}
                keyboardEnabled={!zoomItem}
                gyroController={controller}
                onBeforeFlip={(item) => {
                  const delay =
                    stageRef.current?.playCutIn(item.rarity, {
                      sr: isZh ? "✦ SR 特别演出 · 紫晶星痕裂空 ✦" : "✦ SR CEREMONY · AMETHYST CROSS SLASH ✦",
                      ssr: isZh ? "❖ SSR 特别演出 · 佛罗伦萨鎏金日冕 ❖" : "❖ SSR CEREMONY · FLORENTINE GOLD CORONA ❖",
                      ur: isZh ? "★ UR 极境破封 · 绯红蛋白石虹彩星冕 ★" : "★ UR ASCENSION · CRIMSON OPAL PRISM CROWN ★",
                    }) ?? 120;
                  window.setTimeout(() => stageRef.current?.triggerBurst(item.rarity), delay);
                  return delay;
                }}
                onInspectSummaryCard={(item) => setZoomItem(item)}
                onReplay={() => resetStudio("ten")}
              />
            )}
          </CollectibleStage>
        </section>
      ) : null}

      {tab === "tokens" ? (
        <section className="tcrn-doc-section" data-collectibles-section="tokens">
          <Surface heading={<Heading level={2} visualLevel={4}>{isZh ? "一、五档稀有度矿物箔扩展色板（与 TCRN 暖纸/深青/赭石/朱红同源）" : "1. Five-tier mineral foil extension palette"}</Heading>}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(215px, 1fr))", gap: "var(--tcrn-space-3)" }}>
              {tcrnCollectibleRarities.map((tier) => {
                const spec = tcrnCollectibleTierSpecs[tier];
                return (
                  <Card key={tier}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBlockEnd: "var(--tcrn-space-2)" }}>
                      <RarityBadge rarity={tier}>{spec.code} · {isZh ? spec.labelZh : spec.labelEn}</RarityBadge>
                      <Text size="meta">{isZh ? spec.subtitleZh : spec.subtitleEn}</Text>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "var(--tcrn-space-1)", blockSize: "34px", marginBlockEnd: "var(--tcrn-space-2)" }}>
                      <div title={`deep ${spec.deep}`} style={{ borderRadius: "var(--tcrn-radius-sm)", backgroundColor: spec.deep }} />
                      <div title={`mid ${spec.mid}`} style={{ borderRadius: "var(--tcrn-radius-sm)", backgroundColor: spec.mid }} />
                      <div title={`edge ${spec.edge}`} style={{ borderRadius: "var(--tcrn-radius-sm)", backgroundColor: spec.edge }} />
                      <div title={`surface ${spec.surface}`} style={{ borderRadius: "var(--tcrn-radius-sm)", backgroundColor: spec.surface, border: "1px solid var(--tcrn-color-line-2)" }} />
                    </div>
                    <Text size="meta">{spec.deep} · {spec.mid} · {spec.edge}</Text>
                  </Card>
                );
              })}
            </div>
          </Surface>

          <Surface heading={<Heading level={2} visualLevel={4}>{isZh ? "二、可悬停试摸的 4 组扩展触感材质试片（移动指针或拖动陀螺仪体验反光，离开即零重绘）" : "2. Four interactive tactile material swatches (hover or tilt via gyro)"}</Heading>}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "var(--tcrn-space-3)" }}>
              <MaterialSwatchCard label={isZh ? "档案棉纸纤维（Archival Cotton）" : "Archival Cotton Cardstock"} background="linear-gradient(168deg,#fbf9f4,#f1ebe0 60%,#e7dfd0)" color="#16150f" holo={false} gyroController={controller} />
              <MaterialSwatchCard label={isZh ? "枕状热压金属箔（Pillowed Foil）" : "Pillowed Metallic Foil"} background="linear-gradient(90deg,#112726,#1f5e59 24%,#133c3b 58%,#2c746e 84%,#0f2222)" color="#f4f1e8" holo={false} gyroController={controller} />
              <MaterialSwatchCard label={isZh ? "佛罗伦萨鎏金箔（Gold Leaf SSR）" : "Florentine Gold Leaf (SSR)"} background="linear-gradient(132deg,#6e4708,#c99634 22%,#fae6a8 38%,#b57e1b 58%,#f6dc8d 78%,#87590c)" color="#291802" holo gyroController={controller} />
              <MaterialSwatchCard label={isZh ? "绯红蛋白石全息光栅（Opal Prism UR）" : "Crimson Opal Prism (UR)"} background="linear-gradient(128deg,#6b152c,#d94b6b 18%,#f5d78c 36%,#5bc7b6 54%,#826cd4 74%,#e86c8e)" color="#ffffff" holo gyroController={controller} />
            </div>
          </Surface>

          <Surface heading={<Heading level={2} visualLevel={4}>{isZh ? "三、零静止重绘动效时序令牌" : "3. Zero-idle-repaint motion & gyroscope timing tokens"}</Heading>}>
            <TableShell
              label={isZh ? "动效时序令牌与性能约束" : "Motion timing tokens and performance budget"}
              columns={[
                { key: "token", label: isZh ? "动效令牌" : "Motion Token", width: "minmax(200px, 1.3fr)" },
                { key: "standard", label: isZh ? "标准时长与曲线" : "Standard Timing & Curve", width: "minmax(220px, 1.4fr)" },
                { key: "reduced", label: isZh ? "减少动态降级" : "Reduced-Motion Fallback", width: "minmax(150px, 1fr)" },
                { key: "budget", label: isZh ? "性能约束" : "Performance Budget", width: "minmax(180px, 1.1fr)" },
              ]}
              rows={[
                {
                  id: "tear",
                  token: <code>--tcrn-dur-tear-slash / -strip-fly</code>,
                  standard: isZh ? "光斩 360ms + 顶箔抛飞 540ms + 实时切口火花" : "Slash 360ms + top-strip fly 540ms + live tear sparks",
                  reduced: isZh ? "100–140ms 柔和淡出" : "100–140ms gentle fade",
                  budget: isZh ? "Canvas 粒子上限 ≤120，落地即停 rAF=0/s" : "Canvas ≤120 particles; auto-stops at 0 rAF/s",
                },
                {
                  id: "flip",
                  token: <code>--tcrn-dur-flip-&#123;n,r,sr,ssr,ur&#125;</code>,
                  standard: isZh ? "420 / 520 / 720 / 940 / 1240ms（UR 540° 旋翻）" : "420 / 520 / 720 / 940 / 1240ms (UR 540° spin)",
                  reduced: isZh ? "140–200ms 取消 540° 旋翻" : "140–200ms no 540° spin",
                  budget: isZh ? "纯 GPU transform + opacity，零布局回流" : "Pure GPU transform + opacity, zero reflow",
                },
                {
                  id: "cutin",
                  token: <code>--tcrn-dur-cutin-&#123;sr,ssr,ur&#125;</code>,
                  standard: isZh ? "SR 1150ms 紫晶双斩 · SSR 1650ms 鎏金星盘 · UR 2250ms 虹彩裂屏" : "SR 1150ms · SSR 1650ms · UR 2250ms ascension",
                  reduced: isZh ? "160–200ms 隐藏震屏与光刃" : "160–200ms no shake or beams",
                  budget: isZh ? "全一次性 keyframes，播完自动清除 DOM" : "Finite one-shot keyframes; clears DOM after finish",
                },
                {
                  id: "gyro",
                  token: <code>--tcrn-gyro-max-deg / -parallax-px</code>,
                  standard: isZh ? "±14deg 3D 倾斜 + ±8px 视差 + 0.16 低通阻尼" : "±14deg 3D tilt + ±8px parallax + 0.16 damping",
                  reduced: isZh ? "仅保留微弱镜面亮度变化" : "Subtle sheen modulation only",
                  budget: isZh ? "0.35deg 死区，收敛至 0.04deg 自动停绘" : "0.35deg dead-zone; stops rAF at 0.04deg delta",
                },
                {
                  id: "stack",
                  token: <code>--tcrn-dur-stack-swipe</code>,
                  standard: isZh ? "十连牌堆 4 层透视点击翻开 + 划走飞离 340ms" : "4-layer 10-card stack tap-flip + swipe 340ms",
                  reduced: isZh ? "140ms 平滑切换" : "140ms instant switch",
                  budget: isZh ? "仅顶层卡绑定指针与陀螺仪监听" : "Pointer & gyro bound only to active top card",
                },
              ]}
            />
          </Surface>
        </section>
      ) : null}

      {tab === "packs" ? (
        <section className="tcrn-doc-section" data-collectibles-section="packs">
          <div className="tcrn-doc-row" style={{ gap: "var(--tcrn-space-2)", flexWrap: "wrap", alignItems: "center" }}>
            <ButtonGroup ariaLabel={isZh ? "卡包大类切换" : "Pack gallery category"} size="sm" variant="secondary">
              {([
                ["general", isZh ? "通用全集包" : "General Archive"],
                ["series", isZh ? "五大系列雕花" : "5 Series Crests"],
                ["select", isZh ? "星冠精选包" : "Crown Select"],
                ["envelope", isZh ? "火漆礼封" : "Wax-Sealed Gift"],
              ] as const).map(([cat, label]) => (
                <Button key={cat} aria-pressed={packGalleryCat === cat} onClick={() => setPackGalleryCat(cat)}>
                  {label}
                </Button>
              ))}
            </ButtonGroup>
            {packGalleryCat === "series" ? (
              <div className="tcrn-doc-row" style={{ gap: "var(--tcrn-space-1)", flexWrap: "wrap" }}>
                {seriesPresets.map((preset) => (
                  <FilterChip
                    key={preset.id}
                    variant="subtle"
                    selected={packGallerySeriesId === preset.id}
                    onClick={() => setPackGallerySeriesId(preset.id)}
                  >
                    {isZh ? preset.labelZh : preset.labelEn}
                  </FilterChip>
                ))}
              </div>
            ) : null}
          </div>
          {packGalleryCat === "envelope" ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "var(--tcrn-space-4)" }}>
              {(["sr", "ssr", "ur"] as const).map((tier) => {
                const t = tcrnCollectibleTierSpecs[tier];
                return (
                  <Card key={tier}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--tcrn-space-2h)" }}>
                      <FoilPack
                        variant="envelope"
                        rarity={tier}
                        size="sm"
                        tearable={false}
                        crest="compass"
                        eyebrow="GIFT SEAL"
                        title={isZh ? `火漆星缄 · ${t.labelZh}` : `Wax Seal · ${t.labelEn}`}
                        subtitle={isZh ? "赠卡专用典藏火漆封缄" : "Ceremonial wax-sealed gift envelope"}
                        tierPillLabel={isZh ? "火漆礼封" : "GIFT SEAL"}
                        palette={{ base: activeGalleryPreset.base, accent: activeGalleryPreset.accent, foil: activeGalleryPreset.foil }}
                        gyroController={controller}
                      />
                      <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: "var(--tcrn-space-0h)", alignItems: "center" }}>
                        <span style={{ fontFamily: "var(--tcrn-type-family-heading)", fontWeight: 600 }}>
                          {isZh ? `火漆礼封 · ${t.labelZh}` : `Wax Envelope · ${t.labelEn}`}
                        </span>
                        <span style={{ fontFamily: "var(--tcrn-type-family-mono)", fontSize: "var(--tcrn-type-size-caption)", color: "var(--tcrn-color-ink-3)" }}>
                          240×346 · {t.code} SEAL
                        </span>
                        <RarityBadge rarity={tier} size="sm">{t.code} · {isZh ? t.subtitleZh : t.subtitleEn}</RarityBadge>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(196px, 1fr))", gap: "var(--tcrn-space-4)" }}>
              {tcrnCollectibleRarities.map((tier) => {
                const t = tcrnCollectibleTierSpecs[tier];
                const packTitle = `${isZh ? activeGalleryPreset.labelZh.slice(0, 4) : activeGalleryPreset.labelEn.split(" ")[0]} · ${isZh ? t.packName : t.packNameEn}`;
                return (
                  <Card key={tier}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--tcrn-space-2h)" }}>
                      <FoilPack
                        variant="foil"
                        rarity={tier}
                        size="sm"
                        tearable={false}
                        crest={activeGalleryPreset.crest}
                        eyebrow={activeGalleryPreset.eyebrow}
                        title={packTitle}
                        subtitle={isZh ? activeGalleryPreset.subZh : activeGalleryPreset.subEn}
                        tierPillLabel={isZh ? t.packName : t.packNameEn}
                        palette={{ base: activeGalleryPreset.base, accent: activeGalleryPreset.accent, foil: activeGalleryPreset.foil }}
                        gyroController={controller}
                      />
                      <div style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: "var(--tcrn-space-0h)", alignItems: "center" }}>
                        <span style={{ fontFamily: "var(--tcrn-type-family-heading)", fontWeight: 600 }}>
                          {packTitle}
                        </span>
                        <span style={{ fontFamily: "var(--tcrn-type-family-mono)", fontSize: "var(--tcrn-type-size-caption)", color: "var(--tcrn-color-ink-3)" }}>
                          {activeGalleryPreset.eyebrow} · {t.code}
                        </span>
                        <RarityBadge rarity={tier} size="sm">{t.code} · {isZh ? t.subtitleZh : t.subtitleEn}</RarityBadge>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </section>
      ) : null}

      {tab === "frames" ? (
        <section className="tcrn-doc-section" data-collectibles-section="frames">
          <Surface heading={<Heading level={2} visualLevel={4}>{isZh ? "切换 24 款微雕背景底纹（backingId 1..24）实时检视五档 1∶2 建筑卡框" : "Switch 24 micro-engraved backings across five strict 1:2 architectural frames"}</Heading>}>
            <div className="tcrn-doc-row" style={{ flexWrap: "wrap", gap: "var(--tcrn-space-1h)" }}>
              {tcrnCollectibleBackingSpecs.map((bk, idx) => (
                <Button key={bk.id} size="sm" variant={backingIndex === idx ? "primary" : "secondary"} onClick={() => setBackingIndex(idx)}>
                  <span style={{ display: "inline-block", inlineSize: "10px", blockSize: "10px", borderRadius: "var(--tcrn-radius-sm)", backgroundColor: bk.bg, border: "1px solid rgba(0,0,0,0.25)" }} />
                  {String(bk.id).padStart(2, "0")}.{isZh ? bk.nameZh : bk.nameEn}
                </Button>
              ))}
            </div>
          </Surface>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(196px, 1fr))", gap: "var(--tcrn-space-3)", justifyItems: "center" }}>
            {tcrnCollectibleRarities.map((tier) => {
              const t = tcrnCollectibleTierSpecs[tier];
              return (
                <div key={tier} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--tcrn-space-2)", inlineSize: "100%", maxInlineSize: "226px" }}>
                  <TactileCard
                    rarity={tier}
                    size="fluid"
                    title={isZh ? `${t.labelZh}标本` : `${t.labelEn} Plate`}
                    edition={isZh ? activeBacking.nameZh : activeBacking.nameEn}
                    metaLine={isZh ? t.subtitleZh : t.subtitleEn}
                    backingSpec={activeBacking}
                    snapshot={
                      isZh
                        ? [
                            { label: "版次", value: "第一版" },
                            { label: "工艺", value: t.labelZh },
                            { label: "纸基", value: activeBacking.nameZh.slice(0, 4) },
                          ]
                        : undefined
                    }
                    quoteLabel={isZh ? "档案注记" : "ARCHIVAL NOTE"}
                    quote={isZh ? "暖白档案棉纸、矿物箔色板与零静止重绘光栅。" : "Struck on archival cotton cardstock with metallic foil relief."}
                    statLabels={isZh ? ["质感", "雕花", "箔泽", "留白", "对称", "对比"] : ["TEX", "ENG", "FOIL", "AIR", "SYM", "CTR"]}
                    stats={t.demoStats}
                    tagLabel={isZh ? "特征" : "TRAITS"}
                    tags={t.demoTags}
                    moreLabel={t.demoMore > 0 ? (isZh ? `更多 ${t.demoMore}` : `+${t.demoMore}`) : ""}
                    gyroController={controller}
                  />
                  <Text size="meta"><strong>{t.code}</strong> · {isZh ? t.subtitleZh : t.subtitleEn}</Text>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {tab === "backs" ? (
        <section className="tcrn-doc-section" data-collectibles-section="backs">
          <Text>
            {isZh ? "14 款钞票级 Guilloché 四向镜像对称卡背（标准 1 + 五档预示 5 + 五大系列雕花 5 + 特殊纪念 3），点击任意卡背即可现场 3D 翻面对照。" : "14 banknote-grade 4-way mirror-symmetric engraved card backs. Click any back to flip in 3D."}
          </Text>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(156px, 1fr))", gap: "var(--tcrn-space-4)", justifyItems: "center" }}>
            {tcrnCollectibleCardBackSpecs.map((spec) => {
              const tier = tcrnCollectibleTierSpecs[spec.demoTier];
              return (
                <div key={spec.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--tcrn-space-1)", textAlign: "center" }}>
                  <TactileCard
                    rarity={spec.demoTier}
                    size="sm"
                    title={isZh ? spec.nameZh : spec.nameEn}
                    edition={isZh ? spec.groupZh : spec.groupEn}
                    metaLine={isZh ? `${tier.subtitleZh} · 四向对称卡背` : `${tier.subtitleEn} · 4-Way Engraved Back`}
                    cardBackSpec={spec}
                    snapshot={
                      isZh
                        ? [
                            { label: "分组", value: spec.groupZh.slice(0, 4) },
                            { label: "档位", value: tier.code },
                            { label: "工艺", value: tier.labelZh },
                          ]
                        : undefined
                    }
                    quoteLabel={isZh ? "卡背档案" : "BACK SPEC"}
                    quote={isZh ? "钞票级 Guilloché 四向镜像对称雕花与矿物箔印。" : "Banknote-grade 4-way mirror-symmetric Guilloché relief."}
                    statLabels={isZh ? ["质感", "雕花", "箔泽", "留白", "对称", "对比"] : ["TEX", "ENG", "FOIL", "AIR", "SYM", "CTR"]}
                    stats={tier.demoStats}
                    tagLabel={isZh ? "特征" : "TRAITS"}
                    tags={tier.demoTags}
                    moreLabel={tier.demoMore > 0 ? (isZh ? `更多 ${tier.demoMore}` : `+${tier.demoMore}`) : ""}
                    defaultFlipped
                    flippable
                    gyroController={controller}
                  />
                  <Text size="meta"><strong>{isZh ? spec.nameZh : spec.nameEn}</strong></Text>
                  <Text size="meta" style={{ color: "var(--tcrn-color-ink-3)" }}>{isZh ? `${spec.groupZh} · 点牌翻面` : `${spec.groupEn} · Click to flip`}</Text>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      <Dialog
        title={zoomItem ? `${zoomItem.rarity.toUpperCase()} · ${zoomItem.title}` : (isZh ? "1:2 标本放大检视" : "1:2 Card Inspection")}
        subtitle={zoomItem ? zoomItem.metaLine : undefined}
        surface="stage"
        size="md"
        closeLabel={isZh ? "关闭检视" : "Close inspection"}
        open={Boolean(zoomItem)}
        onOpenChange={(open) => { if (!open) setZoomItem(null); }}
        triggerRef={zoomTriggerRef}
      >
        {zoomItem ? (
          <div className="tcrn-dialog__body" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
            <TactileCard
              rarity={zoomItem.rarity}
              size="zoom"
              title={zoomItem.title}
              edition={zoomItem.edition}
              metaLine={zoomItem.metaLine}
              serial={zoomItem.serial}
              backingSpec={zoomItem.backingSpec}
              snapshot={zoomItem.snapshot}
              quoteLabel={zoomItem.quoteLabel}
              quote={zoomItem.quote}
              statLabels={zoomItem.statLabels}
              stats={zoomItem.stats}
              tagLabel={zoomItem.tagLabel}
              tags={zoomItem.tags}
              moreLabel={zoomItem.moreLabel}
              gyroController={controller}
            />
          </div>
        ) : null}
      </Dialog>

      <div className="tcrn-doc-row">
        <a className="tcrn-link" href="/ai/4.3.0/pattern/batch3-components-and-shell.json">
          Collectibles &amp; Batch 3 contract (JSON)
        </a>
      </div>
    </>
  );
}
