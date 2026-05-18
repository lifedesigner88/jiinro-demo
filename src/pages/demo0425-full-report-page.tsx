import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link, useLoaderData } from "react-router-dom";

import { useScrollToTopOnMount } from "../lib/design-canvas-shared";
import {
  BOLD_THEME as T,
  type FullReportPage,
  unwrap,
} from "../lib/demo0425-shared";

type LoaderData = FullReportPage & { student_name: string; published_at: string };

// ---------- Styles ----------

const styles: Record<string, CSSProperties> = {
  root: {
    minHeight: "100vh",
    background: T.bg,
    color: T.ink,
    fontFamily: "var(--font-pretendard)",
  },
  hero: {
    position: "relative",
    padding: "44px 56px 40px",
    background: T.heroBg,
    color: T.heroInk,
    borderBottom: `1px solid ${T.line}`,
    overflow: "hidden",
  },
  topbar: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  brand: { display: "flex", alignItems: "center", gap: 12 },
  brandWord: { fontSize: 13, fontWeight: 600, letterSpacing: "0.3em" },
  backLink: {
    color: "inherit",
    textDecoration: "none",
    fontSize: 12,
    padding: "7px 14px",
    borderRadius: 999,
    border: "1px solid rgba(255,255,255,0.2)",
  },
  heroTitleBlock: { marginTop: 36 },
  kicker: {
    fontSize: 11,
    letterSpacing: "0.28em",
    fontWeight: 600,
    color: "oklch(0.86 0.04 255)",
    textTransform: "uppercase",
  },
  heroTitle: {
    fontFamily: T.headFont,
    fontSize: 60,
    fontWeight: 500,
    letterSpacing: "-0.025em",
    lineHeight: 1.05,
    margin: "12px 0 6px",
  },
  heroSub: { fontSize: 15, opacity: 0.8, fontFamily: T.headFont, fontStyle: "italic" },

  layout: { display: "grid", gridTemplateColumns: "260px minmax(0, 1fr)", gap: 0 },
  tocWrap: { background: T.tocBg, color: T.tocInk, position: "relative" },
  toc: {
    position: "sticky",
    top: 0,
    padding: "36px 24px 36px 56px",
    maxHeight: "100vh",
    overflowY: "auto",
  },
  tocHead: {
    fontSize: 11,
    letterSpacing: "0.22em",
    textTransform: "uppercase",
    fontWeight: 600,
    color: T.tocMuted,
    marginBottom: 18,
  },
  tocBtn: {
    textAlign: "left",
    background: "transparent",
    border: "none",
    padding: "8px 0",
    fontFamily: "var(--font-pretendard)",
    fontSize: 13,
    lineHeight: 1.5,
    cursor: "pointer",
    display: "grid",
    gridTemplateColumns: "28px 1fr",
    gap: 8,
    alignItems: "baseline",
    transition: "color .2s, font-weight .2s, transform .2s",
    letterSpacing: "-0.005em",
  },
  tocIdx: {
    fontFamily: T.headFont,
    fontStyle: "italic",
    fontSize: 12,
  },
  main: { padding: "36px 48px 100px", minWidth: 0 },
  section: {
    paddingTop: 48,
    paddingBottom: 48,
    borderBottom: `1px solid ${T.line}`,
    scrollMarginTop: 32,
  },
  sectionFirst: { paddingTop: 8 },
  sectionKick: { display: "flex", alignItems: "baseline", gap: 14, marginBottom: 10 },
  sectionNum: {
    fontFamily: T.headFont,
    fontStyle: "italic",
    fontSize: 28,
    fontWeight: 500,
    color: T.accent,
    letterSpacing: "-0.02em",
  },
  sectionSlug: {
    fontSize: 11,
    letterSpacing: "0.2em",
    textTransform: "uppercase",
    color: T.muted,
    fontWeight: 600,
  },
  sectionTitle: {
    fontFamily: T.headFont,
    fontSize: 40,
    fontWeight: 500,
    letterSpacing: "-0.025em",
    lineHeight: 1.15,
    margin: "0 0 16px",
    color: T.ink,
  },
  sectionLead: {
    padding: "16px 0 16px 20px",
    borderLeft: `2px solid ${T.accent}`,
    marginBottom: 20,
    fontFamily: T.headFont,
    fontSize: 19,
    lineHeight: 1.65,
    color: T.ink,
    textWrap: "pretty",
    letterSpacing: "-0.005em",
  },
  p: {
    fontSize: 15,
    lineHeight: 1.85,
    color: T.bodyInk,
    margin: "0 0 16px",
    letterSpacing: "-0.005em",
    textWrap: "pretty",
  },
  subHead: {
    fontFamily: T.headFont,
    fontSize: 20,
    fontWeight: 500,
    letterSpacing: "-0.02em",
    color: T.ink,
    margin: "28px 0 10px",
  },
  smallKick: {
    fontSize: 11,
    letterSpacing: "0.2em",
    textTransform: "uppercase",
    color: T.accent,
    fontWeight: 600,
    margin: "18px 0 10px",
  },
  evidenceCard: {
    padding: "12px 16px",
    background: T.softBg,
    borderRadius: 10,
    fontSize: 13.5,
    lineHeight: 1.7,
    color: "#3A5788",
    display: "grid",
    gridTemplateColumns: "20px 1fr",
    gap: 10,
    alignItems: "baseline",
    marginBottom: 8,
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: 13.5,
    background: "#fff",
    border: `1px solid ${T.line}`,
    borderRadius: 12,
    overflow: "hidden",
  },
  th: {
    textAlign: "left",
    padding: "10px 12px",
    fontSize: 11,
    letterSpacing: "0.1em",
    textTransform: "uppercase",
    color: T.muted,
    fontWeight: 600,
    background: T.softBg,
    borderBottom: `1px solid ${T.line}`,
  },
  td: {
    padding: "10px 12px",
    borderBottom: `1px solid ${T.line}`,
    color: T.bodyInk,
    verticalAlign: "top",
    lineHeight: 1.6,
  },
  tagRow: { display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 },
  tag: {
    fontSize: 11,
    padding: "4px 10px",
    borderRadius: 999,
    background: T.softBg,
    border: `1px solid ${T.line}`,
    color: T.muted,
    letterSpacing: "-0.005em",
  },
  card: {
    padding: "20px 22px",
    background: "#fff",
    border: `1px solid ${T.line}`,
    borderRadius: 14,
    boxShadow: "0 2px 14px rgba(10,26,53,0.04)",
  },
  cardGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: 14,
  },
  foot: {
    marginTop: 48,
    paddingTop: 24,
    borderTop: `1px solid ${T.line}`,
    fontSize: 12,
    color: T.muted,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
};

