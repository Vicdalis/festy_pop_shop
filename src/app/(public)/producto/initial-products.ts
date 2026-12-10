import { getProductsForServer, type ProductFilters } from '@/lib/products/service';
import type { InitialProducts } from '@/store/hooks/use-products';
import { PRODUCTS_PER_PAGE } from './constants';

export function firstValue(value?: string | string[]) {
    return (Array.isArray(value) ? value[0] : value)?.trim() ?? '';
}

export function toPositiveId(value: string) {
    const id = Number(value);
    return value !== '' && Number.isInteger(id) && id > 0 ? id : null;
}

// Primera pagina en el servidor para que el HTML inicial traiga los productos (SEO, LCP y CLS).
// La respuesta del API queda en la cache de datos (revalidate en getProductsForServer); si falla,
// el cliente la pide como antes. Los filtros deben coincidir con los que arma ProductsClient al montar.
export async function getInitialProducts(categoryId: number | null, occasionId: number | null): Promise<InitialProducts | null> {
    const filters: ProductFilters = {
        ...(categoryId !== null ? { category: categoryId } : {}),
        ...(occasionId !== null ? { occasion: occasionId } : {}),
        limit: PRODUCTS_PER_PAGE,
    };

    try {
        return { filters, result: await getProductsForServer({ ...filters, page: 1 }) };
    } catch (error) {
        console.error('Unable to prefetch catalog products on the server.', error);
        return null;
    }
}
