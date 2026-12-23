'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { getProducts, productFiltersKey, ProductFilters, type ProductsResult } from '@/lib/products/service';
import type { Product } from '@/types/product';

// Pagina traida en el servidor (HTML inicial) junto con los filtros con los que se pidio. page es la
// pagina servida (?pagina=, 1 si no viene); "Mostrar mas" sigue desde ella.
export type InitialProducts = {
    filters: ProductFilters;
    result: ProductsResult;
    page?: number;
};

export function useProducts(filters: ProductFilters = {}, initial?: InitialProducts | null) {
    const [products, setProducts] = useState<Product[]>(initial?.result.products ?? []);
    const [isLoading, setIsLoading] = useState(!initial);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const initialPage = initial?.page ?? 1;
    const [page, setPage] = useState(initialPage);
    // Pagina con la que empieza la lista actual: la del servidor o 1 tras cambiar filtros
    const [startPage, setStartPage] = useState(initialPage);
    const [total, setTotal] = useState<number | null>(initial?.result.pagination?.total ?? null);
    const [error, setError] = useState<string | null>(null);
    // Filtros de la pagina traida por el servidor: mientras no cambien, no se vuelve a pedir
    // (tampoco en el doble montaje de React Strict Mode). Al primer cambio de filtros deja de aplicar.
    const serverFiltersKey = useRef(initial ? productFiltersKey(initial.filters) : null);
    // Ultimos filtros vistos: se compara la clave (y no "es el primer render") para que el doble montaje
    // de Strict Mode no reinicie la pagina servida
    const lastFiltersKey = useRef(productFiltersKey(filters));

    // Un cambio de filtros reinicia la lista desde la primera pagina
    useEffect(() => {
        const key = productFiltersKey(filters);
        if (key === lastFiltersKey.current) return;
        lastFiltersKey.current = key;
        setPage(1);
        setStartPage(1);
    }, [filters.name, filters.category, filters.character, filters.color, filters.limit, filters.personalized, filters.sortAsc, filters.occasion]);

    useEffect(() => {
        let isMounted = true;
        const requestedPage = filters.page ?? page;
        const isFirstPage = requestedPage === startPage;

        if (serverFiltersKey.current !== null) {
            if (productFiltersKey(filters) !== serverFiltersKey.current) {
                serverFiltersKey.current = null;
            } else if (requestedPage === initialPage) {
                return;
            }
        }

        async function loadProducts() {
            if (isFirstPage) {
                setIsLoading(true);
            } else {
                setIsLoadingMore(true);
            }
            setError(null);
            const result = await getProducts({ ...filters, page: requestedPage });

            if (isMounted) {
                setProducts((current) => {
                    if (isFirstPage) {
                        return result.products;
                    }

                    const knownIds = new Set(current.map((product) => product.id));
                    return [...current, ...result.products.filter((product) => !knownIds.has(product.id))];
                });
                setTotal(result.pagination?.total ?? null);
                setError(result.errorMessage ?? null);
                setIsLoading(false);
                setIsLoadingMore(false);
            }
        }

        loadProducts();

        return () => {
            isMounted = false;
        };
    }, [filters.name, filters.category, filters.character, filters.color, filters.limit, filters.page, filters.personalized, filters.sortAsc, filters.occasion, page, startPage]);

    // Productos de las paginas anteriores a la primera mostrada (ej. al entrar por ?pagina=3)
    const skipped = (startPage - 1) * (filters.limit ?? 0);
    const hasMore = !error && total !== null && skipped + products.length < total;

    const loadMore = useCallback(() => {
        setPage((current) => current + 1);
    }, []);

    return {
        products,
        page,
        startPage,
        isLoading,
        isLoadingMore,
        hasMore,
        loadMore,
        error,
    };
}
