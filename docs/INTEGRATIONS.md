# Integrations

| Connection | Behaviour and boundary |
| --- | --- |
| Jesicat Account | Existing Hyper session opens the owner-scoped Elsewhere workspace. Device vaults remain available. |
| Locus | [Existing NSW geography and curated places](LOCUS-NSW.md) drive regional discovery and the map without external place or tile calls. |
| Google Maps and Takeout | User-supplied URLs, standard Maps launch and directions links, and local CSV, JSON, GeoJSON, KML and bounded KMZ import. |
| Tempus | Export visible calendar dates as ISO civil-date CSV for Tempus Join. Select the date column and YYYY-MM-DD input format. Verified against the current Join engine with synthetic visit, plan and event rows. ICS export carries dated visits, plans and expanded event occurrences. No private notes leave the atlas in these exports. Tempus is static and has no shared event-write API. |
| Shared weather | A signed-in user can look up historical daily cache observations within 25 km of a rounded pin. Only the existing In Stereo shared cache is read. Missing coverage is reported. This is not a forecast. The visit saves weather text only if the user saves the form. |
| Transport NSW | The official trip planner opens after a click. Google directions and parking remain available as external links. |
| Mosh Moth | The venue guide opens from eligible atlas entries. Music event discovery and ticket data remain in Mosh Moth. |
| Bullet | Explicit plan or visit handoff goes through the existing Hyper account connection. Enable Bullet journal sync in Hyper first. The user selects the notes to send. Repeating a transfer preserves the saved Bullet entry and any manual edits. |
| IRL | A deliberate portable private photo export includes source IDs, dates and image descriptions. The IRL repo has no live private media import endpoint. The file stays under the user's control. |

There are no new API keys, shared personal records in Locus, paid providers or recurring jobs. The weather lookup and Bullet handoff are limited to the Elsewhere production origin and the active Jesicat Account.
