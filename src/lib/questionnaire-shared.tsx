import { useState, type CSSProperties } from "react";
import { Link, useLocation, type LoaderFunctionArgs } from "react-router-dom";

import { getSessionIdFromLoaderArgs } from "./demo-session";

export type QuestionnaireVariant = "minimal" | "balanced" | "bold";

export type ResponseField = {
  id: string;
  label: string;
  max_length_guide?: string;
};

export type QuestionnaireQuestionRaw = {
  question_id: string;
  title: string;
  prompt: string;
  answer_type: "short_text" | "long_text" | "structured" | "list" | "timeline" | string;
  required?: boolean;
  used_in?: string[];
  help_text?: string;
  selection_reason?: string;
  max_length_guide?: string;
  response_fields?: ResponseField[];
};

export type QuestionnaireRaw = {
  session_id: string;
  student_name: string;
  generated_at: string;
  source_gap_report_path?: string;
  question_count: number;
  questions: QuestionnaireQuestionRaw[];
};

type StructuredAnswerValue = string | number | null | undefined;

export type UserAnswerValue =
  | string
  | StructuredAnswerValue[]
  | { [key: string]: StructuredAnswerValue }
  | Array<{ [key: string]: StructuredAnswerValue }>
  | null;

export type UserAnswers = {
  session_id: string;
  student_name: string;
  answered_at: string;
  answers: Record<string, UserAnswerValue>;
};

export type AnswerField = { label: string; value: string };
export type AnswerListItem = { major: string; reason: string };
export type AnswerTimelineItem = { period: string; plan: string; reason: string };

export type QuestionDraft = {
  answer?: string;
  answer_fields?: AnswerField[];
  answer_list?: AnswerListItem[];
  answer_timeline?: AnswerTimelineItem[];
};

export type QuestionnaireQuestion = QuestionnaireQuestionRaw & {
  answer?: string;
  answer_fields?: AnswerField[];
  answer_list?: AnswerListItem[];
  answer_timeline?: AnswerTimelineItem[];
};

export type QuestionnaireData = QuestionnaireRaw & {
  questions: QuestionnaireQuestion[];
};

function trimString(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number") return String(value);
  return "";
}

function mergeAnswer(
  question: QuestionnaireQuestionRaw,
  raw: UserAnswerValue,
): Pick<QuestionnaireQuestion, "answer" | "answer_fields" | "answer_list" | "answer_timeline"> {
  if (raw == null) return {};

  if (Array.isArray(raw)) {
    if (question.answer_type === "timeline") {
      const items = (raw as Array<Record<string, StructuredAnswerValue>>)
        .map((it) => ({
          period: trimString(it.period),
          plan: trimString(it.plan),
          reason: trimString(it.reason),
        }))
        .filter((it) => it.period || it.plan || it.reason);
      return items.length > 0 ? { answer_timeline: items } : {};
    }
    if (question.answer_type === "list") {
      const items = (raw as Array<Record<string, StructuredAnswerValue>>)
        .map((it) => ({
          major: trimString(it.major),
          reason: trimString(it.reason),
        }))
        .filter((it) => it.major || it.reason);
      return items.length > 0 ? { answer_list: items } : {};
    }
    return {};
  }

  if (typeof raw === "object") {
    const obj = raw as Record<string, StructuredAnswerValue>;
    const fieldDefs = question.response_fields ?? [];
    const fields: AnswerField[] = fieldDefs
      .map((rf) => ({ label: rf.label, value: trimString(obj[rf.id]) }))
      .filter((f) => f.value.length > 1);
    return fields.length > 0 ? { answer_fields: fields } : {};
  }

  const text = trimString(raw);
  return text ? { answer: text } : {};
}

