import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { ExternalLink, Check } from "lucide-react";
import { ProjectScreenshot } from "@/components/project-screenshot";
import { projects, siteUrl } from "@/lib/data";
export function generateStaticParams() {
  return projects.filter((p) => p.published).map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((p) => p.slug === slug && p.published);
  return {
    title: p?.name || "Project not found",
    description: p?.description,
    ...(siteUrl
      ? { alternates: { canonical: `${siteUrl}/projects/${slug}` } }
      : {}),
    openGraph: { title: p?.name, description: p?.description },
  };
}
export default async function CaseStudy({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = projects.find((p) => p.slug === slug && p.published);
  if (!p) notFound();
  return (
    <main id="main" className="case-study container">
      <Link className="text-link" href="/#projects">
        ← All projects
      </Link>
      <div className="case-heading">
        <span className="eyebrow">PROJECT CASE STUDY · {p.category}</span>
        <h1>
          {p.name}
          <span className="accent">.</span>
        </h1>
        <p>{p.description}</p>
        <a
          className="button button-primary"
          href={p.demo}
          target="_blank"
          rel="noopener noreferrer"
        >
          Explore Live Demo <ExternalLink size={16} />
        </a>
      </div>
      {p.screenshot && <ProjectScreenshot image={p.screenshot} expanded />}
      <div className="case-body">
        <aside>
          <span className="eyebrow">BUILT WITH</span>
          <div className="tags">
            {p.stack.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          <p className="case-source">
            Project details are based on the supplied developer brief. No
            repository or test reports were supplied.
          </p>
        </aside>
        <div>
          <section>
            <h2>The problem</h2>
            <p>{p.problem}</p>
          </section>
          <section>
            <h2>The objective & solution</h2>
            <p>{p.solution}</p>
          </section>
          <section>
            <h2>Application architecture</h2>
            <p>{p.architecture}</p>
          </section>
          <section>
            <h2>Key features</h2>
            <ul className="feature-list">
              {p.features.map((f) => (
                <li key={f}>
                  <Check size={16} />
                  {f}
                </li>
              ))}
            </ul>
          </section>
          {p.implementation.map(([title, body]) => (
            <section key={title}>
              <h2>{title}</h2>
              <p>{body}</p>
            </section>
          ))}
          <Link className="button button-outline" href="/#contact">
            Let’s talk about your next project
          </Link>
        </div>
      </div>
    </main>
  );
}
