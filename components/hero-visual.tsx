"use client";
import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState } from "react";
import { TechnologyIcon } from "./technology-icon";
const Workstation = dynamic(() => import("./workstation"), {
  ssr: false,
  loading: () => null,
});
class SceneBoundary extends Component<
  { children: React.ReactNode; onFailure: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export function HeroVisual() {
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const media = matchMedia(
      "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
    );
    const check = () => {
      if (!media.matches || (navigator.hardwareConcurrency || 4) < 4) {
        setEnabled(false);
        return;
      }
      const c = document.createElement("canvas");
      const context = c.getContext("webgl2") || c.getContext("webgl");
      setEnabled(
        media.matches &&
          Boolean(context) &&
          (navigator.hardwareConcurrency || 4) >= 4,
      );
      if (context) context.getExtension("WEBGL_lose_context")?.loseContext();
    };
    check();
    media.addEventListener("change", check);
    const observer = new IntersectionObserver((e) =>
      setVisible(e[0].isIntersecting),
    );
    if (ref.current) observer.observe(ref.current);
    const visibility = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      media.removeEventListener("change", check);
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  return (
    <div
      className="hero-visual"
      ref={ref}
      role="img"
      aria-label="Floating developer workstation with orbital rings and technology symbols"
    >
      <div className="orbital-grid" />
      <div
        className="static-workstation"
        aria-hidden
        style={{ visibility: enabled && ready ? "hidden" : "visible" }}
      >
        <div className="static-screen">
          <span className="code-purple">const</span> developer = {"{"}
          <br />
          &nbsp; name: <span className="code-green">&apos;Tarun&apos;</span>,
          <br />
          &nbsp; passion:{" "}
          <span className="code-green">&apos;building&apos;</span>,<br />
          &nbsp; coffee: <span className="code-purple">true</span>
          <br />
          {"}"};<br />
          <br />
          <span className="code-muted">{"// ideas into experiences"}</span>
        </div>
        <div className="static-keyboard" />
      </div>
      {enabled && (
        <SceneBoundary onFailure={() => setEnabled(false)}>
          <div className="canvas-layer">
            <Workstation
              active={visible}
              onReady={() => setReady(true)}
              onFailure={() => setEnabled(false)}
            />
          </div>
        </SceneBoundary>
      )}
      <span className="tech-float float-react">
        <TechnologyIcon name="React" />
        <small>React</small>
      </span>
      <span className="tech-float float-ts">
        <TechnologyIcon name="TypeScript" />
        <small>TypeScript</small>
      </span>
      <span className="tech-float float-node">
        <TechnologyIcon name="Node.js" />
        <small>Node.js</small>
      </span>
      <div className="scene-caption">
        <span className="tiny-light" /> CREATIVITY MEETS ENGINEERING
      </div>
    </div>
  );
}