export async function questionnaireLoader(
  args: LoaderFunctionArgs,
): Promise<QuestionnaireData> {
  const sessionId = getSessionIdFromLoaderArgs(args);
  const base = `${import.meta.env.BASE_URL}sample-reports/${encodeURIComponent(sessionId)}`;
  const [qRes, aRes] = await Promise.all([
    fetch(`${base}/03_questionnaire.json`),
    fetch(`${base}/04_user_answers.json`),
  ]);

  if (!qRes.ok) {
    throw new Response("질문지를 불러오지 못했습니다.", { status: qRes.status });
  }
  if (!aRes.ok) {
    throw new Response("학생 답변을 불러오지 못했습니다.", { status: aRes.status });
  }

  const questionnaire = (await qRes.json()) as QuestionnaireRaw;
  const userAnswers = (await aRes.json()) as UserAnswers;

  const merged: QuestionnaireQuestion[] = questionnaire.questions.map((q) => ({
    ...q,
    ...mergeAnswer(q, userAnswers.answers[q.question_id] ?? null),
  }));

  return { ...questionnaire, questions: merged };
}

type Theme = {
  bg: string;
  ink: string;
  muted: string;
  line: string;
  accent: string;
  card: string;
  softBg: string;
  headFont: string;
  answerFont: string;
  heroBg: string;
  heroInk: string;
  bodyInk: string;
  answerBg: string;
};

const themes: Record<QuestionnaireVariant, Theme> = {
  minimal: {
    bg: "#FAF8F3",
    ink: "#0A1A35",
    muted: "#6B83AE",
    line: "rgba(10,26,53,0.1)",
    accent: "oklch(0.52 0.08 255)",
    card: "#fff",
    softBg: "rgba(10,26,53,0.03)",
    headFont: "var(--font-pretendard)",
    answerFont: "var(--font-pretendard)",
    heroBg: "#FAF8F3",
    heroInk: "#0A1A35",
    bodyInk: "#1C3158",
    answerBg: "#fff",
  },
  balanced: {
    bg: "linear-gradient(180deg, #070F22 0%, #0A1A35 40%, #0F2344 100%)",
    ink: "#EEF1F7",
    muted: "#A6B6D0",
    line: "rgba(255,255,255,0.08)",
    accent: "oklch(0.72 0.07 255)",
    card: "rgba(255,255,255,0.04)",
    softBg: "rgba(255,255,255,0.03)",
    headFont: "var(--font-pretendard)",
    answerFont: "var(--font-pretendard)",
    heroBg: "linear-gradient(165deg, oklch(0.52 0.08 255), oklch(0.42 0.09 255))",
    heroInk: "#FAF8F3",
    bodyInk: "#E6EAF2",
    answerBg: "rgba(255,255,255,0.04)",
  },
  bold: {
    bg: "#FAF8F3",
    ink: "#0A1A35",
    muted: "#6B83AE",
    line: "rgba(10,26,53,0.12)",
    accent: "oklch(0.52 0.08 255)",
    card: "#fff",
    softBg: "rgba(10,26,53,0.03)",
    headFont: "var(--font-serif)",
    answerFont: "var(--font-serif)",
    heroBg: "#070F22",
    heroInk: "#FAF8F3",
    bodyInk: "#1C3158",
    answerBg: "#fff",
  },
};

function FlowDot({
  label,
  active,
  t,
}: {
  label: string;
  active?: boolean;
  t: Theme;
}) {
  return (
    <div
      style={{
        padding: "8px 14px",
        borderRadius: 999,
        background: active ? t.accent : "transparent",
        border: active ? "none" : `1px solid ${t.line}`,
        color: active ? "#FAF8F3" : t.muted,
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        fontFamily: "var(--font-pretendard)",
      }}
    >
      {label}
    </div>
  );
}

function FlowArrow({ t }: { t: Theme }) {
  return (
    <span style={{ color: t.muted, alignSelf: "center", fontSize: 12 }}>→</span>
  );
}

