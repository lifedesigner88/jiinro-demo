import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link, useLoaderData } from "react-router-dom";

import { Reveal, useCountUp, useScrollToTopOnMount } from "../lib/design-canvas-shared";
import {
  BOLD_THEME as T,
  type ScoreCardItem,
  type SummaryPage,
  type UniversityCard,
} from "../lib/demo0425-shared";

type LoaderData = SummaryPage & { student_name: string; published_at: string };

const styles: Record<string, CSSProperties> = {
  root: {
    width: "100%",
    minHeight: "100vh",
    background: T.heroBg,
    color: T.heroInk,
    fontFamily: "var(--font-pretendard)",
    position: "relative",
    overflow: "hidden",
  },
  cover: {
    position: "relative",
    padding: "40px 60px 64px",
    background:
      "radial-gradient(circle at 85% 30%, oklch(0.52 0.1 255 / 0.45), transparent 50%),radial-gradient(circle at 10% 90%, oklch(0.42 0.08 255 / 0.35), transparent 55%),linear-gradient(180deg, #070F22, #0A1A35)",
    borderBottom: "1px solid rgba(255,255,255,0.08)",
  },
  topbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    position: "relative",
    paddingBottom: 28,
    borderBottom: "1px solid rgba(255,255,255,0.08)",
  },
  brand: { display: "flex", alignItems: "center", gap: 12 },
  brandWord: { fontSize: 14, letterSpacing: "0.3em", fontWeight: 500 },
  issueTag: {
    fontFamily: "var(--font-serif)",
    fontStyle: "italic",
    fontSize: 13,
    color: "#A6B6D0",
  },
  magazineRow: {
    display: "grid",
    gridTemplateColumns: "1.1fr 1fr",
    gap: 40,
    marginTop: 40,
    position: "relative",
  },
  leftCol: { display: "flex", flexDirection: "column" },
  kicker: {
    fontSize: 11,
    letterSpacing: "0.3em",
    fontWeight: 600,
    color: "oklch(0.86 0.04 255)",
    textTransform: "uppercase",
  },
  volume: {
    fontFamily: "var(--font-serif)",
    fontSize: 13,
    fontStyle: "italic",
    color: "#A6B6D0",
    marginTop: 6,
  },
  megaName: {
    fontFamily: "var(--font-serif)",
    fontSize: 120,
    lineHeight: 0.9,
    fontWeight: 500,
    letterSpacing: "-0.04em",
    margin: "20px 0 8px",
  },
  megaSub: {
    fontFamily: "var(--font-serif)",
    fontStyle: "italic",
    fontSize: 22,
    color: "#A6B6D0",
    fontWeight: 400,
    letterSpacing: "-0.01em",
  },
  quote: {
    marginTop: 36,
    fontFamily: "var(--font-serif)",
    fontSize: 22,
    fontWeight: 400,
    fontStyle: "italic",
    lineHeight: 1.55,
    color: "#D4DCE8",
    letterSpacing: "-0.01em",
    borderLeft: "2px solid oklch(0.72 0.07 255)",
    paddingLeft: 20,
    maxWidth: 560,
  },
  byline: {
    marginTop: 28,
    fontSize: 12,
    color: "#6B83AE",
    letterSpacing: "0.1em",
    textTransform: "uppercase",
  },
  rightCol: {
    alignSelf: "end",
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    textAlign: "right",
  },
  scoreLabel: {
    fontSize: 11,
    letterSpacing: "0.3em",
    color: "oklch(0.86 0.04 255)",
    textTransform: "uppercase",
    fontWeight: 600,
  },
  megaScore: {
    fontFamily: "var(--font-serif)",
    fontSize: 240,
    lineHeight: 0.82,
    fontWeight: 500,
    letterSpacing: "-0.06em",
    marginTop: 12,
    background: "linear-gradient(180deg, #FAF8F3 0%, oklch(0.86 0.04 255) 100%)",
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    WebkitTextFillColor: "transparent",
    fontVariantNumeric: "tabular-nums",
  },
  scoreBase: {
    fontFamily: "var(--font-serif)",
    fontSize: 24,
    color: "#6B83AE",
    fontStyle: "italic",
    marginTop: -10,
  },
  schoolLine: {
    fontFamily: "var(--font-serif)",
    fontSize: 34,
    fontWeight: 500,
    letterSpacing: "-0.02em",
    marginTop: 20,
  },
  schoolReason: {
    fontSize: 14,
    lineHeight: 1.65,
    color: "#A6B6D0",
    marginTop: 12,
    maxWidth: 420,
    textAlign: "right",
  },
  coverBottom: {
    marginTop: 56,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderTop: "1px solid rgba(255,255,255,0.08)",
    paddingTop: 20,
    fontSize: 12,
    color: "#A6B6D0",
    letterSpacing: "0.1em",
  },
  body: {
    background: T.bg,
    color: T.ink,
    padding: "80px 60px 72px",
  },
  pullSmall: {
    fontSize: 13,
    color: T.muted,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    fontWeight: 600,
    marginBottom: 18,
  },
  pullQuote: {
    fontFamily: T.headFont,
    fontSize: 38,
    fontWeight: 500,
    lineHeight: 1.2,
    letterSpacing: "-0.02em",
    color: T.ink,
    maxWidth: 960,
    textWrap: "pretty" as CSSProperties["textWrap"],
  },
  directionStrip: {
    marginTop: 28,
    padding: "18px 24px",
    background: "#fff",
    border: `1px solid ${T.line}`,
    borderRadius: 14,
    fontSize: 15,
    lineHeight: 1.65,
    color: T.bodyInk,
    boxShadow: "0 2px 14px rgba(10,26,53,0.04)",
  },
  splitTwo: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, marginTop: 72 },
  colTitle: {
    fontFamily: T.headFont,
    fontSize: 32,
    fontWeight: 500,
    letterSpacing: "-0.02em",
    marginBottom: 24,
    color: T.ink,
  },
  colTitleSub: {
    fontFamily: T.headFont,
    fontStyle: "italic",
    fontSize: 15,
    color: T.muted,
    marginLeft: 8,
    fontWeight: 400,
  },
  itemRow: {
    display: "grid",
    gridTemplateColumns: "60px 1fr",
    gap: 16,
    padding: "20px 0",
    borderTop: `1px solid ${T.line}`,
    fontSize: 15,
    lineHeight: 1.7,
    color: T.bodyInk,
  },
  bigNum: {
    fontFamily: T.headFont,
    fontSize: 40,
    fontWeight: 500,
    lineHeight: 1,
    color: T.accent,
    letterSpacing: "-0.02em",
  },
  bigNumNeutral: { color: "#A6B6D0" },

  scoresHead: { marginTop: 88, display: "flex", alignItems: "baseline", gap: 14 },
  scoresTitle: {
    fontFamily: T.headFont,
    fontSize: 32,
    fontWeight: 500,
    letterSpacing: "-0.02em",
    color: T.ink,
  },
  scoresSub: {
    fontFamily: T.headFont,
    fontStyle: "italic",
    fontSize: 15,
    color: T.muted,
    fontWeight: 400,
  },
  scoresGrid: {
    marginTop: 24,
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
    gap: 0,
    background: "#fff",
    border: `1px solid ${T.line}`,
    borderRadius: 16,
    overflow: "hidden",
  },
  scoreCell: {
    padding: "22px 24px",
    borderRight: `1px solid ${T.line}`,
    borderBottom: `1px solid ${T.line}`,
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  scoreCellLabel: {
    fontSize: 11,
    letterSpacing: "0.14em",
    color: T.muted,
    textTransform: "uppercase",
    fontWeight: 600,
  },
  scoreVal: {
    fontFamily: T.headFont,
    fontSize: 48,
    fontWeight: 500,
    lineHeight: 1,
    letterSpacing: "-0.03em",
    color: T.ink,
  },
  scoreDesc: {
    fontSize: 12.5,
    lineHeight: 1.6,
    color: T.muted,
    marginTop: 4,
  },
  scoreBar: { height: 3, background: "rgba(10,26,53,0.08)", borderRadius: 3, overflow: "hidden" },
  scoreBarFill: {
    height: "100%",
    background: T.accent,
    transition: "width 1.4s cubic-bezier(0.16,1,0.3,1)",
  },

  univHead: { marginTop: 88, display: "flex", alignItems: "baseline", gap: 14 },
  univGrid: {
    marginTop: 24,
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
    gap: 18,
  },
  univCard: {
    padding: "24px 26px",
    background: "#fff",
    border: `1px solid ${T.line}`,
    borderRadius: 16,
    boxShadow: "0 2px 14px rgba(10,26,53,0.04)",
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  univNum: {
    fontFamily: T.headFont,
    fontStyle: "italic",
    fontSize: 28,
    fontWeight: 500,
    color: T.accent,
    letterSpacing: "-0.03em",
    lineHeight: 1,
  },
  univTitle: {
    fontFamily: T.headFont,
    fontSize: 22,
    fontWeight: 500,
    letterSpacing: "-0.02em",
    color: T.ink,
    lineHeight: 1.25,
  },
  univSub: {
    fontSize: 12,
    color: T.accent,
    fontWeight: 600,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
  },
  univBody: { fontSize: 13.5, lineHeight: 1.65, color: T.bodyInk },
  univMeta: { fontSize: 12.5, lineHeight: 1.6, color: T.muted },

  roadmapBand: {
    marginTop: 88,
    padding: "44px 44px",
    background: "#0A1A35",
    color: "#FAF8F3",
    borderRadius: 20,
    position: "relative",
    overflow: "hidden",
  },
  roadmapGlow: {
    position: "absolute",
    inset: 0,
    background: "radial-gradient(circle at 100% 0%, oklch(0.52 0.1 255 / 0.5), transparent 50%)",
    pointerEvents: "none",
  },
  roadmapHead: {
    position: "relative",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 28,
    zIndex: 1,
  },
  roadmapTitle: {
    fontFamily: T.headFont,
    fontSize: 32,
    fontWeight: 500,
    letterSpacing: "-0.02em",
  },
  roadmapSub: {
    fontFamily: T.headFont,
    fontStyle: "italic",
    fontSize: 15,
    color: "#A6B6D0",
  },
  roadmapGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
    gap: 20,
    position: "relative",
    zIndex: 1,
  },
  roadmapItem: {
    position: "relative",
    paddingTop: 28,
    borderTop: "1px solid rgba(255,255,255,0.2)",
  },
  roadmapIdx: {
    position: "absolute",
    top: -14,
    left: 0,
    background: "#0A1A35",
    padding: "0 12px 0 0",
    fontFamily: T.headFont,
    fontStyle: "italic",
    fontSize: 22,
    color: "oklch(0.86 0.04 255)",
  },
  roadmapText: { fontSize: 14.5, lineHeight: 1.6, color: "#D4DCE8" },

  foot: {
    marginTop: 72,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 24,
    borderTop: `1px solid ${T.line}`,
    fontSize: 12,
    color: T.muted,
  },
  bigCta: {
    display: "inline-flex",
    alignItems: "center",
    gap: 12,
    padding: "16px 28px",
    borderRadius: 999,
    background: "#0A1A35",
    color: "#FAF8F3",
    fontSize: 14,
    fontWeight: 500,
    border: "none",
    cursor: "pointer",
    letterSpacing: "-0.005em",
    transition: "transform .3s var(--ease-spring)",
    textDecoration: "none",
  },
  ctaSecondary: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    padding: "14px 22px",
    borderRadius: 999,
    background: "transparent",
    color: T.ink,
    border: `1px solid ${T.line}`,
    fontSize: 13,
    fontWeight: 500,
    cursor: "pointer",
    textDecoration: "none",
  },
};

