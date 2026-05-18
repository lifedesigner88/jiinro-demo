export const DEMO0425_SESSION = "박세종_20260518_final";
const BASE = `${import.meta.env.BASE_URL}sample-reports/${encodeURIComponent(DEMO0425_SESSION)}`;

// ---------- 09_parent_readable_final.json ----------

type CellVal<T = string> = { cell?: string; value: T };

export type HeroSummaryBlock = {
  block_id: "hero";
  type: "hero_summary";
  title: string;
  headline: string;
  description: string;
  direction: string;
};

export type ListBlock = {
  block_id: "strengths" | "weaknesses" | "parent_follow_up" | "parent_actions";
  type: "list" | "checklist";
  title: string;
  items: string[];
};

export type ScoreCardItem = {
  label: string;
  score: number;
  description?: string;
};
export type ScoreCardsBlock = {
  block_id: "scores";
  type: "score_cards";
  title: string;
  items: ScoreCardItem[];
};

export type UniversityCard = {
  title: string;
  subtitle: string;
  description: string;
  major_intro: string;
  subjects: string;
  career: string;
  url: string;
};
export type UniversityCardsBlock = {
  block_id: "target_universities";
  type: "university_cards";
  title: string;
  items: UniversityCard[];
};

export type ChecklistBlock = {
  block_id: "parent_actions" | "parent_follow_up";
  type: "checklist";
  title: string;
  items: string[];
};

export type QABlockItem = {
  id?: string;
  order?: number;
  title?: string;
  prompt?: string;
  answer?: string;
  help_text?: string;
  max_length_guide?: string;
  answer_type?: string;
  question?: string;
};
export type QABlock = {
  block_id: "questionnaire" | "interview";
  type: "question_answer_list";
  title: string;
  items: QABlockItem[];
};

export type SummaryPage = {
  page_id: "summary_page";
  title: string;
  subtitle: string;
  blocks: [
    HeroSummaryBlock,
    ListBlock,
    ListBlock,
    ScoreCardsBlock,
    UniversityCardsBlock,
    ChecklistBlock,
  ];
  data: {
    student_snapshot?: Record<string, unknown>;
    one_page_summary?: Record<string, unknown>;
    target_universities?: TargetUniversityRow[];
    next_actions?: string[];
  };
};

export type WellbeingScore = {
  label: CellVal;
  description: CellVal;
  score: CellVal<number>;
};

export type UniversityTalentProfile = {
  name: CellVal;
  talent: CellVal;
};

export type MajorLifeDesign = {
  healthy_lifespan: CellVal;
  wellbeing_keywords: CellVal;
  sdgs: CellVal;
  life_mission: CellVal;
};
export type MajorRow = {
  row: number;
  label?: CellVal;
  plan?: CellVal;
  reason?: CellVal;
  detail?: CellVal;
  major?: CellVal;
  description?: CellVal;
  preparation?: CellVal;
};

export type BookRow = {
  block: number;
  book: CellVal;
  bibliography: CellVal;
  reason: CellVal;
  course: CellVal;
  course_connection: CellVal;
  topic: CellVal;
  topic_connection: CellVal;
};

export type CourseSummaryRow = {
  subject: string;
  semester_1_unit: number | string;
  semester_1_expected_rank: string;
  semester_2_unit: number | string;
  semester_2_expected_rank: string;
  teacher_name: string;
};
export type CourseSummary = Record<string, CourseSummaryRow[]>;

export type ActivityRecord = {
  category: string;
  subject_or_area: string;
  notes: string[];
};

export type TargetUniversityRow = {
  number: number;
  university: string;
  major: string;
  admission_type: string;
  admission_summary: string;
  major_intro: string;
  major_subjects: string;
  career_path: string;
  department_url: string;
};

export type InterviewAnswer = {
  row: number;
  question: CellVal;
  answer: CellVal;
  length_formula?: CellVal;
};

export type OriginalReportSection = {
  page_no: number;
  section_id: string;
  title: string;
  summary?: string;
  body?: string;
  evidence?: string[];
  action_items?: string[];
};

