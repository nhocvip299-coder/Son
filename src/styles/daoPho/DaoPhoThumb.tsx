/** Anh bia TikTok theo mau Dao Pho: khung hinh dep nhat + tieu de 2 lop (trang manh + xanh ngoc/do phat sang). */
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FONTS } from "../../lib/fonts";
import { DP } from "./DaoPhoEdit";

export type DaoPhoThumbProps = { bg: string; topic?: string; small: string; big: string; accent: string; pill?: string };

export const DaoPhoThumb: React.FC<DaoPhoThumbProps> = ({ bg, topic, small, big, accent, pill }) => {
  const pad = { paddingTop: "0.14em" };
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", fontFamily: FONTS.body, color: "#fff" }}>
      <Img src={staticFile(bg)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      {/* lam toi vung troi de chu noi (luoi TikTok cat ~3:4 o giua -> chu chinh dat trong y 260–1660) */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,14,20,.5) 0%, rgba(6,14,20,.3) 16%, rgba(6,14,20,0) 26%)" }} />
      {topic ? (
        <div style={{ position: "absolute", left: 50, top: 60, fontWeight: 500, fontSize: 84, letterSpacing: "-0.03em", color: "rgba(255,255,255,.6)", ...pad }}>{topic}</div>
      ) : null}
      {/* dong nho tren dau (vung troi), khong che mat */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center", fontWeight: 500, fontSize: 70, letterSpacing: "-0.02em", textShadow: "0 2px 14px rgba(0,0,0,.8)", whiteSpace: "nowrap", ...pad }}>{small}</div>
      {/* tieu de chinh ngang nguc + lop den mo bau duc (giong phu de duo trong video) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", flexDirection: "column", alignItems: "center", whiteSpace: "nowrap", isolation: "isolate" }}>
        <i style={{ position: "absolute", left: "50%", top: "50%", width: 1300, height: "calc(100% + 300px)", translate: "-50% -50%", zIndex: -1, background: "radial-gradient(50% 50% at 50% 50%, rgba(6,14,20,.86) 0%, rgba(6,14,20,.6) 45%, rgba(6,14,20,0) 100%)" }} />
        <div style={{ fontWeight: 600, fontSize: 170, lineHeight: 1.02, letterSpacing: "-0.045em", textShadow: "0 6px 22px rgba(0,0,0,.6)", ...pad }}>{big}</div>
        <div style={{ fontWeight: 600, fontSize: 196, lineHeight: 1.0, letterSpacing: "-0.045em", color: DP.teal, textShadow: `0 0 40px ${DP.teal}aa, 0 6px 22px rgba(0,0,0,.6)`, ...pad }}>{accent}</div>
      </div>
      {pill ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1530, display: "flex", justifyContent: "center" }}>
          <b style={{ padding: ".22em 44px .08em", borderRadius: 18, background: DP.blue, fontWeight: 600, fontSize: 64, boxShadow: "0 14px 34px rgba(0,60,160,.55)", ...pad }}>{pill}</b>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
