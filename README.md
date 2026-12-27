# n8n-nodes-pagefacet

Official n8n community node and ready-to-import workflow templates for [PageFacet](https://pagefacet.dev) — Website Screenshot, Clean Markdown, ComputedDesign Tokens & Site Diagnostics API (`$0.50/1K` Reader Markdown & Site Check, `$3/1K` single Screenshot+Markdown+ComputedDesign, `$5/1K` dual PC+H5, `$1 = 10,000` non-expiring credits, `$0` all business failures & 24h cache).

## Operations Supported

- **Extract Markdown** (`POST /v1/markdown`): Reader (`$0.50/1K`), Auto, or Browser (`$1.50/1K`) extraction with clean Markdown, metadata, grouped links, SHA-256 content hash, and receipt.
- **Capture Screenshot & Design** (`POST /v1/screenshot`): Desktop (`1440x900`) and/or Mobile (`390x844`) screenshots (`$3/1K` single, `$5/1K` dual, optional full-page up to `16,000px`), Markdown, metadata, and ComputedDesign tokens.
- **Site Check** (`POST /v1/site/check`): Browser-free DNS, TLS certificate health, redirect chain, HTTP status, and honest site verdict (`$0.50/1K`).
- **Site Dossier** (`POST /v1/site/dossier`): Basic (4 direct pages, `$16/1K`) or Deep (up to 10 pages, `$5/1K/page`, paid accounts) multi-page dossier.
- **Get Account** (`GET /v1/account`): Inspect credit balance, tier, lane limits, and daily usage (`$0`).

Every capture operation supports `Cost Budget (USD)`, `Fresh (Skip 24h Cache)`, and `Privacy Mode` (`standard` or `private`).

## Ready-to-Import Workflows

- [`workflows/competitor-pricing-screenshot-diff.json`](workflows/competitor-pricing-screenshot-diff.json): Scheduled dual PC+H5 full-page pricing capture with SHA-256 content digest tracking and spend receipt logging.
- [`workflows/url-to-markdown-rag-ingest.json`](workflows/url-to-markdown-rag-ingest.json): Browser-free `Site Check` gate (`$0.50/1K`) filtering only `live` pages into clean Markdown extraction for RAG pipelines.

## Credentials Setup

1. Create a `PageFacet API` credential in n8n.
2. Paste your `pgf_...` API key from <https://pagefacet.dev/docs>.
3. Click **Test** — n8n verifies the credential against `GET https://api.pagefacet.dev/v1/account` at `$0`.

## Build Locally

```bash
npm install
npm run build
```

## Links

- Documentation: <https://pagefacet.dev/docs>
- Pricing: <https://pagefacet.dev/pricing>
- Hosted MCP: `https://mcp.pagefacet.dev/mcp`
- Support: `support@pagefacet.dev`

## License

MIT — see [LICENSE](LICENSE).
