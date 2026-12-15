import { validRules } from "./smart-collections.js";
import Papa from "papaparse";
import { validCollectionDetails } from "./collections.js";
import { Temporal as T } from "@js-temporal/polyfill";
export const uid = () => crypto.randomUUID(),
  zone = "Australia/Sydney",
  split = (s) => [
    ...new Set(
      String(s || "")
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
    ),
  ];
export const blank = () => ({
  version: 1,
  items: [],
  cats: split(
    "Restaurant,Café,Bar,Architecture,Heritage,Museum,Gallery,Park,Garden,Nature,Scenic,Walk,Culture,Market,Event,Festival,Unusual,Day trip",
  ),
  lists: [],
  collectionMeta: [],
  smart: [],
  audit: [],
});
export const url = (s) => {
  try {
    let u = new URL(s);
    return ["https:", "http:"].includes(u.protocol) ? u.href : "";
  } catch {
    return "";
  }
};
export const coords = (a, b) =>
  [a, b].every(
    (x, i) =>
      x != null && String(x).trim() !== "" && Math.abs(+x) <= 90 * (i + 1),
  );
export function distance(a, b, c, d) {
  if (!coords(a, b) || !coords(c, d)) return Infinity;
  let r = Math.PI / 180;
  return (
    12742 *
    Math.asin(
      Math.min(
        1,
        Math.hypot(
          Math.sin(((c - a) * r) / 2),
          Math.sqrt(Math.cos(a * r) * Math.cos(c * r)) *
            Math.sin(((d - b) * r) / 2),
        ),
      ),
    )
  );
}
export const today = (z = zone) => T.Now.plainDateISO(z).toString();
export function times(p, from = today(p.zone || zone), limit = 90) {
  if (!p.start) return [];
  let start = T.PlainDateTime.from(p.start),
    out = [],
    step = { Weekly: 7, Daily: 1 }[p.repeat],
    date = T.PlainDate.from(from);
  let skip = step
    ? Math.max(0, Math.ceil(start.toPlainDate().until(date).days / step))
    : 0;
  for (let i = 0; i < limit; i++) {
    let x = start.add({ days: step ? (skip + i) * step : 0 }),
      day = x.toPlainDate().toString();
    if (p.end && day > p.end) break;
    if (day >= from)
      out.push(
        x.toZonedDateTime(p.zone || zone).toString({ smallestUnit: "minute" }),
      );
    if (!step) break;
  }
  return out;
}
export function next(p, now = T.Now.instant()) {
  if (!p.start) return "";
  return (
    times(
      p,
      now
        .toZonedDateTimeISO(p.zone || zone)
        .toPlainDate()
        .toString(),
      2,
    ).find(
      (x) => T.Instant.compare(T.ZonedDateTime.from(x).toInstant(), now) >= 0,
    ) || ""
  );
}
export function entry(p = {}, u = {}) {
  return {
    id: uid(),
    p: { type: "Place", zone, ...p },
    u: { tags: [], lists: [], visits: [], priority: "2", ...u },
  };
}
export function row(x, origin = [], now = T.Now.instant()) {
  let { p, u } = x,
    day = now
      .toZonedDateTimeISO(p.zone || zone)
      .toPlainDate()
      .toString(),
    up = next(p, now);
  let recent =
    p.checked &&
    p.checked <= day &&
    T.PlainDate.from(p.checked).until(T.PlainDate.from(day)).days <= 30;
  return {
    ...x,
    km: distance(p.lat, p.lng, ...origin),
    up,
    day,
    status: u.visits.length ? "Visited" : u.plan ? "Planned" : "Unvisited",
    availability: (recent && p.availability) || "Unknown",
  };
}
export const categoriesOf = (u) => [
  ...new Set([u.cat, ...(u.categories ?? [])].filter(Boolean)),
];

export function taggedPaths(tags) {
  return [
    ...new Set(
      tags.flatMap((tag) =>
        tag.split("/").map((_, i, parts) => parts.slice(0, i + 1).join("/")),
      ),
    ),
  ].sort();
}

export function matchesSmart(row, search) {
  if (!search?.rules?.length) return true;
  const test = ({ field, value }) => match(row, { [field]: value });
  return search.mode === "any"
    ? search.rules.some(test)
    : search.rules.every(test);
}

