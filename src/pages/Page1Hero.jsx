import React from "react";

export default function Page1Hero() {
  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        backgroundImage: "url('/images/hello.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",      // ⭐ CENTER HORIZONTALLY
        textAlign: "center",       // ⭐ CENTER TEXT
        color: "white",
        padding: "0 20px",
      }}
    >
      {/* Main Heading */}
      <h1 style={{ fontSize: "64px", fontWeight: "800", lineHeight: "1.1" }}>
        Welcome to your world
      </h1>

      {/* India's #1 Line */}
      <h2 style={{ fontSize: "34px", marginTop: "10px", fontWeight: "600" }}>
        India’s #1
      </h2>

      {/* Motivational Line */}
      <p
        style={{
          fontSize: "20px",
          marginTop: "15px",
          opacity: 0.95,
          maxWidth: "650px",
        }}
      >
        Eat better today, so tomorrow becomes easier.
      </p>

      {/* Extra spacing before store buttons (increased space) */}
      <div style={{ height: "45px" }} />   {/* ⭐ MORE SPACE AS REQUESTED */}

      {/* Play Store + App Store Buttons */}
      <div style={{ display: "flex", gap: "20px", alignItems: "center" }}>
        {/* Play Store Badge (Big) */}
        <img
          src="/images/hello2.PNG"
          alt="Play Store"
          style={{
            height: "60px",
            cursor: "pointer",
            borderRadius: "10px",
            boxShadow: "0px 4px 18px rgba(0,0,0,0.35)",
          }}
        />

        {/* App Store Badge */}
        <img
          src="/images/hello3.JPG"
          alt="App Store"
          style={{
            height: "55px",
            cursor: "pointer",
            borderRadius: "10px",
            opacity: 0.85,
          }}
        />
      </div>
    </div>
  );
}
