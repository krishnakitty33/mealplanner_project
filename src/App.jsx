// src/App.jsx
import React from "react";
import { BrowserRouter, Routes, Route, Link, useNavigate } from "react-router-dom";

// Importing pages from src/pages/
import Page1Hero from "./pages/Page1Hero";
import Fridge from "./pages/Fridge";
import Page3MealPlanner from "./pages/Page3MealPlanner";
import Page4Categories from "./pages/Page4Categories";
import FridgeScanner from "./pages/FridgeScanner";
import Page5HowItWorks from "./pages/Page5HowItWorks";
import Page6Benefits from "./pages/Page6Benefits";
import Page7Feedback from "./pages/Page7Feedback";
import YoungNourish from "./pages/YoungNourish"; 
import GymNourish from "./pages/GymNourish";
import GoldenAge from "./pages/GoldenAge";
// ...


// HomeLayout keeps your original single-page sections
function HomeLayout() {
  const navigate = useNavigate();

  return (
    <div style={{ width: "100%", overflowX: "hidden", scrollBehavior: "smooth" }}>
      {/* Top Right Nav */}
      <div
        style={{
          position: "fixed",
          top: 12,
          right: 12,
          zIndex: 999,
          display: "flex",
          gap: 8,
          alignItems: "center",
        }}
      >
        <Link to="/" style={navBtn}>Home</Link>
        <button onClick={() => navigate("/fridge-scan")} style={navBtn}>Fridge Scan</button>
        <button onClick={() => navigate("/how-it-works")} style={navBtn}>How It Works</button>
        <button onClick={() => navigate("/benefits")} style={navBtn}>Benefits</button>
        <button onClick={() => navigate("/feedback")} style={navBtn}>Feedback</button>

        {/* Open the dedicated Young Nourish page */}
        <button onClick={() => navigate("/young-nourish")} style={navBtn}>
          Young Nourish
        </button>
      </div>

      {/* PAGE 1 */}
      <section id="page1" style={{ minHeight: "100vh" }}>
        <Page1Hero />
      </section>

      {/* PAGE 2 */}
      <section id="page2" style={{ minHeight: "100vh" }}>
        <Fridge />
      </section>

      {/* PAGE 3 */}
      <section id="page3" style={{ minHeight: "100vh" }}>
        <Page3MealPlanner />
      </section>

      {/* FRIDGE SCAN */}
      <section id="fridge-scan" style={{ minHeight: "100vh" }}>
        <FridgeScanner />
      </section>

      {/* PAGE 4 */}
      <section id="page4" style={{ minHeight: "100vh" }}>
        <Page4Categories />
      </section>

      {/* PAGE 5 */}
      <section id="page5" style={{ minHeight: "100vh" }}>
        <Page5HowItWorks />
      </section>

      {/* PAGE 6 */}
      <section id="page6" style={{ minHeight: "100vh" }}>
        <Page6Benefits />
      </section>

      {/* PAGE 7 */}
      <section id="page7" style={{ minHeight: "100vh" }}>
        <Page7Feedback />
      </section>

      {/* NOTE: YoungNourish is NOT rendered inline here. It is available via route /young-nourish */}
    </div>
  );
}

// Button styling for top nav
const navBtn = {
  textDecoration: "none",
  padding: "8px 12px",
  background: "#fff",
  borderRadius: 10,
  boxShadow: "0 6px 18px rgba(0,0,0,0.08)",
  cursor: "pointer",
  border: "none",
  fontWeight: 700,
};

// Router setup
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomeLayout />} />

        {/* Dedicated routes */}
        <Route path="/fridge-scan" element={<FridgeScanner />} />
        <Route path="/how-it-works" element={<Page5HowItWorks />} />
        <Route path="/benefits" element={<Page6Benefits />} />
        <Route path="/feedback" element={<Page7Feedback />} />

        {/* Dedicated Young Nourish route (separate page) */}
        <Route path="/young-nourish" element={<YoungNourish />} />

        {/* Fallback */}
        <Route
          path="*"
          element={
            <div style={{ padding: 60, textAlign: "center" }}>
              Page not found — <Link to="/">Go home</Link>
            </div>
          }
        />
        <Route path="/gym-planner" element={<GymNourish />} />
        <Route path="/golden-care" element={<GoldenAge />} />

      </Routes>
    </BrowserRouter>
  );
}