export type FullReportData = {
  world: {
    wellbeing_scores: WellbeingScore[];
    future_talent_essay: { content: CellVal };
  };
  korea: {
    university_talent_profiles: UniversityTalentProfile[];
    korea_talent_essay: { content: CellVal };
  };
  major: {
    life_design: MajorLifeDesign;
    project_rows: MajorRow[];
    career_timeline: MajorRow[];
    target_role: MajorRow[];
    major_tracks: MajorRow[];
  };
  books: {
    recommended_books: BookRow[];
  };
  course_record?: unknown;
  course_summary: CourseSummary;
  activity_summary: ActivityRecord[];
  target_universities: TargetUniversityRow[];
  interview: { answers: InterviewAnswer[] };
  original_report: {
    one_page_summary: {
      headline?: string;
      student_snapshot?: Record<string, unknown>;
      recommended_school?: { school_name?: string; fit_score?: number; brief_reason?: string };
      student_direction?: { interest_keywords?: string[]; career_keyword?: string };
      next_actions?: string[];
      supporting_evidence?: string[];
    };
    ten_page_sections: OriginalReportSection[];
  };
};

export type FullReportPage = {
  page_id: "full_report_page";
  title: string;
  subtitle: string;
  data: FullReportData;
};

export type ParentReadableFinal = {
  student_name: string;
  published_at: string;
  navigation: Array<{ page_id: string; label: string; route: string; order: number }>;
  pages: {
    summary_page: SummaryPage;
    question_page: unknown;
    full_report_page: FullReportPage;
  };
};

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(path);
  if (!res.ok) {
    throw new Response(`리포트를 불러오지 못했습니다: ${path}`, { status: res.status });
  }
  return (await res.json()) as T;
}

export async function demo0425SummaryLoader(): Promise<SummaryPage & { student_name: string; published_at: string }> {
  const data = await fetchJson<ParentReadableFinal>(`${BASE}/09_parent_readable_final.json`);
  return {
    ...data.pages.summary_page,
    student_name: data.student_name,
    published_at: data.published_at,
  };
}

export async function demo0425FullReportLoader(): Promise<FullReportPage & { student_name: string; published_at: string }> {
  const data = await fetchJson<ParentReadableFinal>(`${BASE}/09_parent_readable_final.json`);
  return {
    ...data.pages.full_report_page,
    student_name: data.student_name,
    published_at: data.published_at,
  };
}

// ---------- 02 / 03 / 04 for Q&A page ----------

export type GapItem = {
  sheet_name: string;
  cell: string;
  field_id: string;
  label: string;
  status: string;
  required?: boolean;
  reason?: string;
  candidate_context?: unknown;
};
export type GapReport = {
  session_id: string;
  student_name: string;
  generated_at: string;
  items: GapItem[];
  summary: {
    auto_fill_count: number;
    low_confidence_inference_count: number;
    requires_user_answer_count: number;
  };
};

export type QuestionItem = {
  question_id: string;
  title: string;
  prompt: string;
  answer_type: string;
  required?: boolean;
  used_in?: string[];
  help_text?: string;
  selection_reason?: string;
  max_length_guide?: string;
};
export type QuestionnaireFile = {
  session_id: string;
  student_name: string;
  generated_at: string;
  question_count: number;
  questions: QuestionItem[];
};

export type UserAnswersFile = {
  session_id: string;
  student_name: string;
  answered_at: string;
  answer_source?: string;
  answers: Record<string, unknown>;
};

export type QuestionsPageData = {
  gap: GapReport;
  questionnaire: QuestionnaireFile;
  userAnswers: UserAnswersFile;
};

export async function demo0425QuestionsLoader(): Promise<QuestionsPageData> {
  const [gap, questionnaire, userAnswers] = await Promise.all([
    fetchJson<GapReport>(`${BASE}/02_gap_report.json`),
    fetchJson<QuestionnaireFile>(`${BASE}/03_questionnaire.json`),
    fetchJson<UserAnswersFile>(`${BASE}/04_user_answers.json`),
  ]);
  return { gap, questionnaire, userAnswers };
}

// ---------- Shared theme (demo3 bold) ----------

export const BOLD_THEME = {
  bg: "#FAF8F3",
  ink: "#0A1A35",
  muted: "#6B83AE",
  line: "rgba(10,26,53,0.12)",
  accent: "oklch(0.52 0.08 255)",
  accentSoft: "oklch(0.86 0.04 255)",
  card: "#fff",
  softBg: "rgba(10,26,53,0.03)",
  tocBg: "#0A1A35",
  tocInk: "#FAF8F3",
  tocMuted: "#A6B6D0",
  headFont: "var(--font-serif)",
  heroBg: "#070F22",
  heroInk: "#FAF8F3",
  bodyInk: "#223F6E",
} as const;

export function unwrap<T = string>(v: CellVal<T> | T | undefined | null): T | "" {
  if (v == null) return "" as T | "";
  if (typeof v === "object" && v !== null && "value" in (v as object)) {
    return (v as CellVal<T>).value;
  }
  return v as T;
}
