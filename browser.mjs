import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { strToU8, zipSync } from "fflate";
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  channel: process.env.CI || process.env.CHROMIUM_PATH ? undefined : "chrome",
});
try {
  for (let width of [375, 1280]) {
    let p = await b.newPage({
        viewport: { width, height: 850 },
        reducedMotion: "reduce",
      }),
      errors = [];
    p.on("pageerror", (e) => {
      console.error(e);
      errors.push(e);
    });
    p.on("dialog", async (e) => {
      console.error(e.message());
      errors.push(e.message());
      await e.dismiss();
    });
    p.setDefaultTimeout(7000);
    await p.addInitScript(() => {
      Object.defineProperty(navigator, "geolocation", {
        value: {
          getCurrentPosition() {
            window.geoRequested = true;
          },
        },
      });
    });
    await p.goto(process.env.APP_URL || "http://127.0.0.1:5173");
    const click = (name) =>
        p.getByRole("button", { name, exact: true }).first().click(),
      fill = (name, s) =>
        p
          .locator("[name=" + name + "]")
          .first()
          .fill(s);
    async function open(n) {
      await click("New atlas");
      await fill("name", n);
      await fill("pass", "synthetic1234");
      await click("Create atlas");
    }
    await open("test");
    await click("+ Save");
    await fill("name", "Garden");
    await fill("note", "Secret");
    await fill("categories", "Outdoors, Family");
    await fill("tags", "nature/coast");
    await fill("lists", "Walks, Trips");
    await p.locator("summary").click();
    await fill("lat", "-33.8");
    await fill("lng", "151.2");
    await click("Save entry");
    await click("Garden");
    await click("Edit");
    await fill("area", "Sydney");
    await click("Save entry");
    await click("Garden");
    await click("Record visit");
    await fill("note", "Summer");
    await p.locator("input[type=file]").setInputFiles({
      name: "synthetic.png",
      mimeType: "image/png",
      buffer: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
        "base64",
      ),
    });
    await fill("alt", "Synthetic pixel");
    await click("Save visit");
    await p.locator("dialog[open]").waitFor({ state: "hidden" });
    await click("Garden");
    await click("Record visit");
    await fill("note", "Return visit");
    await click("Save visit");
    await p.locator("dialog[open]").waitFor({ state: "hidden" });
    await click("Map");
    await p.locator(".pin").first().waitFor();
    await click("Dashboard");
    await p
      .getByRole("button", { name: "Recorded visits · 2", exact: true })
      .waitFor();
    await p
      .getByRole("button", { name: "Visited places · 1", exact: true })
      .waitFor();
    await p.getByText("Saved places visited: 100%.").waitFor();
    await click("Visited entries · 1");
    await click("Garden");
    assert.match(await p.locator("dialog").innerText(), /Summer/);
    await click("Close");
    await click("Reset");
    await click("Collections");
    await click("Manage Walks");
    await fill("description", "Harbour walks");
    await p.locator('[name="colour"]').selectOption("Teal");
    await p.locator('[name="icon"]').selectOption("Walk");
    await p.locator('[name="favourite"]').check();
    await click("Save collection");
    await p.getByText("Harbour walks", { exact: true }).waitFor();
    await click("Move Walks down");
    await p
      .getByRole("button", { name: "Move Walks up", exact: true })
      .waitFor();
    const ordered = await p
      .locator("#results article button.name")
      .allTextContents();
    assert.deepEqual(ordered.slice(0, 2), ["Trips", "Walks"]);
    const exported = p.waitForEvent("download");
    await click("Export Walks");
    const collectionFile = JSON.parse(
      await readFile(await (await exported).path(), "utf8"),
    );
    assert.equal(collectionFile.data.collectionMeta[0].favourite, true);
    assert.deepEqual(collectionFile.data.items[0].u.lists, ["Walks"]);
    await click("Walks");
    await click("Save search");
    await fill("name", "Saved walk");
    await click("Save");
    await click("Reset");
    await click("Collections");
    await click("Edit Saved walk");
    await p.locator('[name="rule0"]').selectOption("cat");
    await fill("value0", "Outdoors");
    await p.locator('[name="rule1"]').selectOption("tag");
    await fill("value1", "nature");
    await click("Save");
    await p.locator("dialog[open]").waitFor({ state: "hidden" });
    await click("Saved walk");
    for (const atlasView of ["Gallery", "Table", "Map", "List"]) {
      await click(atlasView);
      assert.equal(
        await p.getByRole("heading", { name: "1 entry", exact: true }).count(),
        1,
      );
      if (atlasView === "Map") {
        await p.locator(".pin").first().waitFor();
        await p.getByRole("link", { name: "Locus / ABS CC BY 4.0" }).waitFor();
      }
    }
    await click("Garden");
    assert.equal(await p.getByAltText("Synthetic pixel").count(), 1);
    await click("Close");
    await click("Reset");
    for (let i = 0; i < 2; i++) {
      await click("Import / backup");
      await p.locator("input[type=file]").setInputFiles({
        name: "Trip.csv",
        mimeType: "text/csv",
        buffer: Buffer.from(
          "Favourite viewpoints\n\nName,Notes,Google Maps URL,List Name\nHill,View,https://example.org,Weekend trips",
        ),
      });
      await click("Read file");
      assert.equal(
        await p.locator('dialog [name="list"]').getAttribute("value"),
        "Favourite viewpoints",
      );
      await click("Review matches");
      await click("Confirm import");
      await p.getByText("2 entries", { exact: true }).waitFor();
    }
    await click("Hill");
    assert.match(
      await p.locator("dialog").innerText(),
      /Favourite viewpoints, Weekend trips/,
    );
    await click("Close");
    await click("Import / backup");
    await p.locator("input[type=file]").setInputFiles({
      name: "Walking pins.kmz",
      mimeType: "application/vnd.google-earth.kmz",
      buffer: Buffer.from(
        zipSync({
          "doc.kml": strToU8(
            '<kml xmlns="http://www.opengis.net/kml/2.2"><Document><Placemark><name>Lookout</name><Point><coordinates>151.12,-33.94,0</coordinates></Point></Placemark></Document></kml>',
          ),
        }),
      ),
    });
    await click("Read file");
    await click("Review matches");
    await click("Confirm import");
    await p.getByText("3 entries", { exact: true }).waitFor();
    for (let v of [
      "Gallery",
      "Table",
      "Calendar",
      "Collections",
      "Nearby",
      "List",
    ]) {
      await click(v);
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        v,
      );
    }
    const requests = [];
    p.on("request", (request) => requests.push(new URL(request.url())));
    await click("Nearby");
    const search = p.getByRole("button", { name: /^Search Locus/ });
    await search.click();
    await p
      .getByRole("heading", { name: "NSW localities", exact: true })
      .waitFor();
    const gallery = "Museum of Contemporary Art Australia";
    await p
      .getByRole("dialog")
      .getByRole("button", { name: gallery, exact: true })
      .click();
    await p.getByRole("heading", { name: "Locus place details" }).waitFor();
    await click("Save to my atlas");
    await fill("note", "Personal gallery note");
    await click("Save entry");
    await search.click();
    await p.getByText("In your atlas", { exact: true }).waitFor();
    await p
      .getByRole("dialog")
      .getByRole("button", { name: gallery, exact: true })
      .click();
    assert.match(
      await p.locator("dialog").innerText(),
      /Personal gallery note/,
    );
    assert.equal(
      requests.filter((url) => url.pathname === "/locus-places.json").length,
      1,
    );
    assert.ok(requests.every((url) => url.origin === new URL(p.url()).origin));
    await click("Close");
    await click("Import / backup");
    let promise = p.waitForEvent("download");
    await click("Download full backup");
    let path = await (await promise).path();
    await click("Close");
    await click("Lock");
    await open("second");
    await p.getByText("Where to first?").waitFor();
    assert.doesNotMatch(await p.locator("body").innerText(), /Garden/);
    await click("Import / backup");
    await p.locator("input[type=file]").setInputFiles(path);
    await click("Read file");
    await click("Replace all data");
    await click("Garden");
    assert.match(await p.locator("dialog").innerText(), /Secret/);
    assert.equal(await p.getByAltText("Synthetic pixel").count(), 1);
    assert.equal(await p.evaluate(() => window.geoRequested), undefined);
    await click("Close");
    await click("Lock");
    await fill("name", "test");
    await fill("pass", "synthetic1234");
    await click("Unlock");
    await click("Garden");
    assert.deepEqual(errors, []);
    console.log(width, "passed");
    await p.close();
  }
} finally {
  await b.close();
}
