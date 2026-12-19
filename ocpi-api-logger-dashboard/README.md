# OCPI API Logger Dashboard

A frontend-only developer/support tool for investigating OCPI request and
response logs, replacing manual `ocpiApiLogger` MongoDB queries with a
searchable dashboard.

**Stack:** React 18 (JavaScript, no TypeScript) · Vite · Tailwind CSS ·
lucide-react · Vitest + React Testing Library for tests.

## Flow

```
OCPI Credential → Modules → Select Module → Search logs → View → Inspect JSON → Copy
```

## Getting started

```bash
npm install
npm run dev       # http://localhost:5173
```

## Tests

```bash
npm test          # run once (unit + functional)
npm run test:watch
npm run coverage
```

Test suite (17 files):

- **Unit — utils**: `search.test.js` (query/filter logic), `format.test.js`
  (formatting/copy helpers), `api.test.js` (mock data-access layer).
- **Unit — components**: `StatusBadge`, `MethodBadge`, `EmptyState`,
  `JsonViewer` (incl. collapse/expand + copy), `LogTable`, `CredentialSearch`,
  `ModuleList`, `LogSearch`, `LogDetails`.
- **Functional**: `App.functional.test.jsx` drives the real app — selecting a
  credential, switching modules, searching by Booking ID, opening the
  details drawer, copying JSON, the empty-state recovery path, and the
  eMSP `cdrs` → `emsp-cdrs` module-renaming behaviour.

## Project structure

```
src/
  components/   Sidebar, CredentialSearch, ModuleList, LogSearch, LogTable,
                LogDetails, JsonViewer, StatusBadge, MethodBadge,
                EmptyState, LoadingState, Header (+ __tests__ alongside each)
  data/         mockCredentials.js, mockModules.js, mockLogs.js
  pages/        Dashboard.jsx
  utils/        api.js (data-access layer), search.js, format.js
  App.jsx, main.jsx, index.css, setupTests.js
```

## Connecting a real backend later

All data access goes through `src/utils/api.js`:

```js
getCredentials()                 // -> GET /credentials
getModules(credentialId)         // -> GET /modules?credential=...
getLogs(moduleKey, credentialId, filters) // -> GET /logs?module=...
getLogById(id)                   // -> GET /logs/:id
```

No component touches `src/data/*` directly — swap the bodies of these four
functions for real `fetch()` calls and the rest of the UI is unaffected.

## Design notes

Dark, blue-tinted developer-dashboard theme (tokens in `tailwind.config.js`):
near-black `bg` (`#0B0F17`) / surface / elevated layers, a restrained blue
accent (`#4C82F7`) for interactive state, and a fixed color per HTTP method
badge (GET blue, POST green, PUT amber, PATCH violet, DELETE red) so verbs
are recognizable at a glance in a dense table. Monospace type is used for
IDs, URLs and JSON; UI chrome uses the system sans-serif stack — no external
font loading required.

If you'd like the palette tuned to match an existing internal tool, share a
screenshot and the tokens in `tailwind.config.js` (`colors.bg`, `colors.ink`,
`colors.accent`, `colors.method`) are the only place to adjust.
