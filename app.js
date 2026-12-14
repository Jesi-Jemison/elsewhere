import { visitMetrics } from "./visit-metrics.js";
import {
  renameRuleValue,
  ruleFields,
  ruleLimit,
  validRules,
} from "./smart-collections.js";
import {
  loadCatalogue,
  mapLink,
  mapsUrls,
  searchCatalogue,
} from "./providers.js";
import * as A from "./atlas.js";
import {
  collectionDetails,
  collectionExport,
  colours,
  icons,
  moveCollection,
  setCollection,
} from "./collections.js";
import {
  loadLocalities,
  loadOutline,
  localityEntry,
  localityMatches,
  locusSource,
} from "./locus-geography.js";
import {
  calendarFile,
  mediaManifest,
  monthEntries,
  tempusCsv,
} from "./journeys.js";
import { sendVisitToBullet, sharedWeather } from "./account.js";
import { readImport } from "./import-file.js";
import { unlock } from "./vault.js";
import { accountSettings, isAccountSite, openAccountAtlas } from "./account.js";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";
import "./style.css";
const $ = (s) => document.querySelector(s),
  root = $("main"),
  modal = $("dialog"),
  esc = (s) =>
    String(s ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;")
      .replaceAll(">", "&gt;");
let d,
  vault,
  view = "List",
  f = {},
  origin = [],
  map,
  selected = new Set(),
  month = A.today().slice(0, 7),
  actions = [],
  sort = "Name",
  group = "",
  scope = null,
  activeSmart = null,
  mapViewport,
  focusPin,
  page = 100;
const views = [
  "List",
  "Map",
  "Gallery",
  "Table",
  "Calendar",
  "Collections",
  "Nearby",
  "Dashboard",
];
const act = (fn) => {
  actions.push(fn);
  return actions.length - 1;
};
const btn = (s, fn, c = "") =>
  `<button type="button" class="${c}" data-a="${act(fn)}">${esc(s)}</button>`;
const field = (k, l, o = "", t = "text", extra = "") =>
  `<label>${esc(l)}${Array.isArray(t) ? `<select name="${k}" ${extra}><option value="">Choose…</option>${t.map((x) => `<option ${String(o) === String(x) ? "selected" : ""}>${esc(x)}</option>`).join("")}</select>` : t === "area" ? `<textarea name="${k}">${esc(o)}</textarea>` : `<input name="${k}" type="${t}" value="${esc(o)}" ${extra}>`}</label>`;
const grid = (s) => '<div class="grid">' + s + "</div>",
  link = (s, x) =>
    A.url(x)
      ? `<a target="_blank" rel="noopener noreferrer" href="${esc(A.url(x))}">${s} ↗</a>`
      : "";
const err = (e) => alert(e.message || e);
document.onclick = async (e) => {
  let b = e.target.closest("[data-a]");
  if (b)
    try {
      await actions[b.dataset.a]();
    } catch (e) {
      err(e);
    }
};
function form(el, html, fn, submit) {
  el.innerHTML =
    "<form>" +
    html +
    (submit ? '<button class="primary">' + submit + "</button>" : "") +
    "</form>";
  el.querySelector("form").onsubmit = async (e) => {
    e.preventDefault();
    let b = e.submitter;
    if (b) b.disabled = true;
    try {
      await fn(Object.fromEntries(new FormData(e.target)));
    } catch (ex) {
      err(ex);
    } finally {
      if (b) b.disabled = false;
    }
  };
}
function pop(title, s, fn, submit) {
  form(
    modal,
    btn("Close", () => modal.close(), "right") +
      '<h2 id="dialog-heading">' +
      esc(title) +
      "</h2>" +
      s,
    fn || (() => {}),
    submit,
  );
  modal.setAttribute("aria-labelledby", "dialog-heading");
  modal.showModal();
  modal.scrollTop = 0;
}
async function commit(fn) {
  let copy = structuredClone(d);
  fn(copy);
  A.validate(copy);
  const maxBytes = vault.account ? 3_000_000 : 99_000_000;
  if (new Blob([JSON.stringify(copy)]).size > maxBytes)
    throw Error(
      "Atlas exceeds the save limit. Remove large photos before saving.",
    );
  await vault.save(copy);
  d = copy;
  modal.close();
  modal.replaceChildren();
  selected.clear();
  render();
}
const brand =
  '<div class="brand"><img src="/rose.svg" width="44" height="44" alt="">Elsewhere</div>';
function login(create = false) {
  form(
    root,
    `<section class="login">${brand}<small>PERSONAL EXPLORATION ATLAS</small><h1>${create ? "Start an atlas" : "Welcome back"}</h1>
<p>Encrypted in this browser only. Keep a backup before changing devices or preview URLs. Lost passwords cannot be recovered.</p>${field("name", "Atlas name", "", "text", 'required pattern="[A-Za-z0-9_]+"') + field("pass", "Passphrase · 12+ characters", "", "password", 'required minlength="12"')}<button class="primary">${create ? "Create atlas" : "Unlock"}</button>${btn(create ? "Back" : "New atlas", () => login(!create))}${isAccountSite(location.hostname) ? btn("Use Jesicat Account", startAccount) : ""}</section>`,
    async (x) => {
      try {
        vault = await unlock(x.name, x.pass, create);
      } catch (e) {
        throw Error(
          e.name === "OperationError" ? "Check your passphrase" : e.message,
        );
      }
      d = vault.data;
      render();
    },
  );
}
let checkingAccount = false;
let waitingForSignIn = false;
const accountPage = (heading, content) =>
  '<section class="login">' +
  brand +
  "<h1>" +
  heading +
  "</h1>" +
  content +
  "</section>";
async function startAccount() {
  if (checkingAccount) return;
  checkingAccount = true;
  waitingForSignIn = false;
  actions = [];
  root.innerHTML = accountPage(
    "Opening your atlas",
    '<p role="status">Checking Jesicat Account…</p>',
  );
  try {
    const account = await openAccountAtlas();
    if (account) {
      vault = account;
      d = account.data;
      render();
      return;
    }
    waitingForSignIn = true;
    root.innerHTML = accountPage(
      "Sign in to Jesicat",
      "<p>Open Jesicat Account and return here to continue.</p>" +
        link("Open Jesicat Account", accountSettings) +
        btn("Check sign-in", startAccount) +
        btn("Open a device atlas", () => {
          waitingForSignIn = false;
          login();
        }),
    );
  } catch {
    root.innerHTML = accountPage(
      "Account temporarily unavailable",
      "<p>Check your Jesicat sign-in and try again.</p>" +
        link("Open Jesicat Account", accountSettings) +
        btn("Try again", startAccount) +
        btn("Open a device atlas", () => login()),
    );
  } finally {
    checkingAccount = false;
  }
}
if (isAccountSite(location.hostname)) {
  window.addEventListener("focus", () => {
    if (waitingForSignIn) void startAccount();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted && (waitingForSignIn || vault?.account))
      location.reload();
  });
  void startAccount();
} else {
  login();
}
function filters() {
  let fieldset = [
    ["area", "Area"],
    ["season", "Season contains"],
    ["hours", "Hours contain"],
    ["cat", "Category", d.cats],
    ["list", "Collection", d.lists],
    ["tag", "Tag prefix"],
    ["status", "Visits", ["Unvisited", "Visited", "Planned"]],
    ["priority", "Priority · 3 highest", ["1", "2", "3"]],
    ["rating", "Minimum stars", ["1", "2", "3", "4", "5"]],
    ["star", "Favourites", ["Yes"]],
    ["event", "Occurrences", ["Upcoming", "Archive"]],
    ["date", "On date", "date"],
    [
      "availability",
      "Reported within 30 days",
      ["Available", "Unavailable", "Unknown"],
    ],
    ["minutes", "Minutes available", "number"],
    ["radius", "Radius (km)", "number"],
  ];
  pop(
    "Filter atlas",
    grid(fieldset.map(([k, l, t]) => field(k, l, f[k], t)).join("")) +
      "<p>Distances use your selected centre. Unknown durations and locations drop out when limited.</p>" +
      btn("Choose centre", centre),
    (x) => {
      f = { q: f.q, ...x };
      scope = null;
      modal.close();
      render();
    },
    "Apply",
  );
}
function centre() {
  pop(
    "Search from",
    grid(
      field("a", "Latitude", origin[0], "number", 'step="any" required') +
        field("b", "Longitude", origin[1], "number", 'step="any" required'),
    ) +
      btn("Use device location", () =>
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            if (modal.open && $("dialog [name=a]"))
              apply([pos.coords.latitude, pos.coords.longitude]);
          },
          err,
          { timeout: 12000 },
        ),
      ) +
      btn("Clear centre", () => apply([])),
    (x) => {
      if (!A.coords(x.a, x.b)) throw Error("Check coordinates");
      apply([+x.a, +x.b]);
    },
    "Set centre",
  );
  function apply(o) {
    origin = o;
    mapViewport = undefined;
    modal.close();
    render();
  }
}
function photo(x) {
  return /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(x.photo)
    ? '<img class="photo" alt="' + esc(x.alt) + '" src="' + x.photo + '">'
    : "";
}
function show(x) {
  let { p, u, id, km, status, availability, up } = x;
  const maps = mapsUrls(p);
  pop(
    p.name,
    photo(u) +
      "<h3>Place details</h3>" +
      `<p>${[p.type, A.categoriesOf(u).join(", "), p.area, p.lat, p.lng].filter(Boolean).map(esc).join(" · ")}</p>` +
      (p.provenance
        ? "<p><strong>Source</strong> " + esc(p.provenance) + "</p>"
        : "") +
      "<h3>Your atlas</h3><p>" +
      esc(
        [status, u.rating && u.rating + " stars", u.star && "Favourite"]
          .filter(Boolean)
          .join(" · "),
      ) +
      "</p>" +
      btn("Edit", () => edit(x), "primary") +
      btn("Record visit", () => visit(x)) +
      btn(u.star ? "Unfavourite" : "Favourite", () =>
        commit((c) => (c.items.find((i) => i.id === id).u.star = !u.star)),
      ) +
      (A.coords(p.lat, p.lng)
        ? btn("Show on map", () => {
            mapViewport = { centre: [+p.lat, +p.lng], zoom: 15 };
            focusPin = id;
            modal.close();
            view = "Map";
            render();
          }) +
          btn("Search nearby", () => {
            origin = [+p.lat, +p.lng];
            modal.close();
            view = "Nearby";
            render();
          })
        : "") +
      "<p>" +
      link("Website", p.link) +
      link("Tickets", p.ticket) +
      link("Open in Google Maps", maps.place) +
      link("Directions", maps.directions) +
      link("Parking", maps.parking) +
      link("NSW public transport planner", "https://transportnsw.info/trip") +
      (["Venue", "Event", "Festival"].includes(p.type)
        ? link(
            "Music and venue guide",
            "https://mosh-moth.jesicat.online/#venues",
          )
        : "") +
      (u.plan && vault.account
        ? btn("Send plan to Bullet", () => bulletVisit(x))
        : "") +
      "</p>" +
      Object.entries({
        Venue: d.items.find((i) => i.id === p.venue)?.p.name,
        "Next start": up || (p.start && "Past start"),
        "First start": p.start,
        Repeat: p.repeat,
        Through: p.end,
        Hours: p.hours,
        Season: p.season,
        "Availability report": availability,
        Checked: p.checked,
        IDs: p.ids,
        Source: u.source,
        Priority: u.priority,
        Planned: u.plan,
        Collections: u.lists.join(", "),
        Tags: u.tags.join(", "),
        Review: u.review,
        Notes: u.note,
      })
        .filter(([, v]) => v)
        .map(([k, v]) => "<p><b>" + k + "</b> " + esc(v) + "</p>")
        .join("") +
      "<details><summary>Field history</summary>" +
      Object.entries(x.evidence || {})
        .map(
          ([k, v]) =>
            "<p>" + esc(k + " · " + v?.source + " · " + v?.recorded) + "</p>",
        )
        .join("") +
      "</details>" +
      "<h3>Visit history</h3>" +
      u.visits
        .map(
          (v, j) =>
            "<article>" +
            photo(v) +
            esc(
              [v.date, v.rating && v.rating + " ★", v.note, v.weather]
                .filter(Boolean)
                .join(" · "),
            ) +
            btn("Edit visit", () => visit(x, j)) +
            (vault.account
              ? btn("Send visit to Bullet", () => bulletVisit(x, j))
              : "") +
            "</article>",
        )
        .join("") +
      btn("Download place reference", () =>
        download(
          { name: p.name, area: p.area, ids: p.ids, lat: p.lat, lng: p.lng },
          "reference",
        ),
      ) +
      btn(
        "Delete entry",
        () =>
          confirm("Delete entry, visits and photos?") &&
          commit((c) => {
            c.items = c.items.filter((a) => a.id !== id);
            for (let i of c.items) if (i.p.venue === id) i.p.venue = "";
          }),
      ),
  );
}
const media = (x) =>
  field(
    "file",
    "Private photo · JPEG, PNG or WebP",
    "",
    "file",
    'accept="image/jpeg,image/png,image/webp"',
  ) +
  field("alt", "Image description", x.alt) +
  (x.photo ? field("remove", "Remove photo", "", ["Yes"]) : "");
