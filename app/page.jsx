import Link from "next/link";
import {
  Tilt,
  Reveal,
  ParticleField,
  HeroPortrait,
  Typewriter,
} from "../components/Effects";
import {
  profile,
  achievements,
  experience,
  education,
  languages,
  milestones,
  projects,
  agents,
} from "../data/profile";
import { MODULE_NAME, MODULE_TAGLINE } from "./_module/brand";

function Nav() {
  return (
    <nav>
      <div className="container nav-inner">
        <a href="#" className="nav-logo">
          {profile.name}
        </a>
        <div className="nav-links">
          <a href="#about">About</a>
          <a href="#experience">Experience</a>
          <a href="#achievements">Achievements</a>
          <a href="#milestones">Milestones</a>
          <a href="#projects">Projects</a>
          <a href="#agents">AI Agents</a>
          <Link href="/app" className="nav-launch">{MODULE_NAME} ↗</Link>
          <Link href="/ai-journey" className="nav-launch nav-journey">AI Engineer Journey ↗</Link>
          <a href="#contact">Contact</a>
        </div>
      </div>
    </nav>
  );
}

function Experience() {
  return (
    <section id="experience">
      <div className="container">
        <h2 className="section-title">Professional <span>Experience</span></h2>
        <div className="experience-list">
          {experience.map((item, i) => (
            <Reveal key={`${item.company}-${item.role}`} delay={i * 90}>
              <article className="experience-card">
                <div className="experience-meta">
                  <p className="year">{item.period}</p>
                  <p>{item.company}</p>
                </div>
                <div>
                  <h3>{item.role}</h3>
                  <ul>{item.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Hero() {
  return (
    <header className="hero">
      <ParticleField />
      <div className="orb orb-1" aria-hidden="true" />
      <div className="orb orb-2" aria-hidden="true" />
      <div className="container">
        <div className="hero-grid">
          <div>
            <Reveal direction="left">
              <h1>
                Hi, I&apos;m <span>{profile.name}</span>
              </h1>
            </Reveal>
            <Reveal direction="left" delay={120}>
              <p className="role">
                <Typewriter
                  words={[
                    profile.role,
                    "Agentic AI Builder",
                    "Product Analytics Expert",
                    "Problem Solver",
                  ]}
                />
              </p>
            </Reveal>
            <Reveal direction="left" delay={220}>
              <p className="tagline">{profile.tagline}</p>
            </Reveal>
            <Reveal direction="left" delay={320}>
              <div className="hero-cta">
                <a href="#contact" className="btn btn-primary">
                  Get in touch
                </a>
                <a href="#agents" className="btn btn-outline">
                  Try my AI agents
                </a>
                <Link href="/retail-lab" className="btn btn-lab">
                  Explore the Retail Lab →
                </Link>
              </div>
            </Reveal>
          </div>
          <Reveal direction="right" delay={200}>
            <HeroPortrait src="/profile-photo.jpeg" alt={`${profile.name} — ${profile.role}`} />
          </Reveal>
        </div>
      </div>
    </header>
  );
}

function CareerOSLaunch() {
  const features = [
    ["Daily missions", "3 SQL + 3 Python a day, with streaks"],
    ["Practice sim", "15 business cases graded live in your browser"],
    ["Certification", "No hints, no reveals — one scorecard"],
    ["Living resume", "A knowledge graph that rewrites itself"],
  ];
  return (
    <section id="career-os">
      <div className="container">
        <Reveal direction="scale">
          <div className="launch-portal">
            <div className="launch-grid" aria-hidden="true" />
            <div className="launch-content">
              <div>
                <p className="launch-eyebrow">New module · Agentic career training</p>
                <h2 className="launch-title">{MODULE_NAME}</h2>
                <p className="launch-tagline">{MODULE_TAGLINE}</p>
                <ul className="launch-features">
                  {features.map(([title, desc]) => (
                    <li key={title}><strong>{title}</strong>{desc}</li>
                  ))}
                </ul>
                <Link href="/app" className="btn btn-launch">Enter {MODULE_NAME} →</Link>
              </div>
              <div className="launch-orb" aria-hidden="true"><span /><span /><span /><i /></div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about">
      <div className="container">
        <h2 className="section-title">
          About <span>Me</span>
        </h2>
        <div className="about-grid">
          <div className="about-text">
            {profile.about.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
          <div>
            <p className="skills-title">Skills &amp; Tools</p>
            <div className="skills">
              {profile.skills.map((skill) => (
                <span key={skill} className="skill-tag">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Achievements() {
  return (
    <section id="achievements">
      <div className="container">
        <h2 className="section-title">
          <span>Achievements</span>
        </h2>
        <div className="card-grid">
          {achievements.map((item, i) => (
            <Reveal key={item.title} delay={i * 100} direction="scale">
              <Tilt max={7} className="card-tilt">
                <div className="card">
                  <div className="year">{item.year}</div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Milestones() {
  return (
    <section id="milestones">
      <div className="container">
        <h2 className="section-title">
          My <span>Journey</span>
        </h2>
        <div className="timeline">
          {milestones.map((item, i) => (
            <Reveal key={item.year + item.title} delay={i * 80} direction="left">
              <div className="timeline-item">
                <div className="year">{item.year}</div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Education() {
  return (
    <section id="education">
      <div className="container">
        <h2 className="section-title"><span>Education</span> &amp; Languages</h2>
        <div className="card-grid">
          {education.map((item) => (
            <article key={item.degree} className="card">
              <div className="year">{item.period}</div>
              <h3>{item.degree}</h3>
              <p>{item.institution}</p>
              <p className="education-detail">{item.detail}</p>
            </article>
          ))}
          <article className="card">
            <h3>Languages</h3>
            <div className="tags">{languages.map((language) => <span key={language}>{language}</span>)}</div>
          </article>
        </div>
      </div>
    </section>
  );
}

function Projects() {
  if (!projects.length) return null;
  return (
    <section id="projects">
      <div className="container">
        <h2 className="section-title">
          Notable <span>Work</span>
        </h2>
        <div className="card-grid">
          {projects.map((item, i) => (
            <Reveal key={item.title} delay={i * 100} direction="scale">
            <Tilt max={7} className="card-tilt">
            <div className="card">
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <div className="tags">
                {item.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
              {item.url && (
                <a
                  className="project-link"
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View project &rarr;
                </a>
              )}
            </div>
            </Tilt>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Agents() {
  if (!agents.length) return null;
  return (
    <section id="agents">
      <div className="container">
        <h2 className="section-title">
          AI <span>Agents</span>
        </h2>
        <p className="agents-intro">
          Interactive AI tools I&apos;ve built for real-world data and analytics workflows. Try them live.
        </p>
        <p className="agents-intro">
          The SQL &amp; Python practice sim now lives inside <Link href="/app/practice" style={{ color: "var(--accent, #38bdf8)" }}>{MODULE_NAME}</Link> — real queries against sandboxed data, graded instantly.
        </p>
        <div className="card-grid">
          {agents.map((agent, i) => (
            <Reveal key={agent.id} delay={i * 100} direction="scale">
              <Tilt max={7} className="card-tilt">
                <div className="card agent-card">
                  <span className="agent-status">{agent.status}</span>
                  <h3>{agent.title}</h3>
                  <p className="agent-subtitle">{agent.subtitle}</p>
                  <p>{agent.description}</p>
                  <div className="tags">
                    {agent.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                  <Link className="agent-cta" href={`/agents/${agent.id}`}>
                    Try it live &rarr;
                  </Link>
                </div>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" className="contact">
      <div className="container">
        <h2 className="section-title">
          Get in <span>Touch</span>
        </h2>
        <p>
          Want to work together, or just say hello? My inbox is always open.
        </p>
        <a href={`mailto:${profile.email}`} className="btn btn-primary">
          {profile.email}
        </a>
        <div className="contact-socials">
          {profile.socials.map((s) => (
            <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer">
              {s.label}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer>
      <div className="container">
        &copy; {new Date().getFullYear()} {profile.name}. Built with Next.js.
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <>
      <Nav />
      <Hero />
      <CareerOSLaunch />
      <About />
      <Experience />
      <Achievements />
      <Milestones />
      <Education />
      <Projects />
      <Agents />
      <Contact />
      <Footer />
    </>
  );
}
