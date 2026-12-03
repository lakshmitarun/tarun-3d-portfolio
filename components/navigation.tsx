"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { Moon, Sun, Menu, X, FileText } from "lucide-react";
const items = [
  "Home",
  "About",
  "Skills",
  "Experience",
  "Projects",
  "Education",
  "Resume",
  "Contact",
];
export function Navigation() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const { resolvedTheme, setTheme } = useTheme();
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        }),
      { rootMargin: "-15% 0px -65% 0px" },
    );
    document
      .querySelectorAll("main section[id]")
      .forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        document.getElementById("menu-toggle")?.focus();
      }
    }
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, []);
  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Link href="/" className="brand" aria-label="Tarun home">
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path
              d="M7 8v24h13v-5h-8V8zm10 0v5h8v19h5V13h8V8z"
              fill="currentColor"
            />
          </svg>
          <span>
            tarun<span className="accent">.</span>
          </span>
        </Link>
        <nav
          aria-label="Main navigation"
          className={open ? "nav-links is-open" : "nav-links"}
        >
          {items.map((n) => (
            <Link
              key={n}
              className={n === "Resume" ? "nav-resume-menu" : undefined}
              href={`/#${n.toLowerCase()}`}
              aria-current={active === n.toLowerCase() ? "location" : undefined}
              onClick={() => setOpen(false)}
            >
              {n}
            </Link>
          ))}
        </nav>
        <div className="nav-actions">
          <button
            className="icon-button theme-toggle"
            aria-label="Toggle color theme"
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
          >
            <Sun className="sun" size={18} />
            <Moon className="moon" size={18} />
          </button>
          <Link
            className="nav-resume"
            href="/#resume"
            onClick={() => setOpen(false)}
            aria-current={active === "resume" ? "location" : undefined}
          >
            <FileText size={15} /> Resume
          </Link>
          <button
            id="menu-toggle"
            className="icon-button mobile-toggle"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
