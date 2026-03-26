import React, { useState, useEffect } from "react";
import { doc, setDoc, getDoc, onSnapshot } from "firebase/firestore";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { db, storage } from "../firebase";
import { F, S, getInfo, getWeekData, FALLBACK_ACT, FALLBACK_QUO } from "../utils";
import { Card, ST } from "./Shared";
import heic2any from "heic2any";

// Claude API로 매일 콘텐츠 생성
async function fetchDailyContent(week, day, weekData) {
  const cacheKey = `w${week}d${day}`;

  // 1) Firebase 캐시 확인
  try {
    const cached = await getDoc(doc(db, "dailyContent", cacheKey));
    if (cached.exists()) return cached.data();
  } catch (e) { /* 캐시 없으면 진행 */ }

  // 2) Claude API 호출
  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 600,
        messages: [{
          role: "user",
          content: `임신 ${week}주 ${day}일차입니다. 태아 크기는 ${weekData.s}(${weekData.l}), ${weekData.wt}입니다.
다음 2가지를 한국어로 작성해주세요. JSON으로만 응답하세요.

1. "activity": 만복이(태명)가 오늘 뱃속에서 하고 있을 일을 감성적으로 2-3문장으로 묘사 (의학적으로 정확하게, 이모지 1개 포함)
2. "quote": 임산부를 응원하는 따뜻한 한마디 (1문장, 이모지 1개 포함)

{"activity":"...","quote":"..."} 형식으로만 응답하세요.`
        }]
      })
    });
    const data = await response.json();
    const text = data.content?.[0]?.text || "";
    const clean = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);

    // 3) Firebase에 캐시 저장
    await setDoc(doc(db, "dailyContent", cacheKey), {
      activity: parsed.activity,
      quote: parsed.quote,
      createdAt: new Date().toISOString()
    });

    return parsed;
  } catch (e) {
    console.log("AI fallback:", e);
    return null; // fallback 사용
  }
}

