import React, { useState, useEffect } from "react";
import { collection, addDoc, onSnapshot, updateDoc, deleteDoc, doc, orderBy, query } from "firebase/firestore";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { db, storage } from "../firebase";
import { F, S } from "../utils";
import { Card, Lightbox } from "./Shared";
import heic2any from "heic2any";

export default function SurpriseTab() {
  const [wishes, setWishes] = useState([]);
  const [show, setShow] = useState(false);
  const [nt, setNt] = useState("");
  const [np, setNp] = useState("보통");
  const [imgFile, setImgFile] = useState(null);
  const [imgPreview, setImgPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lb, setLb] = useState(null);

  useEffect(() => {
    const q = query(collection(db, "surprise"), orderBy("createdAt", "desc"));
    return onSnapshot(q, (s) => setWishes(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
  }, []);

  const handleImg = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImgFile(file);
    const rd = new FileReader();
    rd.onload = (ev) => setImgPreview(ev.target.result);
    rd.readAsDataURL(file);
  };

  const add = async () => {
    if (!nt.trim()) return;
    setLoading(true);
    try {
      let imageUrl = null;
      if (imgFile) {
        let file = imgFile;
        if (imgFile.name.toLowerCase().endsWith(".heic")) {
          const blob = await heic2any({ blob: imgFile, toType: "image/jpeg", quality: 0.7 });
          file = new File([blob], imgFile.name.replace(/\.heic/i, ".jpg"), { type: "image/jpeg" });
        }
        const sRef = ref(storage, `surprise/${Date.now()}_${file.name}`);
        const snap = await uploadBytesResumable(sRef, file);
        imageUrl = await getDownloadURL(snap.ref);
      }
      await addDoc(collection(db, "surprise"), {
        text: nt, imageUrl, done: false, pri: np,
        createdAt: new Date(),
      });
      setNt(""); setImgFile(null); setImgPreview(null); setShow(false);
    } catch (e) { alert(e.message); }
    setLoading(false);
  };

  const toggle = async (w) => {
    await updateDoc(doc(db, "surprise", w.id), { done: !w.done });
  };

  const dn = wishes.filter((w) => w.done).length;
  const tot = wishes.length;
  const pct = tot > 0 ? Math.round((dn / tot) * 100) : 0;
  const pc = { "높음": { bg: "#fce4ec", c: "#c62828" }, "보통": { bg: "#fff3e0", c: "#e65100" }, "낮음": { bg: "#e8f5e9", c: "#2e7d32" } };

  return (
    <div>
      <Lightbox src={lb} onClose={() => setLb(null)} />
      <div style={{ margin: "18px 0 12px" }}>
        <h2 style={{ fontFamily: S, fontSize: 18, fontWeight: 700, color: "#3e2723" }}>🎁 서프라이즈</h2>
        <p style={{ fontFamily: F, fontSize: 11, color: "#a1887f", marginTop: 2 }}>다빈이의 시크릿 위시리스트 💌</p>
      </div>

      {/* Score */}
      <Card style={{ background: "linear-gradient(135deg,#fce4ec,#f3e5f5)", padding: "16px 18px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 50, height: 50, borderRadius: "50%", background: "rgba(255,255,255,0.85)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F, fontSize: 16, fontWeight: 700, color: pct >= 70 ? "#2e7d32" : "#c62828", flexShrink: 0 }}>{pct}%</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: F, fontSize: 13, fontWeight: 600, color: "#4a148c" }}>광진이 서프라이즈 달성률</div>
            <div style={{ fontFamily: F, fontSize: 10, color: "#7b1fa2", marginTop: 2 }}>
              {dn}/{tot} {pct >= 70 ? "잘하고 있어! 👏" : pct >= 30 ? "좀 더 힘내! 💪" : tot > 0 ? "분발하세요 😤" : "위시를 기다리는 중..."}
            </div>
            <div style={{ background: "rgba(255,255,255,0.5)", borderRadius: 6, height: 6, marginTop: 6, overflow: "hidden" }}>
              <div style={{ background: "linear-gradient(90deg,#e91e63,#9c27b0)", height: "100%", borderRadius: 6, width: `${pct}%` }} />
            </div>
          </div>
        </div>
      </Card>

      {/* Add button */}
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
        <button onClick={() => setShow(!show)} style={{ background: show ? "#efebe9" : "linear-gradient(135deg,#e91e63,#9c27b0)", color: show ? "#8d6e63" : "#fff", border: "none", borderRadius: 18, padding: "7px 16px", fontFamily: F, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>{show ? "취소" : "💌 위시 추가"}</button>
      </div>

      {/* Add form */}
      {show && (
        <Card style={{ border: "1px solid rgba(233,30,99,0.2)" }}>
          <input placeholder="원하는 것을 적어주세요~" value={nt} onChange={(e) => setNt(e.target.value)} style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #f0c0d0", fontFamily: F, fontSize: 13, outline: "none", boxSizing: "border-box", background: "#fff5f8", marginBottom: 8 }} />
          <div style={{ display: "flex", gap: 4, marginBottom: 8 }}>
            {["높음", "보통", "낮음"].map((p) => (
              <button key={p} onClick={() => setNp(p)} style={{ padding: "4px 10px", borderRadius: 14, border: "none", background: np === p ? pc[p].bg : "#f5f0eb", color: np === p ? pc[p].c : "#a1887f", fontFamily: F, fontSize: 10, fontWeight: 600, cursor: "pointer" }}>
                {p === "높음" ? "🔥" : p === "보통" ? "💛" : "🌿"} {p}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <label style={{ background: "#fafaf8", border: "1.5px dashed #e91e63", borderRadius: 12, padding: "8px 14px", fontFamily: F, fontSize: 12, color: "#e91e63", cursor: "pointer" }}>
              📷 이거 사줘
              <input type="file" accept="image/*" onChange={handleImg} style={{ display: "none" }} />
            </label>
            {imgPreview && <img src={imgPreview} alt="" style={{ width: 40, height: 40, borderRadius: 6, objectFit: "cover" }} />}
            <div style={{ flex: 1 }} />
            <button onClick={add} disabled={loading} style={{ background: "linear-gradient(135deg,#e91e63,#9c27b0)", color: "#fff", border: "none", borderRadius: 10, padding: "8px 20px", fontFamily: F, fontSize: 12, fontWeight: 600, cursor: "pointer", opacity: loading ? 0.6 : 1 }}>
              {loading ? "등록 중..." : "등록!"}
            </button>
          </div>
        </Card>
      )}

      {/* Wish list */}
      {wishes.map((w) => (
        <Card key={w.id} style={{ opacity: w.done ? 0.65 : 1 }}>
          <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <button onClick={() => toggle(w)} style={{ width: 26, height: 26, borderRadius: 7, border: w.done ? "none" : "2px solid #e91e63", background: w.done ? "#4caf50" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, cursor: "pointer", marginTop: 2 }}>
              {w.done && <span style={{ color: "#fff", fontSize: 14, fontWeight: 700 }}>✓</span>}
            </button>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontFamily: F, fontSize: 10, padding: "2px 8px", borderRadius: 8, background: pc[w.pri]?.bg || "#f5f0eb", color: pc[w.pri]?.c || "#8d6e63" }}>
                  {w.pri === "높음" ? "🔥" : w.pri === "보통" ? "💛" : "🌿"} {w.pri}
                </span>
                <button onClick={() => deleteDoc(doc(db, "surprise", w.id))} style={{ background: "none", border: "none", color: "#d7ccc8", fontSize: 12, cursor: "pointer" }}>✕</button>
              </div>
              <p style={{ fontFamily: F, fontSize: 13, color: w.done ? "#a1887f" : "#3e2723", textDecoration: w.done ? "line-through" : "none", lineHeight: 1.6, margin: 0 }}>{w.text}</p>
              {w.imageUrl && <img src={w.imageUrl} alt="" onClick={() => setLb(w.imageUrl)} style={{ marginTop: 6, width: "100%", maxHeight: 160, objectFit: "cover", borderRadius: 10, cursor: "zoom-in" }} />}
              {w.done && <div style={{ fontFamily: F, fontSize: 10, color: "#4caf50", marginTop: 4 }}>✨ 서프라이즈 성공!</div>}
            </div>
          </div>
        </Card>
      ))}

      {wishes.length === 0 && (
        <div style={{ textAlign: "center", padding: "40px", fontFamily: F, fontSize: 12, color: "#a1887f" }}>
          🎁 다빈이가 위시를 적어주길 기다리는 중...
        </div>
      )}
    </div>
  );
}
