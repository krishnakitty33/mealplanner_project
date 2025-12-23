// src/pages/YoungNourish.jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";

export default function YoungNourish() {
  const [name, setName] = useState("");
  const [ageMonths, setAgeMonths] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState("");

  function generatePlan() {
    try {
      setError("");
      const age = Number(ageMonths);
      if (!ageMonths || Number.isNaN(age)) {
        setError("Please enter age in months (numeric).");
        return;
      }
      if (age < 1 || age > 12) {
        setError("Age must be between 1 and 12 months for this section.");
        return;
      }

      const w = weight ? Number(weight) : null;
      const h = height ? Number(height) : null;

      let morning = "", lunch = "", dinner = "", notes = [];

      if (age <= 5) {
        morning = "Breastfeed / formula on demand";
        lunch = "Breastfeed / formula; (if pediatrician approves: 1 small spoon iron-fortified cereal)";
        dinner = "Breastfeed / formula before sleep";
        notes.push("Primary nutrition: breastmilk or formula. Introduce solids only on pediatrician advice.");
      } else if (age <= 8) {
        morning = "Breastfeed / formula + small spoon of iron-fortified cereal mixed with milk/formula";
        lunch = "Mashed vegetables (carrot/potato) or mashed fruit (banana/pear) — 1–3 tablespoons";
        dinner = "Pureed dal or soft mashed lentils + breastfeed/formula";
        notes.push("Start single-ingredient purees; wait 2–3 days before introducing another new food.");
      } else {
        morning = "Breastfeed / formula + soft idli or mashed banana";
        lunch = "Soft khichdi / rice + mashed dal or soft protein (mashed egg yolk / paneer)";
        dinner = "Soft vegetables with dal or mashed potato; soft finger foods (tiny pieces)";
        notes.push("Avoid choking hazards; supervise feeding.");
      }

      if (w && w < 5) notes.push("Weight looks low — consult pediatrician.");
      else if (w && w >= 8) notes.push("Weight on higher side — balance portions.");

      setPlan({
        name: name.trim() || "Krishna",
        age,
        height: h || null,
        weight: w || null,
        morning,
        lunch,
        dinner,
        notes,
        generatedAt: new Date().toLocaleString(),
      });
    } catch (err) {
      console.error("generatePlan error:", err);
      setError("Something went wrong. Check console for details.");
    }
  }

  function resetForm() {
    setName("");
    setAgeMonths("");
    setHeight("");
    setWeight("");
    setPlan(null);
    setError("");
  }

  return (
    <main style={pageStyle}>
      <div style={cardWrap}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h1 style={{ margin: 0, fontSize: 26 }}>Young Nourish — Child Nutrition</h1>
          <Link to="/" style={{ textDecoration: "none", color: "#e24b4b", fontWeight: 700 }}>← Home</Link>
        </header>

        <p style={{ color: "#444", marginTop: 10 }}>
          Enter child's details (age in months, height cm, weight kg). This gives a guideline plan — consult a pediatrician for medical advice.
        </p>

        <div style={{ display: "flex", gap: 18, marginTop: 18, flexWrap: "wrap" }}>
          {/* Form */}
          <form onSubmit={(e) => { e.preventDefault(); generatePlan(); }} style={formStyle}>
            <label style={label}>Child name (optional)</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aarav" style={input} />

            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
              <div style={{ flex: "0 0 140px" }}>
                <label style={label}>Age (months)</label>
                <input value={ageMonths} onChange={(e) => setAgeMonths(e.target.value.replace(/[^\d]/g, ""))} placeholder="e.g. 6" style={inputSmall} required />
              </div>
              <div style={{ flex: "1 1 auto" }}>
                <label style={label}>Height (cm) optional</label>
                <input value={height} onChange={(e) => setHeight(e.target.value.replace(/[^\d.]/g, ""))} placeholder="e.g. 65" style={inputSmall} />
              </div>
              <div style={{ flex: "0 0 120px" }}>
                <label style={label}>Weight (kg) optional</label>
                <input value={weight} onChange={(e) => setWeight(e.target.value.replace(/[^\d.]/g, ""))} placeholder="e.g. 6.5" style={inputSmall} />
              </div>
            </div>

            {error && <div style={{ color: "#c0392b", marginTop: 10 }}>{error}</div>}

            <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
              <button type="submit" style={primaryBtn}>Generate Plan</button>
              <button type="button" onClick={resetForm} style={secondaryBtn}>Reset</button>
            </div>

            <small style={{ display: "block", marginTop: 12, color: "#666" }}>Guideline only. Always consult a pediatrician for feeding advice.</small>
          </form>

          {/* Result */}
          <div style={{ flex: "1 1 420px", minWidth: 280 }}>
            {!plan ? (
              <div style={cardStyle}>
                <strong style={{ fontSize: 16 }}>Plan Preview</strong>
                <p style={{ color: "#666", marginTop: 8 }}>Fill the form and press <strong>Generate Plan</strong>.</p>
              </div>
            ) : (
              <div style={cardStyle}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <div>
                    <div style={{ fontWeight: 800 }}>{plan.name}</div>
                    <div style={{ color: "#666", fontSize: 13 }}>{plan.age} months • {plan.weight ? `${plan.weight} kg` : "weight unknown"}</div>
                  </div>
                  <div style={{ fontSize: 12, color: "#999" }}>{plan.generatedAt}</div>
                </div>

                <section style={{ marginTop: 12 }}>
                  <h4 style={sectionTitle}>Morning</h4>
                  <div>{plan.morning}</div>
                </section>

                <section style={{ marginTop: 12 }}>
                  <h4 style={sectionTitle}>Lunch</h4>
                  <div>{plan.lunch}</div>
                </section>

                <section style={{ marginTop: 12 }}>
                  <h4 style={sectionTitle}>Dinner</h4>
                  <div>{plan.dinner}</div>
                </section>

                {plan.notes && plan.notes.length > 0 && (
                  <section style={{ marginTop: 12 }}>
                    <h4 style={sectionTitle}>Notes</h4>
                    <ul style={{ color: "#444" }}>
                      {plan.notes.map((n, i) => <li key={i}>{n}</li>)}
                    </ul>
                  </section>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

/* Styles */
const pageStyle = {
  minHeight: "100vh",
  padding: 28,
  background: "linear-gradient(180deg,#f7fafc,#ffffff)",
  display: "flex",
  justifyContent: "center",
  alignItems: "flex-start",
};
const cardWrap = {
  width: "100%",
  maxWidth: 1100,
  background: "transparent",
};
const formStyle = {
  flex: "1 1 380px",
  background: "#fff",
  padding: 16,
  borderRadius: 12,
  boxShadow: "0 8px 28px rgba(0,0,0,0.06)",
};
const label = { display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 };
const input = { width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #ddd", fontSize: 15, marginBottom: 10 };
const inputSmall = { width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #ddd", fontSize: 15 };
const primaryBtn = { padding: "10px 14px", borderRadius: 10, background: "#e24b4b", color: "#fff", border: "none", fontWeight: 800, cursor: "pointer" };
const secondaryBtn = { padding: "10px 14px", borderRadius: 10, background: "#fff", border: "1px solid #ddd", fontWeight: 700, cursor: "pointer" };
const cardStyle = { background: "#fff", padding: 16, borderRadius: 12, boxShadow: "0 8px 28px rgba(0,0,0,0.04)" };
const sectionTitle = { fontSize: 14, fontWeight: 800, margin: 0, marginBottom: 6 };