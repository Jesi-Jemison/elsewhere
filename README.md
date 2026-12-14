# Elsewhere

Private exploration atlas for places, events and memories. [Sprint review](https://github.com/Jesi-Jemison/elsewhere/pull/1) · [Hyper checkpoint](https://github.com/Jesi-Jemison/hyper/issues/20)

## Try the preview

Choose New atlas, enter an anonymous local name using letters, numbers or underscores and set a unique passphrase of 12 or more characters. Save a location, add it to several comma-separated collections and record a visit. Use Filters and Save search to keep a dynamic shortlist. Nearby uses a manually chosen centre or optional device permission. Nearby discovery reads the regional Locus catalogue and filters it on your device. The map shows local pins and clusters.

Use synthetic records until owner acceptance. Every browser profile and hostname has its own storage. Import / backup exports a readable JSON file containing private notes and photos. Hold it securely. Restore replaces the current atlas. There is no password recovery, account sync or server backup.

## Run

Use Node 24 with npm ci, npm test and npm run build. Start npm run dev on localhost. Run npm run browser in a second terminal with Chrome installed. CI uses Playwright Chromium. Set APP_URL to a local Vite preview to test the compiled build.

[Architecture](ARCHITECTURE.md) · [Storage and metrics](docs/DATABASE.md) · [Views](docs/PAGES.md) · [Assets](docs/ASSETS.md) · [Providers](docs/INTEGRATIONS.md) · [Roadmap](ROADMAP.md) · [Resume](CONTINUATION.md)