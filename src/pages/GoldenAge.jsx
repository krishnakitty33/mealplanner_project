// src/pages/GoldenAge.jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";

export default function GoldenAge() {
  const [name, setName] = useState("");
  const [ageYears, setAgeYears] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [restrictions, setRestrictions] = useState("");
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState("");

  function generatePlan() {
    setError("");
    const age = ageYears ? Number(ageYears) : null;
    if (!age || Number.isNaN(age) || age < 50) {
      setError("Please enter a valid age (50+ recommended for this page).");
      return;
    }

    const user = name.trim() || "Krishna";
    const w = weight ? Number(weight) : null;

    // base gentle meals with modification for common issues
    let morning =
      "Warm oats porridge with milk or soy milk, a spoon of ground flax / chia, and soft fruit (mashed banana or cooked apple).";
    let lunch =
      "Soft-cooked dal or lentil stew, small portion of well-cooked rice/soft chapati, steamed vegetables, and a bowl of curd.";
    let dinner =
      "Light khichdi or vegetable soup with soft protein (paneer/tofu/soft fish), and a small portion of steamed veggies.";
    const notes = [
      "Prioritize easy-to-chew, protein-rich, and fiber-containing foods.",
      "Small frequent meals are easier to digest than one big meal.",
      "Keep hydration consistent — sip water throughout the day.",
    ];

    // respect some simple textual restrictions: if they mention 'low-salt' or 'diabetes' tweak meals
    const lower = restrictions.toLowerCase();
    if (lower.includes("low salt") || lower.includes("hypert")) {
      morning += " (low-salt preparation)";
      lunch = lunch.replace(",", " (low-salt),");
      dinner = dinner.replace(",", " (low-salt),");
      notes.push("Meals adjusted for lower sodium.");
    }
    if (lower.includes("diabet") || lower.includes("sugar")) {
      morning = morning.replace("a spoon of ground flax / chia, and soft fruit", "ground flax / chia and small berries");
      lunch = lunch.replace("small portion of well-cooked rice/soft chapati", "small portion of brown rice or 1 small chapati");
      dinner = dinner.replace("small portion of steamed veggies", "extra non-starchy vegetables");
      notes.push("Reduced simple carbs recommended for blood sugar control.");
    }
    if (lower.includes("dairy-free")) {
      morning = morning.replace("milk or soy milk", "soy / oat milk");
      lunch = lunch.replace("bowl of curd", "plant-based yogurt");
      notes.push("Dairy-free substitutions applied.");
    }

    // weight suggestions (gentle)
    if (w && w < 50) notes.push("Consider increasing nutritious snacks (nuts, peanut butter, milk) to maintain healthy weight.");
    if (w && w > 85) notes.push("Focus on portion control and high-protein, lower-calorie vegetables to manage weight.");

    // mobility / daily suggestions
    notes.push("If mobile, aim for light daily walking (15–30 minutes) and gentle stretching to support digestion and mobility.");
    notes.push("Check with treating physician if on blood thinners or other medicines before major diet changes.");

    setPlan({
      user,
      age,
      height,
      weight: w,
      restrictions: restrictions || "None",
      morning,
      lunch,
      dinner,
      notes,
      generatedAt: new Date().toLocaleString(),
    });
  }

  function resetForm() {
    setName("");
    setAgeYears("");
    setHeight("");
    setWeight("");
    setRestrictions("");
    setPlan(null);
    setError("");
  }

  function printPlan(p) {
    if (!p) return;
    const txt = `
Meal plan for ${p.user} (${p.age} years) - generated at ${p.generatedAt}

Morning:
${p.morning}

Lunch:
${p.lunch}

Dinner:
${p.dinner}

Notes:
- ${p.notes.join("\n- ")}
    `;
    const w = window.open("", "_blank");
    w.document.write(`<pre style="font-family:system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial; font-size:14px;">${txt}</pre>`);
    w.document.close();
    w.print();
  }

  return (
    <main style={pageStyle}>
      <div style={container}>
        <header style={header}>
          <h1 style={{ margin: 0 }}>Golden Age — Gentle Nutrition</h1>
          <Link to="/" style={homeLink}>← Home</Link>
        </header>

        <p style={{ color: "#444", marginTop: 10 }}>
          Tailored meal suggestions for older adults. This provides balanced, easy-to-chew options focused on digestion, protein and hydration. Always consult a healthcare provider for medical advice.
        </p>

        <div style={{ display: "flex", gap: 20, marginTop: 18, flexWrap: "wrap" }}>
          {/* form */}
          <div style={formBox}>
            <label style={label}>Name (optional)</label>
            <input style={input} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Krishna" />

            <label style={label}>Age (years)</label>
            <input style={input} value={ageYears} onChange={(e) => setAgeYears(e.target.value.replace(/[^\d]/g, ""))} placeholder="e.g. 65" />

            <label style={label}>Height (cm, optional)</label>
            <input style={input} value={height} onChange={(e) => setHeight(e.target.value.replace(/[^\d.]/g, ""))} placeholder="e.g. 165" />

            <label style={label}>Weight (kg, optional)</label>
            <input style={input} value={weight} onChange={(e) => setWeight(e.target.value.replace(/[^\d.]/g, ""))} placeholder="e.g. 68" />

            <label style={label}>Dietary restrictions / notes (comma separated)</label>
            <input style={input} value={restrictions} onChange={(e) => setRestrictions(e.target.value)} placeholder="e.g. low salt, dairy-free, diabetes" />

            {error && <div style={{ color: "crimson", marginTop: 10 }}>{error}</div>}

            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button onClick={generatePlan} style={btnPrimary}>Generate Plan</button>
              <button onClick={resetForm} style={btnSecondary}>Reset</button>
              {plan && <button onClick={() => printPlan(plan)} style={btnOutline}>Print</button>}
            </div>

            <small style={{ display: "block", marginTop: 10, color: "#666" }}>
              Note: If on medication or special medical conditions, consult the treating physician before changing diet.
            </small>
          </div>

          {/* result */}
          <div style={resultBox}>
            {!plan ? (
              <div style={{ color: "#666" }}>Fill the form and click <strong>Generate Plan</strong> to see meal suggestions.</div>
            ) : (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div style={{ fontWeight: 900, fontSize: 18 }}>{plan.user}</div>
                    <div style={{ color: "#666", fontSize: 13 }}>{plan.age} years • {plan.weight ? `${plan.weight} kg` : "weight unknown"}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ color: "#e67e22", fontWeight: 800 }}>Hello {plan.user} — Age gracefully, eat wisely.</div>
                    <div style={{ fontSize: 12, color: "#999" }}>{plan.generatedAt}</div>
                  </div>
                </div>

                <div style={{ marginTop: 12 }}>
                  <h4 style={sectionTitle}>Morning</h4>
                  <div>{plan.morning}</div>
                </div>

                <div style={{ marginTop: 12 }}>
                  <h4 style={sectionTitle}>Lunch</h4>
                  <div>{plan.lunch}</div>
                </div>

                <div style={{ marginTop: 12 }}>
                  <h4 style={sectionTitle}>Dinner</h4>
                  <div>{plan.dinner}</div>
                </div>

                <div style={{ marginTop: 12 }}>
                  <h4 style={sectionTitle}>Practical Notes</h4>
                  <ul>
                    {plan.notes.map((n, i) => <li key={i} style={{ marginBottom: 6 }}>{n}</li>)}
                  </ul>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

/* styles */
const pageStyle = {
  minHeight: "100vh",
  background: "linear-gradient(#fbfbfb,#fff)",
  padding: 28,
  display: "flex",
  justifyContent: "center",
};
const container = { width: "100%", maxWidth: 1100 };
const header = { display: "flex", justifyContent: "space-between", alignItems: "center" };
const homeLink = { textDecoration: "none", color: "#e67e22", fontWeight: 800 };
const formBox = { flex: "1 1 360px", background: "#fff", padding: 16, borderRadius: 12, boxShadow: "0 8px 24px rgba(0,0,0,0.04)" };
const label = { display: "block", marginTop: 10, fontWeight: 700 };
const input = { width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #ddd", marginTop: 6 };
const btnPrimary = { padding: "10px 12px", borderRadius: 10, background: "#e67e22", color: "#fff", border: "none", fontWeight: 800, cursor: "pointer" };
const btnSecondary = { padding: "10px 12px", borderRadius: 10, background: "#fff", border: "1px solid #ddd", fontWeight: 700, cursor: "pointer" };
const btnOutline = { padding: "10px 12px", borderRadius: 10, background: "transparent", border: "1px solid #e67e22", color: "#e67e22", fontWeight: 800, cursor: "pointer" };
const resultBox = { flex: "1 1 420px", background: "#fff", padding: 16, borderRadius: 12, boxShadow: "0 8px 24px rgba(0,0,0,0.04)", minHeight: 220 };
const sectionTitle = { margin: 0, fontSize: 14, fontWeight: 800 };