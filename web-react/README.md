# Fanqie Radar Web

React SPA frontend for the Fanqie Radar dashboard.

## Development

```bash
npm install
npm run dev
```

The Vite dev server runs at `http://127.0.0.1:5173` and proxies `/api` and
`/static` to `http://127.0.0.1:8401`.

Start the Python API from the repository root:

```bash
python -m fanqie_index.web --port 8401
```

Override the backend target when needed:

```powershell
$env:FANQIE_API_PROXY = "http://127.0.0.1:8401"
npm run dev
```

## Commands

```bash
npm run dev
npm run typecheck
npm run build
npm run lint
```

The current data source is the local JSON snapshots under `data/` and
`src/fanqie_index/sample_data/`.
