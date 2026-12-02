"use client";
import { useEffect, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
export function Progress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  return (
    <motion.div aria-hidden className="scroll-progress" style={{ scaleX }} />
  );
}
export function Reveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={false}
      whileInView={reduce ? {} : { opacity: [0.65, 1], y: [18, 0] }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.65 }}
    >
      {children}
    </motion.div>
  );
}
const titles = [
  "Full-Stack Developer",
  "React & Next.js Developer",
  "AI Application Developer",
  "Problem Solver",
];
export function RotatingTitle() {
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const timer = setInterval(
      () => setIndex((i) => (i + 1) % titles.length),
      3500,
    );
    return () => clearInterval(timer);
  }, [reduced]);
  return (
    <p className="hero-role">
      <span aria-hidden="true">&lt;</span>{" "}
      <span aria-live="off">{titles[index]}</span>{" "}
      <span aria-hidden="true">/&gt;</span>
    </p>
  );
}