export default function HomeTab({ info }) {
  const [an, setAn] = useState(false);
  const [off, setOff] = useState(0);
  const [wp, setWp] = useState(null);
  const [aiContent, setAiContent] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => { setTimeout(() => setAn(true), 100); }, []);

  // Weekly photo from Firebase
  useEffect(() => {
    return onSnapshot(doc(db, "weekly", `${info.w}주`), (d) => {
      if (d.exists()) setWp(d.data().url);
      else setWp(null);
    });
  }, [info.w]);

  // AI content for viewed date
  const vd = new Date(); vd.setDate(vd.getDate() + off);
  const vi = getInfo(vd);
  const wd = getWeekData(vi.w);
  const di = vi.td % 7;
  const isT = off === 0;

  useEffect(() => {
    let cancelled = false;
    setAiLoading(true);
    fetchDailyContent(vi.w, vi.d, wd).then((result) => {
      if (!cancelled) {
        setAiContent(result);
        setAiLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, [vi.w, vi.d]);

  const activity = aiContent?.activity || FALLBACK_ACT[di];
  const quote = aiContent?.quote || FALLBACK_QUO[di];

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    let target = file;
    if (file.name.toLowerCase().endsWith(".heic")) {
      const blob = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.7 });
      target = new File([blob], file.name.replace(/\.heic/i, ".jpg"), { type: "image/jpeg" });
    }
    const sRef = ref(storage, `weekly/${Date.now()}_${target.name}`);
    const snap = await uploadBytesResumable(sRef, target);
    const url = await getDownloadURL(snap.ref);
    await setDoc(doc(db, "weekly", `${info.w}주`), { url, date: new Date().toLocaleDateString("ko-KR") });
  };

  return (
    <>
      {/* D-day */}
      <Card style={{ padding: "26px 20px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -40, right: -40, width: 120, height: 120, borderRadius: "50%", background: "rgba(252,228,236,0.3)" }} />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ fontFamily: F, fontSize: 11, color: "#a1887f", letterSpacing: "2px", marginBottom: 6 }}>만복이를 만나기까지</div>
          <div style={{ fontFamily: S, fontSize: 52, fontWeight: 700, background: "linear-gradient(135deg,#c47d5e,#a1887f)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", lineHeight: 1 }}>D-{info.du}</div>
          <div style={{ fontFamily: F, fontSize: 12, color: "#6d4c41", marginTop: 10 }}>
            <span style={{ background: "rgba(196,125,94,0.1)", padding: "4px 14px", borderRadius: 20, fontWeight: 600 }}>{info.w}주 {info.d}일</span>
          </div>
          <div style={{ marginTop: 16, background: "rgba(196,125,94,0.08)", borderRadius: 8, height: 8, overflow: "hidden" }}>
            <div style={{ background: "linear-gradient(90deg,#f4b183,#c47d5e)", height: "100%", borderRadius: 8, width: an ? `${info.p}%` : "0%", transition: "width 1s ease" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F, fontSize: 10, color: "#bcaaa4", marginTop: 4 }}>
            <span>시작</span><span>{Math.round(info.p)}%</span><span>출산</span>
          </div>
        </div>
      </Card>

      {/* Weekly Photo */}
      <Card>
        <ST icon="📸" text={`${info.w}주차 우리 사진`} />
        {wp ? (
          <img src={wp} alt="" style={{ width: "100%", borderRadius: 16 }} />
        ) : (
          <div style={{ border: "2px dashed rgba(196,125,94,0.2)", borderRadius: 16, padding: 30, textAlign: "center" }}>
            <div style={{ fontSize: 28, opacity: 0.3, marginBottom: 8 }}>📷</div>
            <label style={{ fontFamily: F, fontSize: 12, color: "#c47d5e", cursor: "pointer", border: "1.5px dashed #c47d5e", borderRadius: 12, padding: "8px 16px" }}>
              사진 업로드
              <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: "none" }} />
            </label>
          </div>
        )}
      </Card>

      {/* Date navigator + AI content */}
      <Card style={{ background: isT ? "linear-gradient(135deg,#fff8f0,#fff0f5)" : "#fff" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <button onClick={() => setOff(o => o - 1)} style={{ background: "#efebe9", border: "none", borderRadius: 8, width: 32, height: 32, fontSize: 16, cursor: "pointer", color: "#8d6e63" }}>‹</button>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: S, fontSize: 14, fontWeight: 700, color: "#3e2723" }}>{vi.w}주 {vi.d}일차</div>
            <div style={{ fontFamily: F, fontSize: 10, color: "#a1887f" }}>{vd.toLocaleDateString("ko-KR")} {isT && "· 오늘"}</div>
          </div>
          <button onClick={() => setOff(o => Math.min(o + 1, 0))} disabled={isT} style={{ background: isT ? "#f5f0eb" : "#efebe9", border: "none", borderRadius: 8, width: 32, height: 32, fontSize: 16, cursor: isT ? "default" : "pointer", color: isT ? "#d7ccc8" : "#8d6e63" }}>›</button>
        </div>

        <div style={{ marginBottom: 12 }}>
          <div style={{ fontFamily: F, fontSize: 11, fontWeight: 600, color: "#c47d5e", marginBottom: 4 }}>{wd.e} 만복이가 하고 있을 일</div>
          {aiLoading ? (
            <p style={{ fontFamily: F, fontSize: 13, color: "#a1887f", margin: 0 }}>만복이 소식 불러오는 중... ✨</p>
          ) : (
            <p style={{ fontFamily: F, fontSize: 13, lineHeight: 1.8, color: "#4e342e", margin: 0 }}>{activity}</p>
          )}
        </div>

        <div style={{ background: "linear-gradient(135deg,#e8f5e9,#f1f8e9)", borderRadius: 12, padding: "12px 16px", textAlign: "center" }}>
          <p style={{ fontFamily: S, fontSize: 13, lineHeight: 1.7, color: "#33691e", fontStyle: "italic", margin: 0 }}>🌸 {quote}</p>
        </div>
      </Card>

      {/* Quick Status */}
      <Card>
        <ST icon={wd.e} text={`${info.w}주 ${info.d}일차`} />
        <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
          {[{ v: wd.s, l: "크기", bg: "#fff8e1,#ffe0b2" }, { v: wd.l, l: "길이", bg: "#fce4ec,#f8bbd0" }, { v: wd.wt, l: "몸무게", bg: "#e3f2fd,#bbdefb" }].map((x, i) => (
            <div key={i} style={{ background: `linear-gradient(135deg,${x.bg})`, borderRadius: 14, padding: "12px 8px", flex: 1, textAlign: "center" }}>
              <div style={{ fontFamily: F, fontSize: 10, color: "#a1887f" }}>{x.l}</div>
              <div style={{ fontFamily: S, fontSize: 14, fontWeight: 700, color: "#5d4037" }}>{x.v}</div>
            </div>
          ))}
        </div>
        <div style={{ fontFamily: F, fontSize: 12.5, lineHeight: 1.7, color: "#5d4037", background: "#fafaf8", borderRadius: 10, padding: "10px 14px" }}>
          <span style={{ color: "#c47d5e", fontWeight: 700 }}>상태 </span>{wd.d}
        </div>
      </Card>
    </>
  );
}
