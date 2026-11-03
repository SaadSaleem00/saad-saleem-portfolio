import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource/ibm-plex-mono/400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Saad Saleem | Shopify Developer",
  description:
    "Shopify developer building custom Liquid storefronts, B2B tier pricing and metafield-driven stores. Available for remote, on-site and freelance work.",
  openGraph: {
    title: "Saad Saleem | Shopify Developer",
    description: "Custom Liquid storefronts, B2B tier pricing and metafield-driven Shopify stores.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#FBFBF9",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
