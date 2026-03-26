import React, { useState, useEffect } from "react";
import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  setDoc,
} from "firebase/firestore";
import {
  getStorage,
  ref,
  uploadBytesResumable,
  getDownloadURL,
} from "firebase/storage";
import heic2any from "heic2any";

// ---------------------------------------------------------
// 유저님의 실제 Firebase 설정 적용 완료!
const firebaseConfig = {
  apiKey: "AIzaSyCvyX-MtN3oc76oii-pIdWVwiT6rX0TTv4",
  authDomain: "manbok-project.firebaseapp.com",
  projectId: "manbok-project",
  storageBucket: "manbok-project.firebasestorage.app",
  messagingSenderId: "797907851547",
  appId: "1:797907851547:web:11bcf1de87f2c517991bbe",
  measurementId: "G-J3MCC7J4ST",
};
// ---------------------------------------------------------

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);

// 임신 관련 데이터
const DUE_DATE = new Date("2026-09-15"),
  LMP_DATE = new Date("2025-12-09");
const F = `'Noto Sans KR',-apple-system,sans-serif`,
  S = `'Noto Serif KR',Georgia,serif`;

const WD = {
  4: {
    s: "양귀비 씨앗",
    l: "0.1cm",
    w: "1g 미만",
    e: "🌰",
    d: "세포가 빠르게 분열하며 착상합니다.",
  },
  5: {
    s: "참깨",
    l: "0.2cm",
    w: "1g 미만",
    e: "🫘",
    d: "심장이 형성되기 시작합니다.",
  },
  6: {
    s: "렌틸콩",
    l: "0.6cm",
    w: "1g",
    e: "🫘",
    d: "코, 입, 귀가 형성됩니다.",
  },
  7: {
    s: "블루베리",
    l: "1.3cm",
    w: "2g",
    e: "🫐",
    d: "손발이 형성되고 뇌가 발달합니다.",
  },
  8: {
    s: "라즈베리",
    l: "1.6cm",
    w: "3g",
    e: "🍇",
    d: "손가락 발가락이 생깁니다.",
  },
  9: {
    s: "체리",
    l: "2.3cm",
    w: "5g",
    e: "🍒",
    d: "주요 장기가 형성되었습니다.",
  },
  10: {
    s: "금귤",
    l: "3.1cm",
    w: "7g",
    e: "🍊",
    d: "손톱이 자라기 시작합니다.",
  },
  11: {
    s: "무화과",
    l: "4.1cm",
    w: "11g",
    e: "🍈",
    d: "뼈가 단단해지기 시작합니다.",
  },
  12: {
    s: "라임",
    l: "5.4cm",
    w: "14g",
    e: "🍋",
    d: "신장이 작동해 소변을 만듭니다.",
  },
  13: { s: "레몬", l: "7.4cm", w: "23g", e: "🍋", d: "지문이 형성됩니다." },
  14: {
    s: "복숭아",
    l: "8.7cm",
    w: "43g",
    e: "🍑",
    d: "얼굴 근육을 움직일 수 있어요.",
  },
  15: {
    s: "사과",
    l: "10.1cm",
    w: "70g",
    e: "🍎",
    d: "배냇솜털이 자라고 소리를 듣기 시작합니다.",
  },
};

const ACT = [
  "양수 속에서 엄지손가락을 빨며 빨기 연습을 하고 있어요.",
  "작은 다리로 발차기 연습 중이에요.",
  "양수를 조금씩 삼키며 맛보기를 하고 있어요.",
  "눈을 감은 채로 빛이 어디서 오는지 느끼고 있어요.",
  "엄마의 심장 소리를 들으며 편안하게 쉬고 있어요.",
  "작은 손으로 주먹을 쥐었다 폈다 하고 있어요.",
  "하품을 하며 졸고 있을지도 몰라요.",
];
const QUO = [
  "아이를 기다리는 시간은, 사랑을 연습하는 시간입니다 💕",
  "세상에서 가장 아름다운 기다림, 그 안에 당신이 있습니다 🌷",
  "작은 심장이 뛰는 소리, 그것이 우리 가족의 시작입니다 💓",
  "엄마의 사랑은 아이가 태어나기 전부터 이미 시작되었습니다 🤱",
  "오늘 하루도 만복이와 함께 — 그것만으로 충분히 아름다운 하루예요 🌿",
];

