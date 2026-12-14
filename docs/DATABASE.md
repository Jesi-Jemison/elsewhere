# Local database and metric definitions

IndexedDB holds an atlas by visible local name. Each payload has a random salt, IV, revision and ciphertext. PBKDF2 SHA-256 uses 600,000 iterations. AES-GCM uses a 256-bit key and fresh 96-bit IV per save. A Web Lock checks the prior revision to reject stale writes. Lock reloads the page. Unlocked sessions and downloaded JSON are readable. Browser eviction, site data clearing and password loss can remove access. Delete a single entry from its detail view. Clearing site storage deletes all local atlases for the origin.

## Version 1

- items contains a UUID, p, u and optional evidence by field. Evidence tracks the latest recorded source and instant. It does not prove accuracy. Provider identifiers are encoded in p.ids. A venue reference points to a local place or venue UUID.
- p carries area, decimal coordinates, links, duration, opening and seasonal text, availability report, checked date, local start, zone, daily or weekly repeat and inclusive final date. Unknown times stay unknown. Sydney is the default time zone. The 30-day reporting window is a product assumption. No open-now inference.
- u stores category, slash-delimited tags, list names, priority from 1 to 3, favourite, source, plan, review, rating, notes, image and visits. Each visit has its own local date, memory, optional stars, photo and description. Images are re-encoded as JPEG up to 1,400 px on the longer side.
- cats and lists name editable labels. smart stores named filter objects evaluated against the current centre. audit records timestamp, list and counts. Import is limited to 5,000 rows per batch. Snapshot budget is 99 MB. Rewriting the full vault limits scale.
- Repeated URL and title matches combine notes and union memberships by default. Shared URLs or name and area candidates need review. Separate creates an intentional duplicate. A renamed entry or shortened link may require manual reconciliation.

## Dashboard

All counts use the active entry filters. Saved places count Place and Venue. Visited means at least one recorded visit. Unvisited includes plans without visits. Entry counts also include temporary experiences. Repeat destinations have two or more visits. Upcoming counts entries with a future start, once per series. A past start can still be in progress. The archive tracks elapsed starts.

Visit year and month count visit rows by local date for matching entries. Drill-through returns distinct parent entries. Area counts group by entered area, explored areas by visited entries, favourite categories by starred entries and ratings by entry stars. Missing values appear as Unspecified. Collection completion divides visited members by filtered members. Empty collections show zero of zero.