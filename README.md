# n8n-nodes-flaresolverr

[![npm version](https://img.shields.io/npm/v/n8n-nodes-flaresolverr.svg)](https://www.npmjs.com/package/n8n-nodes-flaresolverr)

n8n community node for FlareSolverr (Cloudflare solver) via its HTTP API

Install via **Settings → Community Nodes → Install** → `n8n-nodes-flaresolverr`.

## Usage example

Solve a Cloudflare-protected page:

1. Add the node after a trigger (e.g. *When clicking 'Test workflow'*).
2. Select your credential.
3. **Request Get** with a target URL.
4. Execute the node — example output:

```json
{ "status": "ok", "solution": { "status": 200, "url": "https://...", "cookies": [] } }
```

## Disclaimer
Not affiliated with or endorsed by the respective project.
