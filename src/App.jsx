import { useState } from 'react';
import CharacterHero from './components/CharacterHero.jsx';
import { achievements, experience, profile, projects, skills } from './data/profile.js';
import './App.css';

const links = ['Home', 'About', 'Skills', 'Experience', 'Projects', 'Achievements', 'Contact'];

const external = { target: '_blank', rel: 'noreferrer' };

function Section({ id, title, children }) {
  return (
    <section id={id} className="section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

const Tags = ({ items }) => (
  <ul className="tags">
    {items.map((item) => <li key={item}>{item}</li>)}
  </ul>
);

function ContactForm() {
  const [note, setNote] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = encodeURIComponent(`Portfolio enquiry from ${data.get('name')}`);
    const body = encodeURIComponent(`${data.get('message')}\n\n${data.get('name')}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setNote(`Your email app should open with a draft. Press send there. If nothing opens, write to ${profile.email}.`);
  };

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <label>Your name<input name="name" required autoComplete="name" /></label>
      <label>Message<textarea name="message" rows="4" required /></label>
      <button className="button" type="submit">Open email draft</button>
      <p className="form-note" role="status">{note}</p>
    </form>
  );
}

function App() {
  const { education } = profile;

  return (
    <div className="portfolio">
      <nav className="navbar">
        <a className="brand" href="#home">Saranya<span>.</span></a>
        <div className="nav-links">
          {links.map((link) => <a key={link} href={`#${link.toLowerCase()}`}>{link}</a>)}
        </div>
      </nav>

      <CharacterHero />

      <main>
        <Section id="about" title="About Me">
          <div className="grid two">
            <div className="prose">
              {profile.about.map((text) => <p key={text}>{text}</p>)}
            </div>
            <article className="card">
              <p className="kicker">Education · {education.years}</p>
              <h3>{education.degree}</h3>
              <p>{education.college}</p>
              <p>Percentage: {education.score}</p>
              <p className="kicker spaced">Strengths</p>
              <Tags items={profile.strengths} />
              <p className="kicker spaced">Languages</p>
              <Tags items={profile.languages} />
            </article>
          </div>
        </Section>

        <Section id="skills" title="Technical Skills">
          <div className="grid three">
            {skills.map(({ group, items }) => (
              <article className="card" key={group}>
                <h3>{group}</h3>
                <Tags items={items} />
              </article>
            ))}
          </div>
        </Section>

        <Section id="experience" title="Experience">
          <article className="card">
            <h3>{experience.role}</h3>
            <ul className="points">
              {experience.points.map((point) => <li key={point}>{point}</li>)}
            </ul>
          </article>
        </Section>

        <Section id="projects" title="Projects">
          <div className="grid three">
            {projects.map((project) => (
              <article className="card" key={project.name}>
                <h3>{project.name}</h3>
                <p>{project.description}</p>
                <ul className="points">
                  {project.points.map((point) => <li key={point}>{point}</li>)}
                </ul>
                <Tags items={project.tech} />
              </article>
            ))}
          </div>
          <p className="more">
            <a href={profile.github} {...external}>My GitHub profile ↗</a>
          </p>
        </Section>

        <Section id="achievements" title="Achievements">
          <div className="grid two">
            {achievements.map((item) => <article className="card" key={item}><p>{item}</p></article>)}
          </div>
        </Section>

        <Section id="contact" title="Contact">
          <div className="grid two">
            <ul className="card contact-list">
              <li><span>Email</span><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
              <li><span>Phone</span><a href={`tel:+91${profile.phone}`}>+91 {profile.phone}</a></li>
              <li><span>LinkedIn</span><a href={profile.linkedin} {...external}>narayanam-saranya-62a913290</a></li>
              <li><span>GitHub</span><a href="https://github.com/saranya929" {...external}>saranya929</a></li>              <li><span>Location</span>{profile.location}</li>
            </ul>
            <ContactForm />
          </div>
        </Section>
      </main>

      <footer>© 2026 {profile.name}</footer>
    </div>
  );
}

export default App;
