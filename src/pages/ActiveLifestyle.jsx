// src/pages/ActiveLifestyle.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

export default function ActiveLifestyle() {
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: "100vh", padding: 40, textAlign: "center" }}>
      <h1 style={{ fontSize: 28, fontWeight: 800 }}>Active Lifestyle</h1>
      <p style={{ marginTop: 12, color: "#444" }}>
        Plans for working professionals — quick, nutritious meals you can prepare in limited time.
      </p>

      <div style={{ marginTop: 24, maxWidth: 800, marginLeft: "auto", marginRight: "auto" }}>
        <p style={{ color: "#333" }}>Sample ideas:</p>
        <ul style={{ textAlign: "left" }}>
          <li>Overnight oats + fruit (breakfast)</li>
          <li>Quinoa salad or chicken bowl (lunch)</li>
          <li>Light protein + veggies (dinner)</li>
        </ul>

        <button
          onClick={() => navigate("/fridge-scan")}
          style={{
            marginTop: 20,
            padding: "10px 18px",
            fontWeight: 700,
            borderRadius: 10,
            cursor: "pointer",
            boxShadow: "0 6px 18px rgba(0,0,0,0.08)"
          }}
        >
          Scan my fridge & generate recipe
        </button>
      </div>
    </div>
  );
}