function gI(now = new Date()) {
  const diff = now - LMP_DATE,
    td = Math.floor(diff / 864e5),
    w = Math.floor(td / 7),
    d = td % 7;
  const du = Math.ceil((DUE_DATE - now) / 864e5),
    tot = Math.ceil((DUE_DATE - LMP_DATE) / 864e5);
  return {
    w,
    d,
    du,
    p: Math.min(((tot - du) / tot) * 100, 100),
    tri: w < 13 ? 1 : w < 27 ? 2 : 3,
    td,
  };
}

// ── 공통 UI ──
function Card({ children, style = {} }) {
  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 24,
        padding: 20,
        marginBottom: 14,
        border: "1px solid rgba(0,0,0,0.05)",
        boxShadow: "0 4px 20px rgba(0,0,0,0.03)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}
function ST({ icon, text, right }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
      }}
    >
      <div
        style={{
          fontFamily: S,
          fontSize: 16,
          fontWeight: 700,
          color: "#3e2723",
        }}
      >
        {icon} {text}
      </div>
      {right}
    </div>
  );
}

// ── 탭별 컴포넌트 ──
function HomeTab({ info }) {
  const [wp, setWp] = useState(null);
  const wd = WD[info.w] || WD[15];

  useEffect(() => {
    return onSnapshot(
      doc(db, "weekly", `${info.w}주`),
      (d) => d.exists() && setWp(d.data().url)
    );
  }, [info.w]);

  const handleUp = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    let target = file;
    if (file.name.toLowerCase().endsWith(".heic")) {
      const blob = await heic2any({
        blob: file,
        toType: "image/jpeg",
        quality: 0.7,
      });
      target = new File([blob], file.name.replace(/\.heic/i, ".jpg"), {
        type: "image/jpeg",
      });
    }
    const sRef = ref(storage, `weekly/${Date.now()}_${target.name}`);
    const snap = await uploadBytesResumable(sRef, target);
    const url = await getDownloadURL(snap.ref);
    await setDoc(doc(db, "weekly", `${info.w}주`), { url });
  };

  return (
    <>
      <Card style={{ textAlign: "center", padding: "30px 20px" }}>
        <div style={{ fontSize: 11, color: "#a1887f", letterSpacing: 2 }}>
          만복이를 만나기까지
        </div>
        <div
          style={{
            fontSize: 52,
            fontWeight: 700,
            color: "#c47d5e",
            fontFamily: S,
          }}
        >
          D-{info.du}
        </div>
        <div style={{ marginTop: 10, fontSize: 13, color: "#6d4c41" }}>
          {info.w}주 {info.d}일차
        </div>
      </Card>
      <Card>
        <ST icon="📸" text={`${info.w}주차 우리 기록`} />
        {wp ? (
          <img src={wp} style={{ width: "100%", borderRadius: 16 }} alt="" />
        ) : (
          <div
            style={{
              padding: 40,
              border: "2px dashed #eee",
              borderRadius: 16,
              textAlign: "center",
            }}
          >
            <input type="file" onChange={handleUp} style={{ fontSize: 12 }} />
          </div>
        )}
      </Card>
      <Card style={{ background: "#fffcf5" }}>
        <ST icon={wd.e} text={`만복이는 지금 ${wd.s} 크기!`} />
        <p style={{ fontSize: 14, lineHeight: 1.6 }}>{ACT[info.td % 7]}</p>
        <div
          style={{
            background: "#f1f8e9",
            padding: 15,
            borderRadius: 12,
            fontSize: 13,
            color: "#33691e",
          }}
        >
          "{QUO[info.td % 5]}"
        </div>
      </Card>
    </>
  );
}

