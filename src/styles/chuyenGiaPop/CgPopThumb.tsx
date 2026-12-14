/** Anh bia mau "Chuyen Gia Pop" (bo cam): chu Oswald vang→cam khong lo tren khoang troi, cum cam phat sang o than duoi, vien cam y chinh. Khong can tach nen. */
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FONTS } from "../../lib/fonts";
import { CP } from "./CgPopEdit";

export type CgPopThumbProps = {
  bg: string;
  top?: string; // nhan nho tren cung
  giant: string; // chu cam khong lo
  giantY?: number;
  small: string; // dong trang nho
  big: string; // cum cam phat sang
  pill?: string;
  capY?: number;
};

const VN = `${FONTS.body}, sans-serif`;

export const CgPopThumb: React.FC<CgPopThumbProps> = ({ bg, top, giant, giantY = 120, small, big, pill, capY = 1300 }) => {
  const gsize = Math.min(340, Math.floor(960 / (giant.length * 0.56)));
  const bsize = Math.min(120, Math.floor(1000 / (big.length * 0.58)));
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Img src={staticFile(bg)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.08) saturate(1.12) brightness(.98)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(20,10,0,.35) 0%,rgba(0,0,0,0) 30%,rgba(0,0,0,0) 60%,rgba(10,6,2,.35) 100%)" }} />
      {top ? <div style={{ position: "absolute", left: 0, right: 0, top: giantY - 130, textAlign: "center", fontFamily: VN, fontWeight: 800, fontSize: 44, letterSpacing: ".12em", textTransform: "uppercase", color: "#fff", paddingTop: ".14em", textShadow: "0 2px 12px rgba(0,0,0,.6)" }}>{top}</div> : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: giantY, display: "flex", justifyContent: "center", fontFamily: `${FONTS.condensed}, sans-serif`, fontWeight: 700, fontSize: gsize, lineHeight: 0.9, textTransform: "uppercase", whiteSpace: "nowrap" }}>
        <b style={{ fontWeight: 700, padding: ".4em .06em .22em", margin: "-.3em 0 -.22em", background: CP.klGrad, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "drop-shadow(0 0 30px rgba(255,138,31,.55)) drop-shadow(0 8px 18px rgba(0,0,0,.45))" }}>{giant}</b>
      </div>
      <div style={{ position: "absolute", left: -60, width: 1200, top: capY - 170, height: 520, background: "radial-gradient(50% 50% at 50% 50%,rgba(10,6,2,.88) 0%,rgba(10,6,2,.64) 44%,rgba(10,6,2,.22) 74%,rgba(10,6,2,0) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: capY, display: "flex", flexDirection: "column", alignItems: "center", whiteSpace: "nowrap", lineHeight: 1, gap: 6 }}>
        <div style={{ fontFamily: VN, fontWeight: 600, fontSize: 54, color: "#fff", paddingTop: ".14em", textShadow: "0 2px 10px rgba(0,0,0,.85)" }}>{small}</div>
        <div style={{ fontFamily: VN, fontWeight: 800, fontSize: bsize, letterSpacing: "-.03em", color: CP.amber, padding: ".14em .04em .1em", textShadow: "0 0 14px rgba(255,140,30,.9),0 0 40px rgba(255,110,20,.6),0 4px 12px rgba(0,0,0,.6)" }}>{big}</div>
        {pill ? <div style={{ marginTop: 26, padding: "22px 50px 16px", borderRadius: 999, background: `linear-gradient(135deg,${CP.orange},${CP.deep})`, color: "#fff", fontFamily: VN, fontWeight: 800, fontSize: 52, boxShadow: "0 16px 40px rgba(0,0,0,.45),0 0 40px rgba(255,138,31,.5)" }}>{pill}</div> : null}
      </div>
    </AbsoluteFill>
  );
};
