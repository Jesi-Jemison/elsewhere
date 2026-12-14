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
