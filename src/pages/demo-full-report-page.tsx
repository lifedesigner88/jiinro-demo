import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link, useLoaderData, useLocation } from "react-router-dom";

import { Reveal, useScrollToTopOnMount } from "../lib/design-canvas-shared";
import type { TenPageReport } from "./demo-detail-page";

type Variant = "minimal" | "balanced" | "bold";

type Theme = {
  bg: string;
  ink: string;
  muted: string;
  line: string;
  accent: string;
  card: string;
  softBg: string;
  tocBg: string;
  tocInk?: string;
  tocMuted?: string;
  headFont: string;
  heroBg: string;
  heroInk: string;
};

const THEMES: Record<Variant, Theme> = {
  minimal: {
    bg: "#FAF8F3",
    ink: "#0A1A35",
    muted: "#6B83AE",
    line: "rgba(10,26,53,0.1)",
    accent: "oklch(0.52 0.08 255)",
    card: "#fff",
    softBg: "rgba(10,26,53,0.03)",
    tocBg: "#FAF8F3",
    headFont: "var(--font-pretendard)",
    heroBg: "#FAF8F3",
    heroInk: "#0A1A35",
  },
  balanced: {
    bg: "linear-gradient(180deg, #070F22 0%, #0A1A35 40%, #0F2344 100%)",
    ink: "#EEF1F7",
    muted: "#A6B6D0",
    line: "rgba(255,255,255,0.08)",
    accent: "oklch(0.72 0.07 255)",
    card: "rgba(255,255,255,0.04)",
    softBg: "rgba(255,255,255,0.03)",
    tocBg: "rgba(255,255,255,0.03)",
    headFont: "var(--font-pretendard)",
    heroBg: "linear-gradient(165deg, oklch(0.52 0.08 255), oklch(0.42 0.09 255))",
    heroInk: "#FAF8F3",
  },
  bold: {
    bg: "#FAF8F3",
    ink: "#0A1A35",
    muted: "#6B83AE",
    line: "rgba(10,26,53,0.12)",
    accent: "oklch(0.52 0.08 255)",
    card: "#fff",
    softBg: "rgba(10,26,53,0.03)",
    tocBg: "#0A1A35",
    tocInk: "#FAF8F3",
    tocMuted: "#A6B6D0",
    headFont: "var(--font-serif)",
    heroBg: "#070F22",
    heroInk: "#FAF8F3",
  },
};

const BACK_PATH: Record<Variant, string> = {
  minimal: "/demo1/summary",
  balanced: "/demo1/summary",
  bold: "/demo1/summary",
};

