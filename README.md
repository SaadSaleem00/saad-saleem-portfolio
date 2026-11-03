# Saad Saleem | Shopify Developer portfolio

One-page portfolio built with **Next.js (static export)**. No client-side JavaScript framework code is needed
to read the page. It's plain HTML and CSS, with images pre-compressed to WebP.

## Edit the content
Everything you'd want to change (text, projects, skills, experience, links) is in **`lib/content.ts`**.
Screenshots live in `public/work/`. Your CV is `public/Saad-Saleem-CV.pdf` (replace it to update).

## Run locally
```bash
npm install
npm run dev        # http://localhost:3000
```

## Deploy (free) on Vercel
1. Push this folder to a new GitHub repository.
2. Go to vercel.com → "Add New Project" → import the repo → Deploy (no settings needed).
3. Optional: add your own domain in Vercel → Project → Settings → Domains.

`npm run build` writes the finished site to `out/`, which you can also drag-and-drop onto Netlify Drop.

## Refresh screenshots from the live stores
`scripts/capture.js` uses Playwright to screenshot store pages at 1440×900, hiding chat widgets:
```bash
node scripts/capture.js '[["live-sw-home","https://swatchix.com"]]'
```
Then convert the captures to WebP with `scripts/images.py` (Python + Pillow). Edit the paths at the top of the script first.