function DiaryTab() {
  const [entries, setEntries] = useState([]);
  const [content, setContent] = useState("");
  const [img, setImg] = useState(null);
  const [writer, setWriter] = useState("아빠");
  const [loading, setLoading] = useState(false);
  const info = gI();

  useEffect(() => {
    const q = query(collection(db, "diaries"), orderBy("createdAt", "desc"));
    return onSnapshot(q, (s) =>
      setEntries(s.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
  }, []);

  const save = async () => {
    if (!content || !img) return alert("내용과 사진을 입력해주세요!");
    setLoading(true);
    try {
      let file = img;
      if (img.name.toLowerCase().endsWith(".heic")) {
        const blob = await heic2any({ blob: img, toType: "image/jpeg" });
        file = new File([blob], img.name.replace(/\.heic/i, ".jpg"), {
          type: "image/jpeg",
        });
      }
      const sRef = ref(storage, `diaries/${Date.now()}_${file.name}`);
      const snap = await uploadBytesResumable(sRef, file);
      const url = await getDownloadURL(snap.ref);
      await addDoc(collection(db, "diaries"), {
        content,
        imageUrl: url,
        writer,
        week: info.w,
        day: info.d,
        createdAt: new Date(),
      });
      setContent("");
      setImg(null);
    } catch (e) {
      alert(e.message);
    }
    setLoading(false);
  };

  return (
    <div>
      <Card>
        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          {["아빠", "엄마"].map((w) => (
            <button
              key={w}
              onClick={() => setWriter(w)}
              style={{
                flex: 1,
                padding: 10,
                borderRadius: 12,
                border: "none",
                background: writer === w ? "#c47d5e" : "#efebe9",
                color: writer === w ? "#fff" : "#8d6e63",
                fontWeight: 700,
              }}
            >
              {w === "아빠" ? "👨 아빠가" : "👩 엄마가"}
            </button>
          ))}
        </div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="만복이에게 메시지..."
          style={{
            width: "100%",
            height: 100,
            padding: 12,
            borderRadius: 12,
            border: "1px solid #ddd",
            marginBottom: 10,
          }}
        />
        <input
          type="file"
          onChange={(e) => setImg(e.target.files[0])}
          style={{ marginBottom: 15 }}
        />
        <button
          onClick={save}
          disabled={loading}
          style={{
            width: "100%",
            padding: 12,
            borderRadius: 12,
            border: "none",
            background: "#c47d5e",
            color: "#fff",
            fontWeight: 700,
          }}
        >
          {loading ? "저장 중..." : "📸 일기 저장하기"}
        </button>
      </Card>
      {entries.map((e) => (
        <Card key={e.id}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 11,
              marginBottom: 8,
            }}
          >
            <span
              style={{
                color: e.writer === "아빠" ? "#4285f4" : "#ea4384",
                fontWeight: 700,
              }}
            >
              {e.writer}
            </span>
            <span style={{ color: "#a1887f" }}>
              {e.week}주 {e.day}일차 ·{" "}
              {e.createdAt?.toDate().toLocaleDateString()}
            </span>
          </div>
          <img
            src={e.imageUrl}
            style={{ width: "100%", borderRadius: 12, marginBottom: 10 }}
            alt=""
          />
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6 }}>
            {e.content}
          </p>
          <button
            onClick={() => deleteDoc(doc(db, "diaries", e.id))}
            style={{
              border: "none",
              background: "none",
              color: "#eee",
              fontSize: 10,
              marginTop: 10,
            }}
          >
            삭제
          </button>
        </Card>
      ))}
    </div>
  );
}

function BibleTab() {
  const [done, setDone] = useState({});
  useEffect(
    () =>
      onSnapshot(
        doc(db, "bible", "progress"),
        (d) => d.exists() && setDone(d.data())
      ),
    []
  );
  const toggle = async (ch) => {
    const next = { ...done, [ch]: !done[ch] };
    setDone(next);
    await setDoc(doc(db, "bible", "progress"), next);
  };
  return (
    <div>
      <Card
        style={{
          background: "linear-gradient(135deg,#f3e5f5,#e8eaf6)",
          textAlign: "center",
        }}
      >
        <ST icon="✝️" text="태담 성경 (잠언)" />
        <div style={{ fontSize: 22, fontWeight: 700, color: "#4527a0" }}>
          {Object.values(done).filter(Boolean).length} / 31 완독
        </div>
      </Card>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7, 1fr)",
          gap: 5,
        }}
      >
        {Array.from({ length: 31 }, (_, i) => i + 1).map((ch) => (
          <button
            key={ch}
            onClick={() => toggle(ch)}
            style={{
              aspectRatio: "1",
              borderRadius: 10,
              border: "none",
              background: done[ch] ? "#c47d5e" : "#fff",
              color: done[ch] ? "#fff" : "#8d6e63",
              fontSize: 12,
              boxShadow: "0 2px 5px rgba(0,0,0,0.05)",
            }}
          >
            {ch}
          </button>
        ))}
      </div>
    </div>
  );
}

