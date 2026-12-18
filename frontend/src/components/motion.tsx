"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
}

export function useInView<T extends Element>(rootMargin = "0px 0px -8% 0px") {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    if (typeof IntersectionObserver === "undefined") {
      const t = window.setTimeout(() => setInView(true), 0);
      return () => window.clearTimeout(t);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [inView, rootMargin]);

  return [ref, inView] as const;
}

export function Reveal({
  children,
  delay = 0,
  as,
  id,
  className = "",
  style,
}: {
  children: ReactNode;
  delay?: number;
  as?: ElementType;
  id?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const Tag: ElementType = as ?? "div";
  const [ref, inView] = useInView<HTMLElement>();
  return (
    <Tag
      ref={ref}
      id={id}
      data-reveal={inView ? "in" : "out"}
      className={`reveal ${className}`}
      style={{ ...style, transitionDelay: inView && delay ? `${delay}ms` : undefined }}
    >
      {children}
    </Tag>
  );
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

export function CountUp({
  value,
  format = (n) => String(n),
  fallback = "–",
  duration = 1800,
  delay = 0,
  className,
}: {
  value: number | null;
  format?: (n: number) => string;
  fallback?: string;
  duration?: number;
  delay?: number;
  className?: string;
}) {
  const [ref, inView] = useInView<HTMLSpanElement>("0px");
  const reduced = usePrefersReducedMotion();
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (value === null || !inView || reduced) return;
    let raf = 0;
    let startTs = 0;
    const timer = window.setTimeout(() => {
      const tick = (ts: number) => {
        if (!startTs) startTs = ts;
        const p = Math.min((ts - startTs) / duration, 1);
        setDisplay(p >= 1 ? value : Math.round(value * easeOutCubic(p)));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, delay);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [value, inView, reduced, duration, delay]);

  const text = value === null ? fallback : format(reduced ? value : display);

  const finalText = value === null ? fallback : format(value);
  return (
    <span ref={ref} className={className} aria-label={finalText}>
      <span aria-hidden="true">{text}</span>
    </span>
  );
}
