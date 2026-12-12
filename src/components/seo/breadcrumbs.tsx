import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export type BreadcrumbItem = {
    name: string;
    // Ruta relativa (/producto/globos); el ultimo elemento (pagina actual) va sin enlace
    href?: string;
};

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

// Migas de pan visibles + JSON-LD BreadcrumbList (Google puede mostrarlas en el resultado de busqueda).
// Sin NEXT_PUBLIC_SITE_URL no se emite el JSON-LD (necesita URLs absolutas), pero las migas se muestran.
export default function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
    const data = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: items.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.name,
            ...(item.href && { item: `${siteUrl}${item.href === '/' ? '' : item.href}` }),
        })),
    };

    return (
        <nav aria-label="Migas de pan" className="mb-4">
            {siteUrl && (
                <script
                    type="application/ld+json"
                    // "<" escapado para que ningun valor pueda cerrar el script
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
                />
            )}
            <ol className="flex flex-wrap items-center gap-1 text-sm font-bold text-[#8a3dc1]">
                {items.map((item, index) => (
                    <li key={`${item.name}-${index}`} className="flex items-center gap-1">
                        {index > 0 && <ChevronRight className="h-4 w-4 text-[#c9a9dc]" aria-hidden="true" />}
                        {item.href ? (
                            <Link href={item.href} className="transition-colors hover:text-[#e7467d]">
                                {item.name}
                            </Link>
                        ) : (
                            <span aria-current="page" className="text-[#4b2737]">{item.name}</span>
                        )}
                    </li>
                ))}
            </ol>
        </nav>
    );
}
