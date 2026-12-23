import type { MetadataRoute } from 'next';
import { getProductsForServer } from '@/lib/products/service';
import { categoryPath, getCategoriesForServer } from '@/lib/categories/service';

// Next regenera el XML al recibir una visita tras cinco minutos de caché.
export const revalidate = 300;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

// Maximo que acepta POST /product por pagina
const PAGE_LIMIT = 50;
// Tope de seguridad para no ciclar si la API devuelve una paginacion inconsistente
const MAX_PAGES = 200;

// Si la API falla, dejamos que Next conserve el último sitemap completo.
async function getAllProductIds(): Promise<number[]> {
    const ids = new Set<number>();

    for (let page = 1; page <= MAX_PAGES; page++) {
        const { products, pagination } = await getProductsForServer({ page, limit: PAGE_LIMIT }, revalidate);
        products.forEach((product) => ids.add(product.id));

        if (!pagination) break;
        if (page >= pagination.totalPages) {
            if (ids.size === pagination.total) return [...ids];
            break;
        }
        if (!products.length) break;
    }

    throw new Error('No se pudo obtener el listado completo de productos para el sitemap.');
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    if (!siteUrl) {
        return [];
    }

    const routes = ['', '/producto', '/contacto', '/pinatas-personalizadas'];

    const staticEntries: MetadataRoute.Sitemap = routes.map((route) => ({
        url: `${siteUrl}${route}`,
        changeFrequency: route === '/producto' ? 'weekly' : 'monthly',
        priority: route === '' ? 1 : 0.8,
    }));

    const productEntries: MetadataRoute.Sitemap = (await getAllProductIds()).map((id) => ({
        url: `${siteUrl}/producto/${id}`,
        changeFrequency: 'weekly',
        priority: 0.6,
    }));

    const categoryEntries: MetadataRoute.Sitemap = (await getCategoriesForServer(revalidate)).map((category) => ({
        url: `${siteUrl}${categoryPath(category.name)}`,
        changeFrequency: 'weekly',
        priority: 0.7,
    }));

    return [...staticEntries, ...categoryEntries, ...productEntries];
}
