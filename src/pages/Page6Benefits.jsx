import React from "react";

/*
  Page6Benefits.jsx
  - Save at: src/pages/Page6Benefits.jsx
  - Background image optional: public/images/page6-bg.jpg
*/

export default function Page6Benefits() {
  const benefits = [
    { title: "Personalized For You", desc: "Every plan adapts to your age, lifestyle, and nutrition needs." },
    { title: "Covers All Age Groups", desc: "From infants to the elderly — every user gets a tailored meal guide." },
    { title: "Simple & User-Friendly", desc: "Smooth UI designed for parents, students, gym freaks, and seniors." },
    { title: "Time-Saving Suggestions", desc: "Quick, ready-to-follow meals without confusion or complexity." },
    { title: "Scientifically Backed", desc: "Recommendations follow basic nutritional guidelines for safety." },
    { title: "Helps Build Consistency", desc: "Daily plans make your journey trackable and easy to follow." },
  ];

  return (
    <section
      style={{
        minHeight: "100vh",
        width: "100%",
        /* CHANGE BACKGROUND HERE (path must match file in public/images/) */
        backgroundImage: "url('/images/page6-bg.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "80px 20px",
        position: "relative",
      }}
    >
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: "rgba(255,255,255,0.82)", pointerEvents: "none" }} />

      <div style={{ position: "relative", maxWidth: 1100, width: "100%" }}>
        <h2 style={{ textAlign: "center", fontSize: 30, fontWeight: 800, color: "#111" }}>Why Choose Us?</h2>

        <p style={{ textAlign: "center", maxWidth: 820, margin: "10px auto 40px auto", color: "#444", fontSize: 16, lineHeight: "1.45" }}>
          Our platform is designed to provide smart, safe, and effective nutrition support for everyone.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
          {benefits.map((b, index) => (
            <div key={index} style={{ background: "#ffffff", borderRadius: 14, padding: 22, minHeight: 160, display: "flex", flexDirection: "column", justifyContent: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.06)" }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#e24b4b" }}>{b.title}</div>
              <p style={{ marginTop: 8, color: "#555", fontSize: 14, lineHeight: "1.5" }}>{b.desc}</p>
            </div>
          ))}
        </div>

        <div style={{ textAlign: "center", marginTop: 40 }}>
          <a href="#page7" style={{ display: "inline-block", padding: "12px 20px", borderRadius: 10, background: "#e24b4b", color: "#fff", fontWeight: 800, textDecoration: "none", boxShadow: "0 10px 30px rgba(226,75,75,0.18)" }}>
            Explore More
          </a>
        </div>
      </div>

      <style>{`
        @media (max-width: 980px) {
          div[style*="grid-template-columns"] { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 580px) {
          div[style*="grid-template-columns"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
}
