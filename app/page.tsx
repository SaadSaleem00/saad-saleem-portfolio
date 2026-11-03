import { Shot, Lightbox } from "@/components/Shot";
import { ContactDialog, mailtoUrl } from "@/components/ContactDialog";
import logos from "@/lib/logos.json";
import { profile, liveStores, stats, work, sales, alsoShipped, capabilities, experience, education } from "@/lib/content";

// White logos need inverting to show on a light background
const LIGHT_LOGOS = ["5secondsbrand.com", "malanelighting.com"];
const logoMeta = logos as Record<string, { w: number; h: number }>;
function logoSize(domain: string) {
  const { w, h } = logoMeta[domain];
  const ratio = w / h;
  const width = Math.min(Math.sqrt(ratio) * 62, 150);
  const height = Math.min(width / ratio, 46);
  return { width: Math.round(height * ratio), height: Math.round(height) };
}

const Arrow = () => (
  <svg className="arrow" viewBox="0 0 16 16" aria-hidden>
    <path d="M4 12L12 4M6 4h6v6" fill="none" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

export default function Home() {
  return (
    <>
      <header className="top">
        <div className="wrap top__in">
          <a href="#" className="top__name">
            <span className="top__mark">S</span>
            {profile.name}
          </a>
          <nav className="top__nav" aria-label="Sections">
            <a href="#work">Work</a>
            <a href="#results">Results</a>
            <a href="#skills">Skills</a>
            <a href="#experience">Experience</a>
          </nav>
          <a className="btn btn--sm" href={mailtoUrl} data-contact>
            Contact
          </a>
        </div>
      </header>

      <main>
        {/* Intro */}
        <div className="band band--hero">
        <section className="wrap hero">
          <div className="hero__text">
            <p className="pill">
              <i aria-hidden /> {profile.availability}
            </p>
            <h1>
              Shopify developer building <span>custom B2B &amp; DTC stores</span> in Liquid.
            </h1>
            <p className="hero__lede">
              I build Shopify storefronts and features for lighting, solar, warehouse-equipment and apparel brands. My work
              includes custom sections, metafield-driven product pages, and tier-based B2B pricing. Based in Karachi, Pakistan.
            </p>
            <div className="hero__cta">
              <a className="btn" href={mailtoUrl} data-contact>
                Email me
              </a>
              <a className="btn btn--ghost" href={profile.cv} download>
                Download CV
              </a>
            </div>
          </div>

          <dl className="stats">
            {stats.map((s) => (
              <div key={s.label}>
                <dt>{s.value}</dt>
                <dd>{s.label}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="wrap stores" aria-label="Stores I've worked on">
          <span className="label">Stores I&apos;ve worked on</span>
          <ul>
            {liveStores.map((d) => {
              const sz = logoSize(d);
              return (
                <li key={d}>
                  <a href={`https://${d}`} target="_blank" rel="noreferrer" title={d}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/logos/${d}.png`}
                      alt={d}
                      width={sz.width}
                      height={sz.height}
                      className={LIGHT_LOGOS.includes(d) ? "logo logo--light" : "logo"}
                      loading="lazy"
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
        </div>

        {/* Work */}
        <section id="work" className="wrap section">
          <div className="head">
            <span className="label">Selected work</span>
            <h2>Four Shopify stores I&apos;ve worked on</h2>
          </div>

          {work.map((p, i) => (
            <article key={p.id} id={p.id} className={`project${i % 2 ? " project--flip" : ""}`}>
              <div className="project__text">
                <span className="label">
                  0{i + 1} · {p.tag}
                </span>
                <h3>{p.name}</h3>
                <p className="role">
                  <span>My role</span> {p.role}
                </p>
                <p className="project__lede">{p.lede}</p>
                <ul className="ticks">
                  {p.points.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <p className="tags">
                  {p.stack.map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                </p>
                <a className="visit" href={p.url} target="_blank" rel="noreferrer">
                  Visit {p.url.replace("https://", "")} <Arrow />
                </a>
              </div>

              <div className="project__media">
                <Shot shot={p.cover} className="shot--cover" priority={i === 0} />
                <div className="thumbs">
                  {p.gallery.map((g) => (
                    <Shot key={g.img} shot={g} className="shot--thumb" />
                  ))}
                </div>
              </div>
            </article>
          ))}
        </section>

        {/* Results */}
        <div className="band band--mint">
        <section id="results" className="wrap section">
          <div className="head">
            <span className="label">Results</span>
            <h2>Real orders on stores I&apos;ve worked on</h2>
            <p className="head__sub">
              Screenshots from the Shopify admin. Customer names are blurred for privacy. Click an image to see it full
              size.
            </p>
          </div>
          <div className="sales">
            {sales.map((s) => (
              <Shot key={s.img} shot={s} className="shot--sale" />
            ))}
          </div>
        </section>
        </div>

        {/* Also shipped */}
        <section className="wrap section section--tight">
          <div className="head">
            <span className="label">Also shipped</span>
          </div>
          <ul className="list">
            {alsoShipped.map((s) => (
              <li key={s.name}>
                <a href={s.url} target="_blank" rel="noreferrer">
                  <strong>{s.name}</strong>
                  <span>{s.what}</span>
                  <span className="muted">
                    {s.where}
                    {s.year && ` · ${s.year}`}
                  </span>
                  <Arrow />
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* Skills */}
        <section id="skills" className="wrap section section--tight">
          <div className="head">
            <span className="label">Skills</span>
            <h2>Tools &amp; technologies</h2>
          </div>
          <div className="skills">
            {capabilities.map((g) => (
              <div key={g.title}>
                <h3>{g.title}</h3>
                <ul className="chips">
                  {g.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Experience */}
        <section id="experience" className="wrap section section--tight">
          <div className="head">
            <span className="label">Experience</span>
            <h2>Where I&apos;ve worked</h2>
          </div>
          <ol className="xp">
            {experience.map((e) => (
              <li key={e.org}>
                <div className="xp__side">
                  <span className="xp__when">{e.when}</span>
                  <span className="muted">{e.where}</span>
                </div>
                <div>
                  <h3>
                    {e.role} <span className="muted">· {e.org}</span>
                  </h3>
                  <ul className="ticks">
                    {e.points.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Education */}
        <section id="education" className="wrap section section--tight">
          <div className="head">
            <span className="label">Education</span>
            <h2>Where I&apos;ve studied</h2>
          </div>
          <ol className="xp">
            {education.map((e) => (
              <li key={e.org}>
                <div className="xp__side">
                  <span className="xp__when">{e.when}</span>
                </div>
                <div>
                  <h3>
                    {e.degree} <span className="muted">· {e.org}</span>
                  </h3>
                </div>
              </li>
            ))}
          </ol>
        </section>

      </main>

      <footer className="dark" id="contact">
        <section className="wrap contact">
          <div className="contact__main">
            <span className="label">Contact</span>
            <h2>Have a Shopify store that needs work?</h2>
            <p>Hiring for a full-time role (on-site or remote), or need a freelancer for a new build, new features, speed fixes or B2B pricing? Tell me what you need.</p>
            <div className="contact__cta">
              <a className="btn btn--accent" href={mailtoUrl} data-contact>
                {profile.email}
              </a>
              <a className="btn btn--outline" href={profile.linkedin} target="_blank" rel="noreferrer">
                LinkedIn <Arrow />
              </a>
            </div>
          </div>
          <div className="contact__cols">
            <div>
              <h3>Navigate</h3>
              <a href="#work">Work</a>
              <a href="#results">Results</a>
              <a href="#skills">Skills</a>
              <a href="#experience">Experience</a>
            </div>
            <div>
              <h3>Elsewhere</h3>
              <a href={profile.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
              <a href={profile.cv} download>
                Download CV
              </a>
              <a href={mailtoUrl} data-contact>
                Email
              </a>
            </div>
          </div>
        </section>
        <div className="wrap foot">
          <span>
            <span className="top__mark">S</span> © 2026 {profile.name} · Shopify Developer
          </span>
          <span>{profile.availability}</span>
        </div>
      </footer>

      <Lightbox />
      <ContactDialog />
    </>
  );
}
