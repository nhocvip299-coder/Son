import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Video } from "@remotion/media";

/** Thu kieu chu "dam hep + chu ky" (hoc tu video mau lopphovlog) tren khung that. */
type V = { main: string; script: string; mainFont: string; mainWeight: number; italic: boolean; grad: [string, string, string]; glow: string; scriptFont: string; scriptWeight: number; label: string };
const Block: React.FC<{ v: V; main: string; script: string }> = ({ v, main, script }) => (
  <div style={{ position: "relative", textAlign: "center" }}>
    <div
      style={{
        fontFamily: v.mainFont, fontWeight: v.mainWeight, fontStyle: v.italic ? "italic" : "normal", fontSize: 190, lineHeight: 0.95, letterSpacing: "0.01em", whiteSpace: "nowrap",
        color: "transparent", backgroundImage: `linear-gradient(180deg, ${v.grad[0]} 0%, ${v.grad[1]} 55%, ${v.grad[2]} 100%)`, WebkitBackgroundClip: "text", backgroundClip: "text",
        filter: `drop-shadow(0 0 1.5px rgba(0,0,0,0.9)) drop-shadow(0 0 16px ${v.glow}) drop-shadow(0 6px 8px rgba(0,0,0,0.55))`,
      }}
    >
      {main}
    </div>
    <div
      style={{
        position: "absolute", left: 0, right: 0, top: "58%", fontFamily: v.scriptFont, fontWeight: v.scriptWeight, fontSize: 96, color: "#fff", whiteSpace: "nowrap",
        textShadow: "0 0 2px rgba(0,0,0,0.9), 0 0 14px rgba(255,255,255,0.55), 0 4px 10px rgba(0,0,0,0.6)", rotate: "-4deg",
      }}
    >
      {script}
    </div>
  </div>
);
export const StyleTest: React.FC<{ v: V; bg: { video?: string; img?: string; at?: number } }> = ({ v, bg }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    {bg.video ? (
      <Video src={staticFile(bg.video)} trimBefore={Math.round((bg.at ?? 0) * 30)} muted objectFit="cover" style={{ width: "100%", height: "100%" }} />
    ) : (
      <Img src={staticFile(bg.img!)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    )}
    <div style={{ position: "absolute", left: 0, right: 0, top: 1120 }}>
      <Block v={v} main={v.main} script={v.script} />
    </div>
    <div style={{ position: "absolute", top: 60, left: 0, right: 0, textAlign: "center", fontFamily: "'Be Vietnam Pro'", fontWeight: 800, fontSize: 56, color: "#FFE14D", textShadow: "0 3px 10px #000" }}>{v.label}</div>
  </AbsoluteFill>
);
