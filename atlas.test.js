import { nearby, mapLink } from "./providers.js";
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

test("provider failure, consent payload and synthetic coordinates", async () => {
  await assert.rejects(
    nearby([0, 0], async () => ({ ok: false, status: 429 })),
  );
  let list = await nearby([-33.86789, 151.21024], async (url) => {
    assert.ok(!decodeURIComponent(url).includes("-33.86789"));
    return {
      ok: true,
      json: async () => ({
        results: {
          bindings: [
            {
              item: { value: "http://www.wikidata.org/entity/Q1" },
              itemLabel: { value: "Sample" },
              coord: { value: "Point(151 -33)" },
            },
          ],
        },
      }),
    };
  });
  assert.equal(list[0].p.lat, "-33");
  assert.equal(
    JSON.parse(
      mapLink("https://www.google.com/maps/search/?query_place_id=abc").ids,
    ).google,
    "abc",
  );
});
test("invalid backups cannot replace records", () => {
  assert.throws(() => a.validate({ ...a.blank(), items: [{}] }));
  assert.throws(() => a.validate({ ...a.blank(), smart: [null] }));
});
