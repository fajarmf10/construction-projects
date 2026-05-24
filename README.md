## How to run locally

```bash
# Backend
cd backend
npm install
npm run dev

# Frontend in another terminal
cd frontend
npm install
npm run dev
```

The backend listens on port `3001` by default. `PORT` and `HOST` can be set when needed, for example:

```bash
HOST=127.0.0.1 PORT=3001 npm run dev
```

The frontend serves `http://localhost:8080` and proxies `/api` to the backend.

## How to test

```bash
cd backend
npm test
```

There are 11 supertest cases covering the main list endpoint, filtering, pagination, and error handling.

## Architecture

- Backend: TypeScript, Express, and `better-sqlite3`.
- Frontend: AngularJS 1.8.3, TypeScript, plain CSS, webpack 5.
- `GET /api/projects` returns a JSON array. Pagination is in `X-Total-Count`, `X-Page`, and `X-Per-Page` headers.
- The project search UI supports both 300ms debounced updates and an explicit Search button trigger.
- `GET /api/areas` is added so the area dropdown uses the database as its source of truth.

## API

### `GET /api/projects`

Query params:

- `area`: optional exact match against `project_area_map.area`, case-sensitive.
- `keyword`: optional case-insensitive substring match on `project_name`, SQL LIKE wildcards are escaped.
- `page` and `per_page`: optional, but must be provided together. Both must be positive integers. `per_page` is capped at 1000.

Response body:

```json
[
  {
    "project_name": "Example",
    "project_start": "2025-05-16 00:00:00",
    "project_end": "2026-05-16 00:00:00",
    "company": "Example Ltd",
    "description": "",
    "project_value": 4832115,
    "area": "London"
  }
]
```

### `GET /api/areas`

Returns sorted areas:

```json
{ "areas": ["Birmingham", "Bristol", "Cardiff"] }
```

## Error Response

```json
{ "error": { "code": "INVALID_PAGINATION", "message": "..." } }
```

Error codes: `INVALID_QUERY`, `INVALID_PAGINATION`, `DATABASE_ERROR`, `INTERNAL_ERROR`, `NOT_FOUND`.

## Assumptions

1. `area` is optional. The spec lists it as optional but also mentions missing required parameters, so this implementation follows the parameter list.
2. `project_area_map` is many-to-many in the schema, but the supplied data is currently 1:1. The response has a singular `area`, so the API returns `MIN(area)` per project.
3. The spec mentions project detail not found for a project ID, but no project detail endpoint is defined. No detail endpoint is implemented.
4. `description` is returned as stored, including empty strings.
5. Date strings are returned from the API as stored. The frontend formats them for display.
6. Empty result sets return `200 []`, not `404`.
7. No pagination means returning all matching rows, as requested by the spec.

## Tradeoffs

- Returning all projects without pagination is risky for a larger production dataset. In production I would require pagination or use a dedicated streaming export endpoint.
- Each project only has one area in the supplied database. If that changes later, the API should return all areas instead of choosing one.
- Pagination details are returned in headers so the response body stays as the requested JSON array. A larger API would probably use a response object with both data and metadata.
- `better-sqlite3` is synchronous. It is fine for this readonly local SQLite use case, but not a long-term substitute for a database service under higher concurrency.

## Next Steps

- Add `GET /api/projects/:id`.
- Add SQLite FTS5 for faster keyword search.
- Add OpenAPI docs.
- Add structured logging and request IDs.
- Add streaming export support for XLSX-sized workloads.
