import {
  loadCatalogue,
  mapLink,
  mapsUrls,
  searchCatalogue,
} from "./providers.js";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import assert from "node:assert/strict";
import * as a from "./atlas.js";
import { Temporal as T } from "@js-temporal/polyfill";
test("Takeout, optional description and repeat merge", () => {
  let { rows } = a.readFile(
    'My favourites\n\nTitle,Note,URL,Tags,Comment\n"Big, Hill",hello,https://example.com,nature,world',
  );
  let x = a.candidate(rows[0], "A"),
    y = a.candidate(rows[0], "B");
  assert.equal(a.duplicate([x], y)[1], "High");
  x.u.note = "private";
  a.merge(x, y);
  a.merge(x, y);
  assert.equal(x.u.note, "private\nhello\nworld");
  assert.deepEqual(x.u.lists, ["A", "B"]);
});
test("GeoJSON longitude order and null island", () => {
  let { rows } = a.readFile(
    JSON.stringify({
      type: "FeatureCollection",
      features: [
        [151, -33],
        [0, 0],
      ].map((coordinates) => ({
        properties: { Title: "A" },
        geometry: { type: "Point", coordinates },
      })),
    }),
  );
  assert.equal(rows[0].Lat, -33);
  assert.equal(rows[1].Lat, "");
});
test("reject invalid files, links and locations", () => {
  assert.throws(() => a.readFile("Name,Note\na,b,c"));
  assert.throws(() => a.readFile("{}"));
  assert.equal(a.url("javascript:alert(1)"), "");
  assert.equal(a.distance("", "", 0, 0), Infinity);
});
test("local recurrence, DST and expiry", () => {
  let p = {
    start: "2026-09-27T09:00",
    zone: a.zone,
    repeat: "Weekly",
    end: "2026-10-04",
  };
  let times = a.times(p, "2026-09-01");
  assert.equal(times.length, 2);
  assert.match(times[1], /09:00\+11/);
  assert.equal(a.next(p, T.Instant.from("2026-10-05T00:00Z")), "");
});
test("tag hierarchy, distance, visit state and stale availability", () => {
  let x = a.row(
    a.entry(
      { lat: -33, lng: 151, checked: "2021-01-01", availability: "Available" },
      { tags: ["coast/walk"], plan: "2026-12-17" },
    ),
    [-33, 151],
  );
  assert.ok(a.match(x, { tag: "coast", status: "Unvisited", radius: 1 }));
  assert.equal(x.availability, "Unknown");
  assert.ok(!a.match(x, { status: "Visited" }));
});
test("group visits by month", () =>
  assert.deepEqual(
    a.counts(["2026-02-03", "2026-02-04"], (v) => v.slice(0, 7)),
    [["2026-02", 2]],
  ));

test("Locus uses a fixed snapshot URL and filters coordinates locally", async () => {
  await assert.rejects(loadCatalogue(async () => ({ ok: false, status: 404 })));
  const raw = await readFile(
    new URL("./public/locus-places.json", import.meta.url),
    "utf8",
  );
  const catalogue = await loadCatalogue(async (path, options) => {
    assert.equal(path, "/locus-places.json");
    assert.equal(options.credentials, "omit");
    return { ok: true, text: async () => raw };
  });
  const found = searchCatalogue(catalogue, {
    centre: [-33.862, 151.217],
    query: "gardens",
  });
  assert.equal(found.length, 1);
  assert.equal(found[0].p.name, "Royal Botanic Gardens, Sydney");
  assert.match(found[0].p.provenance, /CC0-1.0/);
  assert.ok(JSON.parse(found[0].p.ids).locus);
  assert.equal(JSON.parse(found[0].p.ids).wikidata, "Q54489");
  assert.equal(searchCatalogue(catalogue, { centre: [-37, 145] }).length, 0);
  assert.equal(
    a.duplicate(found, searchCatalogue(catalogue, { query: "gardens" })[0])[1],
    "High",
  );
});

test("Google Maps place IDs are read from supplied URLs without requesting Google", () => {
  assert.equal(
    JSON.parse(
      mapLink("https://www.google.com/maps/search/?query_place_id=abc").ids,
    ).google,
    "abc",
  );
});
test("parking links and Maps links use safe standard URLs", () => {
  const links = mapsUrls({
    name: "Café & gardens",
    area: "Sydney",
    lat: -33.8,
    lng: 151.2,
    ids: JSON.stringify({ google: "place-123" }),
  });
  const parking = new URL(links.parking);
  assert.equal(parking.hostname, "www.google.com");
  assert.equal(
    parking.searchParams.get("query"),
    "Parking near Café & gardens Sydney",
  );
  assert.equal(
    new URL(links.directions).searchParams.get("destination_place_id"),
    "place-123",
  );
  assert.equal(new URL(links.place).searchParams.get("query"), "-33.8,151.2");
});

