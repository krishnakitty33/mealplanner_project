import React from "react";

/*
  Page5HowItWorks.jsx
  - Save at: src/pages/Page5HowItWorks.jsx
  - Background image (optional): public/images/page5-bg.jpg
  - Optional icons: public/images/step1.png, step2.png, step3.png, step4.png
*/

export default function Page5HowItWorks() {
  const steps = [
    {
      title: "Choose a Category",
      desc: "Pick the lifestyle that fits you — Young Nourish, Active Lifestyle, Muscle Build or Golden Care.",
      icon: "/images/step1.png",
    },
    {
      title: "Enter Your Details",
      desc: "Provide basic info (age, weight, height, goals) so plans can be tailored.",
      icon: "/images/step2.png",
    },
    {
      title: "Get Personalized Plans",
      desc: "AI-backed recommendations generate meal schedules for morning, lunch and dinner.",
      icon: "/images/step3.png",
    },
    {
      title: "Track & Improve",
      desc: "Follow day-by-day, give feedback and improve the plan while it adapts to you.",
      icon: "/images/step4.png",
    },
  ];

  return (
    <section
      style={{
        minHeight: "100vh",
        width: "100%",
        /* CHANGE BACKGROUND HERE (path must match file in public/images/) */
        backgroundImage: "url('/images/page5-bg.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "80px 20px",
        position: "relative",
      }}
    >
      {/* overlay keeps text readable on any background */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, rgba(255,255,255,0.85), rgba(255,255,255,0.75))",
          pointerEvents: "none",
        }}
      />

      <div style={{ position: "relative", maxWidth: 1100, width: "100%" }}>
        <h2 style={{ textAlign: "center", fontSize: 28, fontWeight: 800, marginBottom: 8, color: "#111" }}>
          How it works
        </h2>

        <p style={{ textAlign: "center", color: "#444", marginBottom: 30, maxWidth: 820, marginLeft: "auto", marginRight: "auto" }}>
          A simple 4-step flow that turns your input into actionable daily meal plans.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 20,
            alignItems: "stretch",
          }}
        >
          {steps.map((s, i) => (
            <div
              key={i}
              style={{
                background: "#fff",
                borderRadius: 14,
                padding: 20,
                minHeight: 220,
                display: "flex",
                flexDirection: "column",
                gap: 12,
                boxShadow: "0 10px 30px rgba(16,16,16,0.06)",
                alignItems: "center",
                textAlign: "center",
              }}
            >
              <div style={{ width: 76, height: 76, borderRadius: 18, background: "#f6f6f6", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <img
                  src={s.icon}
                  alt={`step-${i + 1}`}
                  style={{ maxWidth: "60%", maxHeight: "60%" }}
                  onError={(e) => { e.currentTarget.style.display = "none"; }}
                />
                <div style={{ fontWeight: 800, color: "#e24b4b", display: "none" }}>{i + 1}</div>
              </div>

              <div style={{ fontSize: 18, fontWeight: 800, color: "#111" }}>{s.title}</div>
              <div style={{ color: "#555", fontSize: 14, lineHeight: 1.5 }}>{s.desc}</div>
            </div>
          ))}
        </div>

        <div style={{ textAlign: "center", marginTop: 36 }}>
          <a
            href="/categories"
            style={{
              display: "inline-block",
              padding: "12px 20px",
              borderRadius: 10,
              background: "#e24b4b",
              color: "#fff",
              textDecoration: "none",
              fontWeight: 800,
              boxShadow: "0 10px 30px rgba(226,75,75,0.18)",
            }}
          >
            Get Started
          </a>
        </div>
      </div>

      <style>{`
        @media (max-width: 980px) {
          div[style*="grid-template-columns"] {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }
        @media (max-width: 520px) {
          div[style*="grid-template-columns"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  );
}
