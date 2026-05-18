import type { LoaderFunctionArgs } from "react-router-dom";

import { getSessionIdFromLoaderArgs } from "../lib/demo-session";

export type TenPageSection = {
  page_no: number;
  section_id: string;
  title: string;
  summary: string;
  body: string;
  evidence: string[];
  action_items: string[];
};

export type TenPageReport = {
  student_name: string;
  session_id: string;
  generated_at: string;
  sections: TenPageSection[];
};

export async function demoDetailLoader(args: LoaderFunctionArgs): Promise<TenPageReport> {
  const sessionId = getSessionIdFromLoaderArgs(args);
  const response = await fetch(
    `${import.meta.env.BASE_URL}sample-reports/${encodeURIComponent(sessionId)}/06_ten_page_report.json`,
  );
  if (!response.ok) {
    throw new Response("상세 리포트를 불러오지 못했습니다.", { status: response.status });
  }
  return (await response.json()) as TenPageReport;
}
