import type { Metadata } from 'next';
import ProductsClient from './ProductsClient';
import { firstValue, getInitialProducts, toPositiveId } from './initial-products';
import { categorySlug, getCategoriesForServer } from '@/lib/categories/service';

const BASE_METADATA: Metadata = {
    title: 'Catálogo de globos, piñatas y artículos para fiestas',
    description: 'Explora el catálogo de FestyPOP: globos, piñatas, afiches, cotillones y decoración para cumpleaños, baby showers y todas tus celebraciones en Caracas.',
    alternates: { canonical: '/producto' },
};

type PageProps = {
    searchParams: Promise<{ tipo?: string | string[]; ocasion?: string | string[] }>;
};

// /producto?tipo=<id> sigue funcionando, pero su canonical es la pagina de la categoria
// (/producto/<slug>) para que Google indexe una sola URL por categoria.
export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
    const categoryId = toPositiveId(firstValue((await searchParams).tipo));
    if (categoryId === null) return BASE_METADATA;

    try {
        const category = (await getCategoriesForServer()).find((item) => item.id === categoryId);
        return category
            ? { ...BASE_METADATA, alternates: { canonical: `/producto/${categorySlug(category.name)}` } }
            : BASE_METADATA;
    } catch {
        return BASE_METADATA;
    }
}

export default async function Page({ searchParams }: PageProps) {
    const params = await searchParams;
    const tipo = firstValue(params.tipo).replace(/\+/g, ' ');
    const ocasion = firstValue(params.ocasion);
    const categoryId = toPositiveId(tipo);

    // Un ?tipo= que no es id (nombre antiguo) lo resuelve el cliente
    const initialProducts = tipo !== '' && categoryId === null
        ? null
        : await getInitialProducts(categoryId, toPositiveId(ocasion));

    return <ProductsClient tipo={tipo} ocasion={ocasion} initialProducts={initialProducts} />;
}
