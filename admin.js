/* ===== Granja 3AEM · Panel de Control ===== */

const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

const state = {
  auth: false,
  tab: "blog",
  items: { blog: [], bitacora: [], tortas: [] },
  editing: null, // { type: 'blog' | 'bitacora', id: number|null, category: 'general'|'tortas' }
  slugTouched: false,
};

/* ---------------- API ---------------- */

async function api(path, opts = {}) {
  const res = await fetch("/api" + path, {
    headers: { "Content-Type": "application/json" },
    ...opts,
  });
  let data = {};
  try { data = await res.json(); } catch (_) {}
  if (!res.ok) throw new Error(data.error || "Error de conexión.");
  return data;
}

const slugify = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

const fmtDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso.replace(" ", "T") + (iso.includes("Z") ? "" : "Z"));
  if (isNaN(d)) return iso;
  return d.toLocaleDateString("es", { day: "2-digit", month: "short", year: "numeric" });
};

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------------- Mensajes ---------------- */

function showMsg(el, type, text, ms = 5000) {
  el.className = "message " + (type === "ok" ? "ok" : "error");
  el.innerHTML = `<b>${type === "ok" ? "✅ Proceso exitoso" : "❌ Error en el proceso"}</b>${esc(text)}`;
  if (ms) setTimeout(() => el.classList.add("hidden"), ms);
}
const hideMsg = (el) => { el.className = "message hidden"; el.innerHTML = ""; };

/* ---------------- Sesión ---------------- */

function showLogin() {
  state.auth = false;
  $("#dashView").classList.add("hidden");
  $("#loginView").classList.remove("hidden");
  $("#password").focus();
}

function showDash() {
  state.auth = true;
  $("#loginView").classList.add("hidden");
  $("#dashView").classList.remove("hidden");
  loadData();
}

$("#loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("#btnLogin");
  btn.disabled = true;
  hideMsg($("#loginMsg"));
  try {
    await api("/login", { method: "POST", body: JSON.stringify({ password: $("#password").value }) });
    $("#password").value = "";
    showDash();
  } catch (err) {
    showMsg($("#loginMsg"), "error", err.message, 0);
  } finally {
    btn.disabled = false;
  }
});

$("#btnLogout").addEventListener("click", async () => {
  try { await api("/logout"); } catch (_) {}
  showLogin();
});

/* ---------------- Carga de datos ---------------- */

async function loadData() {
  try {
    const [stats, bit, blog] = await Promise.all([
      api("/stats"),
      api("/bitacora?all=1"),
      api("/blog?all=1"),
    ]);

    state.items.blog = blog.items || [];
    state.items.bitacora = (bit.items || []).filter((i) => i.category !== "tortas");
    state.items.tortas = (bit.items || []).filter((i) => i.category === "tortas");

    $("#stBlog").textContent = stats.blog;
    $("#stBit").textContent = stats.bitacora;
    $("#stTor").textContent = stats.tortas;
    $("#stBor").textContent = stats.borradores;

    $("#cBlog").textContent = state.items.blog.length;
    $("#cBit").textContent = state.items.bitacora.length;
    $("#cTor").textContent = state.items.tortas.length;

    renderList();
  } catch (err) {
    showMsg($("#dashMsg"), "error", err.message);
  }
}

/* ---------------- Listado ---------------- */

function renderList() {
  const items = state.items[state.tab] || [];
  const box = $("#list");

  if (!items.length) {
    box.innerHTML = `<div class="empty">Aún no hay publicaciones en esta sección</div>`;
    return;
  }

  box.innerHTML = items
    .map((it) => {
      const thumb = it.image
        ? `<img class="thumb" src="${esc(it.image)}" alt="" onerror="this.style.display='none'">`
        : `<div class="thumb"></div>`;
      const pub = Number(it.published) === 1;
      const where = state.tab === "blog" ? `blog.html?slug=${encodeURIComponent(it.slug)}` : `bitacora.html?slug=${encodeURIComponent(it.slug)}`;
      return `
        <div class="row">
          ${thumb}
          <div class="info">
            <h5 title="${esc(it.title)}">${esc(it.title)}</h5>
            <div class="meta">
              <span>${fmtDate(it.created_at)}</span>
              <span class="pill ${pub ? "pub" : "off"}">${pub ? "Publicado" : "Borrador"}</span>
              <span class="pill">${esc(it.slug)}</span>
            </div>
          </div>
          <div class="actions">
            <a class="act-edit" style="text-decoration:none;padding:8px 13px;border-radius:5px;font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:1.5px" href="${where}" target="_blank">Ver</a>
            <button class="act-edit" data-edit="${it.id}">Editar</button>
            <button class="act-del" data-del="${it.id}">Eliminar</button>
          </div>
        </div>`;
    })
    .join("");
}

