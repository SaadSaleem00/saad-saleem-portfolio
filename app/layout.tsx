import type { Metadata, Viewport } from "next";
import "@fontsource-variable/anek-latin/standard.css";
import "./globals.css";

const title = "Saad Saleem, Web Developer";
const description = "I build online shops and web apps with Shopify, WordPress and JavaScript.";

export const metadata: Metadata = {
  metadataBase: new URL("https://saad-saleem-three.vercel.app"),
  title,
  description,
  openGraph: {
    title,
    description,
    url: "/",
    type: "website",
    images: [{ url: "/share.jpg", width: 1200, height: 630, alt: "A blue shop shutter with the name Saad Saleem painted on it" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#1d479c" };

// Picks the list, the 3D lane or still pictures before the first paint
const pick = `(function(){var n=navigator,c=n.connection||{},l=document.documentElement.classList;window.can3d=function(){return !!window.WebGL2RenderingContext&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&!c.saveData&&!(n.deviceMemory<=2)&&!(n.hardwareConcurrency<=2)};var v;try{v=localStorage.getItem("view")}catch(e){}if(v==="list")l.add("list");else if(can3d())l.add("lane")})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: pick }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
