import type { LoaderFunctionArgs } from "react-router-dom";

export const DEFAULT_SESSION_ID = "박세종_20260518";

const ALLOWED_SESSIONS = new Set<string>([
  "박세종_20260518"
]);

export function getSessionIdFromRequest(request: Request): string {
  const raw = new URL(request.url).searchParams.get("session");
  if (raw && ALLOWED_SESSIONS.has(raw)) {
    return raw;
  }
  return DEFAULT_SESSION_ID;
}

export function getSessionIdFromLoaderArgs({
  request,
}: LoaderFunctionArgs): string {
  return getSessionIdFromRequest(request);
}
