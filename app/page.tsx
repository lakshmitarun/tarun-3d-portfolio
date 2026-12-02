import { Github, Linkedin } from "@/components/social-icons";
import Link from "next/link";
import Image from "next/image";
import { ProjectScreenshot } from "@/components/project-screenshot";
import {
  Mail,
  Code2,
  Download,
  ExternalLink,
  MapPin,
  Terminal,
  Layers,
  Database,
  BrainCircuit,
  ShieldCheck,
  GraduationCap,
  Briefcase,
  Phone,
  FileText,
  ChevronDown,
} from "lucide-react";
import {
  profile,
  projects,
  skills,
  hasResume,
  resumePath,
  siteUrl,
} from "@/lib/data";
import { HeroVisual } from "@/components/hero-visual";
import { Reveal, RotatingTitle } from "@/components/effects";
import { ContactForm } from "@/components/contact-form";
import { Button } from "@/components/ui/button";
import { TechnologyIcon } from "@/components/technology-icon";
import { TechnologyStrip } from "@/components/technology-strip";
const social = [
  { name: "GitHub", href: profile.github, icon: Github },
  { name: "LinkedIn", href: profile.linkedin, icon: Linkedin },
  { name: "LeetCode", href: profile.leetcode, icon: Code2 },
  { name: "Email", href: `mailto:${profile.email}`, icon: Mail },
];
function Socials() {
  return (
    <div className="socials">
      {social.map(({ name, href, icon: Icon }) => (
        <a
          key={name}
          href={href}
          aria-label={name}
          target={name === "Email" ? undefined : "_blank"}
          rel="noopener noreferrer"
        >
          <Icon size={19} />
        </a>
      ))}
    </div>
  );
}
function SectionHead({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="section-head">
      <span className="eyebrow">
        <span /> {label}
      </span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}
export default function Home() {
  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: profile.name,
            jobTitle: "Full-Stack Developer",
            ...(siteUrl ? { url: siteUrl } : {}),
            email: profile.email,
            sameAs: [profile.github, profile.linkedin, profile.leetcode],
            affiliation: {
              "@type": "CollegeOrUniversity",
              name: "Kakinada Institute of Engineering and Technology",
            },
          }).replace(/</g, "\\u003c"),
        }}
      />
      <section id="home" className="hero">
        <div className="space-portal" aria-hidden="true" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="hello">Hello, I’m</p>
            <h1>
              Lakshmi Tarun
              <br />
              <span>
                Palivela<span className="accent">.</span>
              </span>
            </h1>
            <RotatingTitle />
            <p className="hero-description">
              I build modern, secure, and scalable web applications by combining
              intuitive frontend experiences with powerful backend systems.
            </p>
            <div className="hero-buttons">
              <Button asChild>
                <a href="#projects">
                  Explore My Work <Layers size={16} />
                </a>
              </Button>
              <Button asChild variant="outline">
                <a
                  href={hasResume ? resumePath : "#resume"}
                  download={hasResume ? true : undefined}
                >
                  <Download size={16} /> Download Resume
                </a>
              </Button>
            </div>
            <div className="hero-social">
              <Socials />
              <span className="social-separator" />
              <span className="location">
                <MapPin size={14} /> Andhra Pradesh, India
              </span>
            </div>
          </div>
          <HeroVisual />
        </div>
        <div className="container hero-bottom">
          <a href="#about">
            <span className="mouse-icon" /> Scroll to explore{" "}
            <ChevronDown size={13} />
          </a>
          <span className="hero-note">
            THOUGHTFULLY DESIGNED. PURPOSEFULLY BUILT.
          </span>
        </div>
      </section>
      <TechnologyStrip />
      <section id="about" className="section container">
        <Reveal>
          <div className="about-grid">
            <div>
              <SectionHead
                label="A LITTLE ABOUT ME"
                title="Building digital experiences that matter."
              />
              <p className="body-copy">
                I am a Full-Stack Developer and B.Tech student specializing in
                Artificial Intelligence and Data Science at Kakinada Institute
                of Engineering and Technology.
              </p>
              <p className="body-copy">
                I enjoy building end-to-end web applications that solve
                real-world problems. My experience includes frontend
                development, backend API development, database management,
                secure authentication, and AI-powered application development.
              </p>
              <p className="body-copy">
                I focus on building responsive, reliable, secure, and
                user-friendly digital products.
              </p>
              <div className="about-tags">
                {[
                  "Full-Stack Development",
                  "AI Integration",
                  "Secure Authentication",
                  "REST API Development",
                  "Database Management",
                  "Responsive Web Design",
                  "Problem Solving",
                ].map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>
            <figure className="portrait-card">
              <Image
                src="/images/lakshmi-tarun-palivela.jpeg"
                width={1254}
                height={1254}
                alt="Lakshmi Tarun Palivela wearing a black blazer and white shirt outdoors"
                sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1296px) 45vw, 490px"
              />
              <figcaption>
                <strong>Lakshmi Tarun Palivela</strong>
                <span>Full-Stack Developer · Andhra Pradesh, India</span>
              </figcaption>
            </figure>
          </div>
          <div className="architecture architecture-wide">
            <div className="architecture-top">
              <span className="eyebrow">FROM INTERFACE TO INTELLIGENCE</span>
              <Layers size={18} />
            </div>
            <div className="architecture-node frontend">
              <Code2 />
              <div>
                <strong>Frontend</strong>
                <span>Interfaces that feel intuitive</span>
              </div>
            </div>
            <div className="connector">↓</div>
            <div className="architecture-node">
              <Terminal />
              <div>
                <strong>Backend & APIs</strong>
                <span>Logic that brings it to life</span>
              </div>
            </div>
            <div className="connector">↓</div>
            <div className="architecture-bottom">
              <div className="architecture-node">
                <Database />
                <div>
                  <strong>Database</strong>
                  <span>Reliable by design</span>
                </div>
              </div>
              <div className="architecture-node">
                <BrainCircuit />
                <div>
                  <strong>AI services</strong>
                  <span>A little intelligence</span>
                </div>
              </div>
            </div>
            <div className="architecture-caption">
              <ShieldCheck size={14} /> Connected. Secure. Built end to end.
            </div>
          </div>
        </Reveal>
      </section>
      <section id="skills" className="section section-tint">
        <div className="container">
          <Reveal>
            <SectionHead
              label="THE TOOLS BEHIND THE WORK"
              title="A versatile stack. A focused approach."
              description="From the first component to the final API response — the technologies I use to build complete products."
            />
            <div className="skills-grid skills-logo-grid">
              {Object.entries(skills).map(([category, items]) => (
                <div className="skill-group" key={category}>
                  <div className="skill-heading">
                    <h3>{category}</h3>
                  </div>
                  <div className="skill-items">
                    {items.map((skill) => (
                      <span className="technology" key={skill}>
                        <TechnologyIcon name={skill} />
                        <span>{skill}</span>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
      <section id="experience" className="section container">
        <Reveal>
          <div className="split-heading">
            <SectionHead
              label="LEARNING THROUGH BUILDING"
              title="Real work. Real-world perspective."
            />
            <p>
              Turning technical knowledge into practical, end-to-end application
              features.
            </p>
          </div>
          <div className="experience">
            <div className="timeline-info">
              <span className="timeline-icon">
                <Briefcase size={21} />
              </span>
              <h3>K-Hub</h3>
              <p>August 2025 – Present</p>
              <span className="subtle-tag">Development experience</span>
            </div>
            <div className="timeline-content">
              <h3>Building across the full stack</h3>
              <ul>
                <li>
                  Developed full-stack application features using React.js,
                  Next.js, Node.js, and Express.js.
                </li>
                <li>
                  Built RESTful APIs, authentication and authorization
                  workflows, and MongoDB CRUD operations.
                </li>
                <li>
                  Implemented responsive interfaces and task management
                  workflows.
                </li>
                <li>
                  Performed application debugging and functionality testing.
                </li>
              </ul>
              <div className="tags">
                {[
                  "React.js",
                  "Next.js",
                  "Node.js",
                  "Express.js",
                  "MongoDB",
                ].map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </section>
      <section id="projects" className="section section-tint">
        <div className="container">
          <Reveal>
            <div className="split-heading">
              <SectionHead
                label="SELECTED WORK"
                title="Ideas brought to life."
              />
              <a
                className="text-link"
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Github size={17} /> More on GitHub <ExternalLink size={14} />
              </a>
            </div>
            <div className="projects-list">
              {projects
                .filter((p) => p.published)
                .map((p) => (
                  <article
                    className={`project project-${p.color}`}
                    key={p.slug}
                  >
                    {p.screenshot && <ProjectScreenshot image={p.screenshot} />}
                    <div className="project-details">
                      <span className="eyebrow">{p.category}</span>
                      <h3>{p.name}</h3>
                      <p>{p.description}</p>
                      <div className="tags">
                        {p.stack.map((t) => (
                          <span key={t}>{t}</span>
                        ))}
                      </div>
                      <div className="project-links">
                        <Button asChild variant="outline">
                          <Link href={`/projects/${p.slug}`}>
                            View Case Study
                          </Link>
                        </Button>
                        <a
                          href={p.demo}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Live Demo <ExternalLink size={15} />
                        </a>
                      </div>
                    </div>
                  </article>
                ))}
            </div>
          </Reveal>
        </div>
      </section>
      <section id="education" className="section container">
        <Reveal>
          <div className="split-heading">
            <SectionHead
              label="THE FOUNDATION"
              title="Always a student. Always building."
            />
            <GraduationCap
              className="large-section-icon"
              size={52}
              strokeWidth={1}
            />
          </div>
          <div className="education-list">
            {[
              {
                name: "Kakinada Institute of Engineering and Technology",
                degree: "B.Tech · Artificial Intelligence and Data Science",
                location: "Korangi, Andhra Pradesh",
                date: "August 2023 – May 2027 (Expected)",
                score: "CGPA 7.36 / 10",
              },
              {
                name: "Sri Chaitanya Junior College",
                degree: "Intermediate (Class XII)",
                location: "Kakinada, Andhra Pradesh",
                date: "",
                score: "77.20%",
              },
              {
                name: "St Ann Goria (EM) School",
                degree: "Secondary School Certificate (Class X)",
                location: "Ramachandrapuram, Andhra Pradesh",
                date: "",
                score: "99.67%",
              },
            ].map((e) => (
              <article key={e.name}>
                <div className="education-dot" />
                <div>
                  <h3>{e.name}</h3>
                  <p>{e.degree}</p>
                  <span>{e.location}</span>
                </div>
                <div className="education-meta">
                  <p>{e.date}</p>
                  <strong>{e.score}</strong>
                </div>
              </article>
            ))}
          </div>
        </Reveal>
      </section>
      <section id="resume" className="container resume-section">
        <Reveal className="resume-banner">
          <div className="resume-symbol">
            <FileText size={35} strokeWidth={1.25} />
          </div>
          <div>
            <span className="eyebrow">THE COMPLETE PICTURE</span>
            <h2>My journey, on paper.</h2>
            <p>
              {hasResume
                ? "Explore my background, technical skills, and project experience."
                : "Resume PDF is being added. Please email me for a copy."}
            </p>
          </div>
          <div className="resume-actions">
            {hasResume ? (
              <>
                <Button asChild>
                  <a href={resumePath} download>
                    <Download size={16} /> Download Resume
                  </a>
                </Button>
                <a href={resumePath} target="_blank" rel="noopener noreferrer">
                  View Resume <ExternalLink size={14} />
                </a>
              </>
            ) : (
              <Button asChild variant="outline">
                <a href={`mailto:${profile.email}?subject=Resume%20request`}>
                  Request Resume <Mail size={16} />
                </a>
              </Button>
            )}
          </div>
        </Reveal>
      </section>
      <section id="contact" className="section container">
        <Reveal>
          <div className="contact-grid">
            <div>
              <SectionHead
                label="HAVE SOMETHING IN MIND?"
                title="Let’s build something together."
              />
              <p className="body-copy">
                I’m open to internship opportunities, full-time developer roles,
                collaborations, and exciting software development projects.
              </p>
              <div className="contact-details">
                <a href={`mailto:${profile.email}`}>
                  <Mail size={19} />
                  <span>
                    <small>EMAIL ME</small>
                    {profile.email}
                  </span>
                </a>
                {profile.showPhone && (
                  <a href={`tel:${profile.phone.replace(/\s/g, "")}`}>
                    <Phone size={19} />
                    <span>
                      <small>LET’S TALK</small>
                      {profile.phone}
                    </span>
                  </a>
                )}
                <div>
                  <MapPin size={19} />
                  <span>
                    <small>BASED IN</small>Andhra Pradesh, India
                  </span>
                </div>
              </div>
              <Socials />
            </div>
            <ContactForm />
          </div>
        </Reveal>
      </section>
    </main>
  );
}