test("field mapping accepts structured row arrays and skips broken features", () => {
  const { rows } = a.readFile(
    '[null,{"Name":"Sydney","Lat":-33.8,"Lng":151.2}]',
  );
  assert.deepEqual(rows, [{}, { Name: "Sydney", Lat: "-33.8", Lng: "151.2" }]);
  assert.doesNotThrow(() =>
    a.readFile(
      '{"type":"FeatureCollection","features":[null,{"properties":null}]}',
    ),
  );
  assert.throws(() => a.readFile("<!DOCTYPE kml><kml/>"), /entities/);
});

test("invalid backups cannot replace records", () => {
  assert.throws(() => a.validate({ ...a.blank(), items: [{}] }));
  assert.throws(() => a.validate({ ...a.blank(), smart: [null] }));
});

test("collection metadata, manual order and portable export preserve existing memberships", async () => {
  const { collectionDetails, collectionExport, moveCollection, setCollection } =
    await import("./collections.js");
  const atlas = a.blank();
  atlas.lists = ["Trips", "Walks"];
  atlas.items = [
    a.entry(
      { name: "Harbour" },
      { lists: ["Trips", "Walks"], note: "Keep me" },
    ),
  ];
  delete atlas.collectionMeta;
  a.validate(atlas);
  setCollection(atlas, "Trips", {
    name: "Sydney",
    description: "Day ideas",
    colour: "Teal",
    icon: "Map",
    favourite: true,
  });
  moveCollection(atlas, "Sydney", 1);
  assert.deepEqual(atlas.lists, ["Walks", "Sydney"]);
  assert.deepEqual(atlas.items[0].u.lists, ["Sydney", "Walks"]);
  const restored = a.readFile(
    JSON.stringify(collectionExport(atlas, "Sydney")),
  ).collection;
  assert.deepEqual(restored.items[0].u.lists, ["Sydney"]);
  assert.equal(restored.items[0].u.note, "Keep me");
  assert.equal(collectionDetails(restored, "Sydney").description, "Day ideas");
  a.validate(atlas);
});

test("KMZ requires a bounded archive containing KML", async () => {
  const { readKmz } = await import("./import-file.js");
  const { zipSync, strToU8 } = await import("fflate");
  assert.throws(
    () => readKmz(zipSync({ "readme.txt": strToU8("readme") })),
    /no KML/,
  );
  const entries = Object.fromEntries(
    Array.from({ length: 9 }, (_, i) => [i + ".kml", strToU8("<kml/>")]),
  );
  assert.throws(() => readKmz(zipSync(entries)), /up to eight/);
});

test("NSW geography comes from Locus with stable locality keys", async () => {
  const { localityEntry, localityMatches, loadLocalities } =
    await import("./locus-geography.js");
  const snapshot = JSON.parse(
    await readFile(new URL("./public/locus-nsw.json", import.meta.url), "utf8"),
  );
  const catalogue = await loadLocalities(async (path, options) => {
    assert.equal(path, "/locus-nsw.json");
    assert.equal(options.credentials, "omit");
    return { ok: true, json: async () => snapshot };
  });
  assert.equal(catalogue.localities.length, 4554);
  const matched = localityMatches(catalogue, { query: "Villawood" });
  assert.ok(matched.some((x) => x.name === "Villawood"));
  const saved = localityEntry(matched.find((x) => x.name === "Villawood"));
  assert.match(JSON.parse(saved.p.ids).locusSal, /^ASGS-2026:1\d{4}$/);
  assert.equal(
    new URL(mapsUrls(saved.p).directions).searchParams.get("destination"),
    "Villawood NSW",
  );
});

test("journey exports keep civil dates and use UTC for timed occurrences", async () => {
  const { calendarFile, monthEntries, tempusCsv, mediaManifest } =
    await import("./journeys.js");
  const place = a.entry(
    {
      name: "Café, Sydney",
      start: "2026-12-15T09:00",
      minutes: "60",
      zone: "Australia/Sydney",
    },
    {
      plan: "2026-12-16",
      visits: [
        {
          date: "2026-12-14",
          note: "private",
          photo: "data:image/png;base64,AAAA",
          alt: "View",
        },
      ],
    },
  );
  const events = monthEntries([place], "2026-12");
  assert.equal(events.length, 3);
  const ics = calendarFile(events, T.Instant.from("2026-12-12T00:00:00Z"));
  assert.match(ics, /DTSTART:20261214T220000Z\r\n/);
  assert.match(ics, /DTSTART;VALUE=DATE:20261216\r\n/);
  assert.match(ics, /Café\\, Sydney/);
  assert.doesNotMatch(tempusCsv(events), /private/);
  assert.equal(mediaManifest({ items: [place] }).items[0].description, "View");
});

