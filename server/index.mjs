import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import express from "express";
import mysql from "mysql2/promise";

const app = express();
const port = Number(process.env.PORT ?? 3000);
const sessionCookie = "optionslab_session";
const stateCookie = "optionslab_oauth_state";
const sessionMaxAgeSeconds = 60 * 60 * 24 * 7;
const cookieSecure = process.env.COOKIE_SECURE === "true";
const appOrigin = new URL(process.env.APP_ORIGIN ?? "http://localhost:8080")
  .origin;

const pool = mysql.createPool({
  host: process.env.DB_HOST ?? "db",
  port: Number(process.env.DB_PORT ?? 3306),
  database: process.env.DB_NAME ?? "optionslab",
  user: process.env.DB_USER ?? "optionslab",
  password: process.env.DB_PASSWORD,
  // The DB is isolated on a private Docker network shared only with this API.
  allowPublicKeyRetrieval: true,
  waitForConnections: true,
  connectionLimit: 10,
  timezone: "Z",
});

app.disable("x-powered-by");
app.use(express.json({ limit: "2kb" }));

function cookieValue(request, name) {
  const prefix = `${name}=`;
  const entry = request.headers.cookie
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));
  if (!entry) return undefined;
  try {
    return decodeURIComponent(entry.slice(prefix.length));
  } catch {
    return undefined;
  }
}

function setCookie(response, name, value, maxAge) {
  const secure = cookieSecure ? "; Secure" : "";
  response.append(
    "Set-Cookie",
    `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`,
  );
}

function clearCookie(response, name) {
  setCookie(response, name, "", 0);
}

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

function safeEqual(left, right) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return (
    leftBuffer.length === rightBuffer.length &&
    timingSafeEqual(leftBuffer, rightBuffer)
  );
}

function requireSameOrigin(request, response, next) {
  if (request.get("origin") !== appOrigin) {
    response.status(403).json({ error: "Invalid request origin" });
    return;
  }
  next();
}

async function authenticatedUser(request) {
  const token = cookieValue(request, sessionCookie);
  if (!token) return null;

  const [rows] = await pool.execute(
    `SELECT u.id, u.email, u.display_name, u.language, u.theme, u.last_login_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP(3)
     LIMIT 1`,
    [hashToken(token)],
  );
  return rows[0] ?? null;
}

function authFailure(response, reason) {
  response.redirect(303, `/?auth=${encodeURIComponent(reason)}`);
}

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.get("/api/auth/google", (_request, response) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;
  if (!clientId || !clientSecret || !redirectUri) {
    authFailure(response, "unavailable");
    return;
  }

  const state = randomBytes(32).toString("base64url");
  setCookie(response, stateCookie, state, 600);

  const authorizationUrl = new URL(
    "https://accounts.google.com/o/oauth2/v2/auth",
  );
  authorizationUrl.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  }).toString();
  response.redirect(302, authorizationUrl.toString());
});

