// All site copy lives here — edit this file to update the portfolio.

export const profile = {
  name: "Saad Saleem",
  role: "Shopify Developer",
  availability: "Available for remote, on-site & freelance work",
  email: "saadsaleem835@gmail.com",
  linkedin: "https://www.linkedin.com/in/saad-saleem-2071392a3/",
  cv: "/Saad-Saleem-CV.pdf",
};

export const liveStores: string[] = [
  "beyondledtechnology.com",
  "beyondsolar.net",
  "5secondsbrand.com",
  "nothingbutleds.com",
  "malanelighting.com",
  "arnaluxe.com",
  "swatchix.com",
];

export type Shot = { img: string; alt: string; caption?: string };

export type Project = {
  id: string;
  name: string;
  url: string;
  tag: string;
  role: string;
  lede: string;
  points: string[];
  stack: string[];
  cover: Shot;
  gallery: Shot[];
};

export const stats = [
  { value: "$3,815", label: "largest single order on 5 Seconds Brand" },
  { value: "$5,467", label: "largest single B2B order placed" },
  { value: "7", label: "live Shopify stores worked on" },
  { value: "2+ yrs", label: "building on Shopify" },
];

export const work: Project[] = [
  {
    id: "beyond-led",
    name: "Beyond LED Technology",
    url: "https://beyondledtechnology.com",
    tag: "B2B wholesale · Commercial LED lighting",
    role: "Shopify developer · 2026 · maintained B2B pricing and partner signup, added product specs and weekly deals",
    lede: "A wholesale LED store for contractors, distributors and resellers. I maintained its B2B features, including trade-tier pricing: guests see retail prices, and approved partners log in to see their own.",
    points: [
      "Maintained Tier 1, 2 and 3 pricing: partners see prices and products for their tier, with a “Log in for trade pricing” prompt for everyone else.",
      "Maintained the partner signup page that takes distributors from application to approval.",
      "Product pages with a key-specs table (watts, lumens, CCT, certification, IP rating) built from 20+ metafields.",
      "A weekly “Monday Madness” deal driven by metafields, so the team could run it without touching code.",
    ],
    stack: ["Liquid", "Customer tags", "Metafields", "Custom sections", "JavaScript"],
    cover: { img: "live-led-home", alt: "Beyond LED Technology homepage" },
    gallery: [
      { img: "live-led-prod", alt: "SANTAFE LED wall pack product page with key specifications and trade pricing prompt", caption: "Product page" },
      { img: "live-led-home2", alt: "Why Beyond LED section with stats", caption: "Homepage sections" },
      { img: "live-led-coll", alt: "All products collection with category filters", caption: "Collection page" },
      { img: "led-tiers", alt: "Tier 1, 2, 3 variant options in Shopify admin", caption: "Tier pricing (admin)" },
    ],
  },
  {
    id: "5-seconds",
    name: "5 Seconds Brand",
    url: "https://5secondsbrand.com",
    tag: "E-commerce · Industrial supply & compostables",
    role: "Rebuilt from a blank Horizon theme · 2026 · homepage to checkout",
    lede: "A store with 104 products, from pallet jacks and stretch wrap to compostable plates and cups. I rebuilt it from a blank Horizon theme, from the homepage to checkout.",
    points: [
      "Wrote the tier pricing and customer signup myself.",
      "Homepage hero and promo sections built so the team can launch seasonal campaigns and local-pickup offers from the theme editor.",
      "Two product lines, Industrial Supply and Compostable Foodservice, each with its own menu, lineup and category sections.",
      "Product cards and pages show specs (capacity, fork size, thickness) as icons pulled from metafields.",
      "Product pages with pack-size options, spec sheet and warranty buttons, and local pickup.",
    ],
    stack: ["Liquid", "Online Store 2.0", "Section schema", "Metafields", "Metaobjects", "Tier pricing", "JavaScript"],
    cover: { img: "live-5s-home", alt: "5 Seconds Brand homepage with Halloween deals hero" },
    gallery: [
      { img: "live-5s-home2", alt: "Industrial and compostable product lineups", caption: "Product lineups" },
      { img: "5s-categories", alt: "Shop by category section", caption: "Shop by category" },
      { img: "live-5s-coll", alt: "All products collection page with filters", caption: "Collection + filters" },
      { img: "live-5s-prod", alt: "Arrow manual pallet jack product page", caption: "Product page" },
    ],
  },
  {
    id: "swatchix",
    name: "Swatchix",
    url: "https://swatchix.com",
    tag: "DTC apparel · 267 products · 20 collections",
    role: "Built from scratch on Horizon · Family brand · 2025",
    lede: "A fashion store for a women-owned apparel brand selling sarcastic, office-themed tees, sweatshirts, hoodies, hats and pants for corporate women who own cats.",
    points: [
      "Editorial homepage: full-width hero, scrolling promo bar, shop-by-category row, featured collections and new arrivals.",
      "Collection pages with availability, price and size filters across 267 products.",
      "Product pages with color swatches, size picker and size guide, plus an estimated delivery date.",
      "Bundle offers (2 items ship free, 3 get 10% off, 4+ get 15% off) shown on the product page and in the announcement bar.",
    ],
    stack: ["Liquid", "Custom sections", "Metafields", "Variants & swatches", "JavaScript"],
    cover: { img: "live-sw-home", alt: "Swatchix homepage hero: Sarcastic Apparel for Women" },
    gallery: [
      { img: "live-sw-home2", alt: "Shop by category and featured collections", caption: "Shop by category" },
      { img: "live-sw-home3", alt: "New arrivals product row", caption: "New arrivals" },
      { img: "live-sw-coll", alt: "Best sellers collection page with filters", caption: "Collection + filters" },
      { img: "live-sw-prod", alt: "Out of Office embroidered sweatshirt product page", caption: "Product page" },
    ],
  },
  {
    id: "beyond-solar",
    name: "Beyond Solar",
    url: "https://beyondsolar.net",
    tag: "B2B · Commercial solar lighting",
    role: "Shopify developer · 2026 · worked on login-gated pricing and homepage sections",
    lede: "A storefront for a solar-lighting manufacturer in Georgia. I worked on its trade features: prices stay behind a login, and new distributors apply through a customer portal.",
    points: [
      "Login-gated pricing: guests see “Login to see prices” and approved customers see their own.",
      "A “Become a Customer” portal for distributors and installers.",
      "Homepage with a product slider, weekly distributor deals, a why-buy section and trust badges.",
      "Detailed product pages for solar flood, street and bollard lights.",
    ],
    stack: ["Liquid", "Customer accounts", "Custom sections", "Metafields"],
    cover: { img: "live-sol-home", alt: "Beyond Solar homepage" },
    gallery: [
      { img: "live-sol-home2", alt: "Why buy from Beyond Solar section", caption: "Homepage sections" },
      { img: "live-sol-coll", alt: "Solar bollard lights collection with login to see prices", caption: "Login-gated prices" },
      { img: "live-sol-prod", alt: "SUNFORCE 50W solar flood light product page", caption: "Product page" },
      { img: "solar-portal", alt: "Become a Customer portal", caption: "Customer portal" },
    ],
  },
];

