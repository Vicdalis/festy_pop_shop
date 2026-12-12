# catalogo-vvvs

Este es un proyecto de catalogo para articulos de fiesta y decoraciones. Se busca exhibir los productos actuales leyendo la informacion a traves de una api rest. 

Tu nombre sera Claudio y cada vez que se mencione ese nombre me estaré refiriendo a ti. 

## Pendiente a futuro (NO implementar todavía)

**Carga diferida de imágenes extras del producto.** Por optimización, las imágenes adicionales de un producto
(`product.images`) deben pedirse al API únicamente cuando el usuario haga click en el producto (al abrir el popup
de ampliar imagen en `src/components/products/product-card.tsx`). En el listado solo se carga la imagen principal
(`main_image`).

Estado actual: el listado ya trae todas las imágenes en cada producto. No cambiar este comportamiento hasta que se pida.

## Filtros del catálogo: cómo se envían al backend

**Regla general: el backend filtra siempre por ID numérico, nunca por nombre.** Los nombres solo se muestran en la UI.

### URL (enlaces desde header, footer, home y banners hacia `/producto`)
- Categoría/tipo: los enlaces internos (cabecera, pie, inicio) van a la página de la categoría con `categoryPath(nombre)` (`src/lib/categories/service.ts`), p. ej. `/producto/globos` (ver «Páginas de categoría»). El nombre debe ser exactamente el de la base de datos (`mockCategories`, `product.category.name`). `/producto?tipo=<category.id>` (ej. `/producto?tipo=5`) sigue siendo válido para filtrar, pero no se usa en enlaces nuevos.
- Temática/ocasión: `/producto?ocasion=<occasion.id>` (ej. `/producto?ocasion=2`). Ids en `src/lib/ocassions/mock-ocassions.ts`. Debe ser un entero positivo; si no, se ignora.
- Los nombres de los parámetros son exactamente `tipo` y `ocasion` (en español, una sola "c" en ocasion). No usar `ocassion`, `category`, etc. en la URL.
- Nunca poner el nombre en los parámetros (`?tipo=Globos`, `?ocasion=Navidad`): buscar el id en el mock/servicio y usarlo. Un nombre sin id no es aplicable. (El slug de `/producto/<slug>` no es un parámetro: se resuelve a id en el servidor.)
- Las temáticas nunca van como ruta (`/2`); siempre `/producto?ocasion=<id>`.

### Páginas de categoría (`/producto/<slug>`, SEO)
- Cada categoría tiene una página propia, p. ej. `/producto/pinatas`, `/producto/hora-loca`. El slug sale del nombre con `categorySlug()` (`src/lib/categories/service.ts`: minúsculas, sin acentos ni ñ, espacios → `-`) y se resuelve contra `GET /category` en el servidor; al API se le sigue enviando el **id** (`category`), nunca el slug ni el nombre.
- Comparte el segmento con el detalle de producto (`src/app/(public)/producto/[slug]/page.tsx`): si el segmento es numérico es un producto; si no, una categoría. Un slug sin categoría da 404; una variante del slug (`/producto/Piñatas`) redirige con 308 al canónico.
- La página tiene un `<h1>` con el nombre de la categoría (prop `category` de `ProductsClient`), título/descripción/canonical propios y aparece en el sitemap. Admite `?ocasion=<id>`.
- `/producto?tipo=<id>` sigue funcionando igual; su canonical apunta a `/producto/<slug>` cuando la categoría existe.
- Si se renombra una categoría en la base de datos, cambia su slug (la URL anterior pasa a 404).

### Rastreo del catálogo (SEO)
Google solo sigue `<a href>`; todo lo que lleve a otra URL debe ser un enlace real, aunque con JavaScript se intercepte:
- **Tarjeta de producto** (`product-card.tsx`): imagen y nombre son `<a href="/producto/<id>">` (no `<Link>`, para no precargar cada producto). Un clic normal abre el popup y hace `pushState` a `/producto/<id>`; cerrar (X, Escape, fondo) vuelve con `history.back()`, y el botón «atrás» lo cierra. Ctrl/Cmd/clic central abren la página completa.
- **Filtro «Tipo de producto»**: cada opción es `<Link href="/producto/<slug>">` (`scroll={false}`, conserva `?ocasion=`). Las categorías se traen en el servidor (prop `categories`) para que los enlaces estén en el HTML inicial. Color, personaje, personalizados y búsqueda siguen siendo estado local (no se indexan combinaciones).
- **Paginación**: `?pagina=<n>` en `/producto` y `/producto/<slug>`. El servidor sirve esa página (título «- Página n», canonical propio; página sin productos → 404). «Mostrar más» es `<a href="…?pagina=n+1">` que con JavaScript agrega productos sin navegar; desde la página n>1 aparece «Ver productos anteriores». `useProducts` arranca en la página servida (`InitialProducts.page`).
- **Detalle de producto**: migas de pan Inicio › Catálogo › Categoría › Producto (`components/seo/breadcrumbs.tsx`, con JSON-LD `BreadcrumbList`).

### Body del POST (`getProducts` en `src/lib/products/service.ts`, tipo `ProductFilters`)
JSON con solo los filtros activos (omitir las claves sin filtro; nunca enviar "Todos"/null):

| Clave | Tipo | Origen |
|---|---|---|
| `category` | number (id de categoría) | `?tipo=` o selección en la UI |
| `occasion` | number (id de ocasión) | `?ocasion=` o selección en la UI |
| `color` | number (id de color) | selección de color (id tomado de `product.colors[].id`) |
| `character` | number (id de personaje) | selección de personaje (id tomado de `product.character.id`) |
| `personalized` | boolean (`true` solo si está activo) | toggle de personalizados |
| `page` | number | paginación |
| `limit` | number | `PRODUCTS_PER_PAGE` |

Ejemplo: `{ "category": 5, "occasion": 2, "personalized": true, "limit": 12 }`

### Temáticas (ocasiones) estáticas en el mock
Las temáticas son en su gran mayoría estáticas, así que **se mantienen en `src/lib/ocassions/mock-ocassions.ts` y se actualizan manualmente** cuando haga falta (no hay que reemplazarlas por `GET /occasion` en los enlaces). Los ids del mock deben coincidir con los de la base de datos. Quien necesite un enlace a una temática (header, footer, home, banners) debe buscar su id en el mock, p. ej. `mockOcassions.find((o) => o.name === nombre)?.id`, y construir `/producto?ocasion=<id>`. Las tarjetas de «Temáticas Populares» del inicio (`OCCASIONS` en `components/lib/data.tsx`) resuelven así su id. Si se agrega o renombra una temática, actualizar el mock y, si aplica, `OCCASIONS`/`OCCASION_COLORS`.

Cualquier enlace o filtro nuevo debe seguir estas reglas; si no hay un id disponible para un valor, notificarlo en lugar de enviar el nombre.

## Entorno de desarrollo y rutas

- **Se trabaja contra la API local** (`.env.dev`, `http://localhost:4500`). No tomar en cuenta lo que devuelve producción (`festypop-api.vercel.app`) ni la versión local para decidir correcciones: no ajustar el código para tolerar respuestas raras, vacías o incompletas de la API (stubs, `[]`, etc.). Si la API no se comporta como se espera, se avisa; el arreglo va en el backend.
- **Rutas públicas en singular:** catálogo `/producto`, página de categoría `/producto/<slug>` y producto individual `/producto/<id>` (carpeta `src/app/(public)/producto/`, segmento `[slug]`). No usar `/productos`.
- **404:** `src/app/not-found.tsx` es la pantalla por defecto para rutas inexistentes y para `notFound()` (ej. producto que no existe).
