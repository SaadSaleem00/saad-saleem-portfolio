import type { Photo } from "@/lib/content";

export function Shot({ photo, sizes, eager }: { photo: Photo; sizes: string; eager?: boolean }) {
  const widths = photo.widths ?? [640, 900, 1440];
  const [w, h] = photo.size ?? [1440, 900];
  return (
    <img
      src={`/work/${photo.src}-900.webp`}
      srcSet={widths.map((k) => `/work/${photo.src}-${k}.webp ${k}w`).join(", ")}
      sizes={sizes}
      width={w}
      height={h}
      loading={eager ? "eager" : "lazy"}
      alt={photo.alt}
    />
  );
}

export function Still({ name, eager }: { name: string; eager?: boolean }) {
  return (
    <picture className="scene">
      <source media="(max-aspect-ratio: 115/100)" srcSet={`/lane/${name}-tall.webp`} width={900} height={1800} />
      <img
        className="still"
        src={`/lane/${name}-wide.webp`}
        width={1760}
        height={1100}
        alt=""
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
      />
    </picture>
  );
}
