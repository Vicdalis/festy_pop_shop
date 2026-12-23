import { getProductsForServer, type ProductFilters } from '@/lib/products/service';
import { getCategoriesForServer, type CatalogCategory } from '@/lib/categories/service';
import type { InitialProducts } from '@/store/hooks/use-products';
import { PRODUCTS_PER_PAGE } from './constants';

export { withPage } from './constants';

export function firstValue(value?: string | string[]) {
    return (Array.isArray(value) ? value[0] : value)?.trim() ?? '';
}

export function toPositiveId(value: string) {
    const id = Number(value);
    return value !== '' && Number.isInteger(id) && id > 0 ? id : null;
}

// ?pagina=<n>: entero >= 1; cualquier otro valor se trata como la pagina 1
export function toPageNumber(value: string) {
    return toPositiveId(value) ?? 1;
}

// Titulo de las paginas 2 en adelante, para que no se repita el de la pagina 1
export function pageTitle(title: string, page: number) {
    return page > 1 ? `${title} - Página ${page}` : title;
}

// Categorias para los enlaces del filtro; si el API falla el cliente las pide como antes
export async function getFilterCategories(): Promise<CatalogCategory[]> {
    try {
        return await getCategoriesForServer();
    } catch (error) {
        console.error('Unable to prefetch categories on the server.', error);
        return [];
    }
}

// Pagina solicitada sin productos (ej. ?pagina=99): la pagina no existe
export function isEmptyExtraPage(initial: InitialProducts | null) {
    return !!initial && (initial.page ?? 1) > 1 && initial.result.products.length === 0;
}

// Una pagina del listado para que el HTML inicial traiga los productos (SEO, LCP y CLS).
// La respuesta del API queda en la cache de datos (revalidate en getProductsForServer); si falla,
// el cliente la pide como antes. Los filtros deben coincidir con los que arma ProductsClient al montar.
export async function getInitialProducts(categoryId: number | null, occasionId: number | null, page = 1): Promise<InitialProducts | null> {
    const filters: ProductFilters = {
        ...(categoryId !== null ? { category: categoryId } : {}),
        ...(occasionId !== null ? { occasion: occasionId } : {}),
        limit: PRODUCTS_PER_PAGE,
        sortAsc: false,
    };

    try {
        return { filters, page, result: await getProductsForServer({ ...filters, page }) };
    } catch (error) {
        console.error('Unable to prefetch catalog products on the server.', error);
        return null;
    }
}
