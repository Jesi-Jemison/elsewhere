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
