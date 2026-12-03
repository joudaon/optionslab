# Security Review

OptionsLab is a static, client-side React application. It has **no backend, no
database, no authentication, no cookies, no `localStorage`/`sessionStorage`, and
makes no network requests at runtime**. Everything is computed in the browser
from deterministic demo data. That greatly reduces the attack surface, but the
app is still reviewed and hardened as a deployed web property.

This document records the scope, the checks performed, the findings and fixes,
and the residual risks that remain.

## Scope

- Front-end source in `src/` (React 19 + TypeScript).
- Build pipeline (`Vite 6`, `package.json`, `package-lock.json`).
- Container and web-server configuration (`Dockerfile`, `nginx.conf`,
  `docker-compose.yml`).
- Runtime HTTP response headers.

Out of scope: the simulated market data itself (it is not live data), and any
future backend or data-provider integration.

## Checks performed

### 1. Injection and DOM sinks

Searched the codebase for dangerous sinks and dynamic execution:

```bash
grep -rn "dangerouslySetInnerHTML\|innerHTML\|eval(\|new Function\|document.write" src/
```

**Result:** none. All rendering goes through React's escaped JSX text nodes.
There is no HTML injection path, so untrusted strings cannot become markup.

### 2. Dynamic navigation and network access

```bash
grep -rn "fetch(\|XMLHttpRequest\|WebSocket\|localStorage\|sessionStorage\|document.cookie" src/
```

**Result:** no network calls, storage, cookies or WebSockets. The only dynamic
navigation is `window.location.hash` for the `#learn` tutorial route, which is a
constant string, not user-controlled input.

### 3. Input handling and denial of service

The strategy builder accepts user-entered quantities and premiums. These are now
clamped so a malicious or accidental value cannot produce pathological numbers
or a runaway render:

- quantity is limited to `10,000`;
- premium is limited to `1,000,000`.

All values are parsed with `Number` and guarded against `NaN`, and the payoff
sampling uses a fixed number of points, so no user input can cause an unbounded
loop or allocation.

### 4. Dependency audit

```bash
docker run --rm -v "$PWD":/app -w /app node:22-alpine npm audit --json
```

**Result (current lockfile):**

```
vulnerabilities: { info: 0, low: 0, moderate: 0, high: 0, critical: 0, total: 0 }
dependencies:   { prod: 4, dev: 116, optional: 53, total: 119 }
```

No known vulnerabilities in the production or development dependency tree.
The runtime image contains **no Node.js, npm or `node_modules`** — only nginx and
the compiled static bundle — so build-time dependencies are not shipped.

### 5. Transport and response headers

The app is served by nginx. Security headers are set once at the `server` level
so they apply to every response, including the SPA fallback and static assets.
The previous configuration used `add_header Cache-Control` inside `location`
blocks, which silently disables inheritance of the server-level headers; that
was replaced with `expires`, and the security headers now inherit correctly.

Verified with `curl -sI` against the built container:

```
Content-Security-Policy: default-src 'self'; base-uri 'self'; object-src 'none';
  frame-ancestors 'self'; form-action 'self'; script-src 'self';
  style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:;
  connect-src 'self'; manifest-src 'self'; worker-src 'self'
X-Content-Type-Options: nosniff
X-Frame-Options: SAMEORIGIN
X-XSS-Protection: 0
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
X-Permitted-Cross-Domain-Policies: none
```

`server_tokens off` is also set, so nginx does not advertise its version.

### 6. Build integrity

The Docker build uses `npm ci` against the committed `package-lock.json`, so
installs are reproducible. `.dockerignore` keeps `node_modules`, `dist` and
`.git` out of the build context, and the runtime stage copies only `dist/`.

## Findings and fixes

| # | Finding | Severity | Fix |
| - | ------- | -------- | --- |
| 1 | No Content-Security-Policy | Medium | Added a restrictive CSP (`default-src 'self'`, no inline scripts, `object-src 'none'`, `frame-ancestors 'self'`). `style-src` allows `'unsafe-inline'` because React uses inline `style` attributes. |
| 2 | Location-level `add_header` suppressed server headers | Medium | Replaced `add_header Cache-Control` with `expires` so the server-level security headers are inherited by every location. |
| 3 | No clickjacking protection | Low | Added `X-Frame-Options: SAMEORIGIN` and CSP `frame-ancestors 'self'`. |
| 4 | No MIME-sniffing protection | Low | Added `X-Content-Type-Options: nosniff`. |
| 5 | Version disclosure | Low | Added `server_tokens off`. |
| 6 | Unbounded numeric inputs | Low | Clamped quantity and premium in the leg editor. |
| 7 | No referrer / permissions / cross-origin policy | Low | Added `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy` and `X-Permitted-Cross-Domain-Policies`. |
| 8 | Deprecated `X-XSS-Protection` ambiguity | Info | Explicitly set `X-XSS-Protection: 0` to disable legacy browser XSS filters, which are superseded by CSP. |

## Residual risks

- **`style-src 'unsafe-inline'`** is required by React's inline `style`
  attributes. This weakens style injection protection but does not permit script
  execution. Removing it would require a nonce/hash pipeline and refactoring
  inline styles.
- **No HTTPS termination in this repo.** TLS is expected to be provided by the
  deployment platform or a reverse proxy. Add HSTS at that layer once HTTPS is
  enforced; HSTS is intentionally not set here because the bundled nginx only
  serves HTTP on port 80.
- **Simulated data is not investment advice.** The app is an educational
  simulator; it is not a trading system and holds no user accounts or secrets.

## Reporting

If you find a security issue, please open a private security advisory or contact
the maintainers rather than filing a public issue with exploit details.