async function image(x, old) {
  let file = x.file;
  if (x.remove) return { photo: "", alt: "" };
  if ((file.size || old.photo) && !x.alt.trim())
    throw Error("Describe the photo");
  if (!file.size) return { photo: old.photo, alt: x.alt };
  if (
    file.size > 8000000 ||
    !["image/png", "image/jpeg", "image/webp"].includes(file.type)
  )
    throw Error("Choose a supported photo under 8 MB");
  let img = await createImageBitmap(file),
    canvas = document.createElement("canvas"),
    scale = Math.min(1, 1400 / Math.max(img.width, img.height));
  canvas.width = img.width * scale;
  canvas.height = img.height * scale;
  canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  return { photo: canvas.toDataURL("image/jpeg", 0.82), alt: x.alt };
}
function bulletVisit({ id, p, u }, index) {
  const visit = index == null ? null : u.visits[index];
  const date = visit ? visit.date : u.plan;
  pop(
    "Send to Bullet",
    "<p>" +
      esc(p.name + " · " + date) +
      "</p>" +
      field("notes", "Notes to share", "", "area") +
      (visit?.note
        ? "<p>Copy private visit notes here if you want to share them.</p>"
        : ""),
    async (values) => {
      const response = await sendVisitToBullet(vault.userId, {
        id: id + ":" + (visit ? "visit-" + (visit.id ?? index) : "plan"),
        title: p.name,
        date,
        area: p.area || "",
        zone: p.zone || A.zone,
        kind: visit ? "visit" : "plan",
        notes: values.notes,
      });
      pop(
        "Bullet",
        "<p>" +
          (response.existing
            ? "This entry is already in Bullet. Its saved details are unchanged."
            : "Saved to your Bullet calendar.") +
          "</p>" +
          link("Open Bullet", "https://bullet.jesicat.online"),
      );
    },
    "Send to Bullet",
  );
}
function visit({ id, p, u }, j) {
  let v = u.visits[j] || {},
    day = A.today(p.zone);
  pop(
    "Visit to " + p.name,
    field(
      "date",
      "Visited",
      v.date || day,
      "date",
      'required max="' + day + '"',
    ) +
      field("rating", "Stars", v.rating, ["1", "2", "3", "4", "5"]) +
      field("note", "Memory", v.note, "area") +
      field("weather", "Weather notes", v.weather) +
      (vault.account && A.coords(p.lat, p.lng)
        ? btn("Check cached weather for this date", async () => {
            const date = modal.querySelector('[name="date"]').value;
            const values = await sharedWeather(
              vault.userId,
              date,
              Math.round(+p.lat * 100) / 100,
              Math.round(+p.lng * 100) / 100,
            );
            if (modal.querySelector('[name="date"]')?.value !== date) return;
            const hint = modal.querySelector(".weather-status");
            hint.textContent = values.weather
              ? "Cached observation added to Weather notes."
              : "No nearby cached observation for this date.";
            if (values.weather)
              modal.querySelector('[name="weather"]').value = values.weather;
          }) + '<p class="weather-status" aria-live="polite"></p>'
        : "") +
      media(v) +
      field("done", "Clear planned visit", "", ["Yes"]),
    async (x) => {
      let data = {
        id: v.id ?? (j == null ? A.uid() : String(j)),
        date: x.date,
        rating: x.rating,
        weather: x.weather,
        note: x.note,
        ...(await image(x, v)),
      };
      await commit((c) => {
        let a = c.items.find((i) => i.id === id).u;
        a.visits[j ?? a.visits.length] = data;
        if (x.done) a.plan = "";
      });
    },
    "Save visit",
  );
}
const organiser = (u) =>
  grid(
    field("cat", "Primary category", u.cat, d.cats) +
      field(
        "categories",
        "Additional categories, comma separated",
        (u.categories ?? []).join(", "),
      ) +
      field("priority", "Priority · 3 highest", u.priority, ["1", "2", "3"]) +
      field("lists", "Collections, comma separated", u.lists.join(", ")) +
      field("tags", "Tags, e.g. nature/coast", u.tags.join(", ")),
  );
