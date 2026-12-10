import { fetchJson } from '@/lib/api/http';

export type CatalogCategory = {
    id: number;
    name: string;
};

// Slug de la categoria para /producto/<slug>: minusculas, sin acentos ni ñ y con guiones
// ('Piñatas' -> 'pinatas', 'Hora Loca' -> 'hora-loca', 'Decoración' -> 'decoracion')
export function categorySlug(name: string): string {
    return name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

// Enlace a la pagina de la categoria (/producto/<slug>); usar el nombre tal como esta en la base de datos
export function categoryPath(name: string): string {
    return `/producto/${categorySlug(name)}`;
}

async function requestCategories(init?: RequestInit): Promise<CatalogCategory[]> {
    if (!process.env.NEXT_PUBLIC_MAIN_API || !process.env.NEXT_PUBLIC_GET_CATEGORIES) {
        throw new Error('Api route not available');
    }

    const endpoint = [process.env.NEXT_PUBLIC_MAIN_API, process.env.NEXT_PUBLIC_GET_CATEGORIES].join('/');
    const response = await fetchJson<(CatalogCategory & { active?: boolean })[]>(endpoint, init);

    return response
        .filter((category) => category.active !== false)
        .map(({ id, name }) => ({ id, name }));
}

// GET /category; si falla se devuelve [] porque el filtro no debe bloquear el catalogo
export async function getCategories(): Promise<CatalogCategory[]> {
    try {
        return await requestCategories();
    } catch (error) {
        console.error('Unable to fetch categories from API.', error);
        return [];
    }
}

// Uso en el servidor (paginas de categoria, metadata y sitemap): queda en la cache de datos de Next y
// lanza el error si el API falla, para no responder 404 a una categoria que si existe.
export function getCategoriesForServer(revalidate = 300): Promise<CatalogCategory[]> {
    return requestCategories({ cache: 'force-cache', next: { revalidate } });
}

// Categoria activa cuyo slug coincide; null si no existe
export async function getCategoryBySlug(slug: string): Promise<CatalogCategory | null> {
    const categories = await getCategoriesForServer();
    return categories.find((category) => categorySlug(category.name) === slug) ?? null;
}
