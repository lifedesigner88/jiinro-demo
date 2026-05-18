import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { Link, useLoaderData } from "react-router-dom";

import { Reveal, useScrollToTopOnMount } from "../lib/design-canvas-shared";
import { BOLD_THEME as T, type GapItem, type QuestionItem, type QuestionsPageData } from "../lib/demo0425-shared";

// ---------- Answer shape handling ----------

type PrimitiveAnswer = string;
type ObjectAnswer = Record<string, string>;
type ListAnswer = ObjectAnswer[];
type AnyAnswer = PrimitiveAnswer | ObjectAnswer | ListAnswer | null;

function normalizeAnswer(raw: unknown): AnyAnswer {
  if (raw == null) return null;
  if (typeof raw === "string") return raw;
  if (Array.isArray(raw)) {
    return (raw as Array<Record<string, unknown>>).map((item) => {
      const obj: ObjectAnswer = {};
      for (const k of Object.keys(item)) obj[k] = String(item[k] ?? "");
      return obj;
    });
  }
  if (typeof raw === "object") {
    const obj: ObjectAnswer = {};
    for (const k of Object.keys(raw as object)) {
      const v = (raw as Record<string, unknown>)[k];
      obj[k] = typeof v === "string" || typeof v === "number" ? String(v) : "";
    }
    return obj;
  }
  return null;
}

function humanizeKey(k: string): string {
  const map: Record<string, string> = {
    title: "제목",
    goal: "목표",
    description: "설명",
    period: "시기",
    plan: "계획",
    reason: "이유",
    major: "분야",
    book: "도서",
    strength_and_weakness: "강점과 약점",
    setback_and_recovery: "좌절 극복 경험",
    proud_moment: "가장 자랑스러운 순간",
    favorite_subject: "좋아하는 과목",
    collaboration: "협업 경험",
    volunteering: "봉사 경험",
    creative_output: "창의적 결과물",
    dream: "꿈",
  };
  if (map[k]) return map[k];
  return k.replace(/_/g, " ");
}

// ---------- Styles ----------

