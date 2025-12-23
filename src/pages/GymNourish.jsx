// src/pages/GymNourish.jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";

export default function GymNourish() {
  const [name, setName] = useState("");
  const [goal, setGoal] = useState(""); // bulking / fatloss
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState("");

  function generateGymPlan() {
    if (!goal) {
      setError("Please select Bulking or Fat Loss");
      return;
    }

    const user = name.trim() || "Krishna";

    let morning = "";
    let lunch = "";
    let dinner = "";
    let pre = "";
    let post = "";
    let motivation = "";

    if (goal === "bulking") {
      morning = "6 egg whites + 2 whole eggs + oats + peanut butter shake";
      lunch = "Chicken breast / paneer + rice + vegetables + curd";
      dinner = "High-protein khichdi or chapati + paneer/chicken + salad";
      pre = "Banana + peanut butter + black coffee (optional)";
      post = "Whey protein + banana + rice cakes";
      motivation = `${user}, strength isn’t built in comfort — keep pushing the limits!`;
    }

    if (goal === "fatloss") {
      morning = "Oats + whey + chia seeds OR 3 egg omelette + greens";
      lunch = "Grilled chicken / tofu + vegetables + little rice";
      dinner = "Soup + salad + eggs/tofu (low carb)";
      pre = "Black coffee + 1 fruit (apple/banana)";
      post = "Whey protein + 2 egg whites OR light paneer";
      motivation = `${user}, discipline burns more calories than any workout — stay locked in!`;
    }

    setPlan({
      user,
      height,
      weight,
      goal,
      morning,
      lunch,
      dinner,
      pre,
      post,
      motivation,
      generatedAt: new Date().toLocaleString(),
    });

    setError("");
  }

  return (
    <main style={pageStyle}>
      <div style={container}>
        <header style={header}>
          <h1 style={{ margin: 0 }}>Gym Freak — Muscle & Fatloss Planner</h1>
          <Link to="/" style={homeLink}>← Home</Link>
        </header>

        <p style={{ color: "#444" }}>
          Enter your details and choose a fitness goal to get a customized gym meal plan.
        </p>

        <div style={{ display: "flex", gap: 20, flexWrap: "wrap", marginTop: 20 }}>
          
          {/* FORM */}
          <div style={formBox}>
            <label style={label}>Your Name (optional)</label>
            <input
              style={input}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Krishna"
            />

            <label style={label}>Height (cm)</label>
            <input
              style={input}
              value={height}
              onChange={(e) => setHeight(e.target.value.replace(/[^\d]/g, ""))}
              placeholder="e.g. 180"
            />

            <label style={label}>Weight (kg)</label>
            <input
              style={input}
              value={weight}
              onChange={(e) => setWeight(e.target.value.replace(/[^\d.]/g, ""))}
              placeholder="e.g. 65"
            />

            <label style={label}>Fitness Goal</label>
            <select
              style={input}
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
            >
              <option value="">Select</option>
              <option value="bulking">Bulking</option>
              <option value="fatloss">Fat Loss</option>
            </select>

            {error && <p style={{ color: "red" }}>{error}</p>}

            <button onClick={generateGymPlan} style={btnPrimary}>
              Generate Plan
            </button>
          </div>

          {/* RESULT BOX */}
          <div style={resultBox}>
            {!plan ? (
              <p style={{ color: "#666" }}>
                Fill details and click <strong>Generate Plan</strong>.
              </p>
            ) : (
              <>
                <h3>{plan.user} — {plan.goal.toUpperCase()} Plan</h3>
                <p style={{ fontSize: 13, color: "#888" }}>{plan.generatedAt}</p>

                <h4 style={heading}>Pre-Workout</h4>
                <p>{plan.pre}</p>

                <h4 style={heading}>Morning Meal</h4>
                <p>{plan.morning}</p>

                <h4 style={heading}>Lunch</h4>
                <p>{plan.lunch}</p>

                <h4 style={heading}>Dinner</h4>
                <p>{plan.dinner}</p>

                <h4 style={heading}>Post-Workout</h4>
                <p>{plan.post}</p>

                <h4 style={heading}>Motivation</h4>
                <p><strong>{plan.motivation}</strong></p>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

/* STYLES */
const pageStyle = {
  minHeight: "100vh",
  background: "linear-gradient(#fafafa, #fff)",
  padding: 30,
  display: "flex",
  justifyContent: "center",
};

const container = {
  width: "100%",
  maxWidth: 1100,
};

const header = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const homeLink = {
  textDecoration: "none",
  fontWeight: 700,
  color: "#e23744",
};

const formBox = {
  flex: "1 1 350px",
  background: "#fff",
  padding: 20,
  borderRadius: 12,
  boxShadow: "0 8px 20px rgba(0,0,0,0.05)",
};

const label = {
  marginTop: 12,
  fontWeight: 700,
  fontSize: 14,
};

const input = {
  width: "100%",
  padding: "10px",
  borderRadius: 8,
  border: "1px solid #ccc",
  marginTop: 6,
};

const btnPrimary = {
  width: "100%",
  marginTop: 16,
  padding: "12px",
  background: "#e23744",
  color: "#fff",
  fontWeight: 800,
  borderRadius: 10,
  cursor: "pointer",
  border: "none",
};

const resultBox = {
  flex: "1 1 380px",
  background: "#fff",
  padding: 20,
  borderRadius: 12,
  boxShadow: "0 8px 20px rgba(0,0,0,0.05)",
  minHeight: 200,
};

const heading = {
  marginTop: 18,
  fontSize: 18,
  fontWeight: 800,
};