import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main" className="container not-found">
      <span className="eyebrow">404 · A SMALL DETOUR</span>
      <h1>This page hasn’t been built.</h1>
      <p>Let’s get you back to the work.</p>
      <Link className="button button-primary" href="/">
        Back to portfolio
      </Link>
    </main>
  );
}
