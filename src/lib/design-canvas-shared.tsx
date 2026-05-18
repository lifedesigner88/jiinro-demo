import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { LoaderFunctionArgs } from "react-router-dom";

import { getSessionIdFromLoaderArgs } from "./demo-session";

export type DemoReport = {
  summary_type: string;
  title: string;
  student_name: string;
  session_id: string;
  generated_at: string;
  headline: string;
  student_snapshot: {
    overall_evaluation: string;
    scores: { academic: number; career: number; community: number };
    strengths: string[];
    watch_points: string[];
  };
  recommended_school: { school_name: string; fit_score: number; brief_reason: string };
  student_direction: { interest_keywords: string[]; career_keyword: string };
  next_actions: string[];
  supporting_evidence: string[];
  source_last_page: { page_no: number; section_id: string; title: string };
};

export async function demoReportLoader(args: LoaderFunctionArgs): Promise<DemoReport> {
  const sessionId = getSessionIdFromLoaderArgs(args);
  const response = await fetch(
    `${import.meta.env.BASE_URL}sample-reports/${encodeURIComponent(sessionId)}/09_one_page_summary.json`,
  );
  if (!response.ok) {
    throw new Response("리포트를 불러오지 못했습니다.", { status: response.status });
  }
  return (await response.json()) as DemoReport;
}

export function useScrollToTopOnMount() {
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, []);
}

export function useCountUp(
  target: number,
  { duration = 1200, trigger = true, delay = 0 }: { duration?: number; trigger?: boolean; delay?: number } = {},
) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!trigger) return;
    let raf = 0;
    const start = performance.now() + delay;
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    const tick = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - start) / duration));
      setVal(Math.round(target * ease(t)));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, trigger, duration, delay]);
  return val;
}

export function Reveal({
  children,
  delay = 0,
  style,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  style?: CSSProperties;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setTimeout(() => setShown(true), delay);
            io.unobserve(el);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [delay]);
  return (
    <div ref={ref} className={`reveal ${shown ? "is-in" : ""} ${className}`} style={style}>
      {children}
    </div>
  );
}

export function ScoreRing({
  value = 0,
  size = 180,
  stroke = 10,
  color = "currentColor",
  trackColor = "rgba(255,255,255,0.1)",
  label,
  sublabel,
  labelColor,
  trigger = true,
  delay = 200,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  trackColor?: string;
  label?: (v: number) => ReactNode;
  sublabel?: string;
  labelColor?: string;
  trigger?: boolean;
  delay?: number;
}) {
  const animated = useCountUp(value, { duration: 1400, trigger, delay });
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = c * (animated / 100);
  return (
    <div style={{ position: "relative", width: size, height: size, display: "inline-block" }}>
      <svg width={size} height={size} style={{ display: "block", transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={trackColor} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
          style={{ transition: "stroke-dasharray .1s linear" }}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: labelColor || "inherit",
        }}
      >
        {label ? (
          label(animated)
        ) : (
          <>
            <div className="tnum" style={{ fontSize: size * 0.32, fontWeight: 600, lineHeight: 1 }}>
              {animated}
            </div>
            {sublabel ? (
              <div style={{ fontSize: 12, marginTop: 4, opacity: 0.65 }}>{sublabel}</div>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}

export function BrandMark({ size = 28, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" style={{ display: "block" }}>
      <circle cx="20" cy="20" r="19" stroke={color} strokeWidth="1" opacity="0.4" />
      <path
        d="M12 28 L20 10 L28 28 M15.5 22 L24.5 22"
        stroke={color}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
