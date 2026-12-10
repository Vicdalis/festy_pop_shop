import { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import ProductDetail from '@/components/products/product-detail';
import ProductJsonLd from '@/components/seo/product-json-ld';
import { getProductById } from '@/lib/products/service';
import { categorySlug, getCategoryBySlug, type CatalogCategory } from '@/lib/categories/service';
import ProductsClient from '../ProductsClient';
import { firstValue, getInitialProducts, toPositiveId } from '../initial-products';

// Un mismo segmento sirve dos paginas (Next no admite [id] y [categoria] como hermanos):
// - /producto/<id numerico>: detalle del producto
// - /producto/<slug de categoria>: catalogo filtrado por esa categoria (ej. /producto/pinatas)
type PageProps = {
    params: Promise<{ slug: string }>;
    searchParams: Promise<{ ocasion?: string | string[] }>;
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

// Categoria del slug; si no existe, 404. Si la URL no usa el slug canonico, redirige (308) a el.
async function resolveCategory(slug: string): Promise<CatalogCategory> {
    const normalized = normalizeSlug(slug);
    const category = normalized ? await getCategoryBySlug(normalized) : null;

    if (!category) notFound();
    if (normalized !== slug) permanentRedirect(`/producto/${normalized}`);

    return category;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;

    if (!isProductId(slug)) {
        return getCategoryMetadata(slug);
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

async function getCategoryMetadata(slug: string): Promise<Metadata> {
    const category = await getCategoryBySlug(normalizeSlug(slug));

    if (!category) {
        return {};
    }

    const path = `/producto/${categorySlug(category.name)}`;
    const title = `${category.name} para fiestas en Caracas`;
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
        return <CategoryPage slug={slug} ocasion={firstValue((await searchParams).ocasion)} />;
    }

    return <ProductPage productId={Number(slug)} />;
}

async function CategoryPage({ slug, ocasion }: { slug: string; ocasion: string }) {
    const category = await resolveCategory(slug);
    const initialProducts = await getInitialProducts(category.id, toPositiveId(ocasion));

    return (
        <ProductsClient
            tipo={String(category.id)}
            ocasion={ocasion}
            initialProducts={initialProducts}
            category={category}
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
            <Link
                href="/producto"
                className="mb-4 inline-flex items-center gap-1 text-sm font-bold text-[#8a3dc1] transition-colors hover:text-[#e7467d]"
            >
                <ChevronLeft className="h-4 w-4" />
                Volver al catálogo
            </Link>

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
