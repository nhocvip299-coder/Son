import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";

const YEL = "#FFD21F";
const ext = (d: number) => Array.from({ length: d }, (_, i) => `${(i + 1) * 0.6}px ${i + 1}px 0 #141414`).concat([`0 ${d + 6}px 22px rgba(0,0,0,0.6)`]).join(",");
const T: React.FC<{ size: number; color?: string; children: React.ReactNode }> = ({ size, color = "#fff", children }) => (
  <div style={{ fontFamily: "Phudu", fontWeight: 900, fontSize: size, lineHeight: 1.04, textTransform: "uppercase", color, WebkitTextStroke: `${size / 36}px #141414`, paintOrder: "stroke fill", textShadow: ext(Math.round(size / 14)), textAlign: "center", whiteSpace: "pre" }}>{children}</div>
);

export type ThumbProps = { bg: string; at: number; zoom: number; label: string; l1: string; l2: string; sub: string };
export const Thumb: React.FC<ThumbProps> = ({ bg, at, zoom, label, l1, l2, sub }) => (
  <AbsoluteFill style={{ background: "#000" }}>
    <AbsoluteFill style={{ scale: `${zoom}` }}>
      <OffthreadVideo src={staticFile(bg)} startFrom={Math.round(at * 60)} muted style={{ filter: "saturate(1.15) contrast(1.06)" }} />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 38%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.6) 100%)" }} />
    <AbsoluteFill style={{ alignItems: "center", top: 200 }}>
      <div style={{ background: YEL, color: "#141414", fontFamily: "Phudu", fontWeight: 900, fontSize: 64, padding: "8px 34px", borderRadius: 14, textTransform: "uppercase", rotate: "-3deg", boxShadow: "0 8px 20px rgba(0,0,0,0.5)" }}>{label}</div>
      <div style={{ height: 30 }} />
      <T size={190}>{l1}</T>
      <T size={150} color={YEL}>{l2}</T>
    </AbsoluteFill>
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 300 }}>
      <T size={88}>{sub}</T>
    </AbsoluteFill>
  </AbsoluteFill>
);
