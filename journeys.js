import { Temporal } from "@js-temporal/polyfill";
import Papa from "papaparse";
import { times, zone } from "./atlas.js";

const dateText = (value) => value.replaceAll("-", "");
const utcText = (value) =>
  value.toString({ smallestUnit: "second" }).replace(/[-:]/g, "");
const escapeText = (value) =>
  String(value ?? "")
    .replaceAll("\\", "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replaceAll(",", "\\,")
    .replaceAll(";", "\\;");

export function monthEntries(rows, month) {
  const entries = [];
  for (const { id, p, u } of rows) {
    const add = (date, key, kind, start = "") => {
      if (date?.startsWith(month))
        entries.push({
          entryId: id,
          uid: id + "-" + key,
          date,
          title: p.name,
          kind,
          start,
          zone: p.zone || zone,
          area: p.area,
          minutes: +p.minutes || 0,
        });
    };
    add(u.plan, "plan", "Planned visit");
    u.visits.forEach((visit, index) =>
      add(visit.date, "visit-" + (visit.id ?? index), "Visit"),
    );
    for (const start of times(p, month + "-01", 32))
      add(
        start.slice(0, 10),
        start.slice(0, 16).replace(/\D/g, ""),
        "Event",
        start,
      );
  }
  return entries.sort(
    (a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start),
  );
}

// iCalendar continuation lines are counted in UTF-8 bytes.
function fold(line) {
  const encoder = new TextEncoder();
  let result = "";
  let size = 0;
  for (const character of line) {
    const bytes = encoder.encode(character).length;
    if (size + bytes > 75) {
      result += "\r\n ";
      size = 1;
    }
    result += character;
    size += bytes;
  }
  return result;
}
export function calendarFile(entries, now = Temporal.Now.instant()) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//JesicatOS//Elsewhere//EN",
    "CALSCALE:GREGORIAN",
  ];
  for (const item of entries) {
    const start = item.start
      ? Temporal.ZonedDateTime.from(item.start).toInstant()
      : null;
    lines.push(
      "BEGIN:VEVENT",
      "UID:" + item.uid + "@elsewhere.jesicat.online",
      "DTSTAMP:" + utcText(now),
      "DTSTART" +
        (start ? ":" + utcText(start) : ";VALUE=DATE:" + dateText(item.date)),
      "SUMMARY:" + escapeText(item.title + " · " + item.kind),
    );
    if (start && item.minutes > 0 && Number.isSafeInteger(item.minutes))
      lines.push("DTEND:" + utcText(start.add({ minutes: item.minutes })));
    if (item.area) lines.push("LOCATION:" + escapeText(item.area));
    lines.push("END:VEVENT");
  }
  return lines.concat("END:VCALENDAR", "").map(fold).join("\r\n");
}

export function tempusCsv(entries) {
  return Papa.unparse(
    {
      fields: ["date", "activity", "title", "area", "timezone", "start"],
      data: entries.map(
        ({ date, kind, title, area, zone: timezone, start }) => [
          date,
          kind,
          title,
          area || "",
          timezone,
          start
            ? Temporal.ZonedDateTime.from(start)
                .toInstant()
                .toString({ smallestUnit: "second" })
            : "",
        ],
      ),
    },
    { escapeFormulae: true },
  );
}

export function mediaManifest(atlas) {
  const items = atlas.items
    .flatMap(({ id, p, u }) => [
      { sourceId: id, title: p.name, description: u.alt, content: u.photo },
      ...u.visits.map((v, index) => ({
        sourceId: id + ":" + (v.id ?? index),
        title: p.name,
        date: v.date,
        description: v.alt,
        content: v.photo,
      })),
    ])
    .filter((item) =>
      /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(item.content),
    );
  return { format: "elsewhere-media-v1", source: "Elsewhere", items };
}
