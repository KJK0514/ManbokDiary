import React, { useState, useEffect } from "react";
import { collection, addDoc, onSnapshot, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "../firebase";
import { F, S } from "../utils";
import { Card, ST } from "./Shared";

export default function CheckTab() {
  const [items, setItems] = useState([]);
  const [nw, setNw] = useState("");

  useEffect(() => {
    return onSnapshot(collection(db, "checklist"), (s) => {
      setItems(s.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
  }, []);

  const add = async () => {
    if (!nw.trim()) return;
    await addDoc(collection(db, "checklist"), { t: nw, c: false, g: "📦" });
    setNw("");
  };

  const toggle = async (item) => {
    await updateDoc(doc(db, "checklist", item.id), { c: !item.c });
  };

  const ck = items.filter((i) => i.c).length;
  const tot = items.length;
  const pct = tot > 0 ? Math.round((ck / tot) * 100) : 0;

  return (
    <div>
      <h2 style={{ fontFamily: S, fontSize: 18, fontWeight: 700, color: "#3e2723", margin: "18px 0 12px" }}>✅ 출산 준비물</h2>

      {tot > 0 && (
        <Card style={{ background: pct >= 70 ? "linear-gradient(135deg,#c8e6c9,#a5d6a7)" : "linear-gradient(135deg,#fce4ec,#f8bbd0)", padding: "14px 18px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 46, height: 46, borderRadius: "50%", background: "rgba(255,255,255,0.8)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F, fontSize: 14, fontWeight: 700, color: pct >= 70 ? "#2e7d32" : "#c62828", flexShrink: 0 }}>{pct}%</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: F, fontSize: 13, fontWeight: 600 }}>{ck}/{tot} 준비 완료!</div>
              <div style={{ background: "rgba(255,255,255,0.5)", borderRadius: 6, height: 6, marginTop: 6, overflow: "hidden" }}>
                <div style={{ background: pct >= 70 ? "#4caf50" : "#ef5350", height: "100%", borderRadius: 6, width: `${pct}%`, transition: "width 0.4s" }} />
              </div>
            </div>
          </div>
        </Card>
      )}

      <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
        <input placeholder="준비물 추가..." value={nw} onChange={(e) => setNw(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} style={{ flex: 1, padding: "10px 12px", borderRadius: 10, border: "1px solid #e8e0d8", fontFamily: F, fontSize: 13, outline: "none", background: "#fafaf8" }} />
        <button onClick={add} style={{ background: "#c47d5e", color: "#fff", border: "none", borderRadius: 10, padding: "10px 14px", fontFamily: F, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>추가</button>
      </div>

      <Card style={{ padding: 0, overflow: "hidden" }}>
        {items.map((it, i) => (
          <div key={it.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", borderBottom: i < items.length - 1 ? "1px solid #f5f0eb" : "none", cursor: "pointer", background: it.c ? "#fafaf7" : "#fff" }} onClick={() => toggle(it)}>
            <div style={{ width: 20, height: 20, borderRadius: 6, border: it.c ? "none" : "1.5px solid #d7ccc8", background: it.c ? "#c47d5e" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              {it.c && <span style={{ color: "#fff", fontSize: 11, fontWeight: 700 }}>✓</span>}
            </div>
            <span style={{ fontFamily: F, fontSize: 13, color: it.c ? "#bcaaa4" : "#3e2723", textDecoration: it.c ? "line-through" : "none", flex: 1 }}>{it.g} {it.t}</span>
            <button onClick={(e) => { e.stopPropagation(); deleteDoc(doc(db, "checklist", it.id)); }} style={{ background: "none", border: "none", color: "#d7ccc8", fontSize: 12, cursor: "pointer" }}>✕</button>
          </div>
        ))}
        {items.length === 0 && <div style={{ padding: 30, textAlign: "center", fontFamily: F, fontSize: 12, color: "#a1887f" }}>준비물을 추가해보세요!</div>}
      </Card>
    </div>
  );
}
