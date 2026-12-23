import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SmoothScrollLink from "@/components/ui/smooth-scroll-link";
import { ArrowDown, ArrowRight, Check, ChevronDown, MapPin, Sparkles, Star } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import ProductCard from "@/components/products/product-card";
import PetBanner from "@/components/banners/pet-banner";
import PaintDropSeparator from "@/components/ui/separators.tsx/paint-drop-separator";
import Subtitle from "@/components/ui/subtitle";
import Title from "@/components/ui/title";
import { CONTACT } from "@/config/site";
import { categoryPath, categorySlug, getCategoryBySlug } from "@/lib/categories/service";
import { getProductsForServer } from "@/lib/products/service";

const title = "Piñatas personalizadas en Caracas";
const description = "Elige una piñata de figura, de número o cuadrada. Envíanos tu idea por WhatsApp para cotizar y retira tu pedido en La Hoyada, Caracas.";
const unicorn = "/products/product-category/pinata_pony.jpg";
const number = "/products/pinatas/pinata_numero.jpeg";

export const metadata: Metadata = {
    title,
    description,
    alternates: { canonical: "/pinatas-personalizadas" },
    openGraph: { title, description, images: [unicorn], locale: "es_VE", siteName: "FestyPOP" },
    twitter: { card: "summary_large_image", title, description, images: [unicorn] },
};

const styles = [
    {
        name: "Piñatas de figura", detail: "de figura",
        image: "/products/pinatas/pinata_dinosaurio.jpeg", alt: "Piñata de dinosaurio verde",
        description: "Dale forma a su personaje o animal favorito, desde las orejas hasta la cola.",
        background: "from-[#a379ff] to-[#8145e3]", accent: "from-[#8145e3] to-main-purple",
        position: "inset-x-[13%] aspect-[20/21]",
        button: "bg-[#7533c6] text-white",
    },
    {
        name: "Piñatas de número", detail: "de número",
        image: number, alt: "Piñata del número 3 con Bluey",
        description: "Combina la edad que celebra con los colores, personajes de su fiesta y hasta el nombre.",
        background: "from-[#ff85d3] to-[#ff52ae]", accent: "from-[#ff52ae] to-[#de156b]",
        position: "inset-x-[16%] aspect-[5/6]",
        button: "bg-[#ca1762] text-white",
    },
    {
        name: "Piñatas cuadradas", detail: "cuadrada",
        image: "/products/pinatas/pinata_tambor.jpeg", alt: "Piñata cuadrada de Spider-Man",
        description: "Elige uno de los afiches disponibles y creamos tu piñata o elige una de las piñatas ya existentes.",
        background: "from-[#ffe642] to-[#ffcb15]", accent: "from-[#ffcf13] to-[#ffa50a]",
        position: "inset-x-[17%] aspect-[4/5]",
        button: "bg-[#ffcf13] text-[#261033]",
    },
];

const categoryName = "Piñatas";
export const revalidate = 300;

async function getLatestIdeas() {
    try {
        const category = await getCategoryBySlug(categorySlug(categoryName));
        if (!category) return [];

        // La API ordena por ID y solo admite personalized en POST /product.
        const { products } = await getProductsForServer({
            category: category.id,
            personalized: true,
            sortAsc: false,
            page: 1,
            limit: 4,
        }, revalidate);
        return products;
    } catch (error) {
        console.error("No se pudieron cargar las piñatas personalizadas.", error);
        return null;
    }
}

const steps = [
    ["Envíanos tu idea", "Cuéntanos qué personaje, número o tema quieres y para qué fecha. Si tienes una foto de referencia, ¡compártela!"],
    ["Confirma tu pedido", "Acordamos el diseño, el precio y la fecha de entrega. Reserva tu piñata con un anticipo del 50 %."],
    ["Retira tu piñata", "Pasa por nuestra tienda en La Hoyada, Caracas, en la fecha acordada."],
];

const questions = [
    ["¿Con cuánta anticipación debo pedirla?", "Haz tu pedido con al menos 7 días de anticipación. Según el tamaño y la figura, podemos necesitar más tiempo."],
    ["¿Pueden hacer un diseño que no aparece aquí?", "Sí. Envíanos una foto o describe tu idea y los colores que te gustan. Te confirmaremos el precio según el tamaño y la complejidad del diseño."],
    ["¿Hacen entregas a domicilio?", "No, no hacemos entregas a domicilio de piñatas. Solo puedes retirarlas en nuestra tienda de La Hoyada, Caracas."],
];

function quoteLink(detail = "") {
    const url = new URL(CONTACT.PHONE_LINK);
    url.searchParams.set("text", `¡Hola, FestyPOP! Quiero cotizar una piñata personalizada${detail}. ¿Qué opciones y fechas tienen disponibles?`);
    return url.href;
}

