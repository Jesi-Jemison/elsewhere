# Locus NSW geography

Elsewhere uses 4,554 locality points from the public geographic dataset already served by Locus. Each locality retains its ASGS Edition 4 locality code. Postcodes are ABS Postal Area associations, and the coordinates represent an area. They must not be treated as the entrance, address or exact boundary of a venue. The existing Locus venue snapshot is distinct and still resolves by canonical place UUID.

The NSW outline is a simplified vector view for regional orientation, using the existing Locus state boundary. The app makes no tile or geocoder requests. The copy includes public reference geography only. Private source spreadsheets, commercial segmentation and user-uploaded business lists are excluded.

The upstream geographic attribution is Locus / Australian Bureau of Statistics, ASGS Edition 4 (2026), CC BY 4.0. See [Locus notices](https://locus.jesicat.online/notices.html) and the [licence](https://creativecommons.org/licenses/by/4.0/). The locality file records the Locus source date and Git blob hash. The outline records its separate source blob hash. The extract selects state 1, keeps source codes and postcode associations, rounds point coordinates and simplifies the outline for display.

Regenerate from the existing files using Shapely and the repo script. Compare counts, known NSW locality keys and both recorded source hashes before publishing.

```sh
curl -fLS https://locus.jesicat.online/data/atlas.json.gz -o atlas.json.gz
curl -fLS https://locus.jesicat.online/data/geo/STE.json.gz -o states.json.gz
python scripts/locus-geography.py atlas.json.gz states.json.gz
```

New source versions remain a deliberate Locus-first change. The app serves the current reviewed extract from its own origin and filters it in the browser.
