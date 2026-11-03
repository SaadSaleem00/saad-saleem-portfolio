import images from "@/lib/images.json";
import type { Shot as ShotT } from "@/lib/content";

type Meta = { w: number; h: number; widths: number[] };
const meta = images as Record<string, Meta>;

const src = (img: string, w: number) => `/work/${img}-${w}.webp`;

/** Small, cropped preview. Click opens the full image in the lightbox. */
export function Shot({ shot, className = "", priority = false }: { shot: ShotT; className?: string; priority?: boolean }) {
  const m = meta[shot.img];
  const ws = [...new Set(m.widths)].sort((a, b) => a - b);
  const full = src(shot.img, ws[ws.length - 1]);
  const thumb = src(shot.img, ws.find((w) => w >= 640) ?? ws[ws.length - 1]);
  const mid = ws.find((w) => w >= 900);
  return (
    <figure className={`shot ${className}`}>
      <a href={full} data-full={full} data-caption={shot.caption ?? shot.alt} aria-label={`Enlarge: ${shot.alt}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumb}
          srcSet={mid ? `${thumb} 640w, ${src(shot.img, mid)} ${mid}w` : undefined}
          sizes={mid ? "(max-width: 900px) 100vw, 800px" : undefined}
          alt={shot.alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
        />
        <span className="shot__zoom" aria-hidden>
          <svg viewBox="0 0 16 16"><path d="M7 2a5 5 0 1 0 3 9l3 3 1-1-3-3a5 5 0 0 0-4-8Zm0 2v2h2v1H7v2H6V7H4V6h2V4h1Z" fill="currentColor" /></svg>
        </span>
      </a>
      {shot.caption && <figcaption>{shot.caption}</figcaption>}
    </figure>
  );
}

/** Lightbox: one native <dialog> + ~15 lines of inline JS. Works with no framework. */
export function Lightbox() {
  const js = `(()=>{const d=document.getElementById('lb'),i=d.querySelector('img'),c=d.querySelector('p');
document.addEventListener('click',e=>{const a=e.target.closest('a[data-full]');if(!a)return;e.preventDefault();
i.src=a.dataset.full;i.alt=a.dataset.caption||'';c.textContent=a.dataset.caption||'';d.showModal();d.querySelector('.lb__body').scrollTop=0;});
d.addEventListener('click',e=>{if(e.target===d||e.target.closest('.lb__close'))d.close();});
d.addEventListener('close',()=>{i.removeAttribute('src');});})();`;
  return (
    <>
      <dialog id="lb" className="lb" aria-label="Image preview">
        <button className="lb__close" aria-label="Close">×</button>
        <div className="lb__body">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="" />
        </div>
        <p />
      </dialog>
      <script id="lightbox-js" dangerouslySetInnerHTML={{ __html: js }} />
    </>
  );
}
