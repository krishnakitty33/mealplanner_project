import React from "react";

export default function Page3MealPlanner() {
  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        backgroundImage: "url('/images/IMG_3071.JPG')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        padding: "40px 20px",
      }}
    >
      {/* Main Heading */}
      <h1 style={{ fontSize: "38px", fontWeight: "800", color: "#E23744" }}>
        Discover what’s ready for you inside our platform
      </h1>

      {/* Three Lines */}
      <p
        style={{
          marginTop: "15px",
          fontSize: "18px",
          fontWeight: 500,
          maxWidth: "650px",
          lineHeight: "1.6",
          color: "white",
          textShadow: "0px 1px 4px rgba(0, 0, 0, 0.81)",
        }}
      >
        We bring you features designed to simplify your wellness journey.
        <br />
        Every tool adapts to your lifestyle and supports your daily progress.
        <br />
        Everything you need to stay consistent is now just one tap away.
      </p>

      {/* PHONE + SIDE ICONS IN SAME ROW */}
      <div
        style={{
          marginTop: "50px",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: "50px",
          width: "100%",
        }}
      >
        {/* LEFT SIDE ICONS */}
        <div style={{ display: "flex", flexDirection: "column", gap: "25px" }}>
          <img src="/images/hello5.png" width="70" alt="veg" />
          <img src="/images/hello8.png" width="70" alt="child" />
          <img src="/images/hello7.png" width="70" alt="gym" />
        </div>

        {/* PHONE FRAME */}
        <div
          style={{
            width: "260px",
            height: "500px",
            borderRadius: "35px",
            border: "4px solid black",
            background: "rgba(245, 238, 238, 1)",
            boxShadow: "0 8px 25px rgba(0,0,0,0.6)",
          }}
        ></div>

        {/* RIGHT SIDE ICONS */}
        <div style={{ display: "flex", flexDirection: "column", gap: "25px" }}>
          <img src="/images/hello6.png" width="70" alt="pro" />
          <img src="/images/hello9.jpg" width="70" alt="old" />
          <img src="/images/hello10.png" width="70" alt="extra" />
        </div>
      </div>
    </div>
  );
}