function ScoreCell({ item, max, trigger, delay }: { item: ScoreCardItem; max: number; trigger: boolean; delay: number }) {
  const v = useCountUp(item.score, { duration: 1200, trigger, delay });
  const pct = max > 0 ? Math.min(100, Math.round((v / max) * 100)) : 0;
  return (
    <div style={styles.scoreCell}>
      <div style={styles.scoreCellLabel}>{item.label.replace(/\s+/g, " ").trim()}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={styles.scoreVal} className="tnum">
          {v}
        </span>
        <span style={{ fontSize: 13, color: T.muted }}>/ {max}</span>
      </div>
      <div style={styles.scoreBar}>
        <div style={{ ...styles.scoreBarFill, width: `${pct}%` }} />
      </div>
      {item.description ? (
        <div style={styles.scoreDesc}>{item.description.replace(/\s+/g, " ").trim()}</div>
      ) : null}
    </div>
  );
}

function UnivCard({ idx, u }: { idx: number; u: UniversityCard }) {
  return (
    <div style={styles.univCard}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
        <span style={styles.univNum}>{String(idx + 1).padStart(2, "0")}</span>
        <a
          href={u.url}
          target="_blank"
          rel="noreferrer"
          style={{ fontSize: 12, color: T.accent, textDecoration: "none", fontWeight: 600 }}
        >
          학과 페이지 →
        </a>
      </div>
      <div>
        <div style={styles.univTitle}>{u.title}</div>
        <div style={{ ...styles.univSub, marginTop: 6 }}>{u.subtitle}</div>
      </div>
      <div style={styles.univBody}>{u.description}</div>
      <div style={{ height: 1, background: T.line, margin: "4px 0" }} />
      <div style={styles.univMeta}>
        <div>
          <b style={{ color: T.ink, fontWeight: 600 }}>학과 소개</b> — {u.major_intro}
        </div>
        <div style={{ marginTop: 6 }}>
          <b style={{ color: T.ink, fontWeight: 600 }}>전공 과목</b> — {u.subjects}
        </div>
        <div style={{ marginTop: 6 }}>
          <b style={{ color: T.ink, fontWeight: 600 }}>진로</b> — {u.career}
        </div>
      </div>
    </div>
  );
}