function inputBaseStyle(
  t: Theme,
  variant: QuestionnaireVariant,
): CSSProperties {
  const italic = variant === "bold";
  return {
    width: "100%",
    fontFamily: t.answerFont,
    fontStyle: italic ? "italic" : "normal",
    fontSize: variant === "bold" ? 17 : 15,
    lineHeight: 1.85,
    color: t.bodyInk,
    background:
      variant === "balanced" ? "rgba(255,255,255,0.03)" : "rgba(10,26,53,0.02)",
    border: `1px solid ${t.line}`,
    borderRadius: 10,
    padding: "12px 14px",
    outline: "none",
    resize: "vertical",
    letterSpacing: "-0.005em",
    boxSizing: "border-box",
    display: "block",
    WebkitTextFillColor: t.bodyInk,
  };
}

function AutoTextarea({
  value,
  onChange,
  t,
  variant,
  minRows = 2,
  ariaLabel,
}: {
  value: string;
  onChange: (v: string) => void;
  t: Theme;
  variant: QuestionnaireVariant;
  minRows?: number;
  ariaLabel?: string;
}) {
  const [focused, setFocused] = useState(false);
  const style = inputBaseStyle(t, variant);
  return (
    <textarea
      aria-label={ariaLabel}
      value={value}
      rows={minRows}
      onChange={(e) => onChange(e.target.value)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        ...style,
        borderColor: focused ? t.accent : t.line,
        boxShadow: focused
          ? `0 0 0 3px ${t.accent}22`
          : "none",
        transition: "border-color .15s, box-shadow .15s",
      }}
    />
  );
}

function AutoInput({
  value,
  onChange,
  t,
  variant,
  ariaLabel,
  style: extraStyle,
}: {
  value: string;
  onChange: (v: string) => void;
  t: Theme;
  variant: QuestionnaireVariant;
  ariaLabel?: string;
  style?: CSSProperties;
}) {
  const [focused, setFocused] = useState(false);
  const base = inputBaseStyle(t, variant);
  return (
    <input
      type="text"
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        ...base,
        padding: "10px 12px",
        borderColor: focused ? t.accent : t.line,
        boxShadow: focused ? `0 0 0 3px ${t.accent}22` : "none",
        transition: "border-color .15s, box-shadow .15s",
        ...extraStyle,
      }}
    />
  );
}

