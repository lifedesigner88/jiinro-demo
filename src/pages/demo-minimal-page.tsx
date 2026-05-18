import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link, useLoaderData, useLocation } from "react-router-dom";

import {
  Reveal,
  useCountUp,
  useScrollToTopOnMount,
  type DemoReport,
} from "../lib/design-canvas-shared";

const styles: Record<string, CSSProperties> = {
  root: {
    width: "100%",
    minHeight: "100vh",
    background: "#FAF8F3",
    color: "#0A1A35",
    fontFamily: "var(--font-pretendard)",
    padding: "56px 64px 80px",
    position: "relative",
    overflow: "hidden",
  },
  topbar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 28,
    borderBottom: "1px solid rgba(10,26,53,0.08)",
  },
  brand: { display: "flex", alignItems: "center", gap: 10, color: "#0A1A35" },
  brandName: { fontSize: 15, fontWeight: 600, letterSpacing: "-0.01em" },
  brandTag: { fontSize: 11, color: "#6B83AE", letterSpacing: "0.06em" },
  meta: { fontSize: 12, color: "#6B83AE", textAlign: "right", lineHeight: 1.6 },

  kicker: {
    marginTop: 48,
    fontSize: 11,
    letterSpacing: "0.22em",
    color: "#3A5788",
    textTransform: "uppercase",
    fontWeight: 600,
  },
  name: {
    fontFamily: "var(--font-pretendard)",
    fontSize: 68,
    fontWeight: 500,
    margin: "12px 0 8px",
    letterSpacing: "-0.02em",
    lineHeight: 1.05,
    color: "#0A1A35",
  },
  sub: { fontSize: 16, color: "#3A5788", letterSpacing: "-0.005em" },

  heroRow: {
    marginTop: 56,
    display: "grid",
    gridTemplateColumns: "1fr 1px 1fr",
    gap: 56,
    alignItems: "start",
  },
  vline: { width: 1, alignSelf: "stretch", background: "rgba(10,26,53,0.08)" },

  sentence: {
    fontFamily: "var(--font-pretendard)",
    fontSize: 26,
    fontWeight: 400,
    lineHeight: 1.55,
    color: "#0A1A35",
    letterSpacing: "-0.01em",
    textWrap: "pretty",
  },
  highlight: { color: "oklch(0.52 0.08 255)", fontWeight: 500 },

  fitBlock: { textAlign: "left" },
  fitLabel: {
    fontSize: 11,
    letterSpacing: "0.2em",
    color: "#6B83AE",
    textTransform: "uppercase",
    marginBottom: 12,
  },
  schoolName: {
    fontFamily: "var(--font-pretendard)",
    fontSize: 34,
    fontWeight: 500,
    letterSpacing: "-0.01em",
    margin: "0 0 20px",
  },
  fitScoreLine: { display: "flex", alignItems: "baseline", gap: 10, marginBottom: 18 },
  fitScore: {
    fontFamily: "var(--font-pretendard)",
    fontSize: 88,
    fontWeight: 500,
    color: "oklch(0.52 0.08 255)",
    lineHeight: 1,
    letterSpacing: "-0.04em",
  },
  fitMax: { fontSize: 18, color: "#A6B6D0", fontWeight: 400 },
  fitBar: { height: 3, background: "rgba(10,26,53,0.08)", borderRadius: 2, overflow: "hidden" },
  fitBarFill: {
    height: "100%",
    background: "oklch(0.52 0.08 255)",
    transition: "width 1.4s cubic-bezier(0.16,1,0.3,1)",
  },
  fitReason: {
    fontSize: 14,
    color: "#3A5788",
    lineHeight: 1.7,
    marginTop: 16,
    maxWidth: 340,
  },

  sectionTitle: {
    fontSize: 11,
    letterSpacing: "0.22em",
    color: "#6B83AE",
    textTransform: "uppercase",
    fontWeight: 600,
    marginBottom: 18,
  },

  threeCol: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 40, marginTop: 72 },
  metric: { borderTop: "1px solid rgba(10,26,53,0.1)", paddingTop: 16 },
  metricLabel: { fontSize: 12, color: "#6B83AE", letterSpacing: "0.06em", marginBottom: 10 },
  metricValue: { display: "flex", alignItems: "baseline", gap: 6 },
  metricNum: {
    fontFamily: "var(--font-pretendard)",
    fontSize: 46,
    fontWeight: 500,
    letterSpacing: "-0.02em",
    lineHeight: 1,
  },
  metricUnit: { fontSize: 14, color: "#A6B6D0" },

  twoCol: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 64, marginTop: 72 },
  listItem: {
    display: "flex",
    gap: 14,
    padding: "14px 0",
    borderTop: "1px solid rgba(10,26,53,0.06)",
    fontSize: 14,
    lineHeight: 1.65,
    color: "#223F6E",
  },
  listIdx: {
    fontFamily: "var(--font-pretendard)",
    fontSize: 13,
    color: "oklch(0.52 0.08 255)",
    minWidth: 18,
    paddingTop: 2,
  },
  listIdxNeutral: { color: "#A6B6D0" },

  keywordsRow: { display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 },
  chip: {
    fontSize: 12,
    padding: "6px 12px",
    borderRadius: 999,
    border: "1px solid rgba(10,26,53,0.12)",
    color: "#223F6E",
  },

  footer: {
    marginTop: 80,
    paddingTop: 24,
    borderTop: "1px solid rgba(10,26,53,0.08)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: 12,
    color: "#6B83AE",
  },
  btn: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    padding: "12px 20px",
    borderRadius: 999,
    background: "#0A1A35",
    color: "#FAF8F3",
    fontSize: 13,
    fontWeight: 500,
    border: "none",
    cursor: "pointer",
    letterSpacing: "-0.005em",
    transition: "transform .3s var(--ease-spring), background .2s",
  },
};

