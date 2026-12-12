# Preview verification · 12 December 2026

Run npm ci, npm test and npm run build. Serve dist with npx vite preview --port 5173 and run npm run browser. All inputs below are synthetic.

- Eight Node tests cover Takeout variants, invalid files, unsafe URLs, repeat note and list merge, distance, visits, stale reports, Sydney DST, expiry, grouping, provider response parsing, failure and backup rejection.
- Chrome at 375 and 1280 px passed local creation, edit, location pin display without tiles, visit media, drill-through, collection and search, repeated CSV, responsive view switching, JSON export and replacement restore, separate local atlases and re-unlock. Device location remained unrequested.
- A local axe-core scan of login, capture, list and map found a missing level-one heading after unlock. The corrected build reported zero violations on these four states. Assistive technology, real mobile hardware, reduced vision, all modal paths and keyboard-only navigation still require manual review.
- Production bundle measured 116.87 KB gzipped JS and 7.81 KB CSS locally. npm audit returned zero known vulnerabilities at initial build. No large-library stress claim.
- Wikidata live probe returned HTTP 429. Test success data is synthetic. No Takeout owner data, live sync, account isolation, cloud restore, route hand-off or production acceptance was tested.

Follow [PR checks](https://github.com/Jesi-Jemison/elsewhere/pull/1/checks) for the current revision. No production approval is recorded.
