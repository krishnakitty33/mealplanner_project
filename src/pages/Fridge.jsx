// src/pages/Fridge.jsx
import React from "react";

export default function Fridge() {
  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        // background image (public/images/images.jpg)
        backgroundImage: "url('/images/hello12.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        color: "white",
        textAlign: "center",
        padding: "20px",
        // fallback so you can see the section even if image fails
        backgroundColor: "#2b2b2b",
        backgroundBlendMode: "overlay",
      }}
    >
      {/* Debug note visible if image missing */}
      <div style={{ position: "absolute", top: 16, right: 16, fontSize: 12, opacity: 0.85 }}>
        Fridge component — background: /images/images.jpg
      </div>

      {/* Quote Text */}
      <h2
        style={{
          fontSize: "36px",
          fontWeight: "700",
          maxWidth: "700px",
          lineHeight: "1.2",
          zIndex: 2,
          textShadow: "0 6px 18px rgba(0,0,0,0.6)"
        }}
      >
        Every meal matters — nourish their future.
      </h2>

      {/* Stats Bottom Bar */}
      <div
        style={{
          position: "absolute",
          bottom: "24px",
          left: "24px",
          right: "24px",
          display: "flex",
          justifyContent: "space-between",
          fontSize: "22px",
          fontWeight: "700",
          zIndex: 2
        }}
      >
        <div>2000+ Active Users</div>
        <div>1000+ Feedback</div>
        <div>⭐ 4.8 Rating</div>
      </div>
    </div>
  );
}