export function DemoMinimalPage() {
  useScrollToTopOnMount();
  const r = useLoaderData() as DemoReport;
  const s = r.student_snapshot;
  const location = useLocation();

  const fitRef = useRef<HTMLDivElement>(null);
  const [fitShown, setFitShown] = useState(false);
  useEffect(() => {
    const el = fitRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setFitShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const fitAnim = useCountUp(r.recommended_school.fit_score, { trigger: fitShown, duration: 1600, delay: 200 });
  const aAnim = useCountUp(s.scores.academic, { trigger: fitShown, duration: 1400, delay: 500 });
  const cAnim = useCountUp(s.scores.career, { trigger: fitShown, duration: 1400, delay: 650 });
  const coAnim = useCountUp(s.scores.community, { trigger: fitShown, duration: 1400, delay: 800 });

  return (
    <div style={styles.root}>
      <div style={styles.topbar}>
        <Link
          to="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "8px 16px",
            border: "1px solid rgba(10,26,53,0.2)",
            borderRadius: 999,
            color: "#0A1A35",
            textDecoration: "none",
            fontSize: 13,
            fontWeight: 600,
            letterSpacing: "-0.005em",
            background: "rgba(255,255,255,0.6)",
          }}
        >
          ← home
        </Link>
        <div style={styles.meta}>
          Report No. {r.session_id}
          <br />
          {new Date(r.generated_at).toLocaleDateString("ko-KR", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </div>
      </div>

      <Reveal>
        <div style={styles.kicker}>Student Profile · 최종 요약</div>
        <h1 style={styles.name}>
          {r.student_name}{" "}
          <span style={{ color: "#6B83AE", fontSize: "0.55em", fontWeight: 400, letterSpacing: 0 }}>님</span>
        </h1>
        <div style={styles.sub}>중학교 3학년 · 2026학년도 고교 진학 컨설팅</div>
      </Reveal>

      <div ref={fitRef} style={styles.heroRow}>
        <Reveal delay={150}>
          <div style={styles.sectionTitle}>Overall Evaluation</div>
          <div style={styles.sentence}>
            학생은 <span style={styles.highlight}>과학 및 수학</span> 분야에서 뛰어난 성과를 보이며,
            <span style={styles.highlight}> 자기주도적 학습</span>과 리더십이 돋보입니다.{" "}
            {s.overall_evaluation.split(". ").slice(1).join(". ")}
          </div>
        </Reveal>

        <div style={styles.vline} />

        <Reveal delay={300}>
          <div style={styles.fitBlock}>
            <div style={styles.fitLabel}>Best-Fit School</div>
            <div style={styles.schoolName}>{r.recommended_school.school_name}</div>
            <div style={styles.fitScoreLine}>
              <span style={styles.fitScore} className="tnum">
                {fitAnim}
              </span>
              <span style={styles.fitMax}>/ 100 적합도</span>
            </div>
            <div style={styles.fitBar}>
              <div style={{ ...styles.fitBarFill, width: `${fitAnim}%` }} />
            </div>
            <div style={styles.fitReason}>{r.recommended_school.brief_reason}</div>
          </div>
        </Reveal>
      </div>

      <Reveal delay={150}>
        <div style={styles.threeCol}>
          {[
            { k: "학업 역량", v: aAnim },
            { k: "진로 탐색", v: cAnim },
            { k: "공동체 활동", v: coAnim },
          ].map((m) => (
            <div key={m.k} style={styles.metric}>
              <div style={styles.metricLabel}>{m.k}</div>
              <div style={styles.metricValue}>
                <span style={styles.metricNum} className="tnum">
                  {m.v}
                </span>
                <span style={styles.metricUnit}>/ 100</span>
              </div>
              <div style={{ ...styles.fitBar, marginTop: 14 }}>
                <div style={{ ...styles.fitBarFill, background: "#0A1A35", width: `${m.v}%` }} />
              </div>
            </div>
          ))}
        </div>
      </Reveal>

      <div style={styles.twoCol}>
        <Reveal>
          <div style={styles.sectionTitle}>Strengths · 강점</div>
          {s.strengths.map((st, i) => (
            <div key={st} style={styles.listItem}>
              <span style={styles.listIdx}>0{i + 1}</span>
              <span>{st}</span>
            </div>
          ))}
        </Reveal>
        <Reveal delay={150}>
          <div style={styles.sectionTitle}>Watch Points · 보완점</div>
          {s.watch_points.map((st, i) => (
            <div key={st} style={styles.listItem}>
              <span style={{ ...styles.listIdx, ...styles.listIdxNeutral }}>0{i + 1}</span>
              <span>{st}</span>
            </div>
          ))}
        </Reveal>
      </div>

      <Reveal>
        <div style={{ ...styles.twoCol, marginTop: 72 }}>
          <div>
            <div style={styles.sectionTitle}>관심 · 진로 키워드</div>
            <div
              style={{
                fontFamily: "var(--font-pretendard)",
                fontSize: 22,
                lineHeight: 1.5,
                letterSpacing: "-0.01em",
              }}
            >
              {r.student_direction.career_keyword}
            </div>
            <div style={styles.keywordsRow}>
              {r.student_direction.interest_keywords.map((k) => (
                <span key={k} style={styles.chip}>
                  {k}
                </span>
              ))}
            </div>
          </div>
          <div>
            <div style={styles.sectionTitle}>Next Actions</div>
            {r.next_actions.map((a) => (
              <div key={a} style={styles.listItem}>
                <span style={styles.listIdx}>→</span>
                <span>{a}</span>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      <div style={styles.footer}>
        <span>
          p.1 · 최종 요약 · 총 {r.source_last_page.page_no}p
        </span>
        <Link
          to={{ pathname: "/demo1/detail", search: location.search }}
          style={{ ...styles.btn, textDecoration: "none" }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-1px)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "none";
          }}
        >
          전체 리포트 보기 →
        </Link>
      </div>
    </div>
  );
}
