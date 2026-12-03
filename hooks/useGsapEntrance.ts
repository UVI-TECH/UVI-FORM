"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

export default function useGsapEntrance<T extends HTMLElement>() {
  const scope = useRef<T>(null);

  useEffect(() => {
    const root = scope.current;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!root || prefersReducedMotion) {
      return;
    }

    const context = gsap.context(() => {
      gsap.fromTo(
        "[data-gsap-reveal]",
        { autoAlpha: 0, y: 18 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.07,
          ease: "power3.out",
          clearProps: "transform",
        },
      );
    }, root);

    return () => context.revert();
  }, []);

  return scope;
}
