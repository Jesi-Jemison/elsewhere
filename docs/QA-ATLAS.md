# Preview verification · 12 December 2026

Run npm ci, npm test and npm run build. Serve dist with npx vite preview --port 5173 and run npm run browser. All inputs below are synthetic.

- Eight Node tests cover Takeout variants, invalid files, unsafe URLs, repeat note and list merge, distance, visits, stale reports, Sydney DST, expiry, grouping, provider response parsing, failure and backup rejection.
- Chrome at 375 and 1280 px passed local creation, edit, location pin display without tiles, visit media, drill-through, collection and search, repeated CSV, responsive view switching, JSON export and replacement restore, separate local atlases and re-unlock. Device location remained unrequested.
- A local axe-core scan of login, capture, list and map found a missing level-one heading after unlock. The corrected build reported zero violations on these four states. Assistive technology, real mobile hardware, reduced vision, all modal paths and keyboard-only navigation still require manual review.
- Production bundle measured 116.87 KB gzipped JS and 7.81 KB CSS locally. npm audit returned zero known vulnerabilities at initial build. No large-library stress claim.
- Wikidata live probe returned HTTP 429. Test success data is synthetic. No Takeout owner data, live sync, account isolation, cloud restore, route hand-off or production acceptance was tested.

Follow [PR checks](https://github.com/Jesi-Jemison/elsewhere/pull/1/checks) for the current revision. No production approval is recorded.

## Locus sprint verification · 14 December 2026

- Manifest validation, all 24 Node tests and the Vite production build passed.
- Chromium passed the compiled application at 375 px and 1280 px. Checks included local vault separation and restore, notes, repeated CSV, point KML preview and save, collections, visit media, map pins and regional Locus search and resave. Existing catalogue matches opened the previously saved record and retained the private note.
- Captured browser requests during catalogue search showed a single same-origin snapshot request and no third-party request. No location permission was requested.
- The snapshot stores the actual two canonical place UUIDs from Jesicat Platform's import 1. PostgreSQL sandbox tests passed for import replay, crosswalk, stale update handling, atomic rollback, bounds and role grants. Live read-only checks confirmed RLS and API-role schema denial.
- The owner’s Takeout archive, shared Elsewhere authentication, cloud restoration and the release domain were outside the passing checks.
