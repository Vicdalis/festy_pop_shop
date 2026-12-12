# Guía de Codex para catalogo-vvvs

Este catálogo de artículos de fiesta y decoración consume una API REST. Trabaja en español y limita los cambios al catálogo. El código activo está en src/. Ignora las copias en .claude/worktrees/.

## Cómo responder en este proyecto

- No presentes planes de implementación salvo que el usuario los solicite explícitamente.
- Ofrece recomendaciones solo si el usuario las solicita explícitamente y limítalas al tema pedido.
- Si el usuario pide instrucciones, entrega únicamente las instrucciones. Si hace falta contexto adicional, indica que puedes proporcionarlo y pide confirmación antes de ampliarlo.

## Antes de trabajar

- Usa Next.js con App Router y TypeScript. El desarrollo local usa .env.dev y la API en http://localhost:4500.
- No ejecutes Git, ni indirectamente, salvo autorización explícita para la acción concreta en el mensaje actual. Nunca modifiques .git, hooks ni configuración de Git.
- Si la API devuelve datos inesperados, avisa. No introduzcas excepciones en el frontend para ocultar fallos del backend local o de producción.
- Mantén la carga actual de imágenes. Pedir product.images solo al abrir el visor es una mejora pendiente que requiere una solicitud explícita.

## Rutas y filtros

- Usa /producto en singular. En src/app/(public)/producto/[slug]/page.tsx los segmentos numéricos son productos y los demás son categorías. Usa notFound() para recursos inexistentes y src/app/not-found.tsx como pantalla común.
- Construye enlaces de categoría con categoryPath(nombre) de src/lib/categories/service.ts y el nombre exacto de la BD. categorySlug normaliza acentos, mayúsculas y espacios. Resuelve contra GET /category en servidor. Redirige variantes al slug canónico con 308. Al renombrar, revisa la URL anterior porque puede quedar en 404.
- Conserva /producto?tipo=<id> por compatibilidad y apunta su canonical a la categoría cuando exista. Usa /producto?ocasion=<id> para temáticas y conserva ocasion al navegar entre categorías. Acepta solo IDs enteros positivos. Nunca uses nombres en esos parámetros ni rutas de temática.
- Para enlaces de temática, busca el ID en src/lib/ocassions/mock-ocassions.ts. Mantén el mock manualmente alineado con la BD y revisa OCCASIONS y OCCASION_COLORS si cambia. No sustituyas el mock por GET /occasion en los enlaces. Si falta un ID, avisa.
- En getProducts de src/lib/products/service.ts envía solo filtros activos. category, occasion, color y character son IDs numéricos. Toma los dos últimos de product.colors[].id y product.character.id. Envía personalized solo cuando sea true. Usa page y limit con PRODUCTS_PER_PAGE. Omite valores vacíos, null y «Todos».

## Al revisar navegación y SEO

- Mantén enlaces reales en el HTML inicial. Carga categorías en servidor y usa Link con scroll={false} en el filtro de tipo. Búsqueda, color, personaje y personalizados son estado local.
- Cada categoría debe tener h1, título, descripción, canonical y entrada en el sitemap. Comprueba que coincidan las URL de enlaces, metadatos y sitemap.
- Conserva ?pagina=<n> con renderizado en servidor, título y canonical propios. Una página adicional sin resultados da 404. Inicializa useProducts con InitialProducts.page. «Mostrar más» enlaza a la página siguiente y agrega resultados con JavaScript. Ofrece navegación anterior desde la segunda página.
- En product-card.tsx usa anclas sin precarga para imagen y nombre. El clic normal abre el visor con pushState. Al cerrar vuelve con history.back() y al retroceder cierra el visor. Conserva clic central y Ctrl/Cmd para abrir el detalle completo.
- En el detalle conserva las migas Inicio, Catálogo, Categoría y Producto con BreadcrumbList en JSON-LD.
