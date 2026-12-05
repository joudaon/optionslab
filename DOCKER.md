# Running OptionsLab with Docker

The full application uses Docker Compose for the React frontend, API and MySQL database. Docker and Docker Compose are required; Node.js and npm are not required on the host.

## Requirements

- Docker Engine or Docker Desktop
- Docker Compose (included with Docker Desktop and modern Docker Engine versions)
- A Google OAuth 2.0 Web application client

## Quick start

1. Copy the environment template and edit it:

   ```bash
   cp .env.example .env
   ```

   Set unique `MYSQL_ROOT_PASSWORD` and `DB_PASSWORD` values and add your `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.

2. In Google Cloud Console, add this authorized redirect URI to your OAuth client:

   **`http://localhost:8080/api/auth/google/callback`**

3. Build and start the services:

   ```bash
   docker compose up -d --build
   ```

4. Open **<http://localhost:8080>** and choose **Sign in with Google**.

`.env` is ignored by Git. Never commit OAuth credentials or database passwords.

## Services and data

| Service | Image | Purpose |
| --- | --- | --- |
| `optionslab` | `nginx:1.27-alpine-slim` | Serves the compiled frontend, applies security headers and proxies `/api/` requests. |
| `api` | `node:22-alpine` | Handles Google OAuth, sessions and account preferences. |
| `db` | `mysql:8.4` | Stores users, login history, preferences and server-side sessions. |

MySQL is on a private Docker network shared only with the API. Its port is published on host loopback only for local database tools. Data is kept in the `mysql_data` named volume. `docker compose down` preserves the volume. To permanently delete all saved accounts and preferences, run:

```bash
docker compose down -v
```

The database schema is created by `database/init.sql` when the MySQL data volume is first initialized.

### Connect with DBeaver

The database port is bound to `127.0.0.1` on the host (default `3306`), so DBeaver on the same machine can connect without exposing MySQL to the local network. If port `3306` is already in use, set `DB_PORT_HOST=3307` in `.env` and recreate the stack.

| DBeaver field | Value |
| --- | --- |
| Driver | MySQL |
| Host | `127.0.0.1` |
| Port | `3306` (or your `DB_PORT_HOST`) |
| Database | `optionslab` |
| Username | `optionslab` |
| Password | Value of `DB_PASSWORD` in `.env` |

Apply the port configuration with `docker compose up -d`; this preserves the database volume.

## Common commands

```bash
# Check container status
docker compose ps

# Follow the logs
docker compose logs -f

# Rebuild after changing code
docker compose up -d --build

# Stop containers without deleting the database
docker compose down
```

## Complete deletion of the OptionsLab Docker resources

Use [`docker-delete.sh`](./docker-delete.sh) to remove the OptionsLab Compose
containers, networks, named volumes (including MySQL data), and project images.
The script does not delete Docker resources belonging to other projects or
local files such as `.env`.

On Linux/macOS, make the script executable once and run it with confirmation:

```bash
chmod +x docker-delete.sh
./docker-delete.sh
```

To skip the confirmation prompt, use:

```bash
./docker-delete.sh --force
```

This operation is destructive: account records, login history, saved preferences
and all other MySQL data in the `mysql_data` volume are permanently deleted.

## Change the web port

Set `HTTP_PORT` in `.env`, for example:

```dotenv
HTTP_PORT=3000
```

Also update `APP_ORIGIN` and `GOOGLE_REDIRECT_URI` in `.env`, then register the matching callback URI with Google.

## Production setup

- Serve the app behind HTTPS and set `COOKIE_SECURE=true`.
- Set `APP_ORIGIN` and `GOOGLE_REDIRECT_URI` to the public HTTPS origin and register that exact callback URL in Google Cloud Console.
- Use unique, strong database passwords and keep `.env` private.
- Back up the `mysql_data` volume regularly.
- The bundled nginx listens on HTTP port 80; provide TLS through a reverse proxy or hosting platform.

## Troubleshooting

### Google sign-in is unavailable

Ensure `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set in `.env`. The Google OAuth redirect URI must exactly match `GOOGLE_REDIRECT_URI`.

### A container does not start or is unhealthy

Inspect the logs:

```bash
docker compose logs
```

For a clean image rebuild without deleting database contents:

```bash
docker compose build --no-cache
docker compose up -d
```

### Port 8080 is already in use

Change the host port as described above.
