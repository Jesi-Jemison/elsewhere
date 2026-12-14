import { coords, distance, entry, url } from "./atlas.js";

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

export function mapsUrls(place) {
  const coordinate = place.type !== "Locality" && coords(place.lat, place.lng);
  const address = [place.name, place.area].filter(Boolean).join(" ");
  const target = coordinate ? [place.lat, place.lng].join(",") : address;
  if (!target) return {};
  const base = "https://www.google.com/maps/";
  const make = (path, query) =>
    base + path + "/?" + new URLSearchParams({ api: "1", ...query });
  let id;
  try {
    id = JSON.parse(place.ids || "{}")?.google;
  } catch {
    // Older local records may have malformed identifier text.
  }
  const googleId = typeof id === "string" && id.length <= 256 ? id : "";
  return {
    place: make("search", {
      query: target,
      ...(googleId && { query_place_id: googleId }),
    }),
    directions: make("dir", {
      destination: target,
      ...(googleId && { destination_place_id: googleId }),
    }),
    parking: make("search", { query: "Parking near " + (address || target) }),
  };
}

export async function loadCatalogue(request = fetch) {
  const response = await request("/locus-places.json", {
    credentials: "omit",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw Error("Locus catalogue unavailable");
  const raw = await response.text();
  if (raw.length > 8 * 1024 * 1024) throw Error("Locus catalogue is too large");
  const catalogue = JSON.parse(raw);
  if (
    catalogue?.version !== 1 ||
    !Array.isArray(catalogue.places) ||
    catalogue.places.length > 5000
  )
    throw Error("Unsupported Locus catalogue");
  return catalogue;
}

export function searchCatalogue(
  catalogue,
  { centre = [], query = "", radius = 2 } = {},
) {
  const term = query.trim().toLowerCase();
  const [latitude, longitude] = centre;
  return catalogue.places
    .flatMap((place) => {
      if (
        !place ||
        !/^[a-f0-9-]{36}$/i.test(place.id) ||
        typeof place.name !== "string" ||
        !place.name.trim() ||
        !coords(place.latitude, place.longitude) ||
        ![
          place.sourceDate,
          place.licence,
          place.attribution,
          place.provider,
          place.externalId,
        ].every((field) => typeof field === "string" && field.trim()) ||
        !url(place.sourceUrl).startsWith("https://")
      )
        return [];
      const km = coords(latitude, longitude)
        ? distance(latitude, longitude, place.latitude, place.longitude)
        : 0;
      const label = [place.name, place.area, place.category]
        .join(" ")
        .toLowerCase();
      return km <= radius && label.includes(term) ? [{ place, km }] : [];
    })
    .sort((a, b) => a.km - b.km || a.place.name.localeCompare(b.place.name))
    .slice(0, 24)
    .map(({ place }) => {
      const link =
        place.provider === "wikidata" && /^Q\d+$/.test(place.externalId)
          ? "https://www.wikidata.org/wiki/" + place.externalId
          : place.sourceUrl;
      const ids = { locus: place.id };
      if (["wikidata", "overture", "osm"].includes(place.provider))
        ids[place.provider] = place.externalId;
      return entry(
        {
          name: place.name,
          area: typeof place.area === "string" ? place.area : "",
          lat: place.latitude,
          lng: place.longitude,
          link,
          ids: JSON.stringify(ids),
          provenance: [place.attribution, place.licence, place.sourceDate].join(
            " · ",
          ),
        },
        {
          source: "Locus",
          cat: typeof place.category === "string" ? place.category : "",
        },
      );
    });
}