function edit(item = A.entry()) {
  let { p, u, id } = item;
  let fields = [
    ["area", "Area"],
    [
      "type",
      "Kind",
      [
        "Place",
        "Locality",
        "Venue",
        "Experience",
        "Exhibition",
        "Festival",
        "Market",
        "Installation",
        "Event",
        "Seasonal",
      ],
    ],
    ["lat", "Latitude"],
    ["lng", "Longitude"],
    ["link", "Website or Maps URL", "url"],
    ["ticket", "Booking URL", "url"],
    ["minutes", "Duration in minutes", "number"],
    ["zone", "IANA time zone"],
    ["start", "First local start", "datetime-local"],
    ["repeat", "Repeat", ["Weekly", "Daily"]],
    ["end", "Last date", "date"],
    ["hours", "Opening hours"],
    ["season", "Season"],
    ["availability", "Reported status", ["Available", "Unavailable"]],
    ["checked", "Checked on", "date"],
    ["ids", "Provider IDs · JSON object"],
    ["provenance", "Field sources · field, source, checked date", "area"],
  ];
  let places = d.items.filter(
    (x) => x.id !== id && ["Place", "Venue"].includes(x.p.type),
  );
  pop(
    p.name ? "Edit entry" : "Save somewhere",
    field("name", "Name or paste a URL", p.name, "text", "required") +
      organiser(u) +
      grid(
        field("note", "Private notes", u.note, "area") +
          field("plan", "Planned date", u.plan, "date") +
          field("rating", "Stars", u.rating, ["1", "2", "3", "4", "5"]) +
          field("review", "Review", u.review) +
          field("source", "Discovered via", u.source) +
          media(u),
      ) +
      "<details " +
      (p.start || p.lat != null ? "open" : "") +
      "><summary>Location, links, timing and sources</summary>" +
      grid(
        fields.map(([k, l, t]) => field(k, l, p[k], t)).join("") +
          '<label>Venue<select name="venue"><option value="">None</option>' +
          places
            .map(
              (x) =>
                '<option value="' +
                esc(x.id) +
                '" ' +
                (x.id === p.venue ? "selected" : "") +
                ">" +
                esc(x.p.name) +
                "</option>",
            )
            .join("") +
          "</select></label>",
      ) +
      "</details>",
    async (x) => {
      let facts = Object.fromEntries(fields.map(([k]) => [k, x[k]]));
      facts.name = x.name.trim();
      facts.venue = x.venue;
      facts.zone ||= A.zone;
      facts.type ||= "Place";
      facts.link ||= A.url(x.name);
      facts.ids ||= mapLink(facts.link).ids || "";
      if (
        !facts.name ||
        ((x.lng || x.lat) && !A.coords(x.lat, x.lng)) ||
        (x.end && x.end < x.start.slice(0, 10)) ||
        (x.start &&
          A.times(facts, x.start.slice(0, 10), 1)[0]?.slice(0, 16) !==
            x.start.slice(0, 16))
      )
        throw Error("Check name, coordinates and dates");
      if (
        x.ids &&
        Object.prototype.toString.call(JSON.parse(x.ids)) !== "[object Object]"
      )
        throw Error("Use a JSON object for IDs");
      let updated = {
        id,
        p: facts,
        evidence: A.evidence(facts, item),
        u: {
          ...u,
          cat: x.cat,
          categories: A.split(x.categories),
          priority: x.priority || "2",
          plan: x.plan,
          rating: x.rating,
          review: x.review,
          source: x.source,
          note: x.note,
          tags: A.split(x.tags),
          lists: A.split(x.lists),
          ...(await image(x, u)),
        },
      };
      let [hit] = A.duplicate(
        d.items.filter((i) => i.id !== id),
        updated,
      );
      if (
        hit &&
        !confirm("Possible match with " + hit.p.name + ". Save separately?")
      )
        return;
      await commit((c) => {
        let j = c.items.findIndex((i) => i.id === id);
        if (j < 0) updated.u.savedOn = A.today(facts.zone);
        c.items[j < 0 ? c.items.length : j] = updated;
        c.cats = [...new Set([...c.cats, ...A.categoriesOf(updated.u)])];
        c.lists = [...new Set([...c.lists, ...updated.u.lists])];
      });
    },
    "Save entry",
  );
}

