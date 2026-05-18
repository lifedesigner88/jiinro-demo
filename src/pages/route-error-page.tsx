import { Link, useRouteError } from "react-router-dom";

export function RouteErrorPage() {
  const error = useRouteError();
  const message =
    error instanceof Error
      ? error.message
      : error instanceof Response
        ? `${error.status} ${error.statusText}`
        : "페이지를 불러오지 못했습니다.";

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: "#FAF8F3",
        color: "#0A1A35",
        fontFamily: "var(--font-pretendard)",
        padding: 24,
      }}
    >
      <section style={{ maxWidth: 520 }}>
        <p style={{ fontSize: 12, letterSpacing: "0.24em", color: "#6B83AE", fontWeight: 700 }}>
          ERROR
        </p>
        <h1 style={{ margin: "10px 0", fontFamily: "var(--font-serif)", fontSize: 42, fontWeight: 500 }}>
          데모를 불러오지 못했습니다
        </h1>
        <p style={{ color: "#3A5788", lineHeight: 1.7 }}>{message}</p>
        <Link
          to="/"
          style={{
            display: "inline-flex",
            marginTop: 24,
            padding: "12px 18px",
            borderRadius: 999,
            background: "#0A1A35",
            color: "#FAF8F3",
            textDecoration: "none",
            fontWeight: 700,
            fontSize: 14,
          }}
        >
          홈으로
        </Link>
      </section>
    </main>
  );
}
