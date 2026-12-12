# Architecture

The browser runs a Vite bundle. app.js projects one filtered set into nine views. atlas.js handles identity, imports, recurrence, distance and reporting. providers.js isolates Maps URL parsing and bounded Wikidata reads. vault.js commits one validated snapshot at a time.

An atlas UUID identifies a saved entry locally. The p object describes facts, while u holds private state. Both stay encrypted locally. Provider keys never become primary keys. Record a known Locus key under locus in the provider JSON when available. The Locus static atlas and Tempus calendar exporter have no verified matching or recurrence interface for this preview. Local fallback uses ISO days and Temporal IANA zones. No live adapter is claimed.

Only explicit actions open external links, request tiles, query Wikidata or download data. Place reference export includes name, area, coordinates and provider keys. Review those values before sharing. No API credentials, analytics or scheduled transfers. The default map shows pins on a blank field until tiles are enabled.

See [data dictionary](docs/DATABASE.md) and [provider register](docs/INTEGRATIONS.md). The shared project was unavailable through the connected account. No DDL ran. Before sync, validate shared auth, scope every private row and storage object to the authenticated owner, separate licensed shared facts, test two real accounts with denied reads and writes and verify rollback. Never use Quiver for this data.