/** Anh bia theo mau "Vang dem": tu vang Playfair khong lo SAU dau nguoi, the kinh xanh dem o nguc, vien gold. */
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FONTS } from "../../lib/fonts";
import { VD } from "./VangDemEdit";

export type VangDemThumbProps = {
  bg: string; // khung hinh nen
  person: string; // nguoi da tach (png alpha, cung khung)
  top: string; // dong nhan nho tren cung
  giant: string; // tu vang khong lo sau dau
  giantY?: number;
  small: string; // dong nho trong the
  big: string; // dong lon trong the
  accent?: string; // phan vang trong dong lon
  pill?: string; // vien duoi the
  cardY?: number;
};

const INTER = `${FONTS.inter}, ${FONTS.body}, sans-serif`;
const SERIF = `${FONTS.serif}, serif`;
const gold: React.CSSProperties = { background: VD.goldGrad, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" };

export const VangDemThumb: React.FC<VangDemThumbProps> = ({ bg, person, top, giant, giantY = 250, small, big, accent, pill, cardY = 1150 }) => {
  const img: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "brightness(1.03) contrast(1.08) saturate(1.05)" };
  const parts = accent ? big.split(accent) : [big];
  const gsize = Math.min(330, Math.floor(1000 / (giant.length * 0.6)));
  return (
    <AbsoluteFill style={{ backgroundColor: VD.navy3 }}>
      <Img src={staticFile(bg)} style={img} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,7,15,.75) 0%, rgba(4,7,15,.15) 38%, rgba(4,7,15,0) 55%, rgba(4,7,15,.55) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", fontFamily: INTER, fontWeight: 700, fontSize: 44, letterSpacing: ".2em", textTransform: "uppercase", color: VD.goldLight, paddingTop: ".14em" }}>{top}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: giantY, textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontSize: gsize, lineHeight: 1, whiteSpace: "nowrap", paddingTop: ".12em", ...gold, filter: "drop-shadow(0 0 40px rgba(240,207,122,.45))" }}>{giant}</div>
      <Img src={staticFile(person)} style={img} />
      <AbsoluteFill style={{ boxShadow: "inset 0 0 280px rgba(0,0,0,.45)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: cardY, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
        <div style={{ padding: "34px 64px 30px", borderRadius: 44, background: VD.glass, border: VD.glassBorder, boxShadow: "0 30px 80px rgba(0,0,0,.55), 0 0 60px rgba(240,207,122,.18)", textAlign: "center", whiteSpace: "nowrap" }}>
          <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 40, letterSpacing: ".18em", textTransform: "uppercase", color: VD.label, paddingTop: ".14em" }}>{small}</div>
          <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 112, color: "#fff", lineHeight: 1.1, paddingTop: ".1em" }}>
            {parts[0]}
            {accent ? <span style={{ fontStyle: "italic", fontVariantNumeric: "lining-nums", fontSize: "1.15em", ...gold }}>{accent}</span> : null}
            {parts[1] ?? ""}
          </div>
        </div>
        {pill ? (
          <div style={{ padding: "18px 46px 14px", borderRadius: 999, background: VD.goldGrad, color: VD.navy3, fontFamily: INTER, fontWeight: 800, fontSize: 50, letterSpacing: ".02em", whiteSpace: "nowrap", boxShadow: "0 16px 40px rgba(0,0,0,.5), 0 0 40px rgba(240,207,122,.4)", paddingTop: ".3em" }}>{pill}</div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
