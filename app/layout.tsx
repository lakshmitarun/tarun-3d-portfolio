import Link from "next/link";
import type { Metadata } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import { Navigation } from "@/components/navigation";
import { Progress } from "@/components/effects";
import { SpaceBackdrop } from "@/components/space-backdrop";
import { hasResume, siteUrl } from "@/lib/data";
import "./globals.css";
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
const space = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space",
  display: "swap",
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});
const description =
  "Full-Stack Developer specializing in React.js, Next.js, TypeScript, Node.js, PostgreSQL, and AI-powered web applications. Explore my projects, technical skills, and professional experience.";
export const metadata: Metadata = {
  ...(siteUrl
    ? { metadataBase: new URL(siteUrl), alternates: { canonical: siteUrl } }
    : {}),
  title: {
    default: "Lakshmi Tarun Palivela | Full-Stack Developer",
    template: "%s | Lakshmi Tarun Palivela",
  },
  description,
  openGraph: {
    title: "Lakshmi Tarun Palivela | Full-Stack Developer",
    description,
    type: "website",
    locale: "en_IN",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lakshmi Tarun Palivela | Full-Stack Developer",
    description,
  },
  icons: { icon: "/icon.svg", apple: "/apple-icon" },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${space.variable} ${mono.variable}`}>
        <Providers>
          <SpaceBackdrop />
          <a className="skip-link" href="#main">
            Skip to content
          </a>
          <Progress />
          <Navigation resume={hasResume} />
          {children}
          <footer>
            <div className="container footer-top">
              <Link href="/#home" className="brand">
                <span className="footer-monogram">LT</span>
                <span>
                  tarun<span className="accent">.</span>
                </span>
              </Link>
              <p>
                Lakshmi Tarun Palivela
                <br />
                <span>Full-Stack Developer</span>
              </p>
              <div className="footer-links">
                <a
                  href="https://github.com/lakshmitarun"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
                <a
                  href="https://www.linkedin.com/in/lakshmi-tarun-palivela-010582292"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn
                </a>
                <Link href="/#projects">Projects</Link>
                <Link href="/#contact">Contact</Link>
                <Link href="/#home">Back to top ↑</Link>
              </div>
            </div>
            <div className="container footer-bottom">
              <span>© {new Date().getFullYear()} Lakshmi Tarun Palivela.</span>
              <span>Designed and developed by Lakshmi Tarun Palivela.</span>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
