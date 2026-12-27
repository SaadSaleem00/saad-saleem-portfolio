import type { Metadata } from "next";
import { Still, Shot } from "@/components/Picture";
import { me, projects } from "@/lib/content";

type Props = { params: Promise<{ id: string }> };

const withPage = projects.filter((p) => p.photos.length);

export const dynamicParams = false;
export const generateStaticParams = () => withPage.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const p = withPage.find((k) => k.id === id)!;
  const title = `${p.name}, by ${me.name}`;
  const description = `${p.lead} ${p.about}`;
  return {
    title,
    description,
    openGraph: { title, description, url: `/work/${id}/`, images: [{ url: `/work/${p.photos[0].src}-1440.webp`, width: 1440, height: 900, alt: p.photos[0].alt }] },
  };
}

export default async function Work({ params }: Props) {
  const { id } = await params;
  const at = withPage.findIndex((k) => k.id === id);
  const p = withPage[at];
  const next = withPage[(at + 1) % withPage.length];
  return (
    <div className="work">
      <header className="work__top">
        <a className="plate plate--on" href={`/#${id}`}>
          Back to the lane
        </a>
        <Still name={id} eager />
      </header>
      <main className="work__page">
        <h1>{p.name}</h1>
        <p className="work__lead">{p.lead}</p>
        <p className="board__when">{p.when}</p>
        <div className="work__text">
          <div>
            <p>{p.about}</p>
            <h2>What I did</h2>
            <ul className="did">
              {p.did.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>
          <div>
            {p.solved && (
              <>
                <h2>{p.solved.title}</h2>
                <p>{p.solved.text}</p>
              </>
            )}
            <h2>Made with</h2>
            <p>{p.tools}.</p>
            {p.note && <p className="board__note">{p.note}</p>}
            <div className="board__links">
              {p.live && (
                <a className="enamel enamel--brick" href={p.live}>
                  Visit site
                </a>
              )}
              {p.code && (
                <a className="enamel" href={p.code}>
                  See the code
                </a>
              )}
            </div>
          </div>
        </div>
        <div className="photos">
          {p.photos.map((photo, i) => (
            <figure key={photo.src} className={i === 0 ? "photos__first" : undefined}>
              <Shot photo={photo} sizes={i === 0 ? "(min-width: 1100px) 1040px, 92vw" : "(min-width: 760px) 510px, 92vw"} />
              <figcaption>{photo.caption}</figcaption>
            </figure>
          ))}
        </div>
        <nav className="work__next" aria-label="More">
          <a className="enamel enamel--marigold" href={`/work/${next.id}/`}>
            Next shop: {next.name}
          </a>
          <a className="enamel" href={me.cv} download>
            Download CV
          </a>
          <a className="enamel" href="/#contact">
            Contact
          </a>
        </nav>
      </main>
    </div>
  );
}