function SectionWrapper({
  id,
  num,
  slug,
  title,
  first,
  sectionRefs,
  children,
}: {
  id: string;
  num: number;
  slug: string;
  title: string;
  first?: boolean;
  sectionRefs: React.MutableRefObject<Record<string, HTMLElement | null>>;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      ref={(el) => {
        sectionRefs.current[id] = el;
      }}
      style={{ ...styles.section, ...(first ? styles.sectionFirst : {}) }}
    >
      <div style={styles.sectionKick}>
        <span style={styles.sectionNum}>{String(num).padStart(2, "0")}</span>
        <span style={styles.sectionSlug}>{slug}</span>
      </div>
      <h2 style={styles.sectionTitle}>{title}</h2>
      {children}
    </section>
  );
}

function Paragraphs({ text, style }: { text: string; style?: CSSProperties }) {
  return (
    <>
      {text
        .split("\n")
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p, i) => (
          <p key={i} style={{ ...styles.p, ...style }}>
            {p}
          </p>
        ))}
    </>
  );
}

export function Demo0425FullReportPage() {
  useScrollToTopOnMount();
  const d = useLoaderData() as LoaderData;
  const data = d.data;

  const sectionList = [
    { id: "world", label: "1주 · 세계" },
    { id: "korea", label: "1주 · 한국" },
    { id: "major", label: "2주 · 전공" },
    { id: "books", label: "2주 · 도서" },
    { id: "course", label: "3주 · 과목" },
    { id: "activity", label: "3주 · 세특" },
    { id: "univ", label: "4주 · 대입" },
    { id: "interview", label: "4주 · 면접" },
  ];

  const [activeId, setActiveId] = useState<string>(sectionList[0].id);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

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
  }, []);

  const scrollTo = (id: string) => {
    const el = sectionRefs.current[id];
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 32;
    window.scrollTo({ top, behavior: "smooth" });
  };

  const dateLabel = new Date(d.published_at).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const ld = data.major.life_design;
  const courseBlocks: Array<{ key: string; label: string }> = [
    { key: "grade_1_general", label: "1학년 일반" },
    { key: "grade_1_arts_pe", label: "1학년 예체능" },
    { key: "grade_2_general", label: "2학년 일반" },
    { key: "grade_2_career_choice", label: "2학년 진로선택" },
    { key: "grade_3_general", label: "3학년 일반" },
  ];

  return (
    <div style={styles.root}>
      <div style={styles.hero}>
        <div
          style={{
            position: "absolute",
            top: -150,
            right: -150,
            width: 420,
            height: 420,
            borderRadius: "50%",
            background: "radial-gradient(circle, oklch(0.72 0.07 255 / 0.22), transparent 60%)",
            filter: "blur(20px)",
            pointerEvents: "none",
          }}
        />
        <div style={styles.topbar}>
          <Link
            to="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "7px 14px",
              border: `1px solid ${T.line}`,
              borderRadius: 999,
              color: T.heroInk,
              textDecoration: "none",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.28em",
              fontFamily: "var(--font-pretendard)",
            }}
          >
            ← HOME
          </Link>
          <div style={{ display: "flex", gap: 8 }}>
            <Link to="/demo0425" style={styles.backLink}>
              ← 요약
            </Link>
            <Link to="/demo0425/questions" style={styles.backLink}>
              ← 질문
            </Link>
          </div>
        </div>

        <div style={styles.heroTitleBlock}>
          <div style={styles.kicker}>Step 03 · Full Dossier · 전체 리포트</div>
          <h1 style={styles.heroTitle}>
            {d.student_name} <span style={{ fontWeight: 400, opacity: 0.55, fontSize: "0.55em" }}>학생</span>
          </h1>
          <div style={styles.heroSub}>
            A nine-part dossier · 총 {sectionList.length}개 섹션 · {dateLabel}
          </div>
        </div>
      </div>

      <div style={styles.layout}>
        <div style={styles.tocWrap}>
          <aside style={styles.toc}>
            <div style={styles.tocHead}>목차 · Contents</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {sectionList.map((s, i) => {
                const active = activeId === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => scrollTo(s.id)}
                    onMouseEnter={(e) => {
                      if (!active) e.currentTarget.style.transform = "translateX(3px)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateX(0)";
                    }}
                    style={{
                      ...styles.tocBtn,
                      color: active ? T.tocInk : T.tocMuted,
                      fontWeight: active ? 700 : 400,
                    }}
                  >
                    <span
                      style={{
                        ...styles.tocIdx,
                        color: active ? "oklch(0.86 0.04 255)" : T.tocMuted,
                        fontWeight: active ? 700 : 400,
                      }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>{s.label}</span>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>

        <main style={styles.main}>
          {/* 01 · World */}
          <SectionWrapper
            id="world"
            num={1}
            slug="wellbeing · future talent"
            title="1주(세계) · 미래 인재상과 웰빙"
            first
            sectionRefs={sectionRefs}
          >
            <div style={styles.smallKick}>웰빙 점수</div>
            <div style={{ overflowX: "auto" }}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>항목</th>
                    <th style={{ ...styles.th, width: 80 }}>점수</th>
                    <th style={styles.th}>설명</th>
                  </tr>
                </thead>
                <tbody>
                  {data.world.wellbeing_scores.map((s, i) => (
                    <tr key={i}>
                      <td style={{ ...styles.td, fontWeight: 600, color: T.ink }}>
                        {unwrap(s.label).replace(/\s+/g, " ").trim()}
                      </td>
                      <td style={{ ...styles.td, fontFamily: T.headFont, fontSize: 20, fontWeight: 500 }}>
                        {unwrap(s.score)}
                      </td>
                      <td style={styles.td}>{unwrap(s.description).replace(/\s+/g, " ").trim()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={styles.subHead}>미래 인재 에세이</div>
            <Paragraphs text={String(unwrap(data.world.future_talent_essay.content))} />
          </SectionWrapper>

          {/* 02 · Korea */}
          <SectionWrapper
            id="korea"
            num={2}
            slug="university talent profiles"
            title="1주(한국) · 대학별 인재상"
            sectionRefs={sectionRefs}
          >
            <div style={styles.cardGrid}>
              {data.korea.university_talent_profiles.map((p, i) => {
                const name = String(unwrap(p.name)).replace(/\s+/g, " ").trim();
                const talent = String(unwrap(p.talent));
                return (
                  <div key={i} style={styles.card}>
                    <div
                      style={{
                        fontFamily: T.headFont,
                        fontStyle: "italic",
                        color: T.accent,
                        fontSize: 14,
                        marginBottom: 6,
                      }}
                    >
                      0{i + 1}
                    </div>
                    <div
                      style={{
                        fontFamily: T.headFont,
                        fontSize: 20,
                        fontWeight: 500,
                        letterSpacing: "-0.02em",
                        color: T.ink,
                        lineHeight: 1.3,
                      }}
                    >
                      {name}
                    </div>
                    <div style={{ marginTop: 10, fontSize: 13.5, lineHeight: 1.7, color: T.bodyInk, whiteSpace: "pre-line" }}>
                      {talent}
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={styles.subHead}>한국형 인재 에세이</div>
            <Paragraphs text={String(unwrap(data.korea.korea_talent_essay.content))} />
          </SectionWrapper>

          {/* 03 · Major */}
          <SectionWrapper
            id="major"
            num={3}
            slug="life design · career track"
            title="2주(전공) · 삶의 설계와 진로 로드맵"
            sectionRefs={sectionRefs}
          >
            <div style={styles.card}>
              <div style={styles.smallKick}>삶의 설계</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14 }}>
                {[
                  { k: "건강 수명", v: unwrap(ld.healthy_lifespan) },
                  { k: "웰빙 키워드", v: unwrap(ld.wellbeing_keywords) },
                  { k: "SDGs", v: unwrap(ld.sdgs) },
                  { k: "삶의 미션", v: unwrap(ld.life_mission) },
                ].map((it) => (
                  <div key={it.k}>
                    <div style={{ fontSize: 11, color: T.accent, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 4 }}>
                      {it.k}
                    </div>
                    <div style={{ fontSize: 14, lineHeight: 1.65, color: T.bodyInk }}>{String(it.v)}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={styles.subHead}>전공 프로젝트</div>
            {data.major.project_rows.map((r, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 16, padding: "12px 0", borderBottom: `1px solid ${T.line}` }}>
                <div style={{ fontSize: 12.5, color: T.accent, fontWeight: 600, letterSpacing: "0.04em" }}>
                  {String(unwrap(r.label))}
                </div>
                <div style={{ fontSize: 14.5, lineHeight: 1.7, color: T.bodyInk }}>{String(unwrap(r.detail))}</div>
              </div>
            ))}

            <div style={styles.subHead}>진로 타임라인</div>
            <div style={{ position: "relative" }}>
              {data.major.career_timeline.map((r, i) => (
                <div
                  key={i}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "20px 1fr",
                    gap: 16,
                    padding: "8px 0 16px",
                    borderLeft: `2px solid ${T.line}`,
                    marginLeft: 8,
                    paddingLeft: 18,
                    position: "relative",
                  }}
                >
                  <span
                    style={{
                      position: "absolute",
                      left: -7,
                      top: 12,
                      width: 12,
                      height: 12,
                      borderRadius: "50%",
                      background: T.accent,
                    }}
                  />
                  <span />
                  <div>
                    <div style={{ fontFamily: T.headFont, fontSize: 17, fontWeight: 500, color: T.ink }}>
                      {String(unwrap(r.plan))}
                    </div>
                    <div style={{ fontSize: 13, color: T.muted, lineHeight: 1.6, marginTop: 4 }}>
                      {String(unwrap(r.reason))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div style={styles.subHead}>목표 역할</div>
            <div style={styles.cardGrid}>
              {data.major.target_role.map((r, i) => (
                <div key={i} style={styles.card}>
                  <div style={{ fontFamily: T.headFont, fontSize: 20, fontWeight: 500, color: T.ink }}>
                    {String(unwrap(r.label))}
                  </div>
                  <div style={{ fontSize: 13.5, color: T.bodyInk, lineHeight: 1.65, marginTop: 8 }}>
                    {String(unwrap(r.detail))}
                  </div>
                </div>
              ))}
            </div>

            <div style={styles.subHead}>희망 전공 트랙</div>
            {data.major.major_tracks.map((t, i) => (
              <div key={i} style={{ ...styles.card, marginBottom: 12 }}>
                <div style={{ fontFamily: T.headFont, fontStyle: "italic", color: T.accent, fontSize: 14 }}>0{i + 1}</div>
                <div style={{ fontFamily: T.headFont, fontSize: 22, fontWeight: 500, color: T.ink, marginTop: 4 }}>
                  {String(unwrap(t.major))}
                </div>
                <div style={{ fontSize: 14, color: T.bodyInk, lineHeight: 1.7, marginTop: 8 }}>
                  {String(unwrap(t.description))}
                </div>
                <div style={{ fontSize: 13, color: T.muted, lineHeight: 1.65, marginTop: 8 }}>
                  <b style={{ color: T.ink, fontWeight: 600 }}>준비</b> — {String(unwrap(t.preparation))}
                </div>
              </div>
            ))}
          </SectionWrapper>

          {/* 04 · Books */}
          <SectionWrapper
            id="books"
            num={4}
            slug="book recommendations"
            title="2주(도서) · 추천 도서 3권"
            sectionRefs={sectionRefs}
          >
            <div style={styles.cardGrid}>
              {data.books.recommended_books.map((b, i) => {
                const title = String(unwrap(b.book)).replace(/\s+/g, " ").trim();
                return (
                  <div key={i} style={styles.card}>
                    <div style={{ fontFamily: T.headFont, fontStyle: "italic", color: T.accent, fontSize: 14 }}>0{i + 1}</div>
                    <div style={{ fontFamily: T.headFont, fontSize: 22, fontWeight: 500, color: T.ink, marginTop: 4, letterSpacing: "-0.02em" }}>
                      {title}
                    </div>
                    <div style={{ fontSize: 12, color: T.muted, marginTop: 4 }}>{String(unwrap(b.bibliography))}</div>
                    <div style={{ fontSize: 13.5, color: T.bodyInk, lineHeight: 1.7, marginTop: 12 }}>
                      {String(unwrap(b.reason))}
                    </div>
                    <div style={{ height: 1, background: T.line, margin: "12px 0" }} />
                    <div style={{ fontSize: 12.5, color: T.muted, lineHeight: 1.65 }}>
                      <div>
                        <b style={{ color: T.ink, fontWeight: 600 }}>연결 과목</b> — {String(unwrap(b.course))}
                      </div>
                      <div style={{ marginTop: 4 }}>{String(unwrap(b.course_connection))}</div>
                      <div style={{ marginTop: 10 }}>
                        <b style={{ color: T.ink, fontWeight: 600 }}>주제</b> — {String(unwrap(b.topic))}
                      </div>
                      <div style={{ marginTop: 4 }}>{String(unwrap(b.topic_connection))}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </SectionWrapper>

          {/* 05 · Course */}
          <SectionWrapper
            id="course"
            num={5}
            slug="course record · expected rank"
            title="3주(과목) · 교과 이수와 예상 등급"
            sectionRefs={sectionRefs}
          >
            {courseBlocks.map(({ key, label }) => {
              const rows = data.course_summary[key] ?? [];
              if (!rows.length) return null;
              return (
                <div key={key} style={{ marginBottom: 24 }}>
                  <div style={styles.subHead}>{label}</div>
                  <div style={{ overflowX: "auto" }}>
                    <table style={styles.table}>
                      <thead>
                        <tr>
                          <th style={styles.th}>과목</th>
                          <th style={styles.th}>1학기 단위</th>
                          <th style={styles.th}>1학기 예상</th>
                          <th style={styles.th}>2학기 단위</th>
                          <th style={styles.th}>2학기 예상</th>
                          <th style={styles.th}>담당</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((r, i) => (
                          <tr key={i}>
                            <td style={{ ...styles.td, fontWeight: 600, color: T.ink }}>{r.subject}</td>
                            <td style={styles.td}>{String(r.semester_1_unit ?? "")}</td>
                            <td style={styles.td}>{r.semester_1_expected_rank}</td>
                            <td style={styles.td}>{String(r.semester_2_unit ?? "")}</td>
                            <td style={styles.td}>{r.semester_2_expected_rank}</td>
                            <td style={{ ...styles.td, color: T.muted, fontStyle: r.teacher_name ? "normal" : "italic" }}>
                              {r.teacher_name || "공란"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </SectionWrapper>

          {/* 06 · Activity */}
          <SectionWrapper
            id="activity"
            num={6}
            slug="specific subject activities"
            title="3주(세특) · 활동과 세특 소재"
            sectionRefs={sectionRefs}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {data.activity_summary.map((a, i) => (
                <div key={i} style={styles.card}>
                  <div style={styles.tagRow}>
                    {a.category ? <span style={{ ...styles.tag, color: T.accent, borderColor: T.accent }}>{a.category}</span> : null}
                    {a.subject_or_area ? <span style={styles.tag}>{a.subject_or_area}</span> : null}
                  </div>
                  <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 6 }}>
                    {(a.notes ?? []).map((n, j) => (
                      <li key={j} style={{ fontSize: 13.5, lineHeight: 1.7, color: T.bodyInk }}>
                        {n}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </SectionWrapper>

          {/* 07 · Target Universities */}
          <SectionWrapper
            id="univ"
            num={7}
            slug="target universities"
            title="4주(대입) · 목표 대학 6개"
            sectionRefs={sectionRefs}
          >
            <div style={{ overflowX: "auto" }}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={{ ...styles.th, width: 40 }}>#</th>
                    <th style={styles.th}>대학 / 학과</th>
                    <th style={styles.th}>전형</th>
                    <th style={styles.th}>전공 과목</th>
                    <th style={styles.th}>진로</th>
                    <th style={{ ...styles.th, width: 80 }}>링크</th>
                  </tr>
                </thead>
                <tbody>
                  {data.target_universities.map((u) => (
                    <tr key={u.number}>
                      <td style={{ ...styles.td, fontFamily: T.headFont, fontSize: 18, color: T.accent, fontStyle: "italic" }}>
                        {String(u.number).padStart(2, "0")}
                      </td>
                      <td style={styles.td}>
                        <div style={{ fontWeight: 600, color: T.ink, fontSize: 14 }}>{u.university}</div>
                        <div style={{ color: T.muted, marginTop: 2 }}>{u.major}</div>
                        <div style={{ fontSize: 12, color: T.muted, marginTop: 6, lineHeight: 1.6 }}>{u.major_intro}</div>
                      </td>
                      <td style={{ ...styles.td, fontSize: 12.5 }}>
                        <div style={{ fontWeight: 600, color: T.ink, marginBottom: 4 }}>{u.admission_type}</div>
                        <div style={{ color: T.muted, lineHeight: 1.6 }}>{u.admission_summary}</div>
                      </td>
                      <td style={{ ...styles.td, fontSize: 12.5, color: T.bodyInk }}>{u.major_subjects}</td>
                      <td style={{ ...styles.td, fontSize: 12.5, color: T.bodyInk }}>{u.career_path}</td>
                      <td style={styles.td}>
                        <a
                          href={u.department_url}
                          target="_blank"
                          rel="noreferrer"
                          style={{ fontSize: 12, color: T.accent, textDecoration: "none", fontWeight: 600 }}
                        >
                          열기 →
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionWrapper>

          {/* 08 · Interview */}
          <SectionWrapper
            id="interview"
            num={8}
            slug="interview questions"
            title="4주(면접) · 예상 질문 21"
            sectionRefs={sectionRefs}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {data.interview.answers.map((a, i) => {
                const q = String(unwrap(a.question));
                const ans = String(unwrap(a.answer));
                return (
                  <details key={i} style={styles.card}>
                    <summary
                      style={{
                        cursor: "pointer",
                        display: "grid",
                        gridTemplateColumns: "40px 1fr",
                        gap: 12,
                        alignItems: "baseline",
                        listStyle: "none",
                      }}
                    >
                      <span
                        style={{
                          fontFamily: T.headFont,
                          fontStyle: "italic",
                          color: T.accent,
                          fontSize: 18,
                          fontWeight: 500,
                        }}
                      >
                        Q{String(i + 1).padStart(2, "0")}
                      </span>
                      <span style={{ fontSize: 15, color: T.ink, fontWeight: 600, lineHeight: 1.5 }}>{q}</span>
                    </summary>
                    <div style={{ marginTop: 12, paddingLeft: 52, fontSize: 14, lineHeight: 1.75, color: T.bodyInk }}>
                      <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.2em", color: T.accent, marginRight: 6 }}>
                        A.
                      </span>
                      {ans}
                    </div>
                  </details>
                );
              })}
            </div>
          </SectionWrapper>

          <div style={styles.foot}>
            <span>
              © AtelierPath 2026 · {d.student_name} · {sectionList.length}p Full Dossier
            </span>
            <div style={{ display: "flex", gap: 12 }}>
              <Link
                to="/demo0425"
                style={{
                  background: "#0A1A35",
                  color: "#FAF8F3",
                  padding: "10px 18px",
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                ← 요약으로
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