function download(x, name) {
  downloadFile(JSON.stringify(x), name + ".json", "application/json");
}
function downloadFile(content, filename, type) {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function files() {
  pop(
    "Import and backup",
    field(
      "file",
      "CSV, JSON, GeoJSON, KML, KMZ or backup",
      "",
      "file",
      "required",
    ) +
      "<p>Backups contain readable private data, including photos. Store securely.</p>" +
      btn("Download full backup", () => download(d, "elsewhere")) +
      btn("Export private photos for IRL", () =>
        pop(
          "Export photos",
          "<p>This file contains your private photos and their descriptions. Keep it private.</p>",
          () => {
            download(mediaManifest(d), "elsewhere-media");
            modal.close();
          },
          "Download photos",
        ),
      ) +
      "<h3>Import history</h3>" +
      d.audit.map((a) => "<p>" + esc(a) + "</p>").join(""),
    async ({ file }) => {
      if (file.size > 100000000) throw Error("Use files under 100 MB");
      let { rows, backup, collection } = await readImport(file);
      if (collection) {
        const name = collection.lists[0];
        return pop(
          "Add collection",
          "<p>" +
            esc(name) +
            " · " +
            collection.items.length +
            " entries. Matches keep existing private details and gain this collection.</p>",
          () =>
            commit((current) => {
              if (!current.lists.includes(name))
                setCollection(
                  current,
                  null,
                  collectionDetails(collection, name),
                );
              for (const item of collection.items) {
                const [match, confidence] = A.duplicate(current.items, item);
                if (match && confidence === "High")
                  match.u.lists = [...new Set([...match.u.lists, name])];
                else {
                  current.items.push(item);
                  current.cats = [
                    ...new Set([...current.cats, ...A.categoriesOf(item.u)]),
                  ];
                }
              }
              current.audit.unshift(
                new Date().toISOString() + " · Imported collection " + name,
              );
            }),
          "Add collection",
        );
      }
      if (backup)
        return pop(
          "Replace this atlas?",
          esc(
            backup.items.length +
              " entries, " +
              backup.lists.length +
              " collections. Existing local data will be replaced. Back up first.",
          ),
          () => commit((c) => Object.assign(c, { collectionMeta: [] }, backup)),
          "Replace all data",
        );
      if (!rows.length || rows.length > 5000)
        throw Error("Import 1 to 5,000 rows");
      let headers = [...new Set(rows.flatMap(Object.keys))],
        keys = [
          "Title",
          "Note",
          "URL",
          "Comment",
          "Tags",
          "Area",
          "Lat",
          "Lng",
        ];
      pop(
        "Match fields",
        field(
          "list",
          "Collection",
          file.name.replace(/\.[^.]+$/, ""),
          "text",
          'required pattern="[^,]+"',
        ) +
          grid(
            keys
              .map((k) =>
                field(
                  k,
                  k,
                  headers.find(
                    (h) => h.trim().toLowerCase() === k.toLowerCase(),
                  ),
                  headers,
                ),
              )
              .join(""),
          ),
        (x) => {
          if (!x.Title && !x.URL) throw Error("Map a title or URL first");
          let stage = rows.map((r) => {
            try {
              const candidate = A.candidate(
                Object.fromEntries(keys.map((k) => [k, r[x[k]]])),
                x.list,
              );
              Object.assign(candidate.p, mapLink(candidate.p.link));
              return candidate;
            } catch {
              return null;
            }
          });
          preview(stage, x.list);
        },
        "Review matches",
      );
    },
    "Read file",
  );
}
function preview(stage, list) {
  let seen = d.items.slice(),
    summary = stage.map((x, j) => {
      if (!x) return "<p>Row " + (j + 1) + " · invalid, skipped</p>";
      let [hit, confidence] = A.duplicate(seen, x);
      if (!hit) seen.push(x);
      return (
        "<article>" +
        esc(
          [
            j + 1,
            x.p.name,
            x.p.area,
            x.p.link,
            x.p.lat,
            x.p.lng,
            x.u.note,
          ].join(" · "),
        ) +
        (hit
          ? "<p>Matches " +
            esc([hit.p.name, hit.p.area, hit.p.link, hit.u.note].join(" · ")) +
            "</p>"
          : "") +
        field(
          "r" + j,
          confidence,
          hit ? (confidence === "High" ? "Combine" : "Skip") : "Add",
          hit ? ["Combine", "Skip", "Separate"] : ["Add", "Skip"],
          "required",
        ) +
        "</article>"
      );
    });
  pop(
    "Review " + stage.length + " rows",
    "<p>Combine keeps existing fields, adds notes, tags and list memberships. Repeated URL or ID matches default to combine. Check shared links.</p>" +
      summary.join(""),
    (choices) =>
      commit((c) => {
        let added = 0,
          merged = 0;
        stage.forEach((x, j) => {
          let mode = choices["r" + j];
          if (!x || mode === "Skip") return;
          let [hit] = A.duplicate(c.items, x);
          if (hit && mode === "Combine") {
            A.merge(hit, x);
            merged++;
          } else {
            x.p.ids ||= mapLink(x.p.link).ids || "";
            x.evidence = A.evidence(x.p, {}, "Import from " + list);
            x.u.savedOn = A.today(x.p.zone);
            c.items.push(x);
            added++;
          }
        });
        if (!c.lists.includes(list)) c.lists.push(list);
        c.audit.unshift(
          new Date().toISOString() +
            " · " +
            list +
            " · " +
            added +
            " added, " +
            merged +
            " combined, " +
            (stage.length - added - merged) +
            " skipped",
        );
      }),
    "Confirm import",
  );
}
function bulk() {
  let ids = new Set(selected);
  pop(
    "Update " + ids.size + " entries",
    "<p>Blank fields stay unchanged. Collections and tags are added.</p>" +
      organiser({ lists: [], tags: [] }),
    (x) =>
      commit((c) => {
        for (let { id, u } of c.items)
          if (ids.has(id)) {
            for (let k of ["cat", "priority"]) if (x[k]) u[k] = x[k];
            for (let k of ["tags", "lists", "categories"])
              u[k] = [...new Set([...(u[k] ?? []), ...A.split(x[k])])];
          }
        c.lists = [...new Set([...c.lists, ...A.split(x.lists)])];
        c.cats = [...new Set([...c.cats, ...A.split(x.categories)])];
      }),
    "Apply changes",
  );
}
function browse(criteria, smart = null) {
  activeSmart = smart;
  scope = null;
  view = "List";
  f = { ...criteria };
  render();
}
function manage(k, old) {
  let key = k === "cats" ? "cat" : "list";
  pop(
    old ? "Rename or remove" : "Create",
    field("name", "Name", old, "text", 'required pattern="[^,]+"') +
      (old
        ? btn(
            "Remove from all entries",
            () => confirm("Remove this label everywhere?") && change(""),
          )
        : ""),
    (x) => change(x.name.trim()),
    "Save",
  );
  function change(name) {
    if (name && name !== old && d[k].includes(name))
      throw Error("Already exists");
    return commit((c) => {
      c[k] = c[k].filter((t) => t !== old);
      if (name) c[k].push(name);
      if (!old) return;
      for (let { u } of c.items) {
        if (k === "cats") {
          if (u.cat === old) u.cat = name;
          if (u.categories)
            u.categories = [
              ...new Set(
                u.categories
                  .map((value) => (value === old ? name : value))
                  .filter(Boolean),
              ),
            ];
        }
        if (k === "lists")
          u.lists = u.lists.map((l) => (l === old ? name : l)).filter(Boolean);
      }
      if (name) for (const s of c.smart) renameRuleValue(s, key, old, name);
      else {
        c.smart = c.smart.filter(
          (saved) =>
            saved.f[key] !== old &&
            !saved.rules?.some(
              (rule) => rule.field === key && rule.value === old,
            ),
        );
        activeSmart = null;
      }
      if (f[key] === old) f[key] = name;
    });
  }
}
function editCollection(old) {
  const details = collectionDetails(d, old);
  pop(
    old ? "Edit collection" : "Create collection",
    field(
      "name",
      "Name",
      old,
      "text",
      'required maxlength="100" pattern="[^,]+"',
    ) +
      field(
        "description",
        "Description",
        details.description,
        "text",
        'maxlength="280"',
      ) +
      field(
        "colour",
        "Colour",
        details.colour,
        Object.keys(colours),
        "required",
      ) +
      field("icon", "Icon", details.icon, Object.keys(icons), "required") +
      field(
        "favourite",
        "Favourite",
        "",
        "checkbox",
        details.favourite ? "checked" : "",
      ) +
      (old
        ? btn("Remove collection", () => {
            if (!confirm("Remove this collection from all entries?")) return;
            return commit((c) => {
              c.lists = c.lists.filter((name) => name !== old);
              c.collectionMeta = c.collectionMeta?.filter(
                (entry) => entry.name !== old,
              );
              for (const { u } of c.items)
                u.lists = u.lists.filter((name) => name !== old);
              c.smart = c.smart.filter(
                (saved) =>
                  saved.f.list !== old &&
                  !saved.rules?.some(
                    (rule) => rule.field === "list" && rule.value === old,
                  ),
              );
              activeSmart = null;
              if (f.list === old) delete f.list;
            });
          })
        : ""),
    (values) => {
      const name = values.name.trim();
      if (!name) throw Error("Enter a collection name.");
      return commit((c) => {
        setCollection(c, old, {
          ...values,
          name,
          favourite: Object.hasOwn(values, "favourite"),
        });
        if (old && f.list === old) f.list = name;
      });
    },
    "Save collection",
  );
}
function editSmart(index) {
  const saved = d.smart[index];
  const inherited =
    saved ?? (index === undefined ? d.smart[activeSmart] : undefined);
  const captured = index === undefined ? f : (saved?.f ?? {});
  const options = Object.entries(ruleFields);
  const input = (slot) => {
    const rule = inherited?.rules?.[slot];
    return (
      '<div class="grid"><label>Rule ' +
      (slot + 1) +
      '<select name="rule' +
      slot +
      '"><option value="">Choose…</option>' +
      options
        .map(
          ([key, label]) =>
            '<option value="' +
            key +
            '"' +
            (key === rule?.field ? " selected" : "") +
            ">" +
            label +
            "</option>",
        )
        .join("") +
      "</select></label>" +
      field(
        "value" + slot,
        "Value",
        rule?.value ?? "",
        "text",
        'maxlength="150"',
      ) +
      "</div>"
    );
  };
  pop(
    "Save smart collection",
    field(
      "name",
      "Name",
      saved?.name ?? "",
      "text",
      'required maxlength="100"',
    ) +
      field(
        "mode",
        "Match extra rules",
        inherited?.mode === "any" ? "Any" : "All",
        ["All", "Any"],
        "required",
      ) +
      (Object.values(captured).some(Boolean)
        ? "<p>Captured filters also apply: " +
          esc(Object.values(captured).filter(Boolean).join(" · ")) +
          "</p>" +
          field("clear", "Clear captured filters", "yes", "checkbox")
        : "") +
      "<p>Visit states use Visited, Unvisited or Planned. Distance uses the current centre.</p>" +
      Array.from({ length: ruleLimit }, (_, slot) => input(slot)).join(""),
    (values) => {
      const name = values.name.trim();
      const rules = Array.from({ length: ruleLimit }, (_, slot) => ({
        field: values["rule" + slot],
        value: values["value" + slot].trim(),
      })).filter((rule) => rule.field || rule.value);
      if (!name || !validRules(rules))
        throw Error("Enter a name and complete each rule with a valid value.");
      if (
        d.smart.some(
          (search, i) =>
            i !== index && search.name.toLowerCase() === name.toLowerCase(),
        )
      )
        throw Error("A smart collection with this name already exists.");
      const search = {
        name,
        f: values.clear ? {} : { ...captured },
        rules,
        mode: values.mode === "Any" ? "any" : "all",
      };
      return commit((c) => {
        c.smart[index ?? c.smart.length] = search;
        if (activeSmart === index) f = { ...search.f };
      });
    },
    "Save",
  );
}

function collections(rows) {
  const paths = A.taggedPaths(d.items.flatMap(({ u }) => u.tags));
  return (
    "<h2>Smart collections</h2>" +
    btn("New smart collection", () => editSmart(d.smart.length)) +
    d.smart
      .map(
        (s, i) =>
          "<article>" +
          btn(s.name, () => browse(s.f, i), "name") +
          "<p>" +
          d.items.filter((item) => {
            const row = A.row(item, origin);
            return A.match(row, s.f) && A.matchesSmart(row, s);
          }).length +
          " matching entries</p>" +
          btn("Edit " + s.name, () => editSmart(i)) +
          btn("Remove " + s.name, () =>
            commit((c) => {
              c.smart.splice(i, 1);
              activeSmart = null;
            }),
          ) +
          "</article>",
      )
      .join("") +
    (paths.length
      ? "<h2>Tags</h2>" +
        paths.map((path) => btn(path, () => browse({ tag: path }))).join("")
      : "") +
    ["lists", "cats"]
      .map(
        (k) =>
          "<h2>" +
          (k === "cats" ? "Categories" : "Collections") +
          "</h2>" +
          btn(
            "Create",
            () => (k === "lists" ? editCollection() : manage(k)),
            "primary",
          ) +
          grid(
            d[k]
              .map((t, index) => {
                const meta = k === "lists" ? collectionDetails(d, t) : null;
                const badge = meta
                  ? '<span aria-hidden="true" style="color:' +
                    colours[meta.colour] +
                    '">' +
                    icons[meta.icon] +
                    "</span> "
                  : "";
                let a = rows.filter((x) =>
                  k === "cats"
                    ? A.categoriesOf(x.u).includes(t)
                    : x.u.lists.includes(t),
                );
                return (
                  "<article>" +
                  badge +
                  btn(
                    t,
                    () => browse({ ...f, [k === "cats" ? "cat" : "list"]: t }),
                    "name",
                  ) +
                  "<p>" +
                  a.filter((x) => x.u.visits.length).length +
                  " / " +
                  a.length +
                  " visited</p>" +
                  (meta?.favourite ? "<small>Favourite</small>" : "") +
                  (meta?.description
                    ? "<p>" + esc(meta.description) + "</p>"
                    : "") +
                  btn("Manage " + t, () =>
                    meta ? editCollection(t) : manage(k, t),
                  ) +
                  (meta
                    ? btn("Export " + t, () =>
                        download(
                          collectionExport(d, t),
                          t.replace(/[^\p{L}0-9_-]+/gu, "-"),
                        ),
                      )
                    : "") +
                  (meta && index > 0
                    ? btn("Move " + t + " up", () =>
                        commit((c) => moveCollection(c, t, -1)),
                      )
                    : "") +
                  (meta && index < d.lists.length - 1
                    ? btn("Move " + t + " down", () =>
                        commit((c) => moveCollection(c, t, 1)),
                      )
                    : "") +
                  "</article>"
                );
              })
              .join(""),
          ),
      )
      .join("")
  );
}
function dashboard(rows) {
  function drill(label, a) {
    return btn(
      label + " · " + a.length,
      () => {
        scope = new Set(a.map((x) => x.id));
        view = "List";
        render();
      },
      "metric",
    );
  }
  const { places, visitedPlaces, visits, rate, averageDays, timedPlaces } =
    visitMetrics(rows);
  const visited = rows.filter((x) => x.u.visits.length);
  function section(title, a, key) {
    return (
      "<h3>" +
      title +
      "</h3>" +
      A.counts(a, key)
        .map(([k]) =>
          drill(
            k,
            a.filter((x) => (key(x) || "Unspecified") === k),
          ),
        )
        .join("")
    );
  }
  return (
    grid(
      drill("Saved places", places) +
        drill("Visited places", visitedPlaces) +
        drill("Recorded visits", visits) +
        drill(
          "Unvisited places",
          places.filter((x) => !x.u.visits.length),
        ) +
        drill("Visited entries", visited) +
        drill(
          "Unvisited",
          rows.filter((x) => !x.u.visits.length),
        ) +
        drill(
          "Repeat destinations",
          visited.filter((x) => x.u.visits.length > 1),
        ) +
        drill(
          "Upcoming",
          rows.filter((x) => x.up),
        ),
    ) +
    (rate === null ? "" : "<p>Saved places visited: " + rate + "%.</p>") +
    (averageDays === null
      ? ""
      : "<p>Average time from save to first visit: " +
        Number(averageDays.toFixed(1)) +
        " days across " +
        timedPlaces +
        " saved places.</p>") +
    section("Visits by year", visits, (v) => v.date.slice(0, 4)) +
    section("Visits by month", visits, (v) => v.date.slice(0, 7)) +
    section("Saved by area", rows, (x) => x.p.area) +
    section("Explored areas", visited, (x) => x.p.area) +
    section(
      "Favourite categories",
      rows.filter((x) => x.u.star),
      (x) => x.u.cat,
    ) +
    section("Personal ratings", rows, (x) => x.u.rating) +
    "<h3>Collection completion</h3>" +
    d.lists
      .map((l) => {
        let a = rows.filter((x) => x.u.lists.includes(l));
        return drill(
          l + " · " + a.filter((x) => x.u.visits.length).length + " of",
          a,
        );
      })
      .join("")
  );
}
function calendar(rows) {
  const events = monthEntries(rows, month);
  return (
    field("month", "Month", month, "month") +
    (events.length
      ? btn("Download calendar", () =>
          downloadFile(
            calendarFile(events),
            "elsewhere-" + month + ".ics",
            "text/calendar",
          ),
        ) +
        btn("Export dates for Tempus", () =>
          downloadFile(
            tempusCsv(events),
            "elsewhere-dates-" + month + ".csv",
            "text/csv",
          ),
        )
      : "") +
    link("Open Tempus", "https://tempus.jesicat.online") +
    (events
      .map(
        (event) =>
          "<article>" +
          esc(
            event.date +
              " · " +
              (event.start
                ? event.start.slice(11, 16) + " " + event.zone
                : event.kind),
          ) +
          btn(
            event.title,
            () => show(rows.find((row) => event.entryId === row.id)),
            "name",
          ) +
          "</article>",
      )
      .join("") || "<p>No dates this month.</p>")
  );
}
function drawMap(rows) {
  map = L.map("map", {
    maxZoom: 19,
    attributionControl: true,
    zoomAnimation: false,
    fadeAnimation: false,
  }).setView(
    mapViewport?.centre ?? (origin.length ? origin : [-33.87, 151.21]),
    mapViewport?.zoom ?? 11,
  );
  const currentMap = map;
  loadOutline()
    .then((outline) => {
      if (map !== currentMap) return;
      L.geoJSON(outline, {
        interactive: false,
        style: {
          color: "#527f76",
          weight: 1,
          fillColor: "#d4e9de",
          fillOpacity: 0.38,
        },
      }).addTo(currentMap);
      currentMap.attributionControl.addAttribution(
        '<a href="' + locusSource + '">Locus / ABS CC BY 4.0</a>',
      );
    })
    .catch(() => {});
  let markers = L.markerClusterGroup({ animate: false }),
    points = [];
  for (let x of rows)
    if (Number.isFinite(A.distance(x.p.lat, x.p.lng, 0, 0))) {
      let point = [+x.p.lat, +x.p.lng];
      points.push(point);
      markers.addLayer(
        L.marker(point, {
          title: x.p.name,
          alt: x.p.name,
          icon: L.divIcon({
            className: x.id === focusPin ? "pin pin-focus" : "pin",
            html: x.u.visits.length ? "✓" : "•",
            iconSize: [30, 30],
          }),
        }).on("click", () => show(x)),
      );
    }
  map.addLayer(markers);
  if (!mapViewport && points.length)
    map.fitBounds(points, { maxZoom: 15, padding: [28, 28] });
  map.on("moveend", () => {
    if (map === currentMap)
      mapViewport = { centre: map.getCenter(), zoom: map.getZoom() };
  });
  map.on("click", (e) =>
    edit(
      A.entry({ lat: e.latlng.lat.toFixed(6), lng: e.latlng.lng.toFixed(6) }),
    ),
  );
}
function render() {
  map?.remove();
  map = null;
  actions = [];
  selected.clear();
  page = 100;
  root.innerHTML =
    "<header>" +
    brand.replace("<div", "<h1").replace("</div>", "</h1>") +
    "<div>" +
    btn("Import / backup", files) +
    (vault.account
      ? link("Jesicat Account", accountSettings)
      : btn("Lock", () => location.reload())) +
    btn("+ Save", () => edit(), "primary") +
    "</div></header><nav>" +
    views
      .map(
        (v, j) =>
          '<span><img alt="" src="/i' +
          j +
          '.svg">' +
          btn(
            v,
            () => {
              view = v;
              render();
            },
            view === v ? "active" : "",
          ) +
          "</span>",
      )
      .join("") +
    "</nav>" +
    '<div class="tools"><input aria-label="Search" id="q" placeholder="Find a place, area or tag" value="' +
    esc(f.q) +
    '">' +
    btn("Filters · " + Object.values(f).filter(Boolean).length, filters) +
    btn("Centre" + (origin.length ? " ✓" : ""), centre) +
    btn("Save search", () => editSmart()) +
    (activeSmart !== null && d.smart[activeSmart]
      ? "<span>Smart collection: " + esc(d.smart[activeSmart].name) + "</span>"
      : "") +
    btn("Reset", () => {
      activeSmart = null;
      f = {};
      scope = null;
      render();
    }) +
    '</div><section id="results"></section>';
  let n = actions.length;
  function update() {
    actions.length = n;
    results();
  }
  $("#q").oninput = (e) => {
    f.q = e.target.value;
    page = 100;
    selected.clear();
    update();
  };
  update();
}
let catalogue;
let localities;
function discoveryProfile(item) {
  const { p, u } = item;
  const maps = mapsUrls(p);
  pop(
    p.name,
    "<h3>Locus place details</h3><p>" +
      esc([p.type, u.cat, p.area].filter(Boolean).join(" · ")) +
      "</p>" +
      "<p>" +
      esc(p.provenance) +
      "</p>" +
      (p.type === "Locality"
        ? "<p>This pin represents the locality. Directions use its name and area.</p>"
        : "") +
      link("Source", p.link) +
      link("Open in Google Maps", maps.place) +
      btn(
        "Save to my atlas",
        () => edit({ ...item, evidence: A.evidence(p, {}, p.provenance) }),
        "primary",
      ),
  );
}
async function discover(query = f.q ?? "", type = "", radius = f.radius || "") {
  pop("Searching Locus", "Loading regional places…");
  const dialogForm = modal.firstChild;
  try {
    await Promise.allSettled([
      catalogue ? null : loadCatalogue().then((value) => (catalogue = value)),
      localities
        ? null
        : loadLocalities().then((value) => (localities = value)),
    ]);
    const criteria = {
      centre: origin,
      query,
      ...(radius ? { radius: +radius } : {}),
    };
    const places = catalogue ? searchCatalogue(catalogue, criteria) : [];
    const regions = localities ? localityMatches(localities, criteria) : [];
    if (!modal.open || modal.firstChild !== dialogForm) return;
    pop(
      "Locus places",
      grid(
        field("query", "Search Locus", query) +
          field("type", "Show", type, ["Venues", "Localities"]) +
          (origin.length
            ? field(
                "radius",
                "Radius (km)",
                radius,
                "number",
                'min="0.1" max="1000" step="any"',
              )
            : ""),
      ) +
        "<p>Venue search defaults to 2 km and locality search to 20 km from your centre. Locality pins mark representative points.</p>" +
        (type !== "Localities"
          ? "<h3>Venues and destinations</h3>" +
            (catalogue?.truncated
              ? "<p>This catalogue contains a subset of the region.</p>"
              : "") +
            (places
              .map((place) => {
                const [saved, confidence] = A.duplicate(d.items, place);
                const exact = saved && confidence === "High";
                return (
                  "<article>" +
                  btn(place.p.name, () =>
                    exact ? show(saved) : discoveryProfile(place),
                  ) +
                  " " +
                  esc(place.p.provenance) +
                  " " +
                  link("Source", place.p.link) +
                  (exact ? " <small>In your atlas</small>" : "") +
                  "</article>"
                );
              })
              .join("") ||
              (catalogue
                ? "<p>No catalogue places match.</p>"
                : "<p>The venue catalogue is temporarily unavailable.</p>"))
          : "") +
        (type !== "Venues"
          ? "<h3>NSW localities</h3>" +
            (regions
              .map((region) => {
                const item = localityEntry(region);
                const [saved, confidence] = A.duplicate(d.items, item);
                const exact = saved && confidence === "High";
                return (
                  "<article>" +
                  btn(region.name + " · NSW", () =>
                    exact ? show(saved) : discoveryProfile(item),
                  ) +
                  (origin.length
                    ? " <small>" + region.km.toFixed(1) + " km</small>"
                    : "") +
                  (exact ? " <small>In your atlas</small>" : "") +
                  "</article>"
                );
              })
              .join("") ||
              (localities
                ? "<p>No localities match.</p>"
                : "<p>The locality snapshot is temporarily unavailable.</p>"))
          : "") +
        link("Locus geography and source notices", locusSource),
      (values) => discover(values.query, values.type, values.radius ?? ""),
      "Search",
    );
  } catch {
    if (modal.open && modal.firstChild === dialogForm)
      pop(
        "Discovery unavailable",
        "Your saved places are still available. Try again later.",
      );
  }
}
function results() {
  map?.remove();
  map = null;
  let rows = d.items
    .filter((x) => !scope || scope.has(x.id))
    .map((x) => A.row(x, origin))
    .filter((x) => A.match(x, f) && A.matchesSmart(x, d.smart[activeSmart]));
  let keys = {
    Name: (x) => x.p.name,
    Area: (x) => x.p.area || "",
    Priority: (x) => -x.u.priority,
    Rating: (x) => -(x.u.rating || 0),
    Distance: (x) => x.km,
    Next: (x) => (x.up ? Date.parse(x.up.split("[")[0]) : Infinity),
    Visits: (x) => -x.u.visits.length,
    Category: (x) => A.categoriesOf(x.u).join(", "),
  };
  let compare = (k) => (a, b) => {
    let v = keys[k](a),
      w = keys[k](b);
    return typeof v === "number" ? v - w : String(v).localeCompare(String(w));
  };
  rows.sort(compare(view === "Nearby" ? "Distance" : sort));
  if (group && view !== "Nearby") rows.sort(compare(group));
  let subset = rows.slice(0, page);
  let intro =
    '<div class="tools"><h2>' +
    rows.length +
    " " +
    (scope ? "in selection" : rows.length === 1 ? "entry" : "entries") +
    "</h2>" +
    field("sort", "Order", sort, Object.keys(keys)) +
    field("group", "Group", group, ["Area", "Category"]) +
    btn("Select shown", () => {
      selected = new Set(subset.map((x) => x.id));
      results();
    }) +
    btn(
      "Edit selected (" + selected.size + ")",
      () => selected.size && bulk(),
      "bulk",
    ) +
    "</div>";
  let table = view === "Table",
    last = null;
  let cards = subset
    .map((x) => {
      let { p, u, id, km, status, up } = x,
        g = group && keys[group](x),
        heading =
          group && g !== last && !table && view !== "Nearby"
            ? "<h3>" + esc(g || "Unspecified") + "</h3>"
            : "";
      last = g;
      let name =
        '<input type="checkbox" aria-label="Select ' +
        esc(p.name) +
        '" value="' +
        esc(id) +
        '" ' +
        (selected.has(id) ? "checked" : "") +
        ">" +
        btn((u.star ? "★ " : "") + p.name, () => show(x), "name");
      let cells = [
        A.categoriesOf(u).join(", ") || p.type,
        p.area,
        status,
        u.priority,
        u.rating && u.rating + " ★",
        Number.isFinite(km) ? km.toFixed(1) + " km" : "",
        up?.slice(0, 16).replace("T", " ") || u.plan,
      ];
      if (table)
        return (
          "<tr><td>" +
          name +
          "</td>" +
          cells.map((v) => "<td>" + esc(v) + "</td>").join("") +
          "</tr>"
        );
      return (
        heading +
        "<article>" +
        (view === "Gallery"
          ? photo(u) ||
            '<div class="fallback"><img src="/rose.svg" alt=""></div>'
          : "") +
        "<div>" +
        name +
        "</div><small>" +
        cells
          .map((v, i) => (i === 3 ? "P" + v : v))
          .filter(Boolean)
          .map(esc)
          .join(" · ") +
        "</small></article>"
      );
    })
    .join("");
  let content = table
    ? '<div class="scroll"><table><tr>' +
      [
        "Name",
        "Category",
        "Area",
        "Visits",
        "Priority",
        "Rating",
        "Distance",
        "Next",
      ]
        .map(
          (k) =>
            "<th>" +
            btn(k, () => {
              sort = k;
              results();
            }) +
            "</th>",
        )
        .join("") +
      "</tr>" +
      cards +
      "</table></div>"
    : '<div class="' +
      (view === "Gallery" ? "gallery" : "") +
      '">' +
      cards +
      "</div>";
  if (view === "Nearby")
    content =
      btn(
        origin.length ? "Search nearby in Locus" : "Search Locus places",
        discover,
        "primary",
      ) +
      "<p>" +
      (origin.length
        ? "Straight-line distances. Missing locations appear last."
        : "Choose a centre to sort by distance.") +
      "</p>" +
      content;
  if (view === "Map")
    content =
      '<p id="notice">Click the map to pin. ' +
      rows.filter((x) => !A.coords(x.p.lat, x.p.lng)).length +
      ' without coordinates.</p><div id="map"></div>' +
      btn("Fit filtered places", () => {
        mapViewport = undefined;
        focusPin = undefined;
        results();
      }) +
      btn("Enter pin coordinates", () => edit(A.entry({ lat: "" }))) +
      btn("Browse around map centre", () => {
        if (!map) return;
        const centre = map.getCenter();
        origin = [centre.lat, centre.lng];
        view = "Nearby";
        render();
        return discover();
      }) +
      content;
  let special = {
    Calendar: calendar,
    Dashboard: dashboard,
    Collections: collections,
  }[view];
  $("#results").innerHTML = special
    ? special(rows)
    : intro +
      content +
      (rows.length > page
        ? btn("Show more", () => {
            page += 100;
            results();
          })
        : "") +
      (!rows.length
        ? "<article><h2>" +
          (d.items.length ? "No matches" : "Where to first?") +
          "</h2>" +
          btn("Save a place", () => edit(), "primary") +
          btn("Import a list", files) +
          "</article>"
        : "");
  $("#results").onchange = (e) => {
    let t = e.target;
    if (t.type === "checkbox") {
      selected[t.checked ? "add" : "delete"](t.value);
      $(".bulk").textContent = "Edit selected (" + selected.size + ")";
      return;
    }
    if (t.name === "month") month = t.value || A.today().slice(0, 7);
    if (t.name === "sort") sort = t.value || "Name";
    if (t.name === "group") group = t.value;
    results();
  };
  if (view === "Map") drawMap(rows);
}
