# Security

OptionsLab is a React application served by nginx, with a same-origin Node.js API and a private MySQL service. The option chain and strategy calculations remain deterministic demo data in the browser; account identity and preferences are persisted by the API.

## Authentication and account data

- Google OAuth uses the authorization-code flow. The API validates the OAuth `state` value from a short-lived HttpOnly cookie and obtains the verified profile from Google's OpenID Connect userinfo endpoint.
- Google access tokens are used only during the callback and are not persisted.
- Each successful login updates `users.last_login_at` and inserts a timestamp in `login_history`.
- Session identifiers are random opaque tokens. Only SHA-256 hashes are stored in MySQL. The browser cookie is HttpOnly, SameSite=Lax, scoped to `/`, and expires after seven days.
- Preference changes and sign-out require a same-origin `Origin` header. The API is accessed through nginx; it does not enable cross-origin browser access.
- MySQL is on a private Docker network shared only with the API. Its host port is bound to `127.0.0.1` for local database tools and is not exposed to the LAN. Its authentication public key is retrieved over that private network; keep the Docker host restricted to trusted services. Persistent records live in the `mysql_data` volume. Anyone with database/volume access can access those records, so protect and back up that storage appropriately.

## Deployment configuration

- Store database passwords and Google OAuth credentials in a private `.env` file or deployment secret manager. `.env` is excluded from Git and Docker build contexts.
- The Compose defaults are for local HTTP development. In a production HTTPS deployment set `COOKIE_SECURE=true`, and configure `APP_ORIGIN` and `GOOGLE_REDIRECT_URI` with the public HTTPS origin.
- The nginx container serves HTTP on port 80. TLS termination and HSTS must be configured at the HTTPS reverse proxy or hosting platform.
- Keep database credentials unique and restrict access to Docker volumes and the deployment host.

## HTTP security headers

nginx configures a restrictive Content Security Policy and companion headers at the `server` level so they apply to static files and proxied API responses. The policy permits same-origin API requests only; Google OAuth is a top-level redirect initiated by the server. `style-src 'unsafe-inline'` remains necessary for React inline style attributes. `server_tokens off` disables nginx version disclosure.

Do not add `add_header` inside individual `location` blocks: nginx then suppresses inheritance of server-level headers. Use `expires` for static cache control.

## Application input limits

The strategy builder clamps quantity to `10,000` and premium to `1,000,000`. The account API accepts only the supported `en`/`es` languages and `dark`/`light` themes, and limits JSON request bodies to 2 KB.

## Reporting

If you find a security issue, please open a private security advisory or contact the maintainers rather than filing a public issue with exploit details.
