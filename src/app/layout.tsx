import type { Metadata } from "next";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next"; 
import BusinessJsonLd from "@/components/seo/business-json-ld";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: {
    default: "FestyPOP | Piñatería y artículos para fiestas en Caracas",
    template: "%s | FestyPOP",
  },
  description: "Catálogo de globos, piñatas, afiches y decoración para fiestas en La Hoyada, centro de Caracas. Pedidos personalizados, cotizaciones por WhatsApp y temáticas para cada celebración.",
  keywords: [
    "piñatería en Caracas",
    "piñatería en hoyada",
    "globos para fiestas",
    "piñatas personalizadas",
    "decoración de fiestas",
    "artículos para fiestas",
    "FestyPOP",
  ],
  alternates: {
    canonical: siteUrl ? "/" : undefined,
  },
  openGraph: {
    title: "FestyPOP | Piñatería y artículos para fiestas en Caracas",
    description: "Explora el catálogo de globos, piñatas, afiches y decoración para celebraciones especiales.",
    type: "website",
    locale: "es_VE",
    siteName: "FestyPOP",
  },
  twitter: {
    card: "summary_large_image",
    title: "FestyPOP | Piñatería y artículos para fiestas en Caracas",
    description: "Catálogo de productos para fiestas con pedidos personalizados y atención por WhatsApp.",
  },
  category: "shopping",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  icons: {
    icon: '/favicon.ico',
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <link rel="preload" href="/fonts/mannin.black.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/mannin.regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-WNDQQSDX" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
            `,
          }}
        />
      </head>
      <body>
        {children}
        <BusinessJsonLd />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
