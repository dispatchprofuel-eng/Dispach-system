# Dispatch System

A gas dispatch backend built with Node.js, Express, and SQLite.

This project is organized to support both legacy `locations` data and a newer normalized model with `areas`, `places`, and `customer_places`. The goal is to make the system easy to understand, extend, and rebuild from scratch.

---

## Project Overview

- `src/app.js` - Main Express application and route wiring.
- `src/server.js` - Database initialization and server startup.
- `src/database/initDB.js` - SQLite schema setup and table creation.
- `database.sqlite` - SQLite database file used by the app.
- `migrations/001_migrate_to_new_structure.js` - Migration script for moving legacy `locations` into the new `places` structure.
- `src/modules/` - Feature modules with a clean controller/service/route separation.
- `src/routes/` - Lightweight route entrypoints for new normalized APIs.

---

## Folder Structure

```text
src/
  app.js
  server.js
  config/
    db.js
  database/
    initDB.js
  modules/
    accounting/
    customers/
    inventory/
    locations/
    orders/
    refill/
    stockAudit/
  routes/
    areas.js
    places.js
    customer_places.js
  utils/
    phone.js
migrations/
  001_migrate_to_new_structure.js
package.json
README.md
RECENT_CHANGES.md
```

---

## Key Files

### `src/app.js`

- Loads Express and middleware (`cors`, `express.json`).
- Imports route handlers and mounts them under `/api`:
  - `/api/areas`
  - `/api/places`
  - `/api/locations`
  - `/api/customers`
  - `/api/customers/:id/places`
  - `/api/orders`
  - `/api/refill`
  - `/api/inventory`

### `src/server.js`

- Calls `initDB()` to create tables.
- Starts the Express server on `PORT` or default `3000`.
- Includes process-level logging for startup and crash handling.

### `src/database/initDB.js`

Creates the SQLite tables for:

- `users`
- `customers`
- `customer_phones`
- `areas`
- `places`
- `customer_places`
- `locations`
- `customer_locations`
- `customer_activity_logs`
- `customer_notes`
- `orders`
- `products`
- `inventory`
- `order_items`
- `customer_cylinders`
- `refill_batches`
- `refill_items`

This file is the canonical DB schema bootstrap used at startup.

### `migrations/001_migrate_to_new_structure.js`

- Renames `locations` to `locations_backup`.
- Creates normalized tables `areas`, `places`, `customers`, `customer_phones`, `customer_places`.
- Migrates legacy location rows into the new `places` table.
- Preserves legacy data as backup.

---

## Modules

### `src/modules/locations/`

Contains the full location feature module:
- `location.routes.js`
- `location.controller.js`
- `location.service.js`

This is now the single source of truth for location APIs.

### `src/modules/customers/`

Contains the customer feature module:
- `customer.routes.js`
- `customer.controller.js`
- `customer.service.js`

This module handles customer creation, lookup, phones, locations, notes, and activity logs.

---

## Routes and APIs

### Areas
- `POST /api/areas`
- `GET /api/areas`
- `GET /api/areas/:id`
- `PUT /api/areas/:id`
- `DELETE /api/areas/:id`

### Places
- `POST /api/places`
- `GET /api/places`
- `GET /api/places/search?q=...`
- `GET /api/places/:id`
- `PUT /api/places/:id`
- `DELETE /api/places/:id`

### Customers
- `POST /api/customers`
- `GET /api/customers`
- `GET /api/customers/search?phone=...` or `?name=...`
- `GET /api/customers/phone/:phone`
- `GET /api/customers/:id`
- `GET /api/customers/:id/phones`
- `PUT /api/customers/:id`
- `DELETE /api/customers/:id`
- `POST /api/customers/:id/phones`
- `POST /api/customers/:id/locations`
- `POST /api/customers/:id/notes`
- `POST /api/customers/:id/activities`

### Customer Places
- `POST /api/customers/:id/places`
- `GET /api/customers/:id/places`
- `PUT /api/customers/:id/places/:customer_place_id`
- `DELETE /api/customers/:id/places/:customer_place_id`

### Locations
- `POST /api/locations`
- `GET /api/locations`
- `GET /api/locations/:id`
- `PUT /api/locations/:id`
- `DELETE /api/locations/:id`

> Note: the location API is implemented under `src/modules/locations/`.

---

## Setup and Run

1. Install dependencies:

```bash
npm install
```

2. Start the server:

```bash
node src/server.js
```

3. If port `3000` is busy, use a different port:

```powershell
$env:PORT=4000; node src/server.js
```

4. Run the migration script once if you need to migrate legacy `locations` data:

```bash
node migrations/001_migrate_to_new_structure.js
```

---

## Recreate The Project

To rebuild this project from zero:

1. Create a Node.js project with `package.json` using `express`, `cors`, and `sqlite3`.
2. Add `src/app.js` and `src/server.js`.
3. Add `src/config/db.js` and `src/database/initDB.js`.
4. Create feature folders under `src/modules/` and route files under `src/routes/`.
5. Mount routes in `src/app.js`.
6. Use `database.sqlite` or another SQLite path in `src/config/db.js`.
7. Add migration logic in `migrations/` for legacy data.
8. Start with `node src/server.js`.

---

## Notes for AI and New Developers

- The repository mixes a legacy `locations` model with a newer normalized design.
- The new normalized structure uses `areas`, `places`, and `customer_places`.
- Customer-related actions are now grouped in `src/modules/customers/`.
- Location route implementation is grouped in `src/modules/locations/`.
- `src/routes/` now contains only lightweight route entrypoints for shared API endpoints.
- `src/database/initDB.js` is the canonical database schema bootstrap.
- `RECENT_CHANGES.md` contains a shorter change log summary.

---

## Helpful Links

- `src/routes/areas.js`
- `src/routes/places.js`
- `src/routes/customer_places.js`
- `src/modules/customers/`
- `src/modules/locations/`
- `migrations/001_migrate_to_new_structure.js`
- `src/database/initDB.js`
- `src/server.js`
- `src/app.js`

---

## Troubleshooting

- If the app fails to start because `3000` is already in use, change `PORT`.
- If tables are missing, confirm `initDB()` is executed at startup.
- If route errors appear, ensure the correct module route is mounted in `src/app.js`.
