import { Link } from "react-router-dom";

const demoCards = [
  {
    title: "1차 데모",
    subtitle: "질문지 기반 진로 리포트",
    description: "박세종 프로필 데이터를 바탕으로 질문, 한 페이지 요약, 상세 리포트를 확인합니다.",
    to: "/demo1",
  },
  {
    title: "2차 데모",
    subtitle: "학부모용 최종 리포트",
    description: "요약, 질문 확인, 전체 리포트까지 이어지는 2차 데모 화면입니다.",
    to: "/demo0425",
  },
] as const;

export function HomePage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#FAF8F3",
        color: "#0A1A35",
        fontFamily: "var(--font-pretendard)",
        padding: "56px 28px",
      }}
    >
      <section
        style={{
          maxWidth: 980,
          margin: "0 auto",
          minHeight: "calc(100vh - 112px)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 40,
        }}
      >
        <div>
          <p
            style={{
              margin: "0 0 14px",
              fontSize: 12,
              letterSpacing: "0.26em",
              textTransform: "uppercase",
              color: "#6B83AE",
              fontWeight: 700,
            }}
          >
            Jiinro Demo
          </p>
          <h1
            style={{
              margin: 0,
              fontFamily: "var(--font-serif)",
              fontSize: "clamp(42px, 8vw, 86px)",
              lineHeight: 1.02,
              fontWeight: 500,
              letterSpacing: 0,
            }}
          >
            진로 리포트 데모
          </h1>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: 18,
          }}
        >
          {demoCards.map((card) => (
            <Link
              key={card.title}
              to={card.to}
              style={{
                minHeight: 240,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                padding: "28px 30px",
                background: "#fff",
                border: "1px solid rgba(10,26,53,0.12)",
                borderRadius: 8,
                color: "inherit",
                textDecoration: "none",
                boxShadow: "0 12px 36px rgba(10,26,53,0.08)",
              }}
            >
              <span
                style={{
                  fontSize: 12,
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "#6B83AE",
                  fontWeight: 700,
                }}
              >
                {card.subtitle}
              </span>
              <span>
                <strong
                  style={{
                    display: "block",
                    fontFamily: "var(--font-serif)",
                    fontSize: 42,
                    lineHeight: 1.1,
                    fontWeight: 500,
                    letterSpacing: 0,
                  }}
                >
                  {card.title}
                </strong>
                <span
                  style={{
                    display: "block",
                    marginTop: 14,
                    fontSize: 15,
                    lineHeight: 1.7,
                    color: "#3A5788",
                  }}
                >
                  {card.description}
                </span>
              </span>
              <span
                style={{
                  fontSize: 14,
                  color: "oklch(0.52 0.08 255)",
                  fontWeight: 700,
                }}
              >
                열기 →
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