test("smart collections combine multiple categories, parent tags and live visit state", () => {
  const entry = a.entry(
    { name: "Harbour", lat: -33.8, lng: 151.2 },
    {
      cat: "Walk",
      categories: ["Outdoors"],
      tags: ["nature/coast"],
    },
  );
  const old = { name: "Legacy", f: { cat: "Walk" } };
  const rule = { field: "cat", value: "Outdoors" };
  const visit = { field: "status", value: "Visited" };
  assert.ok(a.match(a.row(entry), old.f));
  assert.ok(a.match(a.row(entry), { tag: "nature" }));
  assert.deepEqual(a.taggedPaths(entry.u.tags), ["nature", "nature/coast"]);
  assert.ok(
    a.matchesSmart(a.row(entry), { mode: "any", rules: [rule, visit] }),
  );
  assert.ok(
    !a.matchesSmart(a.row(entry), { mode: "all", rules: [rule, visit] }),
  );
  entry.u.visits.push({ date: "2026-12-01" });
  assert.ok(
    a.matchesSmart(a.row(entry), { mode: "all", rules: [rule, visit] }),
  );
  const data = {
    ...a.blank(),
    items: [entry],
    smart: [
      old,
      { name: "Visited outdoors", f: {}, mode: "all", rules: [rule, visit] },
    ],
  };
  assert.equal(a.validate(data), data);
  assert.throws(() =>
    a.validate({
      ...data,
      smart: [
        { name: "Invalid", f: {}, rules: [{ field: "radius", value: "-1" }] },
      ],
    }),
  );
});

test("visit metrics reconcile localities, repeat visits and known first-visit intervals", async () => {
  const { visitMetrics } = await import("./visit-metrics.js");
  const entries = [
    a.entry(
      { name: "Villawood", type: "Locality" },
      {
        savedOn: "2026-12-01",
        visits: [{ date: "2026-12-07" }, { date: "2026-12-04" }],
      },
    ),
    a.entry({ name: "Old place" }, { visits: [{ date: "2026-12-03" }] }),
    a.entry({ name: "Saved venue", type: "Venue" }),
    a.entry(
      { name: "Show", type: "Event" },
      { visits: [{ date: "2026-12-02" }] },
    ),
    a.entry(
      { name: "Imported history" },
      { savedOn: "2026-12-10", visits: [{ date: "2026-12-01" }] },
    ),
  ];
  a.validate({ ...a.blank(), items: entries });
  const result = visitMetrics(entries);
  assert.equal(result.places.length, 4);
  assert.equal(result.visitedPlaces.length, 3);
  assert.equal(result.visits.length, 5);
  assert.equal(result.rate, 75);
  assert.equal(result.averageDays, 3);
  assert.equal(result.timedPlaces, 1);
  assert.equal(visitMetrics([]).averageDays, null);
  assert.equal(visitMetrics([]).rate, null);
  assert.throws(() =>
    a.validate({
      ...a.blank(),
      items: [a.entry({ name: "Bad" }, { savedOn: "2026-02-30" })],
    }),
  );
});

test("Takeout export variants preserve list membership and private notes across repeat imports", () => {
  const csv = a.readFile(
    'Weekend places\n\nName,Google Maps URL,Notes,List Name\n"Harbour Garden",https://www.google.com/maps/search/?api=1&query_place_id=test-1,"Bring lunch","Sydney walks"',
  );
  const fields = ["Title", "URL", "Note", "Collection"];
  const row = csv.rows[0];
  const place = a.candidate(
    Object.fromEntries(
      fields.map((key) => [key, row[a.importColumn(Object.keys(row), key)]]),
    ),
    csv.suggestedList,
  );
  Object.assign(place.p, mapLink(place.p.link));
  assert.deepEqual(place.u.lists, ["Weekend places", "Sydney walks"]);
  place.u.note = "Private edit";
  const json = a.readFile(
    JSON.stringify({
      type: "FeatureCollection",
      features: [
        {
          geometry: { type: "Point", coordinates: [151.2, -33.8] },
          properties: {
            Location: { "Business Name": "Harbour Garden", Address: "Sydney" },
            "Google Maps URL":
              "https://www.google.com/maps/search/?api=1&query_place_id=test-1&query=garden",
            "List Name": "Yearly trips",
            Note: "Bring lunch",
            Comment: "Bring lunch",
          },
        },
      ],
    }),
  );
  const incoming = a.candidate(json.rows[0], "Takeout");
  Object.assign(incoming.p, mapLink(incoming.p.link));
  assert.deepEqual(a.duplicate([place], incoming), [place, "High"]);
  a.merge(place, incoming);
  a.merge(place, incoming);
  assert.equal(place.u.note, "Private edit\nBring lunch");
  assert.deepEqual(place.u.lists, [
    "Weekend places",
    "Sydney walks",
    "Takeout",
    "Yearly trips",
  ]);
});