function PinataQuoteTips() {
    return (
        <ul className="space-y-3 pb-3 text-sm text-main-purple md:text-base">
            {[
                "Elige tus colores favoritos",
                "Consulta tamaños y disponibilidad",
                "Comparte la fecha de tu fiesta",
            ].map((tip) => (
                <li key={tip} className="flex items-center gap-3">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#fff1bf]">
                        <Check aria-hidden size={15} strokeWidth={3} />
                    </span>
                    {tip}
                </li>
            ))}
        </ul>
    );
}

function QuoteButton() {
    return (
        <a href={quoteLink()} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-hero-accent px-6 py-3.5 font-bold text-[#261033] shadow-[0_8px_30px_rgba(238,202,33,0.3)] transition hover:-translate-y-1 hover:bg-white">
            <FaWhatsapp size={23} aria-hidden /> Cotizar por WhatsApp
        </a>
    );
}

export default async function PinatasPersonalizadasPage() {
    const ideas = await getLatestIdeas();
    return (
        <div className="bg-white text-[#3B2830]">
            <section className="overflow-hidden bg-main-purple bg-[radial-gradient(ellipse_at_bottom_left,rgba(255,91,143,0.35),transparent_60%),radial-gradient(ellipse_at_right,rgba(138,61,193,0.7),transparent_60%)] text-white">
                <div className="container-custom mx-auto grid max-w-7xl items-center gap-8 pt-10 lg:grid-cols-2 lg:pt-16">
                    <div className="text-center lg:text-left">
                        <a href={CONTACT.ADDRESS_LINK} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-bold text-hero-accent hover:underline">
                            <MapPin size={18} /> La Hoyada, Caracas
                        </a>
                        <h1 className="mt-4 text-[clamp(2rem,10vw,4.5rem)] font-black leading-none lg:text-[min(5.1vw,4.5rem)]">
                            Piñatas <br /><span className="text-hero-accent">personalizadas</span><br /> en Caracas
                        </h1>
                        <p className="mx-auto mt-5 max-w-lg text-lg text-white/90 lg:mx-0">
                            Elige el personaje, el número y los colores de tu fiesta. Envíanos tu idea y te cotizamos la piñata por WhatsApp.
                        </p>
                        <div className="mt-7 flex flex-wrap items-center justify-center gap-5 lg:justify-start">
                            <QuoteButton />
                            <SmoothScrollLink href="#ideas" className="inline-flex items-center gap-2 font-bold hover:text-hero-accent">
                                Ver ideas <ArrowDown size={18} />
                            </SmoothScrollLink>
                        </div>
                    </div>
                    <div className="relative mx-auto aspect-square w-[92%] max-w-[470px]">
                        <Image src={unicorn} alt="Piñata de unicornio con crin de colores" fill preload sizes="(min-width: 1024px) 470px, 90vw"
                            className="rotate-3 rounded-3xl border-4 border-white object-cover shadow-2xl" />
                        <Sparkles aria-hidden className="absolute -top-3 left-1 size-12 text-hero-accent lg:size-16" />
                        <Star aria-hidden className="absolute -bottom-3 right-4 size-12 rotate-12 fill-hero-accent text-hero-accent" />
                    </div>
                </div>
                <PaintDropSeparator color="var(--color-light-cream)" />
            </section>

            <section className="bg-light-cream pb-16">
                <div className="container-custom mx-auto max-w-6xl text-center">
                    <Subtitle title="A tu gusto" color="main-purple" />
                    <Title as="h2" mainTitle="Encuentra tu estilo" subtitle="Elige tu forma preferida de acuerdo a tu motivo." />
                    <div className="grid gap-8 md:grid-cols-3 md:gap-5 lg:gap-8">
                        {styles.map(({ name, detail, image, alt, description, background, accent, position, button }) => (
                            <a key={name} href={quoteLink(` ${detail}`)} target="_blank" rel="noreferrer"
                                className="group mx-auto flex w-full max-w-sm flex-col overflow-hidden rounded-[32px] bg-white pb-7 shadow-lg transition hover:-translate-y-1 hover:shadow-xl">
                                <div className="relative aspect-[10/9]">
                                    <div className={`absolute inset-x-0 top-0 h-3/4 bg-linear-to-b ${background}`} />
                                    <div className={`absolute inset-x-[12%] top-0 h-[92%] rounded-b-full bg-linear-to-b ${accent}`} />
                                    <div className={`absolute ${position} bottom-0 overflow-hidden rounded-[24px] border-4 border-white shadow-lg transition-transform group-hover:scale-[1.03]`}>
                                        <Image src={image} alt={alt} fill sizes="(min-width: 1152px) 238px, (min-width: 768px) 22vw, 65vw" className="object-cover" />
                                    </div>
                                </div>
                                <h3 className="mt-6 text-xl font-bold text-[#261033] lg:text-2xl">{name}</h3>
                                <p className="mx-auto mb-6 mt-2 max-w-xs px-5 leading-6 text-[#6F5B65]">{description}</p>
                                <span className={`mt-auto inline-flex items-center gap-2 self-center rounded-full px-6 py-2.5 font-bold transition group-hover:brightness-95 ${button}`}>
                                    <FaWhatsapp aria-hidden size={19} /> Cotizar
                                </span>
                            </a>
                        ))}
                    </div>
                </div>
            </section>

            <section className="container-custom mx-auto max-w-6xl py-14">
                <h2 className="text-center text-4xl font-bold text-main-purple md:text-5xl">¿Cómo hacer tu pedido?</h2>
                <ol className="mt-9 grid gap-8 md:grid-cols-3">
                    {steps.map(([heading, text], index) => (
                        <li key={heading} className="flex items-start gap-4">
                            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-hero-accent text-xl font-bold">{index + 1}</span>
                            <div>
                                <h3 className="mb-2 text-xl font-bold text-main-purple">{heading}</h3>
                                <p className="leading-6">{text}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </section>

            <section id="ideas" className="scroll-mt-28 bg-light-cream">
                <div className="container-custom mx-auto max-w-7xl py-16 text-center md:py-20">
                    <span className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.16em] text-main-purple before:h-0.5 before:w-5 before:rounded-full before:bg-hero-accent after:h-0.5 after:w-5 after:rounded-full after:bg-hero-accent">Inspírate</span>
                    <Title as="h2" mainTitle="Ideas para tu próxima fiesta" subtitle={
                        ideas === null ? "No pudimos cargar las fotos en este momento."
                            : ideas.length ? "Si quieres un modelo parecido inspírate y envíanos el modelo de referencia."
                            : "Envíanos tu idea por WhatsApp para cotizar un diseño personalizado."
                    } />
                    <div className="grid grid-cols-2 gap-2 text-left md:gap-5 lg:grid-cols-4">
                        {ideas?.map((product, index) => {
                            const category = product.category?.name ?? categoryName;
                            const character = product.character?.name === "General" ? undefined : product.character?.name;
                            return (
                                <ProductCard
                                    key={product.id}
                                    index={index}
                                    product={{
                                        id: product.id,
                                        name: product.name,
                                        description: "",
                                        image: product.main_image,
                                        images: product.images ?? [],
                                        category,
                                        character,
                                        colors: [],
                                        occasions: product.occasions?.map(({ name }) => name),
                                        isPersonalized: product.is_personalized,
                                    }}
                                    badge={character ?? category}
                                    badgeColor={character ? "#e7467d" : "#8a3dc1"}
                                    viewHref={categoryPath(category)}
                                    beforeActions={<PinataQuoteTips />}
                                    quoteHref={quoteLink(` como el modelo «${product.name}»`)}
                                    sizes="(min-width: 1280px) 295px, (min-width: 1024px) 23vw, 46vw"
                                />
                            );
                        })}
                    </div>
                    <Link href={categoryPath(categoryName)} className="mt-8 inline-flex items-center gap-2 rounded-full border-2 border-main-purple px-7 py-3 font-bold text-main-purple transition-colors hover:bg-main-purple hover:text-white">
                        Ver más piñatas <ArrowRight size={18} />
                    </Link>
                </div>
            </section>

            <PetBanner
                title="¿Ya tienes una idea?"
                description="Mándanos una foto de referencia y la fecha de tu fiesta."
                href={quoteLink()}
                action={<><FaWhatsapp className="mr-2" size={22} aria-hidden /> Cotizar por WhatsApp</>}
            />

            <section className="container-custom mx-auto grid max-w-6xl gap-8 py-20 md:grid-cols-[1fr_2fr] md:py-24">
                <div>
                    <Subtitle title="Resolvemos tus dudas" color="main-purple" />
                    <h2 className="mt-2 text-4xl font-bold text-light-pink md:text-5xl">Preguntas frecuentes</h2>
                    <p className="mt-4 text-lg text-[#6F5B65]">Todo lo que necesitas saber antes de pedir tu piñata.</p>
                </div>
                <div className="space-y-3">
                    {questions.map(([question, answer]) => (
                        <details key={question} className="group rounded-2xl bg-light-cream px-5">
                            <summary className="flex cursor-pointer items-center justify-between gap-4 py-4 font-bold text-main-purple">
                                {question} <ChevronDown className="shrink-0 transition group-open:rotate-180" />
                            </summary>
                            <p className="pb-5">{answer}</p>
                        </details>
                    ))}
                </div>
            </section>
        </div>
    );
}
