import { coords, entry } from "./atlas.js";
export function mapLink(value) {
  try {
    let u = new URL(value);
    if (
      !/(^|\.)google\.(com|com\.au)$/.test(u.hostname) ||
      !u.pathname.startsWith("/maps")
    )
      return {};
    let id =
      u.searchParams.get("query_place_id") || u.searchParams.get("place_id");
    return id ? { ids: JSON.stringify({ google: id }) } : {};
  } catch {
    return {};
  }
}
export async function nearby([a, b], request = fetch) {
  if (!coords(a, b)) throw Error("Select a centre first");
  let query = `SELECT ?item ?itemLabel ?coord ?distance WHERE {
SERVICE wikibase:around { ?item wdt:P625 ?coord .
bd:serviceParam wikibase:center "Point(${Number(b).toFixed(3)} ${Number(a).toFixed(3)})"^^geo:wktLiteral .
bd:serviceParam wikibase:radius "2" .
bd:serviceParam wikibase:distance ?distance . }
SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
} ORDER BY ?distance LIMIT 24`;
  let res = await request(
    "https://query.wikidata.org/sparql?format=json&query=" +
      encodeURIComponent(query),
    {
      signal: AbortSignal.timeout(12000),
      credentials: "omit",
      headers: {
        Accept: "application/sparql-results+json",
        "Api-User-Agent": "Elsewhere/0.1 (https://elsewhere.jesicat.online)",
      },
    },
  );
  if (!res.ok) throw Error("Wikidata unavailable. Try later.");
  return (await res.json()).results.bindings.flatMap((r) => {
    let id = r.item.value.split("/").pop(),
      point = r.coord.value.match(/^Point\(([-.\d]+) ([-.\d]+)\)$/);
    if (!/^Q\d+$/.test(id) || !point || !coords(point[2], point[1])) return [];
    return [
      entry(
        {
          name: r.itemLabel.value,
          link: "https://www.wikidata.org/wiki/" + id,
          ids: JSON.stringify({ wikidata: id }),
          lat: point[2],
          lng: point[1],
          provenance:
            "Name, coordinates · Wikidata " +
            id +
            " · CC0 · " +
            new Date().toISOString(),
        },
        { source: "Wikidata" },
      ),
    ];
  });
}
