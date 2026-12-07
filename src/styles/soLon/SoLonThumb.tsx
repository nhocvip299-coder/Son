/** Anh bia TikTok/FB theo mau So Lon: so xanh ngoc khong lo SAU nguoi + chu doc, the trang o nguc, chu viet tay ten du an. */
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FONTS } from "../../lib/fonts";
import { SL } from "./SoLonEdit";

export type SoLonThumbProps = {
  bg: string; // khung hinh nen
  person: string; // nguoi da tach (png co alpha, cung khung)
  num: string; // so khong lo
  side: string; // chu doc canh so
  small: string; // dong xam trong the
  big: string; // dong dam trong the
  accent?: string; // tu xanh ngoc trong dong dam
  hand?: string; // chu viet tay
  numX?: number;
  numY?: number;
  sideX?: number;
  sideY?: number;
};

const PAD: React.CSSProperties = { paddingTop: "0.14em" };

export const SoLonThumb: React.FC<SoLonThumbProps> = ({ bg, person, num, side, small, big, accent, hand, numX = 30, numY = 250, sideX = 830, sideY = 250 }) => {
  const parts = accent ? big.split(accent) : [big];
  const img: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "brightness(1.02) contrast(1.06) saturate(1.04)" };
  return (
    <AbsoluteFill style={{ backgroundColor: "#fff", fontFamily: FONTS.body }}>
      <Img src={staticFile(bg)} style={img} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,255,255,.35) 0%, rgba(255,255,255,0) 40%)" }} />
      {/* so khong lo ben trai dau + chu doc ben phai dau, ca hai nam sau nguoi */}
      <div style={{ position: "absolute", left: numX, top: numY, fontWeight: 800, fontSize: 620, letterSpacing: "-0.06em", lineHeight: 0.86, color: SL.teal, textShadow: "0 0 50px rgba(255,255,255,.7)" }}>{num}</div>
      <div style={{ position: "absolute", left: sideX, top: sideY, writingMode: "vertical-rl", textOrientation: "upright", fontWeight: 800, fontSize: 132, lineHeight: 1, paddingRight: "0.08em", letterSpacing: "0.02em", textTransform: "uppercase", color: SL.teal, textShadow: "0 0 36px rgba(255,255,255,.8)" }}>{side}</div>
      <Img src={staticFile(person)} style={img} />
      <AbsoluteFill style={{ boxShadow: "inset 0 0 260px rgba(0,0,0,.15)" }} />
      {/* the trang o nguc */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", justifyContent: "center", whiteSpace: "nowrap" }}>
        <div style={{ padding: ".26em 54px .14em", borderRadius: 40, background: "rgba(255,255,255,.96)", boxShadow: SL.shadow, display: "flex", flexDirection: "column", alignItems: "center", color: SL.ink }}>
          <div style={{ fontWeight: 400, fontSize: 58, color: SL.grey, letterSpacing: "-0.02em", ...PAD }}>{small}</div>
          <div style={{ fontWeight: 800, fontSize: 112, letterSpacing: "-0.04em", lineHeight: 1.05, ...PAD }}>
            {parts[0]}
            {accent ? <span style={{ color: SL.tealDeep }}>{accent}</span> : null}
            {parts[1] ?? ""}
          </div>
        </div>
      </div>
      {hand ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1400, textAlign: "center", fontFamily: FONTS.script, fontWeight: 700, fontSize: 132, color: SL.tealDeep, whiteSpace: "nowrap", lineHeight: 1.1, paddingTop: "0.1em", WebkitTextStroke: "16px #fff", paintOrder: "stroke fill", rotate: "-4deg" }}>{hand}</div>
      ) : null}
    </AbsoluteFill>
  );
};