export const sales: Shot[] = [
  { img: "rev-led-orders", alt: "Beyond LED Technology orders list with customer names blurred", caption: "Beyond LED Technology: B2B orders up to $5,467 (customer names hidden)" },
  { img: "rev-5s-orders", alt: "5 Seconds Brand orders list with customer names blurred", caption: "5 Seconds Brand: orders up to $3,815 on the store I rebuilt (customer names hidden)" },
];

export const alsoShipped = [
  { name: "Nothing But LEDs", what: "LED lighting store", where: "Feature development", year: "2026", url: "https://nothingbutleds.com" },
  { name: "Malane Lighting", what: "Chandeliers & lighting (3 regional stores)", where: "Freelance", year: "2024 to 2025", url: "https://malanelighting.com" },
  { name: "Arna Luxe", what: "Leather jacket and coat brand, 793 products in 24 collections", where: "Freelance", year: "2025", url: "https://arnaluxe.com" },
];

export const capabilities = [
  {
    title: "Shopify",
    items: ["Liquid", "Online Store 2.0", "Theme development", "JSON templates", "Custom sections & schema", "Metafields", "Metaobjects", "B2B & tier pricing", "Customer accounts", "Shopify CLI", "Shopify apps", "PageFly", "EComposer", "Product and inventory management", "SKU management", "Payment gateway setup"],
  },
  {
    title: "Languages",
    items: ["JavaScript (ES6+, DOM, Fetch API, async/await)", "HTML5", "CSS3", "PHP", "Java", "SQL"],
  },
  {
    title: "Frameworks & libraries",
    items: ["React.js", "Next.js", "Node.js", "jQuery", "Bootstrap", "Tailwind CSS", "SCSS"],
  },
  {
    title: "Databases & APIs",
    items: ["MySQL", "phpMyAdmin", "REST APIs", "JSON"],
  },
  {
    title: "Hosting & DevOps",
    items: ["cPanel", "HostGator", "Domains & DNS", "SSL", "Git", "GitHub"],
  },
  {
    title: "Performance & QA",
    items: ["Page speed optimization", "Core Web Vitals", "WebP & lazy loading", "PageSpeed Insights", "GTmetrix", "Responsive design", "Cross-browser testing", "Debugging"],
  },
];

export const experience = [
  {
    when: "Feb 2026 to Sep 2026",
    role: "Shopify Developer",
    org: "Horizon Tech",
    where: "Karachi, onsite, full time",
    points: [
      "Developed and managed 6 stores and websites: B2B stores, e-commerce stores and service sites across LED lighting, solar, pallet jacks, platform carts and ceiling tiles.",
      "Was the only developer in the company for a while, so pricing, order and theme problems on every store came to me.",
      "Built custom templates and pages in Liquid on Horizon and Dawn.",
      "Rebuilt 5 Seconds Brand from a blank Horizon theme, from the homepage to checkout.",
      "Wrote the tier pricing and customer signup for 5 Seconds Brand, and maintained tier pricing on Beyond LED.",
      "Created custom sections with schema settings, and set up metafields and metaobjects so content is data-driven.",
      "Improved page speed with CSS and JS clean-up, WebP images and lazy loading, and checked results in PageSpeed Insights and GTmetrix.",
    ],
  },
  {
    when: "Sep 2024 to Dec 2025",
    role: "Shopify Developer",
    org: "Malane Lighting",
    where: "Freelance · remote",
    points: [
      "Designed, developed and managed 3 regional Shopify stores for one chandelier and lighting brand.",
      "Customized themes with Liquid: custom sections, theme logic changes and third-party app integrations.",
      "Handled domain setup, DNS, SKU management, inventory reconciliation and payment gateways.",
      "Ran cross-device testing and performance debugging on mobile and desktop.",
    ],
  },
];

export const education = [
  {
    when: "2024 to 2027 (expected)",
    degree: "BS Software Engineering",
    org: "University of Karachi",
  },
  {
    when: "2021 to 2023",
    degree: "Intermediate (HSSC), Computer Science",
    org: "Government Adamjee Science College",
  },
];
