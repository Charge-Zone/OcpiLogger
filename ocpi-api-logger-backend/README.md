# OCPI API Logger Backend

Production-oriented read-only backend for the existing `ocpiApiLogger` collection.

## Important
- No writes to `ocpiApiLogger`.
- No schema changes.
- No index creation or modification.
- `autoIndex` and `autoCreate` are disabled.
- MongoDB is the source of truth.
- Redis is optional and fails open to MongoDB.

## Current scope
Phase 1 + 2 + 3: setup, repository, Location search, URL parsing, pagination, projection, detail endpoint, Redis cache, tests.

## Run
Copy `.env.example` to `.env`, set `MONGO_URI`, then:

```bash
npm install
npm run dev
```

## APIs
`GET /health`
`GET /health/ready`
`GET /api/locations`
`GET /api/logs/:id`

Examples:
`/api/locations?credential=6642fc22803ab73ec89955e`
`/api/locations?credential=6642fc22803ab73ec89955e&locationId=62ad52529ec8b7b4ab0f7f9d`
`/api/locations?credential=6642fc22803ab73ec89955e&evseId=62ad548b9ec8b7b4ab0f80a4_1`

## Location time-window rule
If dates are not supplied:
- PUT: last 90 days
- PATCH: last 15 days
- other methods: last 90 days

Explicit `startDate`/`endDate` overrides the default window.

The source collection is assumed to retain about three months; this backend does not enforce retention.

## Existing indexes
Inspect production with:
`db.ocpiApiLogger.getIndexes()`

No index migration is included because the requirement is to leave existing indexes untouched.
