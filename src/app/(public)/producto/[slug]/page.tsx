import { cache } from 'react';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import ProductDetail from '@/components/products/product-detail';
import ProductJsonLd from '@/components/seo/product-json-ld';
import Breadcrumbs from '@/components/seo/breadcrumbs';
import { getProductById } from '@/lib/products/service';
import { categoryPath, categorySlug, getCategoryBySlug, type CatalogCategory } from '@/lib/categories/service';
import ProductsClient from '../ProductsClient';
import {
    firstValue,
    getFilterCategories,
    getInitialProducts,
    isEmptyExtraPage,
    pageTitle,
    toPageNumber,
    toPositiveId,
    withPage,
} from '../initial-products';

// Un mismo segmento sirve dos paginas (Next no admite [id] y [categoria] como hermanos):
// - /producto/<id numerico>: detalle del producto
// - /producto/<slug de categoria>: catalogo filtrado por esa categoria (ej. /producto/pinatas)
type PageProps = {
    params: Promise<{ slug: string }>;
    searchParams: Promise<{ ocasion?: string | string[]; pagina?: string | string[] }>;
};

const getProduct = cache(getProductById);

function isProductId(slug: string) {
    return /^\d+$/.test(slug);
}

// Acepta variantes del slug (/producto/Piñatas, /producto/hora%20loca): las normaliza antes de buscar
function normalizeSlug(slug: string) {
    try {
        return categorySlug(decodeURIComponent(slug));
    } catch {
        return categorySlug(slug);
    }
}

// Categoria del slug; si no existe, 404. Si la URL no usa el slug canonico, redirige (308) a el
// conservando ?ocasion= y ?pagina=.
async function resolveCategory(slug: string, query: string): Promise<CatalogCategory> {
    const normalized = normalizeSlug(slug);
    const category = normalized ? await getCategoryBySlug(normalized) : null;

    if (!category) notFound();
    if (normalized !== slug) permanentRedirect(`/producto/${normalized}${query ? `?${query}` : ''}`);

    return category;
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
    const { slug } = await params;

    if (!isProductId(slug)) {
        return getCategoryMetadata(slug, toPageNumber(firstValue((await searchParams).pagina)));
    }

    const productId = Number(slug);

    if (!Number.isInteger(productId) || productId <= 0) {
        return {};
    }

    const product = await getProduct(productId);

    if (!product) {
        return {};
    }

    const description = product.description.length > 160
        ? `${product.description.slice(0, 157).trim()}…`
        : product.description;

    return {
        title: product.name,
        description,
        alternates: { canonical: `/producto/${product.id}` },
        openGraph: {
            title: product.name,
            description,
            url: `/producto/${product.id}`,
            images: product.main_image ? [{ url: product.main_image, alt: product.name }] : undefined,
        },
        twitter: {
            card: 'summary_large_image',
            title: product.name,
            description,
            images: product.main_image ? [product.main_image] : undefined,
        },
    };
}

async function getCategoryMetadata(slug: string, page: number): Promise<Metadata> {
    const category = await getCategoryBySlug(normalizeSlug(slug));

    if (!category) {
        return {};
    }

    const path = withPage(`/producto/${categorySlug(category.name)}`, page);
    const title = pageTitle(`${category.name} para fiestas en Caracas`, page);
    const description = `Catálogo de ${category.name.toLowerCase()} de FestyPOP para cumpleaños, baby showers y todas tus celebraciones en Caracas. Cotiza tu pedido por WhatsApp.`;

    return {
        title,
        description,
        alternates: { canonical: path },
        openGraph: { title, description, url: path },
        twitter: { card: 'summary_large_image', title, description },
    };
}

export default async function Page({ params, searchParams }: PageProps) {
    const { slug } = await params;

    if (!isProductId(slug)) {
        const query = await searchParams;
        const ocasion = firstValue(query.ocasion);
        const page = toPageNumber(firstValue(query.pagina));
        const forwarded = new URLSearchParams({
            ...(ocasion ? { ocasion } : {}),
            ...(page > 1 ? { pagina: String(page) } : {}),
        }).toString();

        return <CategoryPage slug={slug} ocasion={ocasion} page={page} query={forwarded} />;
    }

    return <ProductPage productId={Number(slug)} />;
}

type CategoryPageProps = { slug: string; ocasion: string; page: number; query: string };

async function CategoryPage({ slug, ocasion, page, query }: CategoryPageProps) {
    const category = await resolveCategory(slug, query);
    const [initialProducts, categories] = await Promise.all([
        getInitialProducts(category.id, toPositiveId(ocasion), page),
        getFilterCategories(),
    ]);

    if (isEmptyExtraPage(initialProducts)) notFound();

    return (
        <ProductsClient
            tipo={String(category.id)}
            ocasion={ocasion}
            page={initialProducts ? page : 1}
            initialProducts={initialProducts}
            category={category}
            categories={categories}
        />
    );
}

async function ProductPage({ productId }: { productId: number }) {
    if (!Number.isInteger(productId) || productId <= 0) {
        notFound();
    }

    const product = await getProduct(productId);

    if (!product) {
        notFound();
    }

    const category = product.category?.name ?? 'Sin categoria';
    const characterName = product.character?.name;
    const hasGeneralCharacter = characterName === 'General';
    const primaryCharacter = characterName ?? 'Destacado';

    return (
        <section className="container-custom mx-auto max-w-7xl px-4 py-8 md:px-5 md:py-12">
            <ProductJsonLd product={product} />
            {/* Inicio > Catalogo > Categoria > Producto: enlaza el producto con su pagina de categoria */}
            <Breadcrumbs
                items={[
                    { name: 'Inicio', href: '/' },
                    { name: 'Catálogo', href: '/producto' },
                    ...(product.category ? [{ name: product.category.name, href: categoryPath(product.category.name) }] : []),
                    { name: product.name },
                ]}
            />

            <div className="flex w-full flex-col overflow-hidden rounded-[28px] bg-white shadow-[0_18px_45px_rgba(38,16,51,0.10)] md:h-[80vh] md:max-h-[860px]">
                <ProductDetail
                    product={{
                        id: product.id,
                        name: product.name,
                        description: product.description,
                        image: product.main_image,
                        images: product.images ?? [product.main_image],
                        category,
                        character: hasGeneralCharacter ? undefined : primaryCharacter,
                        colors: product.colors,
                        isPersonalized: product.is_personalized,
                        occasions: product.occasions?.map((occasion) => occasion.name) ?? [],
                        price: product.price,
                    }}
                    badge={hasGeneralCharacter ? category : primaryCharacter}
                    badgeColor={hasGeneralCharacter ? '#8a3dc1' : '#e7467d'}
                    headingLevel="h1"
                />
            </div>
        </section>
    );
}
