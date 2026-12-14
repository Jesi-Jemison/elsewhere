# Integration and source register

Updated 14 December 2026. [Hyper #20](https://github.com/Jesi-Jemison/hyper/issues/20) tracks the project. Additional recurring API budget is AUD $0.

| Source | Use and controls |
| --- | --- |
| Google Takeout | CSV title, notes, tags and URL, plus Saved Places GeoJSON points. Use local import preview and match review. Extract archives first. Synthetic Takeout fixtures verified; owner sample not reviewed. |
| [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started) | User-supplied links and place IDs, Maps launch, directions and nearby parking links. Browser opens Google only after an explicit click. |
| [Locus](https://github.com/Jesi-Jemison/locus) | Stable Locus UUID and source metadata saved on deliberate selection. v1 snapshot contains two regional Wikidata CC0 facts. Data refresh happens in Locus; Elsewhere searches locally. |
| [Wikidata](https://www.wikidata.org/wiki/Wikidata:Licensing) | Structured CC0 facts, reviewed names and coordinates, with QIDs and source date. Direct queries removed. |
| Overture, OSM and NSW open datasets | Evaluate release-level rights and filter Greater Sydney or NSW in Locus. Record source, licence, attribution and date. No unrestricted use of public OSM tile/geocoding servers. |
| MapLibre/PMTiles | Candidate for an optional region-limited basemap. Require licensed data and styling, visible attribution, tested range/egress and verified zero additional recurring spend. |
| Tempus | Local IANA and Temporal support; shared contracts need verification. |
| Go Anywhere, Walk Your World, Host, Mosh Moth, IRL and Bullet | Locus references can provide shared place identity. Existing reference export is deliberate; authenticated integration remains open. |
| Weather, transport and events | Keep sources optional until permissions, rights, cost and shared contracts are verified. Mosh Moth owns canonical live music events. |

Jesicat Platform is the shared database. Elsewhere uses the existing Hyper sign-in session from the production domain. Its owner-scoped account workspace is separate from the catalogue. Existing device atlases may be exported and restored into the account workspace.
