import React, { useRef } from "react";
import { F, S } from "../utils";

export function Card({ children, style = {} }) {
  return (
    <div style={{ background: "#fff", borderRadius: 24, padding: 20, marginBottom: 14, border: "1px solid rgba(0,0,0,0.05)", boxShadow: "0 4px 20px rgba(0,0,0,0.03)", ...style }}>
      {children}
    </div>
  );
}

export function ST({ icon, text, right }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
      <div style={{ fontFamily: S, fontSize: 16, fontWeight: 700, color: "#3e2723" }}>{icon} {text}</div>
      {right}
    </div>
  );
}

export function PhotoButton({ onPick, label = "📷 사진 추가", style: ex = {} }) {
  const r = useRef(null);
  const handle = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const rd = new FileReader();
    rd.onload = (ev) => onPick(ev.target.result, f);
    rd.readAsDataURL(f);
    e.target.value = "";
  };
  return (
    <>
      <button onClick={() => r.current?.click()} style={{ background: "#fafaf8", border: "1.5px dashed #c47d5e", borderRadius: 12, padding: "8px 14px", fontFamily: F, fontSize: 12, color: "#c47d5e", cursor: "pointer", ...ex }}>{label}</button>
      <input ref={r} type="file" accept="image/*" onChange={handle} style={{ display: "none" }} />
    </>
  );
}

export function Lightbox({ src, onClose }) {
  if (!src) return null;
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, cursor: "zoom-out" }}>
      <img src={src} alt="" style={{ maxWidth: "100%", maxHeight: "90vh", borderRadius: 12, objectFit: "contain" }} />
      <button onClick={onClose} style={{ position: "absolute", top: 16, right: 20, background: "rgba(255,255,255,0.15)", border: "none", color: "#fff", fontSize: 24, width: 40, height: 40, borderRadius: "50%", cursor: "pointer" }}>✕</button>
    </div>
  );
}

export function Header({ tab, setTab }) {
  const tabs = [
    { id: "home", i: "🏠", l: "홈" },
    { id: "info", i: "📋", l: "정보" },
    { id: "diary", i: "📖", l: "일기장" },
    { id: "bible", i: "✝️", l: "성경" },
    { id: "gallery", i: "🖼️", l: "갤러리" },
    { id: "check", i: "✅", l: "준비물" },
    { id: "surprise", i: "🎁", l: "서프라이즈" },
  ];
  return (
    <header style={{ background: "linear-gradient(135deg,#fef3e2 0%,#fce4ec 50%,#f3e5f5 100%)", position: "sticky", top: 0, zIndex: 100, borderBottom: "1px solid rgba(0,0,0,0.05)" }}>
      <div style={{ maxWidth: 700, margin: "0 auto", padding: "14px 16px 0" }}>
        <div style={{ textAlign: "center", marginBottom: 10 }}>
          <div style={{ fontSize: 28 }}>🌱</div>
          <h1 style={{ fontFamily: S, fontSize: 20, fontWeight: 700, color: "#3e2723", margin: 0 }}>만복이의 성장일기</h1>
          <p style={{ fontFamily: F, fontSize: 10, color: "#8d6e63", margin: "1px 0 0", letterSpacing: "3px" }}>다빈 ♥ 광진</p>
        </div>
        <nav style={{ display: "flex", overflowX: "auto", scrollbarWidth: "none", WebkitOverflowScrolling: "touch" }}>
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              flex: "0 0 auto", padding: "8px 10px 10px", background: "none", border: "none",
              borderBottom: tab === t.id ? "2.5px solid #c47d5e" : "2.5px solid transparent",
              fontFamily: F, fontSize: 11, fontWeight: tab === t.id ? 700 : 400, whiteSpace: "nowrap",
              color: tab === t.id ? "#3e2723" : "#a1887f", cursor: "pointer",
            }}><span style={{ marginRight: 2 }}>{t.i}</span>{t.l}</button>
          ))}
        </nav>
      </div>
    </header>
  );
}
