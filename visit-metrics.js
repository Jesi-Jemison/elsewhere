import { Temporal } from "@js-temporal/polyfill";

export function visitMetrics(rows) {
  const places = rows.filter(({ p }) =>
    ["Place", "Venue", "Locality"].includes(p.type),
  );
  const visitedPlaces = places.filter(({ u }) => u.visits.length);
  const visits = rows.flatMap(({ id, u }) =>
    u.visits.map(({ date }) => ({ id, date })),
  );
  const daysToVisit = [];
  for (const { u } of visitedPlaces) {
    if (!u.savedOn) continue;
    const first = u.visits.map(({ date }) => date).sort()[0];
    if (first < u.savedOn) continue;
    daysToVisit.push(Temporal.PlainDate.from(u.savedOn).until(first).days);
  }
  return {
    places,
    visitedPlaces,
    visits,
    rate: places.length
      ? Math.round((100 * visitedPlaces.length) / places.length)
      : null,
    averageDays: daysToVisit.length
      ? daysToVisit.reduce((total, days) => total + days, 0) /
        daysToVisit.length
      : null,
    timedPlaces: daysToVisit.length,
  };
}
