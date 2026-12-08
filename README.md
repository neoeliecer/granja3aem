# granja3aem 🌱

Sitio web de **Granja 3AEM** — iniciativa agroecológica. Página informativa con **bitácora de campo**, apartado de **tortas saludables**, **blog** y **panel de administración**.

🌐 **En vivo:** https://granja3aem.matrixpaginas.workers.dev

## Estructura

| Archivo | Descripción |
|---------|-------------|
| `index.html` | Portada (agroecología + últimas publicaciones) |
| `bitacora.html` | Bitácora pública (campo + tortas saludables) |
| `blog.html` | Blog público de artículos |
| `admin.html` + `admin.js` + `admin.css` | Panel de administración (login, editor, listados) |
| `worker.js` | Worker de Cloudflare: API REST + servir archivos |
| `schema.sql` / `seed.sql` | Esquema y contenido inicial de la base de datos |
| `styles.css` / `pages.css` | Estilos del sitio público |
| `wrangler.jsonc` | Configuración de despliegue (assets + D1) |

## Funcionamiento

- **Base de datos:** Cloudflare D1 (`granja3aem-tablas`: `bitacora` y `blog`).
- **API:** `/api/bitacora`, `/api/blog` (GET público; POST/PUT/DELETE requieren sesión), `/api/login`, `/api/session`, `/api/stats`.
- **Autenticación:** cookie de sesión firmada con HMAC (7 días), validada contra el secreto `ADMIN_PASSWORD`.

## Panel de administración

1. Entra a **`/admin.html`**
2. Contraseña por defecto: `granja3aem2026`
3. Desde ahí puedes crear artículos del blog, entradas de la bitácora y recetas de tortas saludables.

### Cambiar la contraseña

```bash
npx wrangler secret put ADMIN_PASSWORD
```

## Desarrollo local

```bash
npx wrangler dev          # servidor local con D1 local
npx wrangler dev --remote # usa la base de datos real
```

## Despliegue

```bash
npx wrangler deploy
```

### Reiniciar la base de datos (opcional)

```bash
npx wrangler d1 execute granja3aem-db --remote --file schema.sql
npx wrangler d1 execute granja3aem-db --remote --file seed.sql
```
