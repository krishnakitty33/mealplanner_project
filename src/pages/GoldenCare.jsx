import React from "react";

export default function GoldenCare() {
  return (
    <div style={{ minHeight: "100vh", padding: 40, textAlign: "center" }}>
      <h1 style={{ fontSize: 28, fontWeight: 800 }}>Golden Care</h1>
      <p style={{ marginTop: 12, color: "#444" }}>
        Soft, digestible, and nutrient-dense meal plans for older adults. Focus on hydration and easy-to-chew options.
      </p>

      <div style={{ marginTop: 24, maxWidth: 800, marginLeft: "auto", marginRight: "auto" }}>
        <ul style={{ textAlign: "left" }}>
          <li>Steamed vegetables and dal</li>
          <li>Soft porridge with nuts</li>
          <li>Light soups and stewed fruits</li>
        </ul>
      </div>
    </div>
  );
}
