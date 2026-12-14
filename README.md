# Elsewhere

Private exploration atlas for places, events and memories. [Sprint review](https://github.com/Jesi-Jemison/elsewhere/pull/1) · [Hyper checkpoint](https://github.com/Jesi-Jemison/hyper/issues/20)

## Open your atlas

Open [Elsewhere](https://elsewhere.jesicat.online) while signed into [Jesicat Account](https://hyper.jesicat.online/settings). Elsewhere opens the atlas tied to your existing account. If signed out, sign in through Jesicat Account and return to Elsewhere.

Account records sync to an owner-scoped workspace on Jesicat Platform. Use Import / backup to export the atlas or import a backup from an earlier device atlas. Device atlases still work on their original browser and hostname. Backup files contain readable private data, including photos. A restore replaces the atlas after confirmation. The current account sync limit is 3 MB.

Use Nearby to search Locus's 4,554 NSW localities and the separate curated venue catalogue. The map shows a Locus NSW outline, local pins and clusters. Use Collections to organise, favourite, reorder and export a collection. Calendar can export ICS or a CSV for Tempus.

## Run

Use Node 24 with npm ci, npm test and npm run build. Start npm run dev on localhost. Run npm run browser in a second terminal with Chrome installed. CI uses Playwright Chromium. Set APP_URL to a local Vite preview to test the compiled build.

[Architecture](ARCHITECTURE.md) · [Storage and metrics](docs/DATABASE.md) · [Views](docs/PAGES.md) · [Assets](docs/ASSETS.md) · [Providers](docs/INTEGRATIONS.md) · [Roadmap](ROADMAP.md) · [Resume](CONTINUATION.md)