const styles: Record<string, CSSProperties> = {
  root: {
    width: "100%",
    minHeight: "100vh",
    background: T.bg,
    color: T.ink,
    fontFamily: "var(--font-pretendard)",
  },
  hero: {
    position: "relative",
    padding: "48px 80px 40px",
    background: T.heroBg,
    color: T.heroInk,
    borderBottom: `1px solid ${T.line}`,
    overflow: "hidden",
  },
  topbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brand: { display: "flex", alignItems: "center", gap: 10 },
  brandWord: { fontSize: 13, fontWeight: 600, letterSpacing: "0.3em" },
  backLink: {
    color: "inherit",
    textDecoration: "none",
    fontSize: 12,
    letterSpacing: "-0.005em",
    padding: "7px 14px",
    borderRadius: 999,
    border: "1px solid rgba(255,255,255,0.2)",
  },
  heroBody: { marginTop: 40 },
  kicker: {
    fontSize: 11,
    letterSpacing: "0.28em",
    fontWeight: 600,
    color: "oklch(0.86 0.04 255)",
    textTransform: "uppercase",
  },
  heroTitle: {
    fontFamily: T.headFont,
    fontSize: 58,
    fontWeight: 500,
    letterSpacing: "-0.025em",
    lineHeight: 1.08,
    margin: "12px 0 8px",
  },
  heroSub: {
    fontSize: 15,
    opacity: 0.82,
    lineHeight: 1.65,
    maxWidth: 720,
    fontFamily: T.headFont,
    fontStyle: "italic",
  },
  heroStats: {
    marginTop: 28,
    paddingTop: 18,
    borderTop: "1px solid rgba(255,255,255,0.14)",
    display: "flex",
    gap: 36,
    flexWrap: "wrap",
  },
  stat: { display: "flex", flexDirection: "column", gap: 4 },
  statK: {
    fontSize: 10,
    letterSpacing: "0.2em",
    textTransform: "uppercase",
    fontWeight: 600,
    opacity: 0.7,
  },
  statV: {
    fontFamily: T.headFont,
    fontStyle: "italic",
    fontSize: 28,
    fontWeight: 500,
    letterSpacing: "-0.02em",
    lineHeight: 1.1,
  },

  body: {
    padding: "56px 80px 96px",
    maxWidth: 980,
    margin: "0 auto",
  },
  qList: { display: "flex", flexDirection: "column", gap: 40 },
  qItem: {
    display: "grid",
    gridTemplateColumns: "64px 1fr",
    gap: 24,
  },
  qNum: {
    fontFamily: T.headFont,
    fontStyle: "italic",
    fontSize: 52,
    fontWeight: 500,
    color: T.accent,
    letterSpacing: "-0.03em",
    lineHeight: 0.95,
  },
  qNumLine: { marginTop: 8, width: 28, height: 2, background: T.accent, opacity: 0.35 },
  qKicker: {
    fontSize: 10,
    letterSpacing: "0.22em",
    textTransform: "uppercase",
    color: T.muted,
    fontWeight: 600,
    marginBottom: 8,
  },
  qTitle: {
    fontFamily: T.headFont,
    fontSize: 26,
    fontWeight: 500,
    letterSpacing: "-0.025em",
    lineHeight: 1.2,
    margin: "0 0 8px",
    color: T.ink,
  },
  qPrompt: {
    fontSize: 14.5,
    lineHeight: 1.7,
    color: T.muted,
    marginBottom: 10,
  },
  chipRow: { display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 },
  chip: {
    fontSize: 11,
    padding: "4px 10px",
    borderRadius: 999,
    background: T.softBg,
    border: `1px solid ${T.line}`,
    color: T.muted,
    letterSpacing: "-0.005em",
  },
  chipStrong: {
    background: "rgba(10,26,53,0.06)",
    color: T.ink,
    fontWeight: 600,
  },
  reasonBlock: {
    marginTop: 2,
    marginBottom: 14,
    padding: "10px 14px",
    borderRadius: 8,
    background: T.softBg,
    fontSize: 12.5,
    lineHeight: 1.7,
    color: T.muted,
  },
  answerCard: {
    marginTop: 10,
    padding: "22px 22px 18px",
    borderRadius: 14,
    background: "#fff",
    border: `1px solid ${T.line}`,
    boxShadow: "0 2px 14px rgba(10,26,53,0.04)",
    position: "relative",
  },
  answerBadge: {
    position: "absolute",
    top: -10,
    left: 18,
    padding: "2px 10px",
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: "0.2em",
    textTransform: "uppercase",
    color: "#FAF8F3",
    background: T.accent,
    borderRadius: 4,
  },
  fieldLabel: {
    fontSize: 11,
    color: T.accent,
    fontWeight: 700,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    marginBottom: 6,
  },
  input: {
    width: "100%",
    fontFamily: T.headFont,
    fontStyle: "italic",
    fontSize: 17,
    lineHeight: 1.85,
    color: T.bodyInk,
    background: "rgba(10,26,53,0.02)",
    border: `1px solid ${T.line}`,
    borderRadius: 10,
    padding: "12px 14px",
    outline: "none",
    resize: "vertical",
    letterSpacing: "-0.005em",
    boxSizing: "border-box",
    display: "block",
    WebkitTextFillColor: T.bodyInk,
  },
  resetBtn: {
    fontSize: 11,
    padding: "6px 12px",
    borderRadius: 999,
    border: `1px solid ${T.line}`,
    background: "transparent",
    color: T.muted,
    cursor: "pointer",
    letterSpacing: "-0.005em",
  },
  emptyHint: {
    fontSize: 12,
    color: T.muted,
    fontStyle: "italic",
    marginTop: 4,
  },
  autofill: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    fontSize: 10.5,
    padding: "3px 8px",
    borderRadius: 6,
    background: "rgba(0,0,0,0.04)",
    color: T.muted,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
    fontWeight: 600,
    marginLeft: 8,
  },

  listItemCard: {
    padding: "14px 16px",
    borderRadius: 10,
    background: T.softBg,
    border: `1px solid ${T.line}`,
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  listGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: 12,
  },

  footer: {
    marginTop: 72,
    padding: "28px 32px",
    borderRadius: 18,
    background: "#fff",
    border: `1px solid ${T.line}`,
    boxShadow: "0 2px 14px rgba(10,26,53,0.04)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 24,
  },
  footNextLabel: {
    fontSize: 11,
    letterSpacing: "0.22em",
    textTransform: "uppercase",
    color: T.accent,
    fontWeight: 600,
    marginBottom: 6,
  },
  footTitle: {
    fontFamily: T.headFont,
    fontSize: 22,
    fontWeight: 500,
    letterSpacing: "-0.02em",
    color: T.ink,
    textDecoration: "none",
    display: "inline-block",
  },
  footSub: { fontSize: 13, color: T.muted, marginTop: 6 },
  flow: { display: "flex", gap: 8, flexShrink: 0, alignItems: "center" },
  pill: {
    padding: "8px 14px",
    borderRadius: 999,
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    border: `1px solid ${T.line}`,
    color: T.muted,
  },
  pillActive: {
    background: T.accent,
    color: "#FAF8F3",
    border: "none",
  },
  pillArrow: { color: T.muted, fontSize: 12 },
};