export function Demo0425SummaryPage() {
  useScrollToTopOnMount();
  const d = useLoaderData() as LoaderData;

  const blocks = d.blocks;
  const hero = blocks[0];
  const strengths = blocks[1];
  const weaknesses = blocks[2];
  const scores = blocks[3];
  const universities = blocks[4];
  const parentActions = blocks[5];

  const recommended = d.data.one_page_summary as
    | {
        recommended_school?: { school_name?: string; fit_score?: number; brief_reason?: string };
      }
    | undefined;
  const school = recommended?.recommended_school;
  const fitScore = school?.fit_score ?? 0;

  const maxScore = Math.max(10, ...scores.items.map((s) => s.score));

  const coverRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [coverIn, setCoverIn] = useState(false);
  const [bodyIn, setBodyIn] = useState(false);
  useEffect(() => {
    const io1 = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setCoverIn(true);
          io1.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    const io2 = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setBodyIn(true);
          io2.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    if (coverRef.current) io1.observe(coverRef.current);
    if (bodyRef.current) io2.observe(bodyRef.current);
    return () => {
      io1.disconnect();
      io2.disconnect();
    };
  }, []);

  const fitAnim = useCountUp(fitScore, { trigger: coverIn, duration: 1800, delay: 300 });

  const dateLabel = new Date(d.published_at).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const [checks, setChecks] = useState<Record<number, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem("demo0425-parent-actions") ?? "{}") as Record<number, boolean>;
    } catch {
      return {};
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem("demo0425-parent-actions", JSON.stringify(checks));
    } catch {
      /* ignore */
    }
  }, [checks]);

  return (
    <div style={styles.root}>
      <div ref={coverRef} style={styles.cover}>
        <div style={styles.topbar}>
          <Link
            to="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 20px",
              border: "1px solid rgba(250,248,243,0.4)",
              borderRadius: 999,
              color: "#FAF8F3",
              textDecoration: "none",
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: "0.28em",
              background: "rgba(255,255,255,0.05)",
            }}
          >
            ← HOME
          </Link>
          <div style={styles.issueTag}>최종본 · {dateLabel}</div>
        </div>

        <div style={styles.magazineRow}>
          <Reveal>
            <div style={styles.leftCol}>
              <div style={styles.kicker}>AI Admissions Dossier</div>
              <div style={styles.volume}>A parent-ready synthesis</div>
              <div style={styles.megaName}>{d.student_name}</div>
              <div style={styles.megaSub}>— {hero.title}</div>
              <div style={styles.quote}>{hero.headline}</div>
              <div style={styles.byline}>Report by AtelierPath AI · 최종 학부모 리포트</div>
            </div>
          </Reveal>

          <Reveal delay={200}>
            <div style={styles.rightCol}>
              <div style={styles.scoreLabel}>Fit Score · 적합도</div>
              <div style={styles.megaScore} className="tnum">
                {fitAnim || "—"}
              </div>
              <div style={styles.scoreBase}>out of 100</div>
              {school?.school_name ? <div style={styles.schoolLine}>{school.school_name}</div> : null}
              {school?.brief_reason ? <div style={styles.schoolReason}>{school.brief_reason}</div> : null}
            </div>
          </Reveal>
        </div>

        <div style={styles.coverBottom}>
          <div style={{ display: "flex", gap: 28 }}>
            <span>
              <span style={{ fontFamily: T.headFont, fontStyle: "italic", color: "oklch(0.86 0.04 255)", marginRight: 6 }}>
                i.
              </span>
              Snapshot
            </span>
            <span>
              <span style={{ fontFamily: T.headFont, fontStyle: "italic", color: "oklch(0.86 0.04 255)", marginRight: 6 }}>
                ii.
              </span>
              Strengths &amp; Gaps
            </span>
            <span>
              <span style={{ fontFamily: T.headFont, fontStyle: "italic", color: "oklch(0.86 0.04 255)", marginRight: 6 }}>
                iii.
              </span>
              Universities
            </span>
            <span>
              <span style={{ fontFamily: T.headFont, fontStyle: "italic", color: "oklch(0.86 0.04 255)", marginRight: 6 }}>
                iv.
              </span>
              Next
            </span>
          </div>
          <div>
            {d.student_name} · {dateLabel}
          </div>
        </div>
      </div>

      <div ref={bodyRef} style={styles.body}>
        <Reveal>
          <div style={styles.pullSmall}>Overall · 종합 평가</div>
          <div style={styles.pullQuote}>{hero.description}</div>
          <div style={styles.directionStrip}>
            <span style={{ color: T.accent, fontWeight: 700, letterSpacing: "0.04em", fontSize: 12 }}>추천 방향 </span>
            {hero.direction}
          </div>
        </Reveal>

        <div style={styles.splitTwo}>
          <Reveal>
            <div>
              <div style={styles.colTitle}>
                {strengths.title}
                <span style={styles.colTitleSub}>— what shines</span>
              </div>
              {strengths.items.map((st, i) => (
                <div key={st} style={styles.itemRow}>
                  <span style={styles.bigNum}>0{i + 1}</span>
                  <span>{st}</span>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div>
              <div style={styles.colTitle}>
                {weaknesses.title}
                <span style={styles.colTitleSub}>— to cultivate</span>
              </div>
              {weaknesses.items.map((st, i) => (
                <div key={st} style={styles.itemRow}>
                  <span style={{ ...styles.bigNum, ...styles.bigNumNeutral }}>0{i + 1}</span>
                  <span>{st}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        <Reveal>
          <div style={styles.scoresHead}>
            <div style={styles.scoresTitle}>{scores.title}</div>
            <div style={styles.scoresSub}>— wellbeing &amp; personality</div>
          </div>
          <div style={styles.scoresGrid}>
            {scores.items.map((it, i) => (
              <ScoreCell key={i} item={it} max={maxScore} trigger={bodyIn} delay={100 + i * 60} />
            ))}
          </div>
        </Reveal>

        <Reveal>
          <div style={styles.univHead}>
            <div style={styles.scoresTitle}>{universities.title}</div>
            <div style={styles.scoresSub}>— six candidates</div>
          </div>
          <div style={styles.univGrid}>
            {universities.items.map((u, i) => (
              <UnivCard key={u.title} idx={i} u={u} />
            ))}
          </div>
        </Reveal>

        <Reveal>
          <div style={styles.roadmapBand}>
            <div style={styles.roadmapGlow} />
            <div style={styles.roadmapHead}>
              <div>
                <div
                  style={{
                    fontSize: 11,
                    letterSpacing: "0.3em",
                    color: "oklch(0.86 0.04 255)",
                    textTransform: "uppercase",
                    fontWeight: 600,
                    marginBottom: 6,
                  }}
                >
                  Parent Actions
                </div>
                <div style={styles.roadmapTitle}>{parentActions.title}</div>
              </div>
              <div style={styles.roadmapSub}>
                {Object.values(checks).filter(Boolean).length} / {parentActions.items.length} 완료
              </div>
            </div>
            <div style={styles.roadmapGrid}>
              {parentActions.items.map((a, i) => {
                const done = !!checks[i];
                return (
                  <div key={a} style={styles.roadmapItem}>
                    <span style={styles.roadmapIdx}>0{i + 1}</span>
                    <label
                      style={{
                        display: "grid",
                        gridTemplateColumns: "18px 1fr",
                        gap: 10,
                        cursor: "pointer",
                        alignItems: "flex-start",
                      }}
                    >
                      <span
                        onClick={() => setChecks((c) => ({ ...c, [i]: !c[i] }))}
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: 5,
                          border: done ? "none" : "1.5px solid rgba(255,255,255,0.3)",
                          background: done ? "oklch(0.72 0.07 255)" : "transparent",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          marginTop: 3,
                          transition: "all .2s",
                        }}
                      >
                        {done ? (
                          <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                            <path
                              d="M2.5 6.2l2.2 2.2L9.5 3.6"
                              stroke="#070F22"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        ) : null}
                      </span>
                      <span
                        onClick={() => setChecks((c) => ({ ...c, [i]: !c[i] }))}
                        style={{
                          ...styles.roadmapText,
                          textDecoration: done ? "line-through" : "none",
                          opacity: done ? 0.55 : 1,
                        }}
                      >
                        {a}
                      </span>
                    </label>
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>

        <div style={styles.foot}>
          <span>
            © AtelierPath 2026 · {d.student_name} · 최종 요약
          </span>
          <div style={{ display: "flex", gap: 12 }}>
            <Link to="/demo0425/full-report" style={styles.ctaSecondary}>
              전체 리포트 바로 가기
            </Link>
            <Link
              to="/demo0425/questions"
              style={styles.bigCta}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-1px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "none";
              }}
            >
              질문지 확인하기 <span style={{ fontFamily: T.headFont }}>→</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
