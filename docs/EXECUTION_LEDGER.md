# Elsewhere execution ledger

14 December 2026 · Australia/Sydney. [Production](https://elsewhere.jesicat.online) · [Hyper issue #20](https://github.com/Jesi-Jemison/hyper/issues/20).

| Order | Result |
| --- | --- |
| 1. Personal atlas | Existing shared account production release opened with a carried Jesicat session. Collections now support description, colour, icon, favourite, manual order and portable export and import. Bounded point KMZ joins the existing import formats. |
| 2. Locus geography | Public upstream Locus data supplies 4,554 NSW locality points and the low-detail NSW vector outline. Provenance is in [the rebuild notes](LOCUS-NSW.md). No new places provider, licence purchase or tile service is needed. |
| 3. Visits and integrations | ICS and Tempus-compatible CSV, shared weather archive lookup, permissioned Bullet handoff and transport/Mosh Moth navigation. Private photos can be exported for a future IRL import. IRL account media sync, live forecasts and shared calendar subscriptions need capabilities outside this release. |

The existing owner-scoped workspace migration remains in use. Existing atlas backups load without collection metadata. Revisions protect concurrent saves. No private data migration or third-party location-data purchase is required.

## Verification

Representative imports, portable collections, map rendering and existing account-independent flows are covered in the automated suite. Desktop and mobile browser smoke at 1280 and 375 px passed on the compiled app. Hyper tests exercise current-account binding, existing Bullet consent, duplicate preservation and bounded shared-cache lookup. Owner-provided Takeout archives and a separate live-account save/restore test have not been requested for production readiness.

## Next executable checkpoint

Verify the live release's account workspace, Locus locality search and outline after deployment. Track deferred live integrations in Hyper and do not use separate dataset or tile services for Phase 2. Run the rollback sequence by reverting the app release if account entry stops working. Retain the existing workspace migration and export a backup before restoring data.

## Phase 2 interaction checkpoint

14 December 2026 · Australia/Sydney. The follow-on branch `phase-2/atlas-discovery` starts at production commit `7b0e62e`. The Locus NSW extracts and curated place snapshot remain the canonical source material. Their files, attribution and refresh process are in [Locus NSW geography](LOCUS-NSW.md).

- Search Locus by name or postcode, narrow to venues or localities, and optionally override the distance around a selected centre. Venue and locality snapshot failures are handled independently. Results open a source-attributed profile before saving. A matching canonical reference opens the existing private record.
- Map, list, gallery and table consume the same filtered rows. A profile can focus its pin and the map retains a manually chosen viewport until the user fits the filtered locations again.
- Atlas records support an editable primary category, additional categories and browseable parent tags. Smart collections can combine up to five rules using all or any, with existing saved filters preserved. The same rules apply across views. Older backups and saved searches remain supported.
- Verification passed locally: 29 Node tests, the project manifest validator, compilation and Chromium smoke at 375 px and 1280 px. The smoke checks smart rules across synchronized atlas views, map attribution, the source profile, deduplication, CSV and KMZ import and backup restore.
- Database migrations: none. Additional data sources and recurring API spend: none. The owner approved the Phase 2 release. PR #3 merged and Vercel promoted `dd0b144`.
- Next executable task: the Phase 2 preview checks are recorded below. The recovery sweep confirms the live release and records the remaining private-account checks. A real two-account restore and the owner's Takeout archive remain separate acceptance checks.

### Release evidence

- Implementation `9714a95` passed GitHub Atlas and validation checks. [Preview](https://elsewhere-fmpzxrlsm-jesicat.vercel.app) was READY and returned HTTP 200 for the application and all 4,554 Locus locality records. [Elsewhere PR #3](https://github.com/Jesi-Jemison/elsewhere/pull/3).
- [Hyper PR #36](https://github.com/Jesi-Jemison/hyper/pull/36) reconciles the scope and the Data Mage asset register. [Hyper issue #20](https://github.com/Jesi-Jemison/hyper/issues/20) carries the checkpoint.

## Recovery checkpoint

14 December 2026 · Australia/Sydney. Production commit `dd0b144` was READY. The live domain served the approved Phase 2 JavaScript, the 4,554-locality Locus snapshot and the NSW outline. [Phase 2 release](https://github.com/Jesi-Jemison/elsewhere/pull/3) · [Hyper and Data Mage reconciliation](https://github.com/Jesi-Jemison/hyper/pull/36).

The recovery change adds separate dashboard counts for repeat visits and unique visited places, includes Locus localities in saved-place totals, and reports the known interval from saving a place to its first visit. Date capture applies to newly added entries. Earlier histories keep their original data and are excluded from delay calculations when their save dates are unknown or later than their first visit.

Verification passed with 30 Node checks, manifest validation, Vite build and Chromium at 375 and 1280 px. Browser coverage now records two visits to the same place, checks both dashboard counts and exercises the previously verified import and backup flows. Preview and production promotion are recorded on the recovery pull request and [Hyper issue #20](https://github.com/Jesi-Jemison/hyper/issues/20).

The recovery uses the existing workspace schema and Locus snapshots. Migrations and additional API spend remain at zero for this change. The Data Mage registry already identifies both geographic assets and their attribution.

Next executable task: confirm owner fixtures if real-account acceptance is wanted. Use two authorised Jesicat sessions and disposable records for isolation and restore. Use a redacted representative Takeout archive to check real saved-list variants. IRL import awaits a published private-media contract, and Tempus sharing remains at the export boundary until it has a shared event store.

## Account and import acceptance

15 December 2026 · Australia/Sydney. Production starts at `64adabc`. The live Elsewhere workspace policy requires the authenticated owner for reads and writes, restricts anonymous reads and denies changes to the owner ID. The policy was inspected without changing production data.

An isolated PostgreSQL acceptance run used the repository migration, the current Hyper workspace adapter and Elsewhere's account client. Two synthetic owners saved separate disposable atlases. The run confirmed read and update isolation, account-switch rejection, stale revision rejection, owner-only backup restore, and anonymous denial. Live sign-in with two authorised accounts remains a separate acceptance check.

The import patch recognises common Takeout header aliases, uses a CSV list heading as the default when present, and retains compatible per-row list names from CSV or GeoJSON. Representative fixtures verify stability across repeated imports and preservation of existing private notes. A real redacted Takeout archive is still needed for owner-file acceptance.

Verified: 31 Node checks, manifest validation, Vite build, and desktop and mobile Chromium smoke. The current Tempus Join engine matched all three synthetic Elsewhere calendar rows, with private notes omitted. Direct Tempus sync and IRL import still depend on receiving interfaces from those applications.

No new migrations, infrastructure or API spend. Review the protected preview attached to the acceptance PR before promotion. Production data and account permissions were inspected read-only.
