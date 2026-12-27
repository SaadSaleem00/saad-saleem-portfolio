import { Board } from "@/components/Board";
import { Lane } from "@/components/Lane";
import { Still } from "@/components/Picture";
import { jobs, me, projects, skills, studies } from "@/lib/content";

export default function Home() {
  return (
    <>
      <a className="skip" href="#ostra">
        Skip to the work
      </a>
      <a className="plate" href="#top">
        {me.name}
      </a>
      <button className="switch" type="button" data-switch>
        <span className="switch__list">Show as a list</span>
        <span className="switch__lane">Show the lane</span>
      </button>
      <nav className="bar" aria-label="Main">
        <a className="enamel enamel--marigold" href="#ostra">
          <span className="wide">See the work</span>
          <span className="narrow">Work</span>
        </a>
        <a className="enamel" href="#about">
          <span className="wide">About me</span>
          <span className="narrow">About</span>
        </a>
        <a className="enamel" href={me.cv} download>
          <span className="wide">Download CV</span>
          <span className="narrow">CV</span>
        </a>
        <a className="enamel" href="#contact">
          Contact
        </a>
      </nav>

      <Lane />

      <main>
        <header className="opening" id="top">
          <div className="opening__words">
            <h1>{me.name}</h1>
            <p>I build online shops and web apps.</p>
            <p>Web Developer. Shopify, WordPress and JavaScript.</p>
          </div>
          <Still name="closed" eager />
          <a className="pull" href="#inside" aria-label="Open the shutter" />
          <div className="inside" id="inside">
            <Still name="open" />
          </div>
        </header>

        {projects.map((p) => (
          <section key={p.id} className="shop" id={p.id} data-stop aria-labelledby={`${p.id}-name`} tabIndex={-1}>
            <Still name={p.id} />
            <Board project={p} />
          </section>
        ))}

        <section className="shop shop--about" id="about" data-stop aria-labelledby="about-name" tabIndex={-1}>
          <Still name="about" />
          <div className="board board--about">
            <h2 id="about-name">About me</h2>
            <p className="board__lead">I am a web developer with more than two years of work on live online stores.</p>
            <p className="board__about">I am in my final year of Software Engineering. I also build my own projects with WordPress, React and Next.js.</p>
            <div className="about">
              <div>
                <h3>Where I have worked</h3>
                {jobs.map((j) => (
                  <div className="job" key={j.place}>
                    <h4>
                      {j.role}, {j.place}
                    </h4>
                    <p>{j.when}</p>
                    <ul className="did">
                      {j.did.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div>
                <h3>What I use</h3>
                <dl>
                  {skills.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
                <h3>Education</h3>
                {studies.map((s) => (
                  <div className="job" key={s.what}>
                    <h4>{s.what}</h4>
                    <p>
                      {s.where}
                      <br />
                      {s.when}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="shop shop--contact" id="contact" data-stop aria-labelledby="contact-name" tabIndex={-1}>
          <Still name="contact" />
          <div className="board board--contact">
            <h2 id="contact-name">Sit down, have tea</h2>
            <p className="board__lead">And tell me what you need built.</p>
            <p className="board__about">I am open to full-time, remote and freelance work. Available now.</p>
            <a className="mail" href={`mailto:${me.email}`}>
              {me.email}
            </a>
            <div className="board__links">
              <a className="enamel enamel--brick" href={me.cv} download>
                Download CV
              </a>
              <a className="enamel" href={me.linkedin}>
                LinkedIn
              </a>
              <a className="enamel" href={me.github}>
                GitHub
              </a>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