app.get("/api/auth/google/callback", async (request, response, next) => {
  const state = cookieValue(request, stateCookie);
  clearCookie(response, stateCookie);
  if (
    typeof request.query.state !== "string" ||
    !state ||
    !safeEqual(request.query.state, state)
  ) {
    authFailure(response, "failed");
    return;
  }
  if (request.query.error || typeof request.query.code !== "string") {
    authFailure(response, "failed");
    return;
  }

  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code: request.query.code,
        client_id: process.env.GOOGLE_CLIENT_ID ?? "",
        client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
        redirect_uri: process.env.GOOGLE_REDIRECT_URI ?? "",
        grant_type: "authorization_code",
      }),
    });
    if (!tokenResponse.ok) {
      authFailure(response, "failed");
      return;
    }

    const tokenData = await tokenResponse.json();
    if (typeof tokenData.access_token !== "string") {
      authFailure(response, "failed");
      return;
    }

    const profileResponse = await fetch(
      "https://openidconnect.googleapis.com/v1/userinfo",
      { headers: { Authorization: `Bearer ${tokenData.access_token}` } },
    );
    if (!profileResponse.ok) {
      authFailure(response, "failed");
      return;
    }

    const profile = await profileResponse.json();
    if (
      typeof profile.sub !== "string" ||
      typeof profile.email !== "string" ||
      profile.email_verified !== true ||
      typeof profile.name !== "string"
    ) {
      authFailure(response, "failed");
      return;
    }

    const connection = await pool.getConnection();
    const sessionToken = randomBytes(32).toString("base64url");
    try {
      await connection.beginTransaction();
      await connection.execute(
        "DELETE FROM sessions WHERE expires_at <= UTC_TIMESTAMP(3)",
      );
      await connection.execute(
        `INSERT INTO users (google_sub, email, display_name, last_login_at)
         VALUES (?, ?, ?, UTC_TIMESTAMP(3))
         ON DUPLICATE KEY UPDATE
           email = VALUES(email),
           display_name = VALUES(display_name),
           last_login_at = UTC_TIMESTAMP(3)`,
        [profile.sub, profile.email, profile.name],
      );
      const [userRows] = await connection.execute(
        "SELECT id FROM users WHERE google_sub = ? LIMIT 1",
        [profile.sub],
      );
      const userId = userRows[0]?.id;
      if (!userId) throw new Error("Unable to load authenticated user");

      await connection.execute(
        "INSERT INTO login_history (user_id, logged_in_at) VALUES (?, UTC_TIMESTAMP(3))",
        [userId],
      );
      await connection.execute(
        `INSERT INTO sessions (token_hash, user_id, expires_at)
         VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(3), INTERVAL ? SECOND))`,
        [hashToken(sessionToken), userId, sessionMaxAgeSeconds],
      );
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

    setCookie(response, sessionCookie, sessionToken, sessionMaxAgeSeconds);
    response.redirect(303, "/");
  } catch (error) {
    next(error);
  }
});

app.get("/api/me", async (request, response, next) => {
  try {
    const user = await authenticatedUser(request);
    if (!user) {
      clearCookie(response, sessionCookie);
      response.status(401).json({ error: "Not signed in" });
      return;
    }
    response.json({
      email: user.email,
      displayName: user.display_name,
      language: user.language,
      theme: user.theme,
      lastLoginAt: new Date(user.last_login_at).toISOString(),
    });
  } catch (error) {
    next(error);
  }
});

app.put("/api/me/preferences", requireSameOrigin, async (request, response, next) => {
  const { language, theme } = request.body ?? {};
  if (!["en", "es"].includes(language) || !["dark", "light"].includes(theme)) {
    response.status(400).json({ error: "Invalid language or theme" });
    return;
  }

  try {
    const user = await authenticatedUser(request);
    if (!user) {
      response.status(401).json({ error: "Not signed in" });
      return;
    }
    await pool.execute(
      "UPDATE users SET language = ?, theme = ? WHERE id = ?",
      [language, theme, user.id],
    );
    response.json({ language, theme });
  } catch (error) {
    next(error);
  }
});

app.post("/api/auth/logout", requireSameOrigin, async (request, response, next) => {
  try {
    const token = cookieValue(request, sessionCookie);
    if (token) {
      await pool.execute("DELETE FROM sessions WHERE token_hash = ?", [
        hashToken(token),
      ]);
    }
    clearCookie(response, sessionCookie);
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.use((error, _request, response, _next) => {
  console.error("API request failed:", error);
  if (response.headersSent) return;
  const status =
    Number.isInteger(error.status) && error.status >= 400 && error.status < 500
      ? error.status
      : 500;
  response
    .status(status)
    .json({ error: status === 400 ? "Invalid request body" : "Internal server error" });
});

const server = app.listen(port, "0.0.0.0", () => {
  console.log(`OptionsLab API listening on port ${port}`);
});

async function shutdown() {
  server.close();
  await pool.end();
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
