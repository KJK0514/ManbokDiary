import React, { useState, useEffect } from "react";
import { collection, addDoc, query, orderBy, onSnapshot, deleteDoc, doc } from "firebase/firestore";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { db, storage } from "../firebase";
import { F, S, getInfo } from "../utils";
import { Card, Lightbox } from "./Shared";
import heic2any from "heic2any";

export default function DiaryTab() {
  const [entries, setEntries] = useState([]);
  const [show, setShow] = useState(false);
  const [content, setContent] = useState("");
  const [writer, setWriter] = useState("아빠");
  const [imgFile, setImgFile] = useState(null);
  const [imgPreview, setImgPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lb, setLb] = useState(null);
  const info = getInfo();

  useEffect(() => {
    const q = query(collection(db, "diaries"), orderBy("createdAt", "desc"));
    return onSnapshot(q, (s) => setEntries(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
  }, []);

  const handleImg = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImgFile(file);
    const rd = new FileReader();
    rd.onload = (ev) => setImgPreview(ev.target.result);
    rd.readAsDataURL(file);
  };

  const save = async () => {
    if (!content.trim()) return alert("내용을 입력해주세요!");
    setLoading(true);
    try {
      let imageUrl = null;
      if (imgFile) {
        let file = imgFile;
        if (imgFile.name.toLowerCase().endsWith(".heic")) {
          const blob = await heic2any({ blob: imgFile, toType: "image/jpeg", quality: 0.7 });
          file = new File([blob], imgFile.name.replace(/\.heic/i, ".jpg"), { type: "image/jpeg" });
        }
        const sRef = ref(storage, `diaries/${Date.now()}_${file.name}`);
        const snap = await uploadBytesResumable(sRef, file);
        imageUrl = await getDownloadURL(snap.ref);
      }
      await addDoc(collection(db, "diaries"), {
        content, imageUrl, writer,
        week: info.w, day: info.d,
        createdAt: new Date(),
      });
      setContent(""); setImgFile(null); setImgPreview(null); setShow(false);
    } catch (e) { alert(e.message); }
    setLoading(false);
  };

  const inp = { width: "100%", padding: "11px 14px", borderRadius: 12, border: "1px solid #e8e0d8", fontFamily: F, fontSize: 13, outline: "none", boxSizing: "border-box", background: "#fafaf8" };

  return (
    <div>
      <Lightbox src={lb} onClose={() => setLb(null)} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "18px 0 12px" }}>
        <h2 style={{ fontFamily: S, fontSize: 18, fontWeight: 700, color: "#3e2723", margin: 0 }}>📖 만복이에게</h2>
        <button onClick={() => setShow(!show)} style={{ background: show ? "#efebe9" : "#c47d5e", color: show ? "#8d6e63" : "#fff", border: "none", borderRadius: 18, padding: "7px 16px", fontFamily: F, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>{show ? "취소" : "✏️ 편지쓰기"}</button>
      </div>

      {show && (
        <Card style={{ border: "1px solid rgba(196,125,94,0.15)" }}>
          <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
            {["아빠", "엄마"].map((w) => (
              <button key={w} onClick={() => setWriter(w)} style={{ padding: "6px 16px", borderRadius: 16, border: "none", background: writer === w ? "#c47d5e" : "#efebe9", color: writer === w ? "#fff" : "#8d6e63", fontFamily: F, fontSize: 11, fontWeight: 600, cursor: "pointer" }}>
                {w === "아빠" ? "👨 아빠가" : "👩 엄마가"}
              </button>
            ))}
          </div>
          <div style={{ fontFamily: F, fontSize: 11, color: "#a1887f", marginBottom: 8 }}>{info.w}주 {info.d}일차 · {new Date().toLocaleDateString("ko-KR")}</div>
          <textarea placeholder="만복이에게 하고 싶은 말..." value={content} onChange={(e) => setContent(e.target.value)} rows={4} style={{ ...inp, resize: "vertical", marginBottom: 8, lineHeight: 1.6 }} />
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <label style={{ background: "#fafaf8", border: "1.5px dashed #c47d5e", borderRadius: 12, padding: "8px 14px", fontFamily: F, fontSize: 12, color: "#c47d5e", cursor: "pointer" }}>
              📷 사진
              <input type="file" accept="image/*" onChange={handleImg} style={{ display: "none" }} />
            </label>
            {imgPreview && <img src={imgPreview} alt="" style={{ width: 40, height: 40, borderRadius: 6, objectFit: "cover" }} />}
            <div style={{ flex: 1 }} />
            <button onClick={save} disabled={loading} style={{ background: "#c47d5e", color: "#fff", border: "none", borderRadius: 10, padding: "9px 20px", fontFamily: F, fontSize: 12, fontWeight: 600, cursor: "pointer", opacity: loading ? 0.6 : 1 }}>
              {loading ? "저장 중..." : "저장"}
            </button>
          </div>
        </Card>
      )}

      {entries.map((e) => (
        <Card key={e.id}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <div style={{ display: "flex", gap: 4 }}>
              <span style={{ fontFamily: F, fontSize: 10, fontWeight: 600, background: e.writer === "아빠" ? "rgba(66,133,244,0.1)" : "rgba(234,67,132,0.1)", color: e.writer === "아빠" ? "#4285f4" : "#ea4384", padding: "2px 8px", borderRadius: 8 }}>{e.writer === "아빠" ? "👨" : "👩"} {e.writer}</span>
              <span style={{ fontFamily: F, fontSize: 10, color: "#8d6e63", background: "rgba(196,125,94,0.08)", padding: "2px 8px", borderRadius: 8 }}>{e.week}주 {e.day}일</span>
            </div>
            <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
              <span style={{ fontFamily: F, fontSize: 10, color: "#bcaaa4" }}>{e.createdAt?.toDate?.().toLocaleDateString?.() || ""}</span>
              <button onClick={() => deleteDoc(doc(db, "diaries", e.id))} style={{ background: "none", border: "none", color: "#d7ccc8", fontSize: 12, cursor: "pointer" }}>✕</button>
            </div>
          </div>
          {e.imageUrl && <img src={e.imageUrl} alt="" onClick={() => setLb(e.imageUrl)} style={{ width: "100%", borderRadius: 14, marginBottom: 8, maxHeight: 250, objectFit: "cover", cursor: "zoom-in" }} />}
          <p style={{ fontFamily: F, fontSize: 13, color: "#4e342e", lineHeight: 1.7, margin: 0 }}>{e.content}</p>
        </Card>
      ))}
    </div>
  );
}
