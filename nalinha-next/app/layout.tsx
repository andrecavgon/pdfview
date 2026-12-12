import type { Metadata, Viewport } from "next";
import "./globals.css";

const SITE = process.env.SITE_URL || "https://example.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "NA LINHA", template: "%s · Na Linha" },
  description: "Na Linha — livros, leitura, literatura e crítica, em Cascais.",
  openGraph: { siteName: "Na Linha", locale: "pt_PT", type: "website" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f6f0df" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt">
      <head>
        <link rel="preload" href="/fonts/marcellus-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/herr-von-muellerhoff-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <svg width="0" height="0" style={{position:"absolute"}} aria-hidden="true"><filter id="afina"><feMorphology operator="erode" radius="0.25" /></filter></svg>
        {children}
      </body>
    </html>
  );
}
