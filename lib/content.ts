export const me = {
  name: "Saad Saleem",
  email: "saadsaleem835@gmail.com",
  linkedin: "https://www.linkedin.com/in/saad-saleem-dev000/",
  github: "https://github.com/SaadSaleem00",
  cv: "/Saad-Saleem-CV.pdf",
};

export interface Photo {
  src: string;
  alt: string;
  caption: string;
  size?: [number, number];
  widths?: number[];
}

export interface Project {
  id: string;
  name: string;
  lead: string;
  when: string;
  about: string;
  did: string[];
  solved?: { title: string; text: string };
  tools: string;
  note?: string;
  live?: string;
  code?: string;
  photos: Photo[];
}

export const projects: Project[] = [
  {
    id: "ostra",
    name: "Ostra",
    lead: "A lamp shop that does not exist.",
    when: "My own project, 2026",
    about:
      "I made this practice shop with WordPress and WooCommerce. The theme and the plugin are my own, with no page builder and no bought theme.",
    did: [
      "6 lamps in 6 colours, with a 3D view of each one.",
      "A 3D room you can walk through, and a lampshade designer.",
      "A slide-out cart, and a test payment that can approve, decline and refund.",
    ],
    solved: {
      title: "What went wrong",
      text: "The 3D scene froze the home page for about 1.7 seconds. Now a still picture shows first, and the 3D starts when nobody is scrolling.",
    },
    tools: "WordPress, WooCommerce, PHP, MariaDB, JavaScript, Three.js, GSAP and AI coding tools",
    note: "The live link is a static copy. The full WordPress version runs on my computer. There are no real customers or payments.",
    live: "https://ostra-lighting-studio.vercel.app",
    code: "https://github.com/SaadSaleem00/ostra-lighting-studio",
    photos: [
      { src: "ostra-home", alt: "Ostra home page: a big red mushroom lamp on dark green, with the words Pull the cord. Stay a while.", caption: "Home page" },
      { src: "ostra-collection", alt: "Six lamps standing in one colourful 3D room", caption: "The room you walk through" },
      { src: "ostra-product", alt: "Product page for a yellow hanging lamp with six colour choices", caption: "Product page" },
      { src: "ostra-studio", alt: "Lampshade designer with sliders for width, height and shape", caption: "Lampshade designer" },
      { src: "ostra-journal", alt: "Journal page with a drawing of two people under a hanging lamp", caption: "Journal" },
    ],
  },
  {
    id: "offcut",
    name: "Offcut",
    lead: "34 quick tools that never upload your files.",
    when: "My own project, 2026",
    about: "PDF, image, text and everyday tools that run inside the browser. You can type what you need in your own words.",
    did: [
      "Merge, split, sign and compress PDFs.",
      "Change photo types, or make a photo an exact size in KB.",
      "QR codes and other small everyday jobs.",
    ],
    solved: {
      title: "The interesting part",
      text: "Your files never leave your device. Once a tool has loaded, it works with the Wi-Fi off.",
    },
    tools: "Astro, React, TypeScript and WebAssembly",
    live: "https://offcut-seven.vercel.app",
    code: "https://github.com/SaadSaleem00/offcut",
    photos: [{ src: "offcut-home", alt: "Offcut home page: a search box and paper cards for each tool on a green cutting mat", caption: "Home page" }],
  },
  {
    id: "confession-board",
    name: "Confession Board",
    lead: "An anonymous wall for things you never said.",
    when: "My own project, still in progress",
    about: "People write a confession on a tiled bathroom wall and leave under a made-up name.",
    did: [
      "Four pens to write with: biro, marker, lipstick and pencil.",
      "Sign-in with Google or GitHub, profiles and categories.",
      "Limits on how often one person can post.",
    ],
    solved: {
      title: "Keeping the wall safe",
      text: "Anyone can write on it, so AI checks each post and works out its mood.",
    },
    tools: "Next.js, React, Tailwind CSS, Supabase (PostgreSQL) and Groq",
    live: "https://confession-board-two.vercel.app",
    code: "https://github.com/SaadSaleem00/confession-board",
    photos: [{ src: "confession-home", alt: "Confession Board home page: a pink tiled wall with a writing box and four pens", caption: "Home page" }],
  },
  {
    id: "5-seconds-brand",
    name: "5 Seconds Brand",
    lead: "I rebuilt this store from an empty theme.",
    when: "Horizon Tech, 2026",
    about: "It sells 104 products in two lines, from pallet jacks and stretch wrap to compostable plates and cups. I rebuilt it from the home page to checkout.",
    did: [
      "Wrote the customer signup and the tier pricing.",
      "Gave each product line its own menu and category sections.",
      "Showed specs such as capacity and fork size as icons on products.",
      "Built product pages with pack sizes, a spec sheet and local pickup.",
    ],
    solved: {
      title: "What it solved",
      text: "The team can start a seasonal sale or change the home page themselves. They do not need a developer for it.",
    },
    tools: "Shopify, Liquid, custom sections, metafields, metaobjects and JavaScript",
    live: "https://5secondsbrand.com",
    photos: [
      { src: "live-5s-home", alt: "5 Seconds Brand home page with a sale banner and a yellow pallet jack", caption: "Home page" },
      { src: "live-5s-home2", alt: "Two product rows, one industrial and one compostable", caption: "Two product lines" },
      { src: "5s-categories", alt: "Shop by category section", caption: "Shop by category", size: [1600, 858], widths: [640, 900, 1600] },
      { src: "live-5s-coll", alt: "All products page with filters", caption: "Collection page" },
      { src: "live-5s-prod", alt: "Product page for a manual pallet jack", caption: "Product page" },
    ],
  },
  {
    id: "beyond-led",
    name: "Beyond LED Technology",
    lead: "Trade buyers log in and see their own price.",
    when: "Horizon Tech, 2026",
    about: "A wholesale LED store for contractors, distributors and resellers. I looked after its trade features and added new ones.",
    did: [
      "Maintained Tier 1, 2 and 3 pricing. Guests see the normal price.",
      "Maintained the partner signup, from application to approval.",
      "Added a weekly deal that the team can run without code.",
    ],
    solved: {
      title: "What it solved",
      text: "LED buyers need exact specs. I built a table that fills itself from more than 20 product fields, such as watts, lumens and IP rating.",
    },
    tools: "Shopify, Liquid, customer tags, metafields, custom sections and JavaScript",
    live: "https://beyondledtechnology.com",
    photos: [
      { src: "live-led-home", alt: "Beyond LED Technology home page", caption: "Home page" },
      { src: "live-led-prod", alt: "LED wall pack product page with a table of specs", caption: "Product page" },
      { src: "live-led-home2", alt: "Home page section about commercial lighting projects", caption: "Home page section" },
      { src: "live-led-coll", alt: "All products page with category filters", caption: "Collection page" },
    ],
  },
  {
    id: "beyond-solar",
    name: "Beyond Solar",
    lead: "Prices stay hidden until a customer logs in.",
    when: "Horizon Tech, 2026",
    about: "A store for commercial solar lights: flood, street and bollard lights.",
    did: [
      "Worked on prices that show only after login.",
      "Worked on the signup portal for distributors and installers.",
      "Built home page sections, with a product slider and weekly deals.",
    ],
    tools: "Shopify, Liquid, customer accounts, custom sections and metafields",
    live: "https://beyondsolar.net",
    photos: [
      { src: "live-sol-home", alt: "Beyond Solar home page", caption: "Home page" },
      { src: "live-sol-coll", alt: "Solar bollard lights with a login prompt in place of prices", caption: "Prices behind login" },
      { src: "solar-portal", alt: "Signup form for new trade customers", caption: "Customer portal", size: [1600, 1133], widths: [640, 900, 1600] },
      { src: "live-sol-home2", alt: "Section that explains why to buy from Beyond Solar", caption: "Home page section" },
      { src: "live-sol-prod", alt: "Product page for a solar flood light", caption: "Product page" },
    ],
  },
  {
    id: "swatchix",
    name: "Swatchix",
    lead: "Funny office clothes for women who own cats.",
    when: "Family brand, 2025",
    about: "I built this clothing store from scratch, with 267 products in 20 collections.",
    did: [
      "Filters for size, price and stock.",
      "Colour swatches, a size guide and a delivery date on each product.",
      "Bundle offers on the product page and in the top bar.",
    ],
    tools: "Shopify, Liquid, custom sections, metafields and JavaScript",
    note: "The store is closed right now, so there is no link. These photos are from when it was open.",
    photos: [
      { src: "live-sw-home", alt: "Swatchix home page with the words Sarcastic Apparel for Women", caption: "Home page" },
      { src: "live-sw-home2", alt: "Shop by category row and featured collections", caption: "Categories" },
      { src: "live-sw-home3", alt: "New arrivals row of sweatshirts", caption: "New arrivals" },
      { src: "live-sw-coll", alt: "Best sellers page with filters", caption: "Collection page" },
      { src: "live-sw-prod", alt: "Product page for an embroidered sweatshirt", caption: "Product page" },
    ],
  },
  {
    id: "arna-luxe",
    name: "Arna Luxe",
    lead: "A leather jacket store, built from scratch.",
    when: "Freelance, 2025",
    about: "I built this store for a leather jacket and coat brand. It now has 793 products in 24 collections.",
    did: ["Built the whole store from scratch on Shopify."],
    tools: "Shopify and Liquid",
    live: "https://arnaluxe.com",
    photos: [{ src: "arna-home", alt: "Arna Luxe home page with two people in leather jackets", caption: "Home page" }],
  },
  {
    id: "malane-lighting",
    name: "Malane Lighting",
    lead: "Three stores for one lighting brand.",
    when: "Freelance, 2024 to 2025",
    about: "I designed, built and ran 3 regional stores for this chandelier and lighting brand, working remotely.",
    did: [
      "Changed themes in Liquid, with custom sections and app connections.",
      "Set up domains, payments, product codes and stock.",
      "Tested on phones and computers, and fixed slow pages.",
    ],
    tools: "Shopify, Liquid and JavaScript",
    live: "https://malanelighting.com",
    photos: [{ src: "malane-home", alt: "Malane Lighting home page with a hanging lamp shaped like a moon", caption: "Home page" }],
  },
  {
    id: "nothing-but-leds",
    name: "Nothing But LEDs",
    lead: "New features for a live LED store.",
    when: "Horizon Tech, 2026",
    about: "The name is honest. It sells LED lights, and I built new features for it while it was open for business.",
    did: ["Built new features for the live store."],
    tools: "Shopify and Liquid",
    live: "https://nothingbutleds.com",
    photos: [{ src: "nbl-home", alt: "Nothing But LEDs home page with rows of LED products", caption: "Home page" }],
  },
  {
    id: "altpick",
    name: "AltPick",
    lead: "Pick a file from a list. No typing.",
    when: "My own project",
    about: "A small Windows tool, written in Rust, that lets you pick a file from a list instead of typing its name.",
    did: [],
    tools: "Rust",
    code: "https://github.com/SaadSaleem00/altpick",
    photos: [],
  },
];

