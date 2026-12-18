import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import './banner.css';
import { categoryPath } from "@/lib/categories/service";

export default function ProductBannerComponent() { //Filter Products from type of category 
    const products = [
        { name: "Globos", filter: "Globos", image: "/products/product-category/decoracion3.jpg" },
        { name: "Velas", filter: "Velas", image: "/products/product-category/velas.jpg" },
        { name: "Piñatas", filter: "Piñatas", image: "/products/product-category/pinata_pony.jpg" },
        { name: "Afiches", filter: "Afiches", image: "/products/product-category/afiche2.jpg" },
        { name: "Hora Loca", filter: "Hora Loca", image: "/products/product-category/hora_loca.jpg" },
        { name: "Decoración", filter: "Decoración", image: "/products/product-category/decoracion2.jpg" },
    ];

    return (
        <div className="custom-container flex justify-center flex-wrap">
            <div>
                {/* Left Items select */}
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {products.map((product) => (
                        <Link key={product.filter} href={categoryPath(product.filter)}>
                            <motion.div
                                whileHover={{ scale: 1.05, y: -4 }}
                                className="relative flex flex-col items-center justify-center gap-6 p-6 border border-transparent cursor-pointer h-64"
                            >
                                <Image
                                    src={product.image}
                                    alt=""
                                    fill
                                    sizes="(min-width: 64rem) 16vw, (min-width: 48rem) 24vw, 46vw"
                                    className="rounded-2xl object-cover"
                                />
                                <div className="absolute inset-0 bg-black/40 rounded-2xl"></div>
                                <span className="font-semibold z-1 text-shadow-lg md:text-subtitles text-[1.3rem] font-title text-white uppercase">{product.name}</span>
                            </motion.div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    )
}
