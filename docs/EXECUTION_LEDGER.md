# Elsewhere execution ledger

14 December 2026, Australia/Sydney. Read this ledger before making sprint changes. [PR #1](https://github.com/Jesi-Jemison/elsewhere/pull/1) is the active branch `sprint/atlas`. Its starting head was `cc11f9a`, with template baseline `8cb1572` on main.

| Phase | Current checkpoint |
| --- | --- |
| 1. Personal atlas | Existing preview contains encrypted local atlas, responsive views, manual capture, import preview and reconciliation, collection membership, note preservation, export and restore. Shared account sync and two-account live acceptance remain open. |
| 2. Discovery and maps | Replaced direct Wikidata queries with Locus snapshot search. Current pilot has two sourced Sydney places, bounded local search, stable IDs and attribution. Existing interactive pin and cluster map works without tiles. Broader provider coverage and licensed regional basemap remain open. |
| 3. Visits and integration | Existing branch contains repeat visits, calendar recurrence, plans and local analytics. Shared calendar, event, weather, media and Bullet contract verification remains open. |
| 4. Release | The earlier protected preview at `cc11f9a` was READY. Latest revision requires matching preview and app acceptance. No production promotion or product tag in this checkpoint. |
| Recovery | Start with open PRs and latest Vercel/Supabase results. Resume first executable item and skip verified work. |

## Data and dependencies

- [Locus catalogue](https://github.com/Jesi-Jemison/locus) owns public place references on existing Jesicat Platform. Additive migration `20261214025833 locus_places` applied. Import `1` contains two Wikidata CC0 places. Live metadata verified RLS on all three tables and schema access denied to anon, authenticated and service roles. No personal data moved.
- The checked-in snapshot was exported from the shared database. No paid provider, new project, API key or recurring network job for discovery. Standard Google Maps links and Takeout imports remain supported.
- Platform access is verified. Account adapter, membership policy and two test-account flows remain to be implemented and verified. Use the existing Jesicat Platform account contract and mirror the shared Go Anywhere encrypted backup pattern if suitable. Avoid moving private data into Locus.
- Previously verified browser acceptance for the existing branch is in [QA-ATLAS.md](QA-ATLAS.md). Owner Takeout sample is optional for fixture-based release scope. No source or media asset was regenerated.

## Next executable work

Check the latest PR preview and acceptance results, then implement shared authentication and explicitly opted-in encrypted snapshots. Verify two account sessions, cross-account read and write denial, stale revisions, restart, restoration and sign-out. Continue independently with repeat-visit and event tests when the account work is occupied. Record results, exact release gates and updated Hyper links here.

## Verification evidence

Manifest validator, 24 Node tests and Vite production build passed. Chromium at 375 px and 1280 px passed the revised [atlas smoke scenarios](QA-ATLAS.md). The source importer passed fixture checks for JSON, GeoJSON, KML and normalised local Parquet. CSV was exercised with the reviewed Sydney extract. Retain manual extraction for KMZ and native Overture GeoParquet projection until those full workflows are verified.

| Scheduled continuation | Australia/Sydney |
| --- | --- |
| Maps and discovery | 14 Dec, 14:53:29 AEDT |
| Visits and integrations | 14 Dec, 15:53:29 AEDT |
| Release verification | 14 Dec, 16:53:29 AEDT |
| Recovery | 14 Dec, 19:53:29 AEDT |

## Release checkpoint

- [Verified Elsewhere implementation 024b403](https://github.com/Jesi-Jemison/elsewhere/commit/024b40318f6fd9ab1f934c4d30f0d11a661a95dc) passed GitHub Atlas and validation checks. Vercel reported READY for the [matching protected preview](https://elsewhere-9d9o22mfl-jesicat.vercel.app). Its hosted HTML, catalogue, JS and CSS returned HTTP 200. Browser scenarios ran against the compiled build. The production domain returned HTTP 404.
- [Locus PR #4](https://github.com/Jesi-Jemison/locus/pull/4) merged as `4644710`. Vercel reported a READY Locus production deployment at that revision.
- [Hyper PR #30](https://github.com/Jesi-Jemison/hyper/pull/30) merged as `41b36db`. [Hyper issue #20](https://github.com/Jesi-Jemison/hyper/issues/20) records the sprint and [the master asset register](https://github.com/Jesi-Jemison/hyper/blob/main/docs/assets/MASTER_ASSET_REGISTER.md) records the pilot data and original icon source.
- The preceding entry describes the initial preview gate. The owner subsequently authorised direct production rollout using the existing Jesicat Account session and deferred separate account testing.

## Owner-authorised production rollout

- The production atlas now defaults to Jesicat Account through the existing Hyper session. Returning users on the canonical domain use the same session as Hyper. Legacy device vaults remain accessible, and export and restore provide the explicit transition into the account workspace.
- [Hyper PR #31](https://github.com/Jesi-Jemison/hyper/pull/31) adds an origin-scoped workspace branch to the existing account route. The app never receives an account token or Hyper workspace data.
- Jesicat Platform migration `20261214031435 elsewhere_workspaces` applied. Local PostgreSQL verification covered owner visibility, cross-owner mutation denial and stale revision rejection. Existing unit checks and compiled build passed. Separate live account tests were deferred per owner request.
- Follow [Elsewhere PR #1](https://github.com/Jesi-Jemison/elsewhere/pull/1) and [production](https://elsewhere.jesicat.online) for release evidence. Broader Locus data coverage and licensed basemap remain the next Phase 2 enhancements.
