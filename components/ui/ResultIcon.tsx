"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { prefersReducedMotion } from "@/lib/motion";

/** Ícono de resultado que se "dibuja": círculo y luego el check (o la X). */
export default function ResultIcon({ tone }: { tone: "ok" | "error" }) {
  const svg = useRef<SVGSVGElement>(null);
  const ok = tone === "ok";

  useLayoutEffect(() => {
    const node = svg.current;
    if (!node || prefersReducedMotion()) return;
    const paths = node.querySelectorAll("[data-draw]");
    const tl = gsap.timeline({ delay: 0.15 });
    tl.fromTo(paths, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.55, ease: "power2.inOut", stagger: 0.22 })
      .fromTo(node, { scale: 0.85 }, { scale: 1, duration: 0.6, ease: "back.out(2.4)" }, 0);
    return () => {
      tl.kill();
    };
  }, []);

  return (
    <svg
      ref={svg}
      aria-hidden="true"
      viewBox="0 0 88 88"
      fill="none"
      className={`mx-auto size-22 ${ok ? "text-menta" : "text-error"}`}
    >
      <circle data-draw cx="44" cy="44" r="40" pathLength={1} strokeDasharray="1" stroke="currentColor" strokeWidth="4" />
      {ok ? (
        <path data-draw d="M28 45l11 11 21-23" pathLength={1} strokeDasharray="1" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path data-draw d="M31 31l26 26M57 31L31 57" pathLength={1} strokeDasharray="1" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      )}
    </svg>
  );
}
