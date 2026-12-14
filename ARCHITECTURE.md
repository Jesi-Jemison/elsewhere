# Elsewhere architecture

The Vite browser app projects a filtered atlas into nine views. Atlas functions handle identity, imports, recurrence, distance and reporting. The vault commits validated encrypted snapshots with revision checks. Shared Jesicat Platform sign-in and private cloud backup remain release tasks.

## Shared places and private records

Locus owns stable shared place UUIDs, source observations and licence. Elsewhere keeps per-user saved entries, ratings, notes, collections, visit history and personal media in the encrypted local vault. A saved entry has its own UUID and carries a Locus reference when selected from the catalogue. Existing manual facts and notes remain editable, and a matched Locus ID opens the saved entry.

The pilot catalogue is a bounded v1 Locus export served by Elsewhere from its own origin. Search and distance filtering operate locally. The map uses the existing Leaflet pins and clusters. Regional MapLibre and PMTiles basemaps require hosting, licence and attribution verification before activation. Google Maps is available via standard outgoing links. No paid discovery or geocoding APIs are used.

Tempus owns shared time semantics. Local dates and recurrence use Temporal and IANA zones while the shared interface is being verified. See the [data dictionary](docs/DATABASE.md), [provider register](docs/INTEGRATIONS.md) and [execution ledger](docs/EXECUTION_LEDGER.md).
