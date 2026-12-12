import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductsClient from './ProductsClient';
import {
    firstValue,
    getFilterCategories,
    getInitialProducts,
    isEmptyExtraPage,
    pageTitle,
    toPageNumber,
    toPositiveId,
    withPage,
} from './initial-products';
import { categoryPath, getCategoriesForServer } from '@/lib/categories/service';

const TITLE = 'Catálogo de globos, piñatas y artículos para fiestas';
const DESCRIPTION = 'Explora el catálogo de FestyPOP: globos, piñatas, afiches, cotillones y decoración para cumpleaños, baby showers y todas tus celebraciones en Caracas.';

type PageProps = {
    searchParams: Promise<{ tipo?: string | string[]; ocasion?: string | string[]; pagina?: string | string[] }>;
};

// /producto?tipo=<id> sigue funcionando, pero su canonical es la pagina de la categoria
// (/producto/<slug>) para que Google indexe una sola URL por categoria. Cada ?pagina= es canonica de si misma
// (si apuntara a la pagina 1, Google no indexaria los productos que solo estan en las siguientes).
export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
    const params = await searchParams;
    const page = toPageNumber(firstValue(params.pagina));
    const categoryId = toPositiveId(firstValue(params.tipo));
    let basePath = '/producto';

    if (categoryId !== null) {
        try {
            const category = (await getCategoriesForServer()).find((item) => item.id === categoryId);
            if (category) basePath = categoryPath(category.name);
        } catch {
            // Sin categorias el canonical queda en /producto
        }
    }

    return {
        title: pageTitle(TITLE, page),
        description: DESCRIPTION,
        alternates: { canonical: withPage(basePath, page) },
    };
}

export default async function Page({ searchParams }: PageProps) {
    const params = await searchParams;
    const tipo = firstValue(params.tipo).replace(/\+/g, ' ');
    const ocasion = firstValue(params.ocasion);
    const page = toPageNumber(firstValue(params.pagina));
    const categoryId = toPositiveId(tipo);

    const [initialProducts, categories] = await Promise.all([
        // Un ?tipo= que no es id (nombre antiguo) lo resuelve el cliente
        tipo !== '' && categoryId === null
            ? Promise.resolve(null)
            : getInitialProducts(categoryId, toPositiveId(ocasion), page),
        getFilterCategories(),
    ]);

    if (isEmptyExtraPage(initialProducts)) notFound();

    return (
        <ProductsClient
            tipo={tipo}
            ocasion={ocasion}
            page={initialProducts ? page : 1}
            initialProducts={initialProducts}
            categories={categories}
        />
    );
}