function ChecklistCard({
  section,
  variant,
  t,
  checks,
  toggle,
}: {
  section: TenPageReport["sections"][number];
  variant: Variant;
  t: Theme;
  checks: Record<string, boolean>;
  toggle: (key: string) => void;
}) {
  const actions = section.action_items ?? [];
  const cardBg = variant === "balanced" ? "rgba(255,255,255,0.04)" : "#fff";
  const cardBorder =
    variant === "balanced" ? "1px solid rgba(255,255,255,0.08)" : `1px solid ${t.line}`;
  const cardShadow = variant === "balanced" ? "none" : "0 2px 14px rgba(10,26,53,0.05)";
  const bodyInk = variant === "balanced" ? "#D4DCE8" : "#223F6E";

  const doneCount = actions.filter((_, i) => checks[`${section.section_id}::${i}`]).length;
  const pct = actions.length > 0 ? Math.round((doneCount / actions.length) * 100) : 0;

  return (
    <div
      style={{
        padding: "20px 22px",
        borderRadius: 16,
        background: cardBg,
        border: cardBorder,
        boxShadow: cardShadow,
      }}
    >
      <div
        style={{
          fontSize: 10,
          letterSpacing: "0.22em",
          textTransform: "uppercase",
          color: t.accent,
          fontWeight: 600,
          marginBottom: 4,
          display: "flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        <span
          style={{
            width: 5,
            height: 5,
            borderRadius: "50%",
            background: t.accent,
            boxShadow: `0 0 0 3px ${t.accent}22`,
            animation: "full-pulse 2.2s ease-in-out infinite",
          }}
        />
        Section {String(section.page_no).padStart(2, "0")}
      </div>
      <div
        style={{
          fontFamily: t.headFont,
          fontSize: 15,
          fontWeight: variant === "bold" ? 500 : 700,
          letterSpacing: "-0.015em",
          color: t.ink,
          marginBottom: 14,
          lineHeight: 1.3,
        }}
      >
        이 섹션의 실행 체크리스트
      </div>

      {actions.length === 0 ? (
        <div style={{ fontSize: 12, color: t.muted, lineHeight: 1.6 }}>
          이 섹션엔 별도 액션이 없습니다.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {actions.map((a, i) => {
            const key = `${section.section_id}::${i}`;
            const done = !!checks[key];
            return (
              <label
                key={`${section.section_id}-${i}`}
                style={{
                  display: "grid",
                  gridTemplateColumns: "18px 1fr",
                  gap: 10,
                  padding: "10px 0",
                  borderBottom: i < actions.length - 1 ? `1px solid ${t.line}` : "none",
                  cursor: "pointer",
                  alignItems: "flex-start",
                }}
              >
                <span
                  role="checkbox"
                  aria-checked={done}
                  onClick={() => toggle(key)}
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: 5,
                    border: done
                      ? "none"
                      : `1.5px solid ${variant === "balanced" ? "rgba(255,255,255,0.25)" : "rgba(10,26,53,0.28)"}`,
                    background: done ? t.accent : "transparent",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    marginTop: 1,
                    transition: "all .2s cubic-bezier(0.16,1,0.3,1)",
                    transform: done ? "scale(1.05)" : "scale(1)",
                  }}
                >
                  {done ? (
                    <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                      <path
                        d="M2.5 6.2l2.2 2.2L9.5 3.6"
                        stroke="#FAF8F3"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : null}
                </span>
                <span
                  onClick={() => toggle(key)}
                  style={{
                    fontSize: 12.5,
                    lineHeight: 1.55,
                    color: done ? t.muted : bodyInk,
                    textDecoration: done ? "line-through" : "none",
                    textDecorationColor: t.muted,
                    transition: "color .2s, text-decoration .2s",
                    letterSpacing: "-0.005em",
                  }}
                >
                  {a}
                </span>
              </label>
            );
          })}
        </div>
      )}

      {actions.length > 0 ? (
        <div style={{ marginTop: 14, paddingTop: 12, borderTop: `1px solid ${t.line}` }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 11,
              color: t.muted,
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              marginBottom: 6,
            }}
          >
            <span>완료</span>
            <span style={{ color: t.accent }}>
              {doneCount} / {actions.length} · {pct}%
            </span>
          </div>
          <div style={{ height: 3, background: t.line, borderRadius: 3, overflow: "hidden" }}>
            <div
              style={{
                height: "100%",
                background: t.accent,
                width: `${pct}%`,
                transition: "width .5s cubic-bezier(0.16,1,0.3,1)",
              }}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function FullReport({ data, variant }: { data: TenPageReport; variant: Variant }) {
  useScrollToTopOnMount();
  const t = THEMES[variant];
  const sections = data.sections ?? [];
  const [activeId, setActiveId] = useState<string | undefined>(sections[0]?.section_id);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const location = useLocation();
  const backPath = BACK_PATH[variant];
  const backTarget = { pathname: backPath, search: location.search };

  const storageKey = `fullreport-checks-${variant}-${data.session_id ?? "default"}`;
  const [checks, setChecks] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) ?? "{}") as Record<string, boolean>;
    } catch {
      return {};
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(checks));
    } catch {
      /* storage unavailable — ignore */
    }
  }, [checks, storageKey]);
  const toggleCheck = (key: string) => {
    setChecks((c) => ({ ...c, [key]: !c[key] }));
  };

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActiveId(e.target.id);
        });
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 },
    );
    Object.values(sectionRefs.current).forEach((el) => {
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [sections.length]);

  const scrollTo = (id: string) => {
    const el = sectionRefs.current[id];
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 32;
    window.scrollTo({ top, behavior: "smooth" });
  };

  const dark = variant === "balanced";
  const activeSection = sections.find((s) => s.section_id === activeId) ?? sections[0];

  const rootStyle: CSSProperties = {
    minHeight: "100vh",
    background: t.bg,
    color: t.ink,
    fontFamily: "var(--font-pretendard)",
  };

  const heroStyle: CSSProperties = {
    position: "relative",
    padding: "44px 56px 36px",
    background: t.heroBg,
    color: t.heroInk,
    borderBottom: `1px solid ${t.line}`,
    overflow: "hidden",
  };

  return (
    <div style={rootStyle}>
      <style>{`
        @keyframes full-pulse {
          0%, 100% { box-shadow: 0 0 0 3px ${t.accent}22; transform: scale(1); }
          50%      { box-shadow: 0 0 0 6px ${t.accent}11; transform: scale(1.18); }
        }
      `}</style>

      {/* Hero */}
      <div style={heroStyle}>
        {dark ? (
          <div
            style={{
              position: "absolute",
              top: -150,
              right: -150,
              width: 420,
              height: 420,
              borderRadius: "50%",
              background: "radial-gradient(circle, oklch(0.72 0.07 255 / 0.25), transparent 60%)",
              filter: "blur(20px)",
              pointerEvents: "none",
            }}
          />
        ) : null}

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Link
              to={backTarget}
              style={{
                background: "transparent",
                border: `1px solid ${dark ? "rgba(255,255,255,0.2)" : t.line}`,
                color: "inherit",
                padding: "7px 14px",
                borderRadius: 999,
                fontSize: 12,
                cursor: "pointer",
                letterSpacing: "-0.005em",
                fontFamily: "var(--font-pretendard)",
                textDecoration: "none",
              }}
            >
              ← 요약으로
            </Link>
            <Link
              to="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "7px 14px",
                border: `1px solid ${dark ? "rgba(255,255,255,0.25)" : t.line}`,
                borderRadius: 999,
                color: "inherit",
                textDecoration: "none",
                fontSize: 12,
                fontWeight: variant === "bold" ? 700 : 600,
                letterSpacing: variant === "bold" ? "0.3em" : "-0.005em",
                fontFamily: "var(--font-pretendard)",
              }}
            >
              ← {variant === "bold" ? "HOME" : "home"}
            </Link>
          </div>
          <div style={{ fontSize: 12, opacity: 0.75, textAlign: "right", lineHeight: 1.6 }}>
            Report · {data.session_id}
            <br />
            {new Date(data.generated_at).toLocaleDateString("ko-KR", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </div>
        </div>

        <div style={{ marginTop: 40, position: "relative" }}>
          <div
            style={{
              fontSize: 11,
              letterSpacing: "0.28em",
              fontWeight: 600,
              color: dark
                ? "oklch(0.86 0.04 255)"
                : variant === "bold"
                  ? "oklch(0.52 0.08 255)"
                  : t.accent,
              textTransform: "uppercase",
            }}
          >
            Full Dossier · 전체 리포트
          </div>
          <h1
            style={{
              fontFamily: t.headFont,
              fontSize: variant === "bold" ? 64 : 44,
              fontWeight: variant === "bold" ? 500 : 700,
              letterSpacing: "-0.025em",
              lineHeight: 1.05,
              margin: "12px 0 6px",
            }}
          >
            {data.student_name}{" "}
            <span style={{ fontWeight: 400, opacity: 0.55, fontSize: "0.55em" }}>학생</span>
          </h1>
          <div style={{ fontSize: 15, opacity: 0.8 }}>
            {variant === "bold" ? (
              <span style={{ fontFamily: "var(--font-serif)", fontStyle: "italic" }}>
                A ten-page dossier · 총 {sections.length}개 섹션
              </span>
            ) : (
              <>중학교 3학년 · 총 {sections.length}개 섹션의 본문 리포트</>
            )}
          </div>
        </div>
      </div>

      {/* Body: TOC sidebar + main content + right rail */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "240px minmax(0, 1fr) 320px",
          gap: 0,
        }}
      >
        {/* TOC wrapper — stretches to row height so sticky works */}
        <div
          style={{
            position: "relative",
            background: variant === "bold" ? t.tocBg : "transparent",
            borderRight: variant !== "bold" ? `1px solid ${t.line}` : "none",
          }}
        >
          <aside
            style={{
              position: "sticky",
              top: 0,
              padding: "36px 24px 36px 56px",
              color: variant === "bold" ? t.tocInk : t.ink,
              maxHeight: "100vh",
              overflowY: "auto",
            }}
          >
            <div
              style={{
                fontSize: 11,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                fontWeight: 600,
                color: variant === "bold" ? t.tocMuted : t.muted,
                marginBottom: 18,
              }}
            >
              목차 · Contents
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {sections.map((s) => {
                const active = activeId === s.section_id;
                return (
                  <button
                    key={s.section_id}
                    onClick={() => scrollTo(s.section_id)}
                    onMouseEnter={(e) => {
                      if (!active) e.currentTarget.style.transform = "translateX(3px)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateX(0)";
                    }}
                    style={{
                      textAlign: "left",
                      background: "transparent",
                      border: "none",
                      padding: "8px 0",
                      fontFamily: "var(--font-pretendard)",
                      fontSize: 13,
                      lineHeight: 1.5,
                      color: active
                        ? dark
                          ? "#FAF8F3"
                          : t.accent
                        : variant === "bold"
                          ? t.tocMuted
                          : t.muted,
                      fontWeight: active ? 700 : 400,
                      cursor: "pointer",
                      display: "grid",
                      gridTemplateColumns: "28px 1fr",
                      gap: 8,
                      alignItems: "baseline",
                      transition: "color .2s, font-weight .2s, transform .2s",
                      letterSpacing: "-0.005em",
                    }}
                  >
                    <span
                      style={{
                        fontFamily:
                          variant === "bold" ? "var(--font-serif)" : "var(--font-pretendard)",
                        fontStyle: variant === "bold" ? "italic" : "normal",
                        fontSize: 12,
                        fontWeight: active ? 700 : 400,
                        color: active
                          ? dark
                            ? "oklch(0.86 0.04 255)"
                            : t.accent
                          : variant === "bold"
                            ? t.tocMuted
                            : t.muted,
                      }}
                    >
                      {String(s.page_no).padStart(2, "0")}
                    </span>
                    <span>{s.title}</span>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>

        {/* Main content */}
        <main style={{ padding: "36px 48px 100px", minWidth: 0 }}>
          {sections.map((s, i) => (
            <Reveal key={s.section_id}>
              <section
                id={s.section_id}
                ref={(el) => {
                  sectionRefs.current[s.section_id] = el;
                }}
                style={{
                  paddingTop: i === 0 ? 0 : 48,
                  paddingBottom: 48,
                  borderBottom: i < sections.length - 1 ? `1px solid ${t.line}` : "none",
                  scrollMarginTop: 32,
                }}
              >
                <div
                  style={{ display: "flex", alignItems: "baseline", gap: 14, marginBottom: 10 }}
                >
                  <span
                    style={{
                      fontFamily: variant === "bold" ? "var(--font-serif)" : "var(--font-pretendard)",
                      fontStyle: variant === "bold" ? "italic" : "normal",
                      fontSize: variant === "bold" ? 28 : 14,
                      fontWeight: variant === "bold" ? 500 : 600,
                      color: t.accent,
                      letterSpacing: variant === "bold" ? "-0.02em" : "0.1em",
                    }}
                  >
                    {variant === "bold" ? `0${s.page_no}`.slice(-2) : `PAGE ${s.page_no}`}
                  </span>
                  <span
                    style={{
                      fontSize: 11,
                      letterSpacing: "0.2em",
                      textTransform: "uppercase",
                      color: t.muted,
                      fontWeight: 600,
                    }}
                  >
                    {s.section_id.replace(/^section_\d+_/, "").replace(/_/g, " ")}
                  </span>
                </div>

                <h2
                  style={{
                    fontFamily: t.headFont,
                    fontSize: variant === "bold" ? 40 : 28,
                    fontWeight: variant === "bold" ? 500 : 700,
                    letterSpacing: "-0.025em",
                    lineHeight: 1.15,
                    margin: "0 0 16px",
                    color: t.ink,
                  }}
                >
                  {s.title}
                </h2>

                {s.summary ? (
                  <div
                    style={{
                      padding: variant === "balanced" ? "18px 22px" : "16px 0 16px 20px",
                      borderLeft: variant === "balanced" ? undefined : `2px solid ${t.accent}`,
                      background: variant === "balanced" ? t.card : "transparent",
                      border: variant === "balanced" ? `1px solid ${t.line}` : undefined,
                      borderRadius: variant === "balanced" ? 14 : undefined,
                      marginBottom: 22,
                      fontFamily: variant === "bold" ? "var(--font-serif)" : "var(--font-pretendard)",
                      fontSize: variant === "bold" ? 19 : 16,
                      lineHeight: 1.7,
                      color:
                        variant === "balanced"
                          ? t.ink
                          : variant === "bold"
                            ? t.ink
                            : "#223F6E",
                      textWrap: "pretty",
                      letterSpacing: "-0.005em",
                    }}
                  >
                    {s.summary}
                  </div>
                ) : null}

                {s.body ? (
                  <p
                    style={{
                      fontSize: 15,
                      lineHeight: 1.85,
                      color: variant === "balanced" ? "#D4DCE8" : "#223F6E",
                      margin: "0 0 24px",
                      textWrap: "pretty",
                      letterSpacing: "-0.005em",
                    }}
                  >
                    {s.body}
                  </p>
                ) : null}

                {s.evidence && s.evidence.length > 0 ? (
                  <div style={{ marginBottom: 22 }}>
                    <div
                      style={{
                        fontSize: 11,
                        letterSpacing: "0.2em",
                        textTransform: "uppercase",
                        color: t.muted,
                        fontWeight: 600,
                        marginBottom: 12,
                      }}
                    >
                      Evidence · 근거
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {s.evidence.map((ev, idx) => (
                        <div
                          key={`${s.section_id}-ev-${idx}`}
                          style={{
                            padding: "12px 16px",
                            background: t.softBg,
                            border: variant === "balanced" ? `1px solid ${t.line}` : "none",
                            borderRadius: 10,
                            fontSize: 13.5,
                            lineHeight: 1.7,
                            color: variant === "balanced" ? "#D4DCE8" : "#3A5788",
                            display: "grid",
                            gridTemplateColumns: "20px 1fr",
                            gap: 10,
                            alignItems: "baseline",
                          }}
                        >
                          <span style={{ fontSize: 11, color: t.muted, fontWeight: 600 }}>
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span>{ev}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {s.action_items && s.action_items.length > 0 ? (
                  <div>
                    <div
                      style={{
                        fontSize: 11,
                        letterSpacing: "0.2em",
                        textTransform: "uppercase",
                        color: t.accent,
                        fontWeight: 600,
                        marginBottom: 12,
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <span
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          background: t.accent,
                        }}
                      />
                      Next · 다음 단계
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      {s.action_items.map((a, idx) => (
                        <div
                          key={`${s.section_id}-ai-${idx}`}
                          style={{
                            display: "grid",
                            gridTemplateColumns: "24px 1fr",
                            gap: 10,
                            fontSize: 14,
                            lineHeight: 1.7,
                            color: variant === "balanced" ? "#EEF1F7" : t.ink,
                          }}
                        >
                          <span
                            style={{
                              fontFamily:
                                variant === "bold"
                                  ? "var(--font-serif)"
                                  : "var(--font-pretendard)",
                              fontStyle: variant === "bold" ? "italic" : "normal",
                              color: t.accent,
                              fontWeight: 600,
                              fontSize: 13,
                            }}
                          >
                            →
                          </span>
                          <span>{a}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </section>
            </Reveal>
          ))}

          <div
            style={{
              marginTop: 48,
              paddingTop: 24,
              borderTop: `1px solid ${t.line}`,
              fontSize: 12,
              color: t.muted,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span>
              © AtelierPath 2026 · {data.student_name} · {sections.length}p Full Dossier
            </span>
            <Link
              to={backTarget}
              style={{
                background: variant === "balanced" ? "#FAF8F3" : "#0A1A35",
                color: variant === "balanced" ? "#0A1A35" : "#FAF8F3",
                border: "none",
                padding: "10px 18px",
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: "var(--font-pretendard)",
                textDecoration: "none",
              }}
            >
              ← 한 페이지 요약으로
            </Link>
          </div>
        </main>

        {/* Right rail — profile + checklist */}
        <div style={{ position: "relative" }}>
          <aside
            style={{
              position: "sticky",
              top: 0,
              padding: "36px 40px 36px 16px",
              maxHeight: "100vh",
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: 14,
            }}
          >
            {activeSection ? (
              <ChecklistCard
                section={activeSection}
                variant={variant}
                t={t}
                checks={checks}
                toggle={toggleCheck}
              />
            ) : null}
          </aside>
        </div>
      </div>
    </div>
  );
}

export function DemoMinimalDetailPage() {
  const data = useLoaderData() as TenPageReport;
  return <FullReport data={data} variant="minimal" />;
}

export function DemoBalancedDetailPage() {
  const data = useLoaderData() as TenPageReport;
  return <FullReport data={data} variant="balanced" />;
}

export function DemoBoldDetailPage() {
  const data = useLoaderData() as TenPageReport;
  return <FullReport data={data} variant="bold" />;
}
