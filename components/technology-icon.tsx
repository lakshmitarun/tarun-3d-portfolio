import type { CSSProperties } from "react";
import {
  Code2,
  Database,
  ShieldCheck,
  Network,
  Layers,
  KeyRound,
  BrainCircuit,
} from "lucide-react";

const logos: Record<
  string,
  { slug: string; color: string; neutral?: boolean }
> = {
  JavaScript: { slug: "javascript", color: "#f7df1e" },
  TypeScript: { slug: "typescript", color: "#3178c6" },
  Python: { slug: "python", color: "#58a6dd" },
  HTML: { slug: "html5", color: "#e34f26" },
  CSS: { slug: "css", color: "#8c6bfa" },
  "React.js": { slug: "react", color: "#61dafb" },
  React: { slug: "react", color: "#61dafb" },
  "Next.js": { slug: "nextdotjs", color: "currentColor", neutral: true },
  "Tailwind CSS": { slug: "tailwindcss", color: "#38bdf8" },
  "shadcn/ui": { slug: "shadcnui", color: "currentColor", neutral: true },
  "Node.js": { slug: "nodedotjs", color: "#69bd55" },
  "Express.js": { slug: "express", color: "currentColor", neutral: true },
  Flask: { slug: "flask", color: "currentColor", neutral: true },
  MongoDB: { slug: "mongodb", color: "#56b65c" },
  PostgreSQL: { slug: "postgresql", color: "#599ecf" },
  Supabase: { slug: "supabase", color: "#3ecf8e" },
  "Supabase Auth": { slug: "supabase", color: "#3ecf8e" },
  Git: { slug: "git", color: "#f16e56" },
  GitHub: { slug: "github", color: "currentColor", neutral: true },
  Vercel: { slug: "vercel", color: "currentColor", neutral: true },
  JWT: { slug: "jsonwebtokens", color: "#c594fa" },
};

export function TechnologyIcon({ name }: { name: string }) {
  const logo = logos[name];
  if (logo)
    return (
      <span
        aria-hidden="true"
        className={`technology-icon${logo.neutral ? " technology-icon-neutral" : ""}`}
        style={
          {
            "--technology-color": logo.color,
            maskImage: `url(/icons/${logo.slug}.svg)`,
            WebkitMaskImage: `url(/icons/${logo.slug}.svg)`,
          } as CSSProperties
        }
      />
    );
  const Icon =
    name === "SQL"
      ? Database
      : name.includes("Auth") || ["bcrypt", "RBAC", "RLS"].includes(name)
        ? ShieldCheck
        : name.includes("API")
          ? Network
          : name === "Zustand"
            ? Layers
            : name === "Groq API"
              ? BrainCircuit
              : name.includes("CRUD")
                ? KeyRound
                : Code2;
  return (
    <span
      className="technology-icon technology-icon-generic"
      aria-hidden="true"
    >
      <Icon strokeWidth={1.3} />
    </span>
  );
}
