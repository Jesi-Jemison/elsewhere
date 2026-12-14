import { coords, distance, entry } from "./atlas.js";

export const locusSource = "https://locus.jesicat.online/notices.html";
export const locusAttribution =
  "Locus · Australian Bureau of Statistics · ASGS 2026 · CC BY 4.0";

export async function loadLocalities(request = fetch) {
  const response = await request("/locus-nsw.json", {
    credentials: "omit",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw Error("Locus localities unavailable");
  const catalogue = await response.json();
  if (
    catalogue.version !== 1 ||
    !Array.isArray(catalogue.localities) ||
    catalogue.localities.length > 5000
  )
    throw Error("Unsupported Locus localities");
  return catalogue;
}

export function localityMatches(
  catalogue,
  { centre = [], query = "", radius = 20 } = {},
) {
  const term = query.trim().toLowerCase();
  const [latitude, longitude] = centre;
  const nearby = coords(latitude, longitude);
  return catalogue.localities
    .flatMap(([code, name, lat, lng, postcodes]) => {
      if (!coords(lat, lng) || !/^1\d{4}$/.test(code)) return [];
      if (
        term &&
        !name.toLowerCase().includes(term) &&
        !postcodes.split(" ").includes(term) &&
        code !== term
      )
        return [];
      const km = nearby
        ? distance(latitude, longitude, lat, lng)
        : term
          ? 0
          : distance(-33.87, 151.21, lat, lng);
      return nearby && km > radius ? [] : [{ code, name, lat, lng, km }];
    })
    .sort((a, b) => a.km - b.km || a.name.localeCompare(b.name))
    .slice(0, 24);
}

export function localityEntry({ code, name, lat, lng }) {
  return entry(
    {
      type: "Locality",
      name,
      area: "NSW",
      lat,
      lng,
      link: locusSource,
      ids: JSON.stringify({ locusSal: "ASGS-2026:" + code }),
      provenance: locusAttribution + " · Locality representative point",
    },
    { source: "Locus", cat: "" },
  );
}

let outline;
export async function loadOutline() {
  if (outline) return outline;
  const response = await fetch("/locus-nsw-outline.json", {
    credentials: "omit",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw Error("Locus map outline unavailable");
  outline = await response.json();
  return outline;
}
