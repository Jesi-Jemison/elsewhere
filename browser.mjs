import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: process.env.CI ? undefined : "chrome",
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
    await p
      .locator("input[type=file]")
      .setInputFiles({
        name: "synthetic.png",
        mimeType: "image/png",
        buffer: Buffer.from(
          "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
          "base64",
        ),
      });
    await fill("alt", "Synthetic pixel");
    await click("Save visit");
    await click("Map");
    await p.locator(".pin").first().waitFor();
    await click("Dashboard");
    await click("Visited entries · 1");
    await click("Garden");
    assert.match(await p.locator("dialog").innerText(), /Summer/);
    await click("Close");
    await click("Reset");
    await click("Collections");
    await click("Walks");
    await click("Save search");
    await fill("name", "Saved walk");
    await click("Save");
    await click("Reset");
    await click("Collections");
    await click("Saved walk");
    await click("Garden");
    assert.equal(await p.getByAltText("Synthetic pixel").count(), 1);
    await click("Close");
    await click("Reset");
    for (let i = 0; i < 2; i++) {
      await click("Import / backup");
      await p.locator("input[type=file]").setInputFiles({
        name: "Trip.csv",
        mimeType: "text/csv",
        buffer: Buffer.from("Title,Note,URL\nHill,View,https://example.org"),
      });
      await click("Read file");
      await click("Review matches");
      await click("Confirm import");
      await p.getByText("2 entries", { exact: true }).waitFor();
    }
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
