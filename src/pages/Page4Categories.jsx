// src/pages/Page4Categories.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

export default function Page4Categories() {
  const navigate = useNavigate();

  const cards = [
    {
      id: "young-nourish",
      title: "Young Nourish",
      subtitle: "Nutrition plans for babies (1 month - 1 year)",
      path: "/young-nourish",
      img: "/images/hello8.png",
    },
    {
      id: "active-lifestyle",
      title: "Active Lifestyle",
      subtitle: "Quick healthy plans for working professionals",
      path: "/fridge-scan",
      img: "/images/hello5.png",
    },
    {
      id: "muscle-build",
      title: "Muscle Build",
      subtitle: "Bulking & fat-loss plans for gym freaks",
      path: "/gym-planner",
      img: "/images/hello7.png",
    },
    {
      id: "golden-care",
      title: "Golden Care",
      subtitle: "Gentle, balanced meals for older adults",
      path: "/golden-care",
      img: "/images/hello9.jpg",
    },
  ];

  return (
    <section
      style={{
        minHeight: "100vh",
        width: "100%",
        backgroundImage: "url('/images/page4-bg.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "60px 24px",
        position: "relative",
      }}
    >
      {/* overlay to keep text readable */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(255,255,255,0.82)",
          pointerEvents: "none",
        }}
      />

      <div style={{ position: "relative", maxWidth: 1200, width: "100%" }}>
        <h2
          style={{
            textAlign: "center",
            fontSize: 28,
            fontWeight: 800,
            marginBottom: 12,
            color: "#111",
          }}
        >
          Select your personal path to better living
        </h2>

        <p
          style={{
            textAlign: "center",
            color: "#333",
            marginBottom: 28,
            maxWidth: 800,
            marginLeft: "auto",
            marginRight: "auto",
            fontSize: 16,
            lineHeight: 1.45,
            fontWeight: 500,
          }}
        >
          Each category adapts to your routine and builds a meal plan that truly works for you.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: 20,
          }}
        >
          {cards.map((c) => (
            <div
              key={c.id}
              role="button"
              tabIndex={0}
              onClick={() => navigate(c.path)}
              onKeyDown={(e) => (e.key === "Enter" ? navigate(c.path) : null)}
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                padding: 28,
                minHeight: 160,
                borderRadius: 14,
                background: "linear-gradient(180deg,#ffffff,#f7f7f7)",
                boxShadow: "0 8px 24px rgba(20,20,20,0.06)",
                textDecoration: "none",
                color: "#111",
                transition: "transform 180ms ease, box-shadow 180ms ease",
                border: "1px solid rgba(0,0,0,0.05)",
                cursor: "pointer",
                userSelect: "none",
                outline: "none",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-6px)";
                e.currentTarget.style.boxShadow = "0 14px 40px rgba(20,20,20,0.12)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 8px 24px rgba(20,20,20,0.06)";
              }}
            >
              <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 12,
                    background: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 800,
                    color: "#e24b4b",
                    fontSize: 18,
                    boxShadow: "0 6px 16px rgba(0,0,0,0.06)",
                    overflow: "hidden",
                    flexShrink: 0,
                  }}
                  aria-hidden="true"
                >
                  {c.img ? (
                    <img
                      src={c.img}
                      alt={c.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    />
                  ) : (
                    c.title
                      .split(" ")
                      .map((s) => s[0])
                      .slice(0, 2)
                      .join("")
                  )}
                </div>

                <div style={{ textAlign: "left" }}>
                  <div
                    style={{
                      fontSize: 20,
                      fontWeight: 700,
                      color: "#111",
                      letterSpacing: 0.2,
                    }}
                  >
                    {c.title}
                  </div>
                  <div style={{ marginTop: 6, fontSize: 13, color: "#444", maxWidth: 340 }}>
                    {c.subtitle}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @media (max-width: 880px) {
          div[style*="grid-template-columns"] {
            grid-template-columns: 1fr !important;
          }
          section[style*="padding: 60px 24px"] {
            padding: 40px 16px !important;
          }
        }
        /* keyboard focus visible */
        div[role="button"]:focus {
          box-shadow: 0 18px 48px rgba(20,20,20,0.14);
          transform: translateY(-6px);
        }
      `}</style>
    </section>
  );
}