export const jobs = [
  {
    role: "Shopify Developer",
    place: "Horizon Tech",
    when: "Feb 2026 to Sep 2026, full time",
    did: [
      "Looked after 6 live stores and websites.",
      "Was the only developer in the company for part of that time.",
      "Rebuilt 5 Seconds Brand from a blank theme, and wrote its signup and tier pricing.",
      "Made pages load faster with lighter images and cleaner code.",
    ],
  },
  {
    role: "Shopify Developer",
    place: "Malane Lighting",
    when: "Sep 2024 to Dec 2025, freelance and remote",
    did: ["Designed, built and ran 3 regional stores.", "Handled domains, payments and stock as well as the code."],
  },
];

export const skills = [
  ["Shopify", "Liquid, custom themes, metafields, tier pricing"],
  ["WordPress", "WooCommerce, custom themes and plugins, PHP, MySQL"],
  ["Front end", "JavaScript, TypeScript, React, Next.js, Astro, Three.js"],
  ["Back end", "Node.js, Express, PostgreSQL, Supabase, REST APIs"],
];

export const studies = [
  { what: "BS Software Engineering", where: "University of Karachi", when: "2024 to 2027 (expected)" },
  { what: "Intermediate, Computer Science", where: "Government Adamjee Science College", when: "2021 to 2023" },
];
