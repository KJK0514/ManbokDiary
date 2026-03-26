import React from "react";
import { F, S, getWeekData } from "../utils";
import { Card } from "./Shared";

export default function InfoTab({ info }) {
  const wd = getWeekData(info.w);
  const dt = wd.detail || { baby: wd.d, mom: "정보 준비 중입니다.", nut: "정보 준비 중입니다.", tip: "정보 준비 중입니다.", src: "" };

  const Sec = ({ icon, title, badge, bc, children, src }) => (
    <Card>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
        <span style={{ fontFamily: S, fontSize: 15, fontWeight: 700, color: "#3e2723" }}>{icon} {title}</span>
        {badge && <span style={{ marginLeft: "auto", fontSize: 10, fontWeight: 500, padding: "2px 8px", borderRadius: 12, ...bc }}>{badge}</span>}
      </div>
      <p style={{ fontFamily: F, fontSize: 13.5, lineHeight: 1.8, color: "#4e342e", margin: 0 }}>{children}</p>
      {src && <div style={{ fontFamily: F, fontSize: 10, color: "#bcaaa4", borderTop: "1px solid #f0ebe5", paddingTop: 8, marginTop: 10 }}>출처: {src}</div>}
    </Card>
  );

  return (
    <>
      <div style={{ margin: "18px 0 12px" }}>
        <h2 style={{ fontFamily: S, fontSize: 18, fontWeight: 700, color: "#3e2723" }}>📋 {info.w}주차 만복이 정보</h2>
        <p style={{ fontFamily: F, fontSize: 12, color: "#a1887f", marginTop: 2 }}>검증된 의학 데이터 기반</p>
      </div>
      <Sec icon="👶" title="만복이 발달" badge="핵심" bc={{ background: "#e3f2fd", color: "#1565c0" }} src={dt.src}>{dt.baby}</Sec>
      <Sec icon="🤰" title="엄마 몸 변화" badge="중요" bc={{ background: "#fff3e0", color: "#e65100" }} src={dt.src}>{dt.mom}</Sec>
      <Sec icon="🥗" title="영양 가이드" badge="실용" bc={{ background: "#e8f5e9", color: "#2e7d32" }} src={dt.src}>{dt.nut}</Sec>
      <Sec icon="💡" title="생활 주의사항" badge="주의" bc={{ background: "#fce4ec", color: "#c62828" }} src={dt.src}>{dt.tip}</Sec>
      <div style={{ fontFamily: F, fontSize: 11, color: "#a1887f", fontStyle: "italic", padding: 12, background: "#fafaf8", borderRadius: 12 }}>
        위 정보는 참고용이며, 구체적인 건강 문제는 반드시 담당 의사와 상담하세요.
      </div>
    </>
  );
}
