# MVP Adoption Boundary

The first adoption path is token-first and copy-state-first.

## Allowed Now

- Synthetic examples using `@tcrn/ui-tokens`, `@tcrn/ui-copy-state`, and
  `@tcrn/ui-react`.
- Contract stories that demonstrate component props, keyboard labels, empty
  states, blocked states, and no-overclaim copy.
- Repo-local Apache-2.0 release preparation of the current package version for
  the Design System public package baseline. The version is in
  `packages/ui-react/package.json`; `CHANGELOG.md` lists the versions.
- The public GitHub repository and the GitHub Release for the current package
  version (tag `v<version>`, with its archives, `SHA256SUMS` and
  `release-manifest.json`) may be referenced as public-surface state for this
  Design System repo only.
- Reachability of the hosted documentation and Storybook
  (`https://design.tcrn-platform.com`) may be referenced as current public docs
  availability, without treating it as deployment readiness proof.

## Deferred

- AOS or TMS dependency changes.
- Product API, RBAC, backend DTO, route, persistence, evidence-truth, release,
  or deployment integration.
- npm package publication, deployment readiness proof, or private registry
  publication; distribution is by GitHub Release archives until the Owner
  decides otherwise.