// ---------- Editor ----------

type DraftMap = Record<string, AnyAnswer>;

function Textarea({
  value,
  onChange,
  long,
  ariaLabel,
}: {
  value: string;
  onChange: (v: string) => void;
  long?: boolean;
  ariaLabel?: string;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <textarea
      aria-label={ariaLabel}
      value={value}
      rows={long ? 4 : 2}
      onChange={(e) => onChange(e.target.value)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        ...styles.input,
        borderColor: focused ? T.accent : T.line,
        boxShadow: focused ? `0 0 0 3px ${T.accent}22` : "none",
        transition: "border-color .15s, box-shadow .15s",
      }}
    />
  );
}

function AnswerEditor({
  q,
  draft,
  original,
  onChange,
}: {
  q: QuestionItem;
  draft: AnyAnswer;
  original: AnyAnswer;
  onChange: (v: AnyAnswer) => void;
}) {
  // 1) string — single textarea
  if (draft == null || typeof draft === "string") {
    const isLong = q.answer_type !== "short_text";
    const v = (draft as string | null) ?? "";
    return (
      <>
        {!v ? (
          <div style={styles.emptyHint}>아직 답변이 없습니다. 학생이 직접 입력하거나 AI 초안을 불러올 수 있어요.</div>
        ) : null}
        <Textarea value={v} onChange={(nv) => onChange(nv)} long={isLong} ariaLabel={q.title} />
      </>
    );
  }

  // 2) array of objects
  if (Array.isArray(draft)) {
    const items = draft;
    const keys =
      items[0] != null ? Object.keys(items[0]) : Object.keys((original as ListAnswer | null)?.[0] ?? {});
    const updateItem = (idx: number, key: string, val: string) => {
      const next = items.map((it, i) => (i === idx ? { ...it, [key]: val } : it));
      onChange(next);
    };
    return (
      <div style={styles.listGrid}>
        {items.map((it, i) => (
          <div key={i} style={styles.listItemCard}>
            <div
              style={{
                fontFamily: T.headFont,
                fontStyle: "italic",
                fontSize: 13,
                fontWeight: 500,
                color: T.accent,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
              }}
            >
              0{i + 1}
            </div>
            {keys.map((k) => (
              <div key={k}>
                <div style={{ ...styles.fieldLabel, color: T.muted, letterSpacing: "0.06em" }}>
                  {humanizeKey(k)}
                </div>
                <Textarea
                  value={it[k] ?? ""}
                  onChange={(nv) => updateItem(i, k, nv)}
                  long={(it[k] ?? "").length > 60}
                  ariaLabel={`${q.title} ${humanizeKey(k)} ${i + 1}`}
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  // 3) object (flat)
  const obj = draft as ObjectAnswer;
  const keys = Object.keys(obj);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {keys.map((k, i) => {
        const isLast = i === keys.length - 1;
        const val = obj[k] ?? "";
        return (
          <div
            key={k}
            style={{
              paddingBottom: isLast ? 0 : 14,
              borderBottom: isLast ? "none" : `1px dashed ${T.line}`,
            }}
          >
            <div style={styles.fieldLabel}>{humanizeKey(k)}</div>
            <Textarea
              value={val}
              onChange={(nv) => onChange({ ...obj, [k]: nv })}
              long={val.length > 60}
              ariaLabel={`${q.title} ${humanizeKey(k)}`}
            />
          </div>
        );
      })}
    </div>
  );
}

// ---------- Page ----------

export function Demo0425QuestionsPage() {
  useScrollToTopOnMount();
  const { gap, questionnaire, userAnswers } = useLoaderData() as QuestionsPageData;
  const storageKey = `demo0425-question-drafts:${questionnaire.session_id}`;

  const originalDrafts = useMemo<DraftMap>(() => {
    const map: DraftMap = {};
    for (const q of questionnaire.questions) {
      map[q.question_id] = normalizeAnswer(userAnswers.answers[q.question_id] ?? null);
    }
    return map;
  }, [questionnaire, userAnswers]);

  const [drafts, setDrafts] = useState<DraftMap>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null") as DraftMap | null;
      return saved ?? originalDrafts;
    } catch {
      return originalDrafts;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(drafts));
    } catch {
      /* ignore */
    }
  }, [drafts, storageKey]);

  const gapByField: Record<string, GapItem> = useMemo(() => {
    const m: Record<string, GapItem> = {};
    for (const g of gap.items) m[g.field_id] = g;
    return m;
  }, [gap]);

  const totalQ = questionnaire.questions.length;
  const answeredQ = questionnaire.questions.filter((q) => {
    const d = drafts[q.question_id];
    if (d == null) return false;
    if (typeof d === "string") return d.trim().length > 0;
    if (Array.isArray(d)) return d.some((it) => Object.values(it).some((v) => v && v.trim().length > 0));
    return Object.values(d).some((v) => v && String(v).trim().length > 0);
  }).length;

  const dateLabel = new Date(questionnaire.generated_at).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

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
            background: "radial-gradient(circle, oklch(0.72 0.07 255 / 0.25), transparent 60%)",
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
          <Link to="/demo0425" style={styles.backLink}>
            ← 요약으로
          </Link>
        </div>

        <div style={styles.heroBody}>
          <div style={styles.kicker}>Step 02 · 질문 / 답변 · Q&amp;A</div>
          <h1 style={styles.heroTitle}>
            {questionnaire.student_name}{" "}
            <span style={{ fontWeight: 400, opacity: 0.55, fontSize: "0.55em" }}>학생의 답변</span>
          </h1>
          <div style={styles.heroSub}>
            생기부를 분석하여 빈 칸을 찾아내고(
            <span style={{ color: "oklch(0.86 0.04 255)" }}>02 Gap</span>), 필요한 질문을 생성했습니다(
            <span style={{ color: "oklch(0.86 0.04 255)" }}>03 Questionnaire</span>). 학생 답변은 AI가 초안으로
            채웠고(<span style={{ color: "oklch(0.86 0.04 255)" }}>04 Answers</span>), 아래 카드에서 얼마든지 수정할 수
            있습니다. 수정 내용은 기기에 자동 저장됩니다.
          </div>

          <div style={styles.heroStats}>
            <div style={styles.stat}>
              <div style={styles.statK}>질문</div>
              <div style={styles.statV} className="tnum">
                {totalQ}
              </div>
            </div>
            <div style={styles.stat}>
              <div style={styles.statK}>생기부 공란</div>
              <div style={styles.statV} className="tnum">
                {gap.summary.requires_user_answer_count + gap.summary.low_confidence_inference_count}
              </div>
            </div>
            <div style={styles.stat}>
              <div style={styles.statK}>AI 자동 채움</div>
              <div style={styles.statV} className="tnum">
                {gap.summary.auto_fill_count}
              </div>
            </div>
            <div style={styles.stat}>
              <div style={styles.statK}>현재 응답</div>
              <div style={styles.statV} className="tnum">
                {answeredQ} / {totalQ}
              </div>
            </div>
            <div style={styles.stat}>
              <div style={styles.statK}>생성</div>
              <div style={{ ...styles.statV, fontSize: 18, fontFamily: "var(--font-pretendard)" }}>{dateLabel}</div>
            </div>
          </div>
        </div>
      </div>

      <div style={styles.body}>
        <div style={styles.qList}>
          {questionnaire.questions.map((q, i) => {
            const numStr = String(i + 1).padStart(2, "0");
            const draft = drafts[q.question_id] ?? null;
            const original = originalDrafts[q.question_id] ?? null;
            const autoFilled = original != null;
            const gapItem = gapByField[q.question_id];

            const reset = () => {
              setDrafts((d) => ({ ...d, [q.question_id]: original }));
            };

            return (
              <Reveal key={q.question_id}>
                <article style={styles.qItem}>
                  <div>
                    <div style={styles.qNum}>{numStr}</div>
                    <div style={styles.qNumLine} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={styles.qKicker}>
                      Q{i + 1} · {q.answer_type.replace("_", " ")}
                      {q.required ? (
                        <span style={{ marginLeft: 10, color: T.accent, fontWeight: 700 }}>필수</span>
                      ) : null}
                    </div>

                    <h2 style={styles.qTitle}>{q.title}</h2>

                    <div style={styles.qPrompt}>{q.prompt}</div>

                    {(q.used_in && q.used_in.length > 0) || gapItem ? (
                      <div style={styles.chipRow}>
                        {gapItem ? (
                          <span style={{ ...styles.chip, ...styles.chipStrong }}>
                            Gap · {gapItem.sheet_name} {gapItem.cell}
                          </span>
                        ) : null}
                        {(q.used_in ?? []).slice(0, 4).map((u) => (
                          <span key={u} style={styles.chip}>
                            {u}
                          </span>
                        ))}
                        {(q.used_in ?? []).length > 4 ? (
                          <span style={styles.chip}>+{(q.used_in ?? []).length - 4}</span>
                        ) : null}
                      </div>
                    ) : null}

                    {q.selection_reason ? (
                      <details style={{ marginBottom: 12 }}>
                        <summary
                          style={{
                            fontSize: 11,
                            color: T.accent,
                            fontWeight: 600,
                            cursor: "pointer",
                            letterSpacing: "0.04em",
                            listStyle: "none",
                            userSelect: "none",
                          }}
                        >
                          ⓘ 이 질문을 고른 이유
                        </summary>
                        <div style={styles.reasonBlock}>{q.selection_reason}</div>
                      </details>
                    ) : null}

                    <div style={styles.answerCard}>
                      <span style={styles.answerBadge}>Answer</span>
                      {autoFilled ? (
                        <div style={{ position: "absolute", top: -10, right: 16 }}>
                          <span style={styles.autofill}>● AI 초안</span>
                        </div>
                      ) : null}

                      <AnswerEditor
                        q={q}
                        draft={draft}
                        original={original}
                        onChange={(v) => setDrafts((d) => ({ ...d, [q.question_id]: v }))}
                      />

                      {autoFilled ? (
                        <div
                          style={{
                            marginTop: 12,
                            paddingTop: 12,
                            borderTop: `1px dashed ${T.line}`,
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <div style={{ fontSize: 11, color: T.muted, letterSpacing: "-0.005em" }}>
                            수정 내용은 이 기기에 자동 저장됩니다.
                          </div>
                          <button type="button" style={styles.resetBtn} onClick={reset}>
                            초안으로 되돌리기
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        <div style={styles.footer}>
          <div>
            <div style={styles.footNextLabel}>Next</div>
            <Link to="/demo0425/full-report" style={styles.footTitle}>
              <span style={{ fontStyle: "italic" }}>전체 리포트 보러 가기 →</span>
            </Link>
            <div style={styles.footSub}>
              학생 답변이 1주(세계), 2주(전공), 3주(세특) 등 전체 리포트 곳곳에 반영됐습니다.
            </div>
          </div>
          <div style={styles.flow}>
            <span style={styles.pill}>요약</span>
            <span style={styles.pillArrow}>→</span>
            <span style={{ ...styles.pill, ...styles.pillActive }}>질문</span>
            <span style={styles.pillArrow}>→</span>
            <span style={styles.pill}>전체 리포트</span>
          </div>
        </div>
      </div>
    </div>
  );
}