function AnswerBody({
  q,
  variant,
  t,
  draft,
  onUpdate,
}: {
  q: QuestionnaireQuestion;
  variant: QuestionnaireVariant;
  t: Theme;
  draft: QuestionDraft;
  onUpdate: (next: QuestionDraft) => void;
}) {
  const italic = variant === "bold";

  if (
    q.answer_type === "short_text" ||
    q.answer_type === "long_text" ||
    (typeof draft.answer === "string" &&
      !draft.answer_fields &&
      !draft.answer_list &&
      !draft.answer_timeline)
  ) {
    if (
      !q.response_fields &&
      !draft.answer_list &&
      !draft.answer_timeline
    ) {
      const isLong = q.answer_type !== "short_text";
      return (
        <AutoTextarea
          ariaLabel={q.title}
          value={draft.answer ?? ""}
          onChange={(v) => onUpdate({ ...draft, answer: v })}
          t={t}
          variant={variant}
          minRows={isLong ? 4 : 2}
        />
      );
    }
  }

  if (
    q.response_fields &&
    !draft.answer_list &&
    !draft.answer_timeline
  ) {
    const fields: AnswerField[] =
      draft.answer_fields ??
      q.response_fields.map((rf) => ({ label: rf.label, value: "" }));
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {q.response_fields.map((rf, i) => {
          const current =
            fields.find((f) => f.label === rf.label)?.value ?? "";
          const isLast = i === q.response_fields!.length - 1;
          const isLong =
            (rf.max_length_guide ?? "").includes("100") ||
            (rf.max_length_guide ?? "").includes("120") ||
            (rf.max_length_guide ?? "").includes("180") ||
            (rf.max_length_guide ?? "").includes("220");
          return (
            <div
              key={rf.id}
              style={{
                paddingBottom: isLast ? 0 : 14,
                borderBottom: isLast ? "none" : `1px dashed ${t.line}`,
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  color: t.accent,
                  fontWeight: 600,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  marginBottom: 6,
                }}
              >
                {rf.label}
              </div>
              <AutoTextarea
                ariaLabel={`${q.title} - ${rf.label}`}
                value={current}
                onChange={(v) => {
                  const next = q.response_fields!.map((def) => {
                    const existing =
                      fields.find((f) => f.label === def.label)?.value ?? "";
                    return {
                      label: def.label,
                      value: def.id === rf.id ? v : existing,
                    };
                  });
                  onUpdate({ ...draft, answer_fields: next });
                }}
                t={t}
                variant={variant}
                minRows={isLong ? 3 : 2}
              />
            </div>
          );
        })}
      </div>
    );
  }

  if (q.answer_type === "list" || draft.answer_list) {
    const items =
      draft.answer_list ?? [{ major: "", reason: "" }];
    const updateItem = (idx: number, patch: Partial<AnswerListItem>) => {
      const next = items.map((it, i) =>
        i === idx ? { ...it, ...patch } : it,
      );
      onUpdate({ ...draft, answer_list: next });
    };
    return (
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 12,
        }}
      >
        {items.map((it, i) => (
          <div
            key={i}
            style={{
              padding: "14px 16px",
              borderRadius: 10,
              background: t.softBg,
              border:
                variant === "balanced" ? `1px solid ${t.line}` : "none",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <div
              style={{
                fontFamily: t.headFont,
                fontStyle: italic ? "italic" : "normal",
                fontSize: 13,
                fontWeight: variant === "bold" ? 500 : 700,
                color: t.accent,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
              }}
            >
              0{i + 1} · 분야
            </div>
            <AutoInput
              ariaLabel={`분야 ${i + 1}`}
              value={it.major}
              onChange={(v) => updateItem(i, { major: v })}
              t={t}
              variant={variant}
            />
            <div
              style={{
                fontSize: 11,
                color: t.muted,
                fontWeight: 600,
                letterSpacing: "0.04em",
                marginTop: 4,
              }}
            >
              끌리는 이유
            </div>
            <AutoTextarea
              ariaLabel={`끌리는 이유 ${i + 1}`}
              value={it.reason}
              onChange={(v) => updateItem(i, { reason: v })}
              t={t}
              variant={variant}
              minRows={2}
            />
          </div>
        ))}
      </div>
    );
  }

  if (q.answer_type === "timeline" || draft.answer_timeline) {
    const items =
      draft.answer_timeline ?? [{ period: "", plan: "", reason: "" }];
    const updateItem = (
      idx: number,
      patch: Partial<AnswerTimelineItem>,
    ) => {
      const next = items.map((it, i) =>
        i === idx ? { ...it, ...patch } : it,
      );
      onUpdate({ ...draft, answer_timeline: next });
    };
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
        {items.map((it, i) => (
          <div
            key={i}
            style={{
              display: "grid",
              gridTemplateColumns: "140px 1fr",
              gap: 18,
              padding: "14px 0",
              borderBottom:
                i < items.length - 1 ? `1px solid ${t.line}` : "none",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 6,
              }}
            >
              <div
                style={{
                  fontFamily: t.headFont,
                  fontStyle: italic ? "italic" : "normal",
                  fontSize: 11,
                  fontWeight: 600,
                  color: t.accent,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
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
                시기
              </div>
              <AutoInput
                ariaLabel={`시기 ${i + 1}`}
                value={it.period}
                onChange={(v) => updateItem(i, { period: v })}
                t={t}
                variant={variant}
                style={{ fontSize: 13 }}
              />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div
                style={{
                  fontSize: 11,
                  color: t.muted,
                  fontWeight: 600,
                  letterSpacing: "0.04em",
                }}
              >
                계획
              </div>
              <AutoInput
                ariaLabel={`계획 ${i + 1}`}
                value={it.plan}
                onChange={(v) => updateItem(i, { plan: v })}
                t={t}
                variant={variant}
              />
              <div
                style={{
                  fontSize: 11,
                  color: t.muted,
                  fontWeight: 600,
                  letterSpacing: "0.04em",
                  marginTop: 4,
                }}
              >
                이유
              </div>
              <AutoTextarea
                ariaLabel={`이유 ${i + 1}`}
                value={it.reason}
                onChange={(v) => updateItem(i, { reason: v })}
                t={t}
                variant={variant}
                minRows={2}
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <AutoTextarea
      ariaLabel={q.title}
      value={draft.answer ?? ""}
      onChange={(v) => onUpdate({ ...draft, answer: v })}
      t={t}
      variant={variant}
      minRows={3}
    />
  );
}

function QItem({
  q,
  index,
  variant,
  t,
  draft,
  onUpdate,
}: {
  q: QuestionnaireQuestion;
  index: number;
  variant: QuestionnaireVariant;
  t: Theme;
  draft: QuestionDraft;
  onUpdate: (next: QuestionDraft) => void;
}) {
  const italic = variant === "bold";
  const numStr = String(index + 1).padStart(2, "0");
  const cardBorder =
    variant === "balanced"
      ? "1px solid rgba(255,255,255,0.08)"
      : `1px solid ${t.line}`;
  const cardShadow =
    variant === "balanced" ? "none" : "0 2px 14px rgba(10,26,53,0.04)";

  return (
    <article
      style={{
        display: "grid",
        gridTemplateColumns: "64px 1fr",
        gap: 24,
        paddingTop: index === 0 ? 0 : 8,
      }}
    >
      <div>
        <div
          style={{
            fontFamily: t.headFont,
            fontStyle: italic ? "italic" : "normal",
            fontSize: variant === "bold" ? 52 : 36,
            fontWeight: variant === "bold" ? 500 : 700,
            color: t.accent,
            letterSpacing: "-0.03em",
            lineHeight: 0.95,
          }}
        >
          {numStr}
        </div>
        <div
          style={{
            marginTop: 8,
            width: 28,
            height: 2,
            background: t.accent,
            opacity: 0.35,
          }}
        />
      </div>

      <div style={{ minWidth: 0 }}>
        <div
          style={{
            fontSize: 10,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: t.muted,
            fontWeight: 600,
            marginBottom: 8,
          }}
        >
          Q{index + 1} · {q.answer_type.replace("_", " ")}
        </div>

        <h2
          style={{
            fontFamily: t.headFont,
            fontSize: variant === "bold" ? 28 : 22,
            fontWeight: variant === "bold" ? 500 : 700,
            letterSpacing: "-0.025em",
            lineHeight: 1.2,
            margin: "0 0 8px",
            color: t.ink,
          }}
        >
          {q.title}
        </h2>

        <div
          style={{
            fontSize: 14.5,
            lineHeight: 1.7,
            color: t.muted,
            marginBottom: 6,
            letterSpacing: "-0.005em",
          }}
        >
          {q.prompt}
        </div>

        {q.selection_reason && (
          <details style={{ marginBottom: 14 }}>
            <summary
              style={{
                fontSize: 11,
                color: t.accent,
                fontWeight: 600,
                cursor: "pointer",
                letterSpacing: "0.04em",
                listStyle: "none",
                userSelect: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              ⓘ 이 질문을 고른 이유
            </summary>
            <div
              style={{
                marginTop: 8,
                padding: "10px 14px",
                borderRadius: 8,
                background: t.softBg,
                border:
                  variant === "balanced" ? `1px solid ${t.line}` : "none",
                fontSize: 12.5,
                lineHeight: 1.7,
                color: t.muted,
              }}
            >
              {q.selection_reason}
            </div>
          </details>
        )}

        <div
          style={{
            marginTop: 10,
            padding: "18px 22px",
            borderRadius: 14,
            background: t.answerBg,
            border: cardBorder,
            boxShadow: cardShadow,
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -10,
              left: 18,
              padding: "2px 10px",
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#FAF8F3",
              background: t.accent,
              borderRadius: 4,
            }}
          >
            Answer
          </div>

          <AnswerBody
            q={q}
            variant={variant}
            t={t}
            draft={draft}
            onUpdate={onUpdate}
          />
        </div>
      </div>
    </article>
  );
}

export function QuestionnaireView({
  data,
  variant,
  nextPath,
}: {
  data: QuestionnaireData;
  variant: QuestionnaireVariant;
  nextPath: string;
}) {
  const t = themes[variant];
  const questions = data.questions ?? [];
  const dark = variant === "balanced";
  const italic = variant === "bold";
  const location = useLocation();

  const [drafts, setDrafts] = useState<Record<string, QuestionDraft>>(() => {
    const initial: Record<string, QuestionDraft> = {};
    for (const q of questions) {
      initial[q.question_id] = {
        answer: q.answer,
        answer_fields: q.answer_fields,
        answer_list: q.answer_list,
        answer_timeline: q.answer_timeline,
      };
    }
    return initial;
  });

  const updateDraft = (questionId: string, next: QuestionDraft) => {
    setDrafts((prev) => ({ ...prev, [questionId]: next }));
  };

  return (
    <div
      style={{
        width: "100%",
        minHeight: "100vh",
        background: t.bg,
        color: t.ink,
        fontFamily: "var(--font-pretendard)",
      }}
    >
      <div
        style={{
          padding: "48px 80px 40px",
          background: t.heroBg,
          color: t.heroInk,
          borderBottom: `1px solid ${t.line}`,
          position: "relative",
          overflow: "hidden",
        }}
      >
        {dark && (
          <div
            style={{
              position: "absolute",
              top: -160,
              right: -160,
              width: 440,
              height: 440,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, oklch(0.72 0.07 255 / 0.28), transparent 60%)",
              filter: "blur(20px)",
              pointerEvents: "none",
            }}
          />
        )}

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            position: "relative",
          }}
        >
          <Link
            to="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "7px 14px",
              border: `1px solid ${t.line}`,
              borderRadius: 999,
              color: "inherit",
              textDecoration: "none",
              fontSize: 12,
              fontWeight: variant === "bold" ? 700 : 600,
              letterSpacing:
                variant === "bold" ? "0.3em" : "-0.005em",
              fontFamily: "var(--font-pretendard)",
            }}
          >
            ← {variant === "bold" ? "HOME" : "home"}
          </Link>
          <div
            style={{
              fontSize: 12,
              opacity: 0.75,
              textAlign: "right",
              lineHeight: 1.6,
            }}
          >
            Questionnaire · {data.session_id}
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
              color: dark ? "oklch(0.86 0.04 255)" : t.accent,
              textTransform: "uppercase",
            }}
          >
            Step 01 · 질문지 · Pre-report Interview
          </div>
          <h1
            style={{
              fontFamily: t.headFont,
              fontSize: variant === "bold" ? 58 : 40,
              fontWeight: variant === "bold" ? 500 : 700,
              letterSpacing: "-0.025em",
              lineHeight: 1.08,
              margin: "12px 0 8px",
            }}
          >
            {data.student_name}{" "}
            <span style={{ fontWeight: 400, opacity: 0.55, fontSize: "0.55em" }}>
              학생의 생각
            </span>
          </h1>
          <div
            style={{
              fontSize: 15,
              opacity: 0.82,
              lineHeight: 1.65,
              maxWidth: 640,
            }}
          >
            {italic ? (
              <span
                style={{
                  fontFamily: "var(--font-serif)",
                  fontStyle: "italic",
                }}
              >
                AI가 분석하기 전, 학생이 직접 답한 {questions.length}개의 질문. 이 답변을 바탕으로 한 페이지 요약과 10페이지 분석이 만들어졌습니다.
              </span>
            ) : (
              <>
                AI 분석의 출발점. 학생이 직접 답한 {questions.length}개의 질문입니다. 이 답변이 다음 페이지의 한 페이지 요약과 10페이지 분석의 근거가 됩니다.
              </>
            )}
          </div>

          <div
            style={{
              marginTop: 28,
              display: "flex",
              gap: 32,
              flexWrap: "wrap",
              paddingTop: 18,
              borderTop: `1px solid ${
                dark ? "rgba(255,255,255,0.14)" : "rgba(10,26,53,0.12)"
              }`,
            }}
          >
            {[
              { k: "질문", v: questions.length },
              {
                k: "서술형",
                v: questions.filter((q) => q.answer_type === "long_text").length,
              },
              {
                k: "구조화",
                v: questions.filter(
                  (q) =>
                    q.answer_type === "structured" ||
                    q.answer_type === "list" ||
                    q.answer_type === "timeline",
                ).length,
              },
              { k: "응답", v: "100%" },
            ].map((s, i) => (
              <div key={i}>
                <div
                  style={{
                    fontSize: 10,
                    letterSpacing: "0.2em",
                    textTransform: "uppercase",
                    fontWeight: 600,
                    opacity: 0.7,
                  }}
                >
                  {s.k}
                </div>
                <div
                  className="tnum"
                  style={{
                    fontFamily: t.headFont,
                    fontStyle: italic ? "italic" : "normal",
                    fontSize: 28,
                    fontWeight: variant === "bold" ? 500 : 700,
                    letterSpacing: "-0.02em",
                    lineHeight: 1.1,
                    marginTop: 2,
                  }}
                >
                  {s.v}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div
        style={{
          padding: "48px 80px 100px",
          maxWidth: 980,
          margin: "0 auto",
        }}
      >
        <div
          style={{ display: "flex", flexDirection: "column", gap: 36 }}
        >
          {questions.map((q, i) => (
            <QItem
              key={q.question_id}
              q={q}
              index={i}
              variant={variant}
              t={t}
              draft={drafts[q.question_id] ?? {}}
              onUpdate={(next) => updateDraft(q.question_id, next)}
            />
          ))}
        </div>

        <div
          style={{
            marginTop: 56,
            padding: "28px 32px",
            borderRadius: 18,
            background:
              variant === "balanced" ? "rgba(255,255,255,0.04)" : t.card,
            border: `1px solid ${t.line}`,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 24,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 11,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                color: t.accent,
                fontWeight: 600,
                marginBottom: 6,
              }}
            >
              Next
            </div>
            <Link
              to={{ pathname: nextPath, search: location.search }}
              style={{
                display: "inline-block",
                fontFamily: t.headFont,
                fontSize: 22,
                fontWeight: variant === "bold" ? 500 : 700,
                letterSpacing: "-0.02em",
                color: t.ink,
                textDecoration: "none",
              }}
            >
              {italic ? (
                <span style={{ fontStyle: "italic" }}>한 페이지 요약으로 →</span>
              ) : (
                "한 페이지 요약으로 →"
              )}
            </Link>
            <div style={{ fontSize: 13, color: t.muted, marginTop: 6 }}>
              답변 {questions.length}개를 AI가 분석하여 핵심만 추렸습니다.
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
            <FlowDot label="질문" active t={t} />
            <FlowArrow t={t} />
            <FlowDot label="요약" t={t} />
            <FlowArrow t={t} />
            <FlowDot label="10페이지" t={t} />
          </div>
        </div>
      </div>
    </div>
  );
}