export function match({ p, u, status, km, up, availability }, f) {
  return (
    (!f.q ||
      [p.name, p.area, p.type, u.note, u.source, ...categoriesOf(u), ...u.tags]
        .join(" ")
        .toLowerCase()
        .includes(f.q.toLowerCase())) &&
    (!f.cat || categoriesOf(u).includes(f.cat)) &&
    (!f.list || u.lists.includes(f.list)) &&
    (!f.tag || u.tags.some((t) => t === f.tag || t.startsWith(f.tag + "/"))) &&
    (!f.status ||
      (f.status === "Unvisited"
        ? !u.visits.length
        : f.status === "Planned"
          ? !!u.plan
          : f.status === status)) &&
    (!f.priority || u.priority === f.priority) &&
    (!f.rating || +u.rating >= +f.rating) &&
    (!f.star || u.star) &&
    (!f.season || p.season?.toLowerCase().includes(f.season.toLowerCase())) &&
    (!f.hours || p.hours?.toLowerCase().includes(f.hours.toLowerCase())) &&
    (!f.area || p.area?.toLowerCase().includes(f.area.toLowerCase())) &&
    (!f.radius || km <= +f.radius) &&
    (!f.minutes || (+p.minutes > 0 && +p.minutes <= +f.minutes)) &&
    (!f.availability || availability === f.availability) &&
    (!f.event || (f.event === "Upcoming" ? up : p.start && !up)) &&
    (!f.date ||
      u.plan === f.date ||
      u.visits.some((v) => v.date === f.date) ||
      times(p, f.date, 1)[0]?.startsWith(f.date))
  );
}
const importAliases = {
  Title: ["title", "name"],
  URL: ["url", "google maps url", "maps url"],
  Note: ["note", "notes"],
  Collection: ["collection", "list", "list name"],
  Area: ["area", "address"],
  Lat: ["lat", "latitude"],
  Lng: ["lng", "lon", "longitude"],
};

export function importColumn(headers, key) {
  const aliases = importAliases[key] ?? [key.toLowerCase()];
  return aliases
    .map((alias) => headers.find((h) => h.trim().toLowerCase() === alias))
    .find(Boolean);
}