$("#list").addEventListener("click", async (e) => {
  const edit = e.target.closest("[data-edit]");
  const del = e.target.closest("[data-del]");
  const items = state.items[state.tab] || [];

  if (edit) {
    const item = items.find((i) => Number(i.id) === Number(edit.dataset.edit));
    if (item) openEditor(item);
  }

  if (del) {
    const item = items.find((i) => Number(i.id) === Number(del.dataset.del));
    if (!item) return;
    if (!confirm(`¿Eliminar "${item.title}"? Esta acción no se puede deshacer.`)) return;
    try {
      const route = state.tab === "blog" ? "blog" : "bitacora";
      await api(`/${route}/${item.id}`, { method: "DELETE" });
      showMsg($("#dashMsg"), "ok", `Entrada eliminada: ${item.title}`);
      loadData();
    } catch (err) {
      showMsg($("#dashMsg"), "error", err.message);
    }
  }
});

/* ---------------- Pestañas ---------------- */

$$(".tab").forEach((t) =>
  t.addEventListener("click", () => {
    $$(".tab").forEach((x) => x.classList.remove("active"));
    t.classList.add("active");
    state.tab = t.dataset.tab;
    renderList();
  }),
);

/* ---------------- Editor ---------------- */

function openEditor(item) {
  const isNew = !item;
  const type = state.tab; // blog | bitacora | tortas
  const route = type === "blog" ? "blog" : "bitacora";

  state.editing = {
    route,
    id: item ? item.id : null,
    category: type === "tortas" ? "tortas" : item?.category || "general",
  };
  state.slugTouched = false;

  $("#edTitle").textContent = isNew
    ? type === "blog" ? "Nuevo artículo" : type === "tortas" ? "Nueva torta saludable" : "Nueva entrada de bitácora"
    : "Editar publicación";

  $("#fTitle").value = item?.title || "";
  $("#fSlug").value = item?.slug || "";
  $("#fExcerpt").value = item?.excerpt || "";
  $("#fImage").value = item?.image || "";
  $("#fTags").value = item?.tags || "";
  $("#fContent").innerHTML = item?.content || "";
  $("#fPublished").checked = item ? Number(item.published) === 1 : true;
  $("#fCategory").value = state.editing.category;

  $("#catField").style.display = route === "bitacora" ? "" : "none";
  hideMsg($("#edMsg"));
  $("#editor").classList.remove("hidden");
  $("#fTitle").focus();
}

function closeEditor() {
  $("#editor").classList.add("hidden");
  state.editing = null;
}

$$("[data-new]").forEach((b) =>
  b.addEventListener("click", () => {
    state.tab = b.dataset.new;
    $$(".tab").forEach((x) => x.classList.toggle("active", x.dataset.tab === state.tab));
    renderList();
    openEditor(null);
  }),
);

$("#edClose").addEventListener("click", closeEditor);
$("#edCancel").addEventListener("click", closeEditor);
$("#editor").addEventListener("click", (e) => { if (e.target.id === "editor") closeEditor(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeEditor(); });

$("#fTitle").addEventListener("input", () => {
  if (!state.slugTouched) $("#fSlug").value = slugify($("#fTitle").value);
});
$("#fSlug").addEventListener("input", () => { state.slugTouched = true; });

$("#edSave").addEventListener("click", async () => {
  const ed = state.editing;
  if (!ed) return;
  const btn = $("#edSave");
  hideMsg($("#edMsg"));

  if (!$("#fTitle").value.trim()) {
    showMsg($("#edMsg"), "error", "El título es obligatorio.", 0);
    return;
  }

  const payload = {
    title: $("#fTitle").value.trim(),
    slug: $("#fSlug").value.trim(),
    excerpt: $("#fExcerpt").value.trim(),
    content: $("#fContent").innerHTML,
    image: $("#fImage").value.trim(),
    tags: $("#fTags").value.trim(),
    published: $("#fPublished").checked,
  };
  if (ed.route === "bitacora") payload.category = ed.category;

  btn.disabled = true;
  btn.textContent = "Guardando…";
  try {
    if (ed.id) await api(`/${ed.route}/${ed.id}`, { method: "PUT", body: JSON.stringify(payload) });
    else await api(`/${ed.route}`, { method: "POST", body: JSON.stringify(payload) });
    closeEditor();
    showMsg($("#dashMsg"), "ok", `Publicación "${payload.title}" guardada correctamente.`);
    loadData();
  } catch (err) {
    showMsg($("#edMsg"), "error", err.message, 0);
  } finally {
    btn.disabled = false;
    btn.textContent = "💾 Guardar";
  }
});

/* ---------------- Editor enriquecido ---------------- */

$("#toolbar").addEventListener("mousedown", (e) => e.preventDefault()); // mantiene el cursor

$("#toolbar").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  $("#fContent").focus();

  if (b.id === "btnLink") {
    const url = prompt("URL del enlace:", "https://");
    if (url) document.execCommand("createLink", false, url);
    return;
  }
  if (b.id === "btnImage") {
    const url = prompt("URL de la imagen:", "https://");
    if (url) document.execCommand("insertHTML", false, `<img src="${esc(url)}" alt="">`);
    return;
  }
  if (b.id === "btnClear") {
    document.execCommand("removeFormat", false, null);
    return;
  }
  const cmd = b.dataset.cmd;
  if (cmd) document.execCommand(cmd, false, b.dataset.val || null);
});

/* ---------------- Arranque ---------------- */

(async function init() {
  try {
    const { auth } = await api("/session");
    auth ? showDash() : showLogin();
  } catch (_) {
    showLogin();
  }
})();
