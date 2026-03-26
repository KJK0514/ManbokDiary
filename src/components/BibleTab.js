import React, { useState, useEffect } from "react";
import { doc, setDoc, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import { F, S, getInfo } from "../utils";
import { Card, ST } from "./Shared";

export default function BibleTab() {
  const [done, setDone] = useState({});
  const [op, setOp] = useState(null);
  const info = getInfo();
  const dayC = ((info.td - 1) % 31) + 1;

  useEffect(() => {
    return onSnapshot(doc(db, "bible", "progress"), (d) => {
      if (d.exists()) setDone(d.data());
    });
  }, []);

  const toggle = async (ch) => {
    const next = { ...done, [ch]: !done[ch] };
    setDone(next);
    await setDoc(doc(db, "bible", "progress"), next);
  };

  const tc = Object.values(done).filter(Boolean).length;
  const cycles = Math.floor(tc / 31);

  return (
    <div>
      <div style={{ margin: "18px 0 12px" }}>
        <h2 style={{ fontFamily: S, fontSize: 18, fontWeight: 700, color: "#3e2723" }}>✝️ 태담 성경읽기</h2>
        <p style={{ fontFamily: F, fontSize: 11, color: "#a1887f", marginTop: 2 }}>잠언 31장 · 매일 한 장씩</p>
      </div>

      <Card style={{ background: "linear-gradient(135deg,#f3e5f5,#e8eaf6)", padding: "16px 18px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 48, height: 48, borderRadius: "50%", background: "rgba(255,255,255,0.8)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F, fontSize: 14, fontWeight: 700, color: "#4527a0", flexShrink: 0 }}>{tc % 31}/31</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: F, fontSize: 13, fontWeight: 600, color: "#311b92" }}>{tc}장 완독 {cycles > 0 && `· ${cycles}회독 🎉`}</div>
            <div style={{ background: "rgba(255,255,255,0.5)", borderRadius: 6, height: 6, marginTop: 6, overflow: "hidden" }}>
              <div style={{ background: "#7c4dff", height: "100%", borderRadius: 6, width: `${((tc % 31) / 31) * 100}%` }} />
            </div>
          </div>
        </div>
      </Card>

      <Card style={{ border: "2px solid #c47d5e" }}>
        <div style={{ fontFamily: F, fontSize: 11, color: "#c47d5e", fontWeight: 600, marginBottom: 4 }}>📖 오늘의 태담</div>
        <div style={{ fontFamily: S, fontSize: 16, fontWeight: 700, color: "#3e2723", marginBottom: 10 }}>잠언 {dayC}장</div>
        <div style={{ display: "flex", gap: 6 }}>
          <a href={`https://www.bskorea.or.kr/bible/korbibReadpage.php?version=GAE&book=pro&chap=${dayC}&sec=1`} target="_blank" rel="noopener noreferrer" style={{ flex: 1, background: "#c47d5e", color: "#fff", border: "none", borderRadius: 10, padding: "9px", fontFamily: F, fontSize: 12, fontWeight: 600, textAlign: "center", textDecoration: "none" }}>읽기</a>
          <button onClick={() => toggle(dayC)} style={{ padding: "9px 14px", borderRadius: 10, border: done[dayC] ? "none" : "1.5px solid #c47d5e", background: done[dayC] ? "#4caf50" : "transparent", color: done[dayC] ? "#fff" : "#c47d5e", fontFamily: F, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>{done[dayC] ? "✓ 완독" : "체크"}</button>
        </div>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 5, margin: "6px 0" }}>
        {Array.from({ length: 31 }, (_, i) => i + 1).map((ch) => (
          <button key={ch} onClick={() => toggle(ch)} style={{
            aspectRatio: "1", borderRadius: 8, border: "none",
            background: done[ch] ? "#c47d5e" : ch === dayC ? "#fff3e0" : "#f5f0eb",
            color: done[ch] ? "#fff" : ch === dayC ? "#c47d5e" : "#8d6e63",
            fontFamily: F, fontSize: 11, fontWeight: ch === dayC ? 700 : 500,
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: ch === dayC ? "0 0 0 2px #c47d5e" : "0 1px 4px rgba(0,0,0,0.04)",
          }}>{ch}</button>
        ))}
      </div>
    </div>
  );
}
