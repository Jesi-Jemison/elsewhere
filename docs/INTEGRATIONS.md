# Integration and source register

Reviewed 12 December 2026. [Hyper 20](https://github.com/Jesi-Jemison/hyper/issues/20) tracks the existing product. No paid keys, server jobs, synchronisation or scraping. Unknown rights, costs and quotas keep adapters disabled.

| Source | Use and controls |
|---|---|
| [Takeout](https://www.routeconverter.com/formats/google-maps-saved-list/) | Local CSV Title, Note, URL with optional Tags, Comment and description prefix. Saved Places GeoJSON point features accepted. Extract archives first. Synthetic fixtures only. |
| [Google Maps and Places](https://developers.google.com/maps/documentation/places/web-service/policies) | Outbound directions, manual link and supplied ID only. No paid calls, authenticated scraping, content cache or list sync. Review field masks, display rules, quotas and spend before activation. |
| [OSM](https://operations.osmfoundation.org/policies/tiles/) | Optional browser tiles, visible attribution and ordinary cache. No prefetch. Shared capacity, no SLA. Review volume before public release. Overpass disabled pending load and ODbL review. |
| [Wikidata](https://www.wikidata.org/wiki/Wikidata:Licensing) | Opt-in query within 2 km, 24 results, 12-second timeout, centre rounded to 3 decimals. CC0 structured facts with QID and timestamp. Check accuracy. Live probe returned 429. No automatic retries. |
| [Overture](https://docs.overturemaps.org/guides/places/) and Wikimedia Commons | Deferred. Review each release or file licence, attribution, storage and image costs before ingest. |
| NSW heritage, ATDW, councils and tourism | Manual official links only. Confirm reuse rights, update cadence, feed agreements and fees by publisher. |
| [Ticketmaster](https://developer.ticketmaster.com/products-and-docs/apis/getting-started/) and venue calendars | Keep live music with Mosh Moth. Default documented limit 5,000 calls/day and 5/second. Verify account terms, cancellations and attribution first. Manual booking links work. |
| Transport NSW and shared weather | No verified feed, token or refresh agreement. No routing or suitability inference. |
| Locus and Tempus | Static geography and calendar products reviewed. Only local identity references and ISO-compatible fallback available. No verified shared service contracts. |
| Go Anywhere, Walk Your World, IRL and Bullet | Download a minimal reference deliberately. No automated itinerary, walking route, memory transfer or journal write. |
| Starhound and Hyper | No metadata extraction. Hyper account record unverified. Keep the existing GitHub issue and match the stable repository ID before live registration. |

The connected Supabase organisation only exposed Quiver. Elsewhere must use Jesicat Platform for any future account work.