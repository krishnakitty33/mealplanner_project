// src/pages/Page7Feedback.jsx
import React, { useState, useEffect } from "react";

export default function Page7Feedback() {
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);
  const [feedbacks, setFeedbacks] = useState([]);

  // load any saved feedbacks from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem("mealplanner_feedbacks");
      if (raw) setFeedbacks(JSON.parse(raw));
    } catch (e) {
      // ignore parse errors
    }
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    if (!message.trim()) {
      alert("Please write a short message — it helps us improve.");
      return;
    }

    const fb = {
      id: Date.now(),
      name: name.trim() || "Anonymous",
      rating,
      message: message.trim(),
      date: new Date().toISOString(),
    };

    const next = [fb, ...feedbacks].slice(0, 50); // keep last 50
    setFeedbacks(next);
    try {
      localStorage.setItem("mealplanner_feedbacks", JSON.stringify(next));
    } catch (err) {
      console.warn("Failed saving feedback to localStorage", err);
    }
    setSaved(true);
    setMessage("");
    setRating(0);
    setTimeout(() => setSaved(false), 1600);
  }

  function clearAll() {
    if (!confirm("Clear all saved feedbacks? This cannot be undone.")) return;
    localStorage.removeItem("mealplanner_feedbacks");
    setFeedbacks([]);
  }

  return (
    <section
      style={{
        minHeight: "100vh",
        width: "100%",
        backgroundImage: "url('/images/page7-bg.jpg')", // change filename if needed
        backgroundSize: "cover",
        backgroundPosition: "center",
        padding: "60px 18px",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        position: "relative",
      }}
    >
      {/* overlay */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(255,255,255,0.92)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "relative",
          maxWidth: 1100,
          width: "100%",
          display: "grid",
          gridTemplateColumns: "1fr 420px",
          gap: 28,
        }}
      >
        {/* Left column: form + recent feedbacks */}
        <div>
          <h2 style={{ fontSize: 28, fontWeight: 900, marginBottom: 6 }}>
            Tell us what you think
          </h2>
          <p style={{ color: "#444", marginTop: 6, marginBottom: 18 }}>
            Your feedback helps us improve. Drop a quick message and rating — thank you!
          </p>

          <form
            onSubmit={handleSubmit}
            style={{
              background: "#fff",
              padding: 18,
              borderRadius: 12,
              boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
            }}
          >
            <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name (optional)"
                style={{
                  flex: 1,
                  padding: "10px 12px",
                  borderRadius: 8,
                  border: "1px solid #ddd",
                }}
              />
            </div>

            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 13, color: "#333", marginBottom: 6, fontWeight: 700 }}>
                Rate your experience
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRating(s)}
                    style={{
                      background: s <= rating ? "#FFD700" : "#eee",
                      border: "none",
                      padding: "6px 10px",
                      borderRadius: 8,
                      cursor: "pointer",
                      fontSize: 16,
                      fontWeight: 800,
                    }}
                    aria-label={`Rate ${s} star`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 12 }}>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your feedback..."
                rows={5}
                style={{
                  width: "100%",
                  padding: 12,
                  borderRadius: 10,
                  border: "1px solid #ddd",
                  resize: "vertical",
                }}
              />
            </div>

            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <button
                type="submit"
                style={{
                  padding: "10px 16px",
                  borderRadius: 10,
                  background: "#e24b4b",
                  color: "#fff",
                  border: "none",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                Send Feedback
              </button>

              <button
                type="button"
                onClick={clearAll}
                style={{
                  padding: "10px 14px",
                  borderRadius: 10,
                  background: "#fff",
                  border: "1px solid #ddd",
                  cursor: "pointer",
                }}
              >
                Clear saved
              </button>

              {saved && <div style={{ marginLeft: 8, color: "#0a8", fontWeight: 700 }}>Thanks! ✔</div>}
            </div>
          </form>

          {/* Recent feedbacks */}
          <div style={{ marginTop: 20 }}>
            <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 10 }}>Recent feedback</div>
            {feedbacks.length === 0 ? (
              <div style={{ color: "#666" }}>No feedback yet — be the first to share.</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {feedbacks.map((f) => (
                  <div
                    key={f.id}
                    style={{
                      background: "#fff",
                      padding: 12,
                      borderRadius: 12,
                      boxShadow: "0 6px 20px rgba(0,0,0,0.04)",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div style={{ fontWeight: 800 }}>{f.name}</div>
                      <div style={{ fontSize: 14, color: "#888" }}>{new Date(f.date).toLocaleString()}</div>
                    </div>
                    <div style={{ marginTop: 8, color: "#333" }}>{f.message}</div>
                    <div style={{ marginTop: 8, fontWeight: 800 }}>{Array(f.rating).fill("⭐").join("")}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column: social/contact */}
        <aside>
          <div
            style={{
              background: "#fff",
              padding: 20,
              borderRadius: 12,
              boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
              textAlign: "center",
            }}
          >
            <h3 style={{ marginBottom: 6, fontSize: 20, fontWeight: 800 }}>Stay connected</h3>
            <p style={{ color: "#555", marginBottom: 14 }}>Follow us for tips, updates and free mini-plans.</p>

            <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "center" }}>
              <a href="#" style={{ display: "flex", gap: 10, alignItems: "center", textDecoration: "none", color: "#111" }}>
                <img
                  src="/images/social-instagram.png"
                  alt="Instagram"
                  style={{ width: 28, height: 28 }}
                  onError={(e) => (e.currentTarget.style.display = "none")}
                />
                <div style={{ fontWeight: 700 }}>Instagram</div>
              </a>

              <a href="#" style={{ display: "flex", gap: 10, alignItems: "center", textDecoration: "none", color: "#111" }}>
                <img
                  src="/images/social-email.png"
                  alt="Email"
                  style={{ width: 28, height: 28 }}
                  onError={(e) => (e.currentTarget.style.display = "none")}
                />
                <div style={{ fontWeight: 700 }}>Email</div>
              </a>

              <a href="#" style={{ display: "flex", gap: 10, alignItems: "center", textDecoration: "none", color: "#111" }}>
                <img
                  src="/images/social-facebook.png"
                  alt="Facebook"
                  style={{ width: 28, height: 28 }}
                  onError={(e) => (e.currentTarget.style.display = "none")}
                />
                <div style={{ fontWeight: 700 }}>Facebook</div>
              </a>
            </div>

            <div style={{ marginTop: 18 }}>
              <div style={{ fontSize: 13, color: "#666" }}>Prefer a quick voice message?</div>
              <div style={{ marginTop: 8, fontWeight: 800, color: "#e24b4b" }}>WhatsApp / Call: +91 XXXXX XXXXX</div>
              <div style={{ fontSize: 12, color: "#999", marginTop: 8 }}>Replace with your number later</div>
            </div>
          </div>

          <div style={{ marginTop: 12, textAlign: "center", color: "#666", fontSize: 13 }}>
            © {new Date().getFullYear()} MealPlanner — All rights reserved.
          </div>
        </aside>
      </div>

      <style>{`
        @media (max-width: 980px) {
          section > div { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
}
