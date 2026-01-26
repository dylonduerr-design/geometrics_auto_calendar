# README

## Deploy to Render

This app is set up for container-based deployments (see `Dockerfile`). It uses **SQLite in production** (`storage/*.sqlite3`) and also uses Solid Queue/Cache/Cable with their own SQLite databases, so you must attach a **persistent disk** in Render or your data will be lost on deploy.

### 1) Add the Blueprint (`render.yaml`)

This repo includes a Render Blueprint at `render.yaml`.

In the Render dashboard:

1. **New** → **Blueprint**
2. Select the GitHub repo containing this Rails app
3. Render will detect `render.yaml` and propose creating the web service

### 2) Set required environment variables

During Blueprint creation (or afterwards in the service settings), set:

- `RAILS_MASTER_KEY` (required)
	- Get this from `config/master.key` in your local environment (it is gitignored and not committed).
- `APP_PASSCODE` (required)
	- This is the value checked by `AuthController`.
	- Note: the `.passcode` file in this repo is gitignored and is not used by production unless you manually plumb it in.
- Optional (but recommended):
	- `RAILS_LOG_LEVEL=info`
	- `WEB_CONCURRENCY=1`
	- `RAILS_MAX_THREADS=3`

### 3) Persistent disk

Ensure the service has a persistent disk mounted at `/rails/storage`.

The included `render.yaml` configures this automatically.

### 4) First deploy + database setup

The container entrypoint runs `bin/rails db:prepare` when the server boots, so the SQLite DB files and tables will be created automatically on first start.

### 5) Verify

- Visit `https://<your-service>.onrender.com/up` (health check)
- Then visit the root app URL
 
## Import schedule data (CSV)

This app includes a schedule CSV at `app/assets/schedule_data/phasing_scheduler_test2.csv` and a rake task to import it into the `activities` table.

### On Render (production)

1. Open your web service in the Render dashboard
2. Go to **Shell**
3. Run:

```bash
bin/rails schedule:import
```

If you want to wipe existing activities first:

```bash
bin/rails schedule:import[app/assets/schedule_data/phasing_scheduler_test2.csv,true]
```

### Locally (development)

```bash
./script/import_schedule
```

### Notes

- The container starts via Thruster. On Render we set Thruster's HTTP listen port to `$PORT` (Render requirement) via the service start command in `render.yaml`.
- If you want a multi-instance/scalable deployment, switch production to Postgres instead of SQLite (SQLite + a persistent disk implies a single instance).

This README would normally document whatever steps are necessary to get the
application up and running.

Things you may want to cover:

* Ruby version

* System dependencies

* Configuration

* Database creation

* Database initialization

* How to run the test suite

* Services (job queues, cache servers, search engines, etc.)

* Deployment instructions

* ...
