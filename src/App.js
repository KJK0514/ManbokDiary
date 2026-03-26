import React, { useState } from "react";
import { getInfo, F } from "./utils";
import { Header } from "./components/Shared";
import HomeTab from "./components/HomeTab";
import InfoTab from "./components/InfoTab";
import DiaryTab from "./components/DiaryTab";
import BibleTab from "./components/BibleTab";
import GalleryTab from "./components/GalleryTab";
import CheckTab from "./components/CheckTab";
import SurpriseTab from "./components/SurpriseTab";

export default function App() {
  const [tab, setTab] = useState("home");
  const info = getInfo();

  return (
    <div style={{ minHeight: "100vh", background: "#f8f5f0", fontFamily: F }}>
      <link
        href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;600;700&family=Noto+Serif+KR:wght@400;600;700&display=swap"
        rel="stylesheet"
      />
      <Header tab={tab} setTab={setTab} />
      <main style={{ maxWidth: 700, margin: "0 auto", padding: "0 14px 36px" }}>
        {tab === "home" && <HomeTab info={info} />}
        {tab === "info" && <InfoTab info={info} />}
        {tab === "diary" && <DiaryTab />}
        {tab === "bible" && <BibleTab />}
        {tab === "gallery" && <GalleryTab />}
        {tab === "check" && <CheckTab />}
        {tab === "surprise" && <SurpriseTab />}
      </main>
      <footer style={{ textAlign: "center", padding: "16px", fontFamily: F, fontSize: 10, color: "#bcaaa4" }}>
        만복아, 건강하게 태어나줘 💕
        <br />
        다빈 ♥ 광진 · 2026
      </footer>
    </div>
  );
}