export function readFile(s) {
  s = s.replace(/^\uFEFF/, "").trim();
  if (s.startsWith("<")) {
    if (/<!\s*(?:doctype|entity)/i.test(s))
      throw Error("KML entities are unsupported");
    const xml = new DOMParser().parseFromString(s, "application/xml");
    const root = xml.documentElement;
    if (root.localName !== "kml") throw Error("Use a valid point KML file");
    const text = (element, name) =>
      element?.getElementsByTagNameNS("*", name)[0]?.textContent.trim() || "";
    return {
      rows: Array.from(
        root.getElementsByTagNameNS("*", "Placemark"),
        (place) => {
          const point = place.getElementsByTagNameNS("*", "Point")[0];
          if (!point) return {};
          const [lng, lat] = text(point, "coordinates").split(",");
          return {
            Title: text(place, "name"),
            Note: text(place, "description"),
            Lat: lat?.trim(),
            Lng: lng?.trim(),
          };
        },
      ),
    };
  }
  if (/^[{[]/.test(s)) {
    const data = JSON.parse(s);
    if (data?.format === "elsewhere-collection-v1") {
      const collection = validate(data.data);
      if (
        collection.lists.length !== 1 ||
        collection.items.some(
          ({ u }) => u.lists.length !== 1 || u.lists[0] !== collection.lists[0],
        )
      )
        throw Error("Invalid collection export");
      return { collection };
    }
    if (data?.version === 1) {
      validate(data);
      return { backup: data };
    }
    if (Array.isArray(data)) {
      return {
        rows: data.map((row) => {
          if (!row || typeof row !== "object" || Array.isArray(row)) return {};
          const cells = Object.entries(row).filter(([, value]) =>
            ["number", "string"].includes(typeof value),
          );
          return Object.fromEntries(
            cells.map(([key, value]) => [key, String(value)]),
          );
        }),
      };
    }
    if (data?.type !== "FeatureCollection" || !Array.isArray(data.features))
      throw Error("Use a row array, Saved Places GeoJSON or Elsewhere backup");
    return {
      rows: data.features.map((feature) => {
        const g = feature?.geometry;
        const p = feature?.properties ?? {};
        const [lng, lat] =
          g?.type === "Point" && Array.isArray(g.coordinates)
            ? g.coordinates
            : [];
        return {
          Title:
            p.Title ||
            p.Location?.["Business Name"] ||
            p.name ||
            p.Location?.Address,
          URL: p["Google Maps URL"] || p.url,
          Note: p.Note ?? p.Notes,
          Comment: p.Comment,
          Collection: p["List Name"] ?? p.List ?? p.Collection,
          Area: p.Location?.Address ?? p.Address,
          Lat: lat || lng ? lat : "",
          Lng: lat || lng ? lng : "",
        };
      }),
    };
  }
  let parsed = Papa.parse(s, { skipEmptyLines: "greedy", delimiter: "," });
  if (parsed.errors.length) throw Error(parsed.errors[0].message);
  let i = parsed.data.findIndex(
    (headers) => importColumn(headers, "Title") && importColumn(headers, "URL"),
  );
  let [keys, ...records] = parsed.data.slice(Math.max(i, 0));
  if (
    !keys ||
    new Set(keys).size !== keys.length ||
    records.some((a) => a.length !== keys.length)
  )
    throw Error("Review duplicate headers or inconsistent columns");
  return {
    rows: records.map((a) => Object.fromEntries(keys.map((k, j) => [k, a[j]]))),
    suggestedList:
      i > 0 && parsed.data[0].length === 1
        ? parsed.data[0][0].trim()
        : undefined,
  };
}
export function candidate(r, list) {
  let link = url(r.URL),
    name = typeof r.Title === "string" ? r.Title.trim() || link : link;
  const choices = [list, r.Collection]
    .filter(
      (value) =>
        typeof value === "string" && value.trim() && !value.includes(","),
    )
    .map((value) => value.trim());
  const lists = [...new Set(choices)];
  if (!name || (r.URL && !link) || ((r.Lat || r.Lng) && !coords(r.Lat, r.Lng)))
    throw Error("Check title, URL and coordinates");
  return entry(
    {
      name,
      link,
      lat: r.Lat ?? "",
      lng: r.Lng ?? "",
      area: r.Area || "",
      provenance: "Imported file",
    },
    {
      source: lists[0] ?? "",
      lists,
      tags: split(r.Tags),
      note: [
        ...new Set(
          [r.Note, r.Comment]
            .filter((value) => typeof value === "string" && value.trim())
            .map((value) => value.trim()),
        ),
      ].join("\n"),
    },
  );
}
export function evidence(p, previous = {}, source = "Manual entry") {
  const at = new Date().toISOString();
  return Object.fromEntries(
    Object.entries(p)
      .filter(([, v]) => v !== "" && v != null)
      .map(([field, value]) => {
        const before = previous.evidence?.[field];
        return [
          field,
          before && value === previous.p?.[field]
            ? before
            : { source, recorded: at },
        ];
      }),
  );
}
function providers(p) {
  try {
    return JSON.parse(p.ids || "{}") || {};
  } catch {
    return {};
  }
}
export function duplicate(items, x) {
  let p = x.p,
    n = (s) =>
      String(s || "")
        .toLowerCase()
        .trim();
  let pairs = Object.entries(providers(p));
  let hit = items.find(
    (y) =>
      y.id === x.id ||
      pairs.some(([k, v]) => v && providers(y.p)[k] === v) ||
      (p.link && p.link === y.p.link && n(p.name) === n(y.p.name)),
  );
  if (hit) return [hit, "High"];
  hit = items.find(
    (y) =>
      (p.link && p.link === y.p.link) ||
      (n(y.p.name) === n(p.name) &&
        (n(y.p.area) === n(p.area) ||
          distance(y.p.lat, y.p.lng, p.lat, p.lng) < 0.1)),
  );
  return hit ? [hit, "Review"] : [null, "New"];
}
export function merge(y, x) {
  for (let k of ["tags", "lists"])
    y.u[k] = [...new Set([...y.u[k], ...x.u[k]])];
  if (
    x.u.note &&
    !("\n" + (y.u.note || "") + "\n").includes("\n" + x.u.note + "\n")
  )
    y.u.note = [y.u.note, x.u.note].filter(Boolean).join("\n");
}
export function validate(d) {
  if (
    d.version !== 1 ||
    !["items", "cats", "lists", "smart", "audit"].every((k) =>
      Array.isArray(d[k]),
    ) ||
    new Set(d.items.map((x) => x.id)).size !== d.items.length ||
    (d.collectionMeta !== undefined &&
      !validCollectionDetails(d.collectionMeta, d.lists))
  )
    throw Error("Invalid backup");
  if (
    ![...d.cats, ...d.lists, ...d.audit].every((v) => typeof v === "string") ||
    d.smart.some(
      (s) =>
        typeof s?.name !== "string" ||
        (s.mode !== undefined && !["all", "any"].includes(s.mode)) ||
        (s.rules !== undefined && !validRules(s.rules)) ||
        !s.f ||
        Object.values(s.f).some(
          (v) => typeof v !== "string" && v !== undefined,
        ),
    )
  )
    throw Error("Invalid lists");
  for (let { id, p, u } of d.items) {
    if (
      !Array.isArray(u.lists) ||
      !Array.isArray(u.tags) ||
      (u.categories !== undefined &&
        (!Array.isArray(u.categories) ||
          u.categories.some((name) => typeof name !== "string"))) ||
      Object.values(p).some(
        (v) => v != null && !["number", "string"].includes(typeof v),
      ) ||
      Object.entries(u).some(
        ([k, v]) =>
          !["tags", "lists", "visits", "categories"].includes(k) &&
          v != null &&
          !["boolean", "string"].includes(typeof v),
      )
    )
      throw Error("Invalid fields");
    if (
      !/^[\w-]+$/.test(id) ||
      typeof p.name !== "string" ||
      !p.name ||
      ![...u.tags, ...u.lists].every((t) => typeof t === "string") ||
      !Array.isArray(u.visits)
    )
      throw Error("Invalid entry");
    today(p.zone || zone);
    if (p.start) times(p);
    if (
      u.savedOn !== undefined &&
      (typeof u.savedOn !== "string" ||
        T.PlainDate.from(u.savedOn).toString() !== u.savedOn)
    )
      throw Error("Invalid saved date");
    for (let v of u.visits) {
      if (typeof v.date !== "string" || v.date > today(p.zone || zone))
        throw Error("Invalid visit");
      T.PlainDate.from(v.date);
    }
    row({ p, u });
  }
  return d;
}
export function counts(a, key) {
  let m = new Map();
  for (let x of a) {
    let k = key(x) || "Unspecified";
    m.set(k, (m.get(k) || 0) + 1);
  }
  return [...m].sort((a, b) => b[1] - a[1]);
}
