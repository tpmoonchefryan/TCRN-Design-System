# @tcrn/ui-react

Version `4.2.0` is prepared for distribution as GitHub Release archives; the `SHA256SUMS` of Release `v4.2.0` identifies the published archives. The design source is published Sites version 2, commit `e76b7272d98c0359a57c42d49bf70d64e5b4c2ad`.
The current visual documentation consumes `@tcrn/ui-react/approved`: the explicitly published Sites v2 families, top-band shell, adopted Batch 3 component families, and the 4.2.0 additions (`ShellThemeMenu`, `BrandIcon`, the public-site and editorial components, and the Collectibles primitives). Other root exports remain engineering APIs and are not automatically a Storybook design catalogue. The current stylesheet contains the published families, their scoped shell roles, and the adopted Batch 3 and 4.2.0 families; retired full-family styles and the retired navigation stylesheet are not emitted.

Brand rendering requires one of six registered product keys (`tcrnProductMarkIds`): `tms`, `einzbern`, `mana-orchestrate`, `design-system`, or the adopted `voxward` and `platform` marks. The published four SVG geometries, mono and tile renditions and all five taglines are extracted from the real published Brand board; `voxward` Option C and the `platform` (`TCRN Platform`) mark are layered from their adopted specifications. There is no default mother image, free suffix/URL fallback or implied AOS identity. Consumers that previously used these removed inputs must wait for an actually published product asset rather than fabricate a replacement.

The package version is 4.2.0; the design source is Sites version 2, commit `e76b7272d98c0359a57c42d49bf70d64e5b4c2ad`. The source contains the adopted K1/K5/C01 amendments. Machine verification and Owner visual acceptance are distinct. See [source and generation order](../../docs/design/README.md).

## Governance readiness components

`StatusBadge` shows one governance readiness state of a record: how far its proof, review or configuration has progressed. Use it only for those states. For general business states such as paid, shipped or trial, use `Badge` with your own text and tone, or `StatusDot` for a live status.

`RecordTable` lists records that carry a governance readiness state and an owner, one row per record. Any other data list, such as orders, customers or messages, uses `TableShell`.

Both present the state through `@tcrn/ui-copy-state`. Its ten accepted `state` values, the label rules and the fallback for any other value (the neutral tone, the localized Unknown label and `data-state="unknown"`) are in the "Governance readiness states only" section of the [`@tcrn/ui-copy-state` README](../ui-copy-state/README.md#governance-readiness-states-only).
