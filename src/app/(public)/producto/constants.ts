// Productos por pagina del catalogo; lo usan la pagina de servidor y ProductsClient (deben coincidir)
export const PRODUCTS_PER_PAGE = 12;

// URL de una pagina del listado (?pagina=<n>); la 1 no lleva el parametro (es la URL canonica del listado)
export function withPage(path: string, page: number) {
    if (page <= 1) return path;
    return `${path}${path.includes('?') ? '&' : '?'}pagina=${page}`;
}