function CheckTab() {
  const [items, setItems] = useState([]);
  const [txt, setTxt] = useState("");
  useEffect(
    () =>
      onSnapshot(collection(db, "checklist"), (s) =>
        setItems(s.docs.map((d) => ({ id: d.id, ...d.data() })))
      ),
    []
  );
  const add = async () => {
    if (!txt) return;
    await addDoc(collection(db, "checklist"), { t: txt, c: false });
    setTxt("");
  };
  return (
    <Card>
      <ST icon="✅" text="출산 준비물" />
      <div style={{ display: "flex", gap: 5, marginBottom: 15 }}>
        <input
          value={txt}
          onChange={(e) => setTxt(e.target.value)}
          placeholder="준비물 추가..."
          style={{
            flex: 1,
            padding: 10,
            borderRadius: 10,
            border: "1px solid #ddd",
          }}
        />
        <button
          onClick={add}
          style={{
            padding: "0 15px",
            borderRadius: 10,
            background: "#c47d5e",
            color: "#fff",
            border: "none",
          }}
        >
          +
        </button>
      </div>
      {items.map((i) => (
        <div
          key={i.id}
          style={{
            display: "flex",
            alignItems: "center",
            padding: "10px 0",
            borderBottom: "1px solid #f9f9f9",
          }}
        >
          <input
            type="checkbox"
            checked={i.c}
            onChange={() => updateDoc(doc(db, "checklist", i.id), { c: !i.c })}
          />
          <span
            style={{
              marginLeft: 10,
              textDecoration: i.c ? "line-through" : "none",
              color: i.c ? "#bbb" : "#333",
            }}
          >
            {i.t}
          </span>
          <button
            onClick={() => deleteDoc(doc(db, "checklist", i.id))}
            style={{
              marginLeft: "auto",
              border: "none",
              background: "none",
              color: "#eee",
            }}
          >
            ✕
          </button>
        </div>
      ))}
    </Card>
  );
}

// ── 메인 App ──
export default function App() {
  const [tab, setTab] = useState("home");
  const info = gI();
  const tabs = [
    { id: "home", i: "🏠", l: "홈" },
    { id: "diary", i: "📖", l: "일기장" },
    { id: "bible", i: "✝️", l: "성경" },
    { id: "check", i: "✅", l: "준비물" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#f8f5f0", fontFamily: F }}>
      <link
        href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;700&family=Noto+Serif+KR:wght@700&display=swap"
        rel="stylesheet"
      />
      <header
        style={{
          background: "#fff",
          position: "sticky",
          top: 0,
          zIndex: 100,
          padding: "15px 16px 0",
          borderBottom: "1px solid #eee",
        }}
      >
        <h1
          style={{
            fontFamily: S,
            fontSize: 18,
            textAlign: "center",
            margin: "0 0 10px",
            color: "#3e2723",
          }}
        >
          🌱 만복이 성장일기
        </h1>
        <nav style={{ display: "flex", justifyContent: "space-around" }}>
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                padding: "10px",
                background: "none",
                border: "none",
                borderBottom:
                  tab === t.id ? "3px solid #c47d5e" : "3px solid transparent",
                color: tab === t.id ? "#3e2723" : "#a1887f",
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              {t.l}
            </button>
          ))}
        </nav>
      </header>

      <main style={{ maxWidth: 600, margin: "0 auto", padding: "20px 16px" }}>
        {tab === "home" && <HomeTab info={info} />}
        {tab === "diary" && <DiaryTab />}
        {tab === "bible" && <BibleTab />}
        {tab === "check" && <CheckTab />}
      </main>

      <footer
        style={{
          textAlign: "center",
          padding: 40,
          fontSize: 11,
          color: "#bcaaa4",
        }}
      >
        만복아 사랑해 💕
      </footer>
    </div>
  );
}
