import React, { useState, useEffect } from "react";
import { collection, query, orderBy, onSnapshot, doc } from "firebase/firestore";
import { db } from "../firebase";
import { F, S } from "../utils";
import { Lightbox } from "./Shared";

export default function GalleryTab() {
  const [diaries, setDiaries] = useState([]);
  const [weeklyPhotos, setWeeklyPhotos] = useState([]);
  const [lb, setLb] = useState(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const q = query(collection(db, "diaries"), orderBy("createdAt", "desc"));
    const unsub1 = onSnapshot(q, (s) => {
      setDiaries(s.docs.map((d) => ({ id: d.id, ...d.data() })).filter((e) => e.imageUrl));
    });
    const unsub2 = onSnapshot(collection(db, "weekly"), (s) => {
      setWeeklyPhotos(s.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => { unsub1(); unsub2(); };
  }, []);

  const all = [];
  weeklyPhotos.forEach((w) => all.push({ src: w.url, label: `${w.id} 사진`, type: "weekly" }));
  diaries.forEach((e) => all.push({ src: e.imageUrl, label: `${e.week}주 ${e.day}일 · ${e.writer}`, type: "diary" }));

  const filtered = filter === "all" ? all : all.filter((p) => p.type === filter);

  return (
    <div>
      <Lightbox src={lb} onClose={() => setLb(null)} />
      <h2 style={{ fontFamily: S, fontSize: 18, fontWeight: 700, color: "#3e2723", margin: "18px 0 12px" }}>🖼️ 만복이 갤러리</h2>
      <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
        {[{ id: "all", l: "전체" }, { id: "weekly", l: "📸 주간" }, { id: "diary", l: "📖 일기" }].map((b) => (
          <button key={b.id} onClick={() => setFilter(b.id)} style={{
            padding: "6px 14px", borderRadius: 20, border: "none",
            background: filter === b.id ? "#c47d5e" : "#efebe9",
            color: filter === b.id ? "#fff" : "#8d6e63",
            fontFamily: F, fontSize: 12, fontWeight: 600, cursor: "pointer",
          }}>{b.l}</button>
        ))}
      </div>
      {filtered.length > 0 ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8 }}>
          {filtered.map((p, i) => (
            <div key={i} onClick={() => setLb(p.src)} style={{ position: "relative", borderRadius: 14, overflow: "hidden", cursor: "zoom-in", aspectRatio: "1", background: "#f5f0eb" }}>
              <img src={p.src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "linear-gradient(transparent,rgba(0,0,0,0.5))", padding: "14px 6px 4px", fontFamily: F, fontSize: 9, color: "#fff" }}>{p.label}</div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: "center", padding: "50px 20px", fontFamily: F, fontSize: 13, color: "#a1887f" }}>
          <div style={{ fontSize: 36, marginBottom: 10, opacity: 0.3 }}>🖼️</div>
          아직 사진이 없어요<br />홈이나 일기장에서 사진을 올려보세요!
        </div>
      )}
    </div>
  );
}
