import type { Project } from "@/lib/content";
import { Shot } from "./Picture";

const colours = [
  ["Black", "#1f1f23"],
  ["Cream", "#e6d8ba"],
  ["Wine", "#8f1f35"],
  ["Blue", "#30507a"],
];

function Extras({ id }: { id: string }) {
  if (id === "ostra")
    return (
      <button className="plain" type="button" data-shop={id} data-lamp>
        Turn the lamp off
      </button>
    );
  if (id === "beyond-led")
    return (
      <div className="toy" role="group" aria-label="Change the price board">
        {[1, 2, 3].map((n) => (
          <button key={n} type="button" data-shop={id} data-value={n} aria-pressed={n === 1}>
            Tier {n}
          </button>
        ))}
      </div>
    );
  if (id === "swatchix")
    return (
      <div className="toy" role="group" aria-label="Change the sweatshirt colour">
        {colours.map(([name, hex], i) => (
          <button key={hex} type="button" data-shop={id} data-value={hex} aria-pressed={i === 0} aria-label={name} className="swatch" style={{ background: hex }} />
        ))}
      </div>
    );
  return null;
}

export function Board({ project: p }: { project: Project }) {
  const photo = p.photos[0];
  const page = `/work/${p.id}/`;
  return (
    <div className="board">
      <img className="board__sign" src={`/lane/sign-${p.id}.webp`} width={1024} height={p.id === "altpick" ? 273 : 240} alt="" loading="lazy" />
      <div className="board__main">
        <h2 id={`${p.id}-name`}>{p.name}</h2>
        <p className="board__lead">{p.lead}</p>
        <p className="board__when">{p.when}</p>
        <p className="board__about">{p.about}</p>
        {p.did.length > 1 && (
          <ul className="did">
            {p.did.slice(0, 3).map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        )}
        <p className="board__tools">
          <strong>Made with</strong> {p.tools}.
        </p>
        <Extras id={p.id} />
        <div className="board__links">
          {photo && (
            <a className="enamel enamel--brick" href={page} aria-label={`Read more about ${p.name}`}>
              Read more
            </a>
          )}
          {p.live && (
            <a className="enamel" href={p.live} aria-label={`Visit ${p.name}`}>
              Visit site
            </a>
          )}
          {p.code && (
            <a className="enamel" href={p.code} aria-label={`See the code of ${p.name}`}>
              See the code
            </a>
          )}
        </div>
      </div>
      {photo && (
        <a className="board__photo" href={page} tabIndex={-1} aria-hidden>
          <Shot photo={photo} sizes="(max-aspect-ratio: 115/100) 90vw, 420px" />
        </a>
      )}
    </div>
  );
}
