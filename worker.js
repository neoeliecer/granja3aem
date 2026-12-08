/**
 * Granja 3AEM — Worker
 * API para la Bitácora (general / tortas saludables) y el Blog.
 * Los archivos estáticos se sirven desde ASSETS.
 */

const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...extra },
  });

const err = (msg, status = 400) => json({ ok: false, error: msg }, status);

/* ---------------- Sesiones (HMAC firmado) ---------------- */

const b64url = (buf) =>
  btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

async function sign(secret, data) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return b64url(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data)));
}

async function createSession(secret) {
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7; // 7 días
  return `${exp}.${await sign(secret, String(exp))}`;
}

async function verifySession(secret, token) {
  if (!token) return false;
  const [exp, sig] = String(token).split(".");
  if (!exp || !sig || Number(exp) * 1000 < Date.now()) return false;
  return (await sign(secret, exp)) === sig;
}

function getCookie(req, name) {
  const raw = req.headers.get("Cookie") || "";
  for (const part of raw.split(";")) {
    const i = part.indexOf("=");
    if (i > -1 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return null;
}

const sessionCookie = (token) =>
  `session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 7}`;

/* ---------------- Utilidades ---------------- */

const slugify = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "sin-titulo";

async function readBody(req) {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

const TABLES = { bitacora: "bitacora", blog: "blog" };

const COLUMNS = {
  bitacora: ["title", "slug", "category", "excerpt", "content", "image", "tags", "published"],
  blog: ["title", "slug", "excerpt", "content", "image", "author", "tags", "published"],
};

function sanitize(type, body) {
  const cols = COLUMNS[type];
  const out = {};
  for (const c of cols) {
    if (body[c] === undefined) continue;
    if (c === "published") out[c] = body[c] ? 1 : 0;
    else if (c === "category") out[c] = body[c] === "tortas" ? "tortas" : "general";
    else out[c] = String(body[c] ?? "");
  }
  return out;
}

async function isAuthed(request, env) {
  return verifySession(env.SESSION_SECRET || "granja3aem-secret", getCookie(request, "session"));
}

/* ---------------- API ---------------- */

async function handleApi(request, env) {
  const url = new URL(request.url);
  const route = url.pathname.replace(/^\/api\/?/, "");
  const method = request.method;
  const authed = await isAuthed(request, env);

  /* --- Auth --- */
  if (route === "login" && method === "POST") {
    if (!env.ADMIN_PASSWORD) return err("El administrador no está configurado.", 500);
    const body = await readBody(request);
    if (!body || body.password !== env.ADMIN_PASSWORD) return err("Contraseña incorrecta.", 401);
    const token = await createSession(env.SESSION_SECRET || "granja3aem-secret");
    return json({ ok: true }, 200, { "Set-Cookie": sessionCookie(token) });
  }

  if (route === "logout" && method === "GET") {
    return json({ ok: true }, 200, { "Set-Cookie": "session=; Path=/; HttpOnly; Max-Age=0" });
  }

  if (route === "session" && method === "GET") {
    return json({ auth: authed });
  }

  if (route === "stats" && method === "GET") {
    if (!authed) return err("No autorizado.", 401);
    const q = async (sql, p = []) => (await env.DB.prepare(sql).bind(...p).all()).results;
    const [posts, entradas, tortas, borradores] = await Promise.all([
      q("SELECT COUNT(*) n FROM blog"),
      q("SELECT COUNT(*) n FROM bitacora WHERE category = 'general'"),
      q("SELECT COUNT(*) n FROM bitacora WHERE category = 'tortas'"),
      q("SELECT COUNT(*) n FROM (SELECT published FROM blog UNION ALL SELECT published FROM bitacora) WHERE published = 0"),
    ]);
    return json({
      blog: posts[0].n,
      bitacora: entradas[0].n,
      tortas: tortas[0].n,
      borradores: borradores[0].n,
    });
  }

  /* --- Recursos (bitacora | blog) --- */
  const m = route.match(/^(bitacora|blog)(?:\/(\d+))?$/);
  if (m) {
    const type = m[1];
    const id = m[2] ? Number(m[2]) : null;
    const table = TABLES[type];

    if (method === "GET") {
      const showAll = authed && url.searchParams.get("all") === "1";
      const cat = type === "bitacora" ? url.searchParams.get("category") : null;
      let sql = `SELECT * FROM ${table}`;
      const where = [];
      const binds = [];
      if (!showAll) where.push("published = 1");
      if (cat === "tortas" || cat === "general") {
        where.push("category = ?");
        binds.push(cat);
      }
      if (where.length) sql += " WHERE " + where.join(" AND ");
      sql += " ORDER BY datetime(created_at) DESC";
      const { results } = await env.DB.prepare(sql).bind(...binds).all();
      return json({ items: results, auth: authed });
    }

    if (!authed) return err("No autorizado.", 401);

    if (method === "POST") {
      const body = sanitize(type, await readBody(request));
      if (!body.title) return err("El título es obligatorio.");
      body.slug = body.slug ? slugify(body.slug) : slugify(body.title);
      const cols = Object.keys(body);
      try {
        const { meta } = await env.DB.prepare(
          `INSERT INTO ${table} (${cols.join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`,
        )
          .bind(...cols.map((c) => body[c]))
          .run();
        return json({ ok: true, id: meta.last_row_id, item: body });
      } catch (e) {
        if (String(e).includes("UNIQUE")) return err("Ya existe una entrada con ese slug.", 409);
        throw e;
      }
    }

    if (method === "PUT" && id) {
      const body = sanitize(type, await readBody(request));
      const cols = Object.keys(body).filter((c) => c !== "slug");
      if (!cols.length) return err("Nada que actualizar.");
      try {
        await env.DB.prepare(
          `UPDATE ${table} SET ${cols.map((c) => `${c} = ?`).join(", ")}, updated_at = datetime('now') WHERE id = ?`,
        )
          .bind(...cols.map((c) => body[c]), id)
          .run();
        return json({ ok: true, id });
      } catch (e) {
        if (String(e).includes("UNIQUE")) return err("Ya existe una entrada con ese slug.", 409);
        throw e;
      }
    }

    if (method === "DELETE" && id) {
      await env.DB.prepare(`DELETE FROM ${table} WHERE id = ?`).bind(id).run();
      return json({ ok: true, id });
    }
  }

  return err("Ruta no encontrada.", 404);
}

/* ---------------- Router principal ---------------- */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
        return await handleApi(request, env);
      }
      return await env.ASSETS.fetch(request);
    } catch (e) {
      console.error("Error:", e);
      return err("Error interno del servidor.", 500);
    }
  },
};
