import React from "react";

export default function MuscleBuild() {
  return (
    <div style={{ minHeight: "100vh", padding: 40, textAlign: "center" }}>
      <h1 style={{ fontSize: 28, fontWeight: 800 }}>Muscle Build</h1>
      <p style={{ marginTop: 12, color: "#444" }}>
        Choose Bulking or Fat-loss. Plans are created based on weight ranges and workout timing (pre/post).
      </p>

      <div style={{ marginTop: 24, display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
        <div style={cardSmall}>Bulking (3 meals + pre/post)</div>
        <div style={cardSmall}>Fat Loss (controlled calories)</div>
      </div>
    </div>
  );
}

const cardSmall = {
  padding: "18px 22px",
  borderRadius: 12,
  background: "white",
  boxShadow: "0 8px 20px rgba(0,0,0,0.06)",
  minWidth: 180,
  fontWeight: 700,
};
