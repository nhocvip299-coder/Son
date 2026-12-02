import React from "react";
import { AbsoluteFill, Img, interpolate, Easing, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Video } from "@remotion/media";

/**
 * Kieu chu "huyvid" (hoc tu TikTok huyvid.media - Vi tri dat phu de):
 *  - KHOI chu dat o khoang trong QUANH DAU (tren/canh dau), khong duoi cam; can ve phia trong.
 *  - 3 cap chu trong 1 khoi: dan nho (sans thuong) / tu khoa RAT TO serif nghieng cam / cum IN HOA dam vua.
 *  - Mau trang + cam, bong mem; tung tu hien theo loi noi (at = giay).
 */
export type HuyWord = { text: string; kind: "lead" | "serif" | "bold" | "small"; color?: "white" | "orange"; at: number; size?: number; br?: boolean; dur?: number };
const ORANGE = "linear-gradient(180deg,#FFB14A 0%,#F28C28 55%,#D9650F 100%)";
const base: Record<HuyWord["kind"], React.CSSProperties> = {
  lead: { fontFamily: "'Montserrat'", fontWeight: 600, fontSize: 48 },
  small: { fontFamily: "'Montserrat'", fontWeight: 500, fontSize: 38 },
  serif: { fontFamily: "'Playfair Display'", fontStyle: "italic", fontWeight: 800, fontSize: 150, lineHeight: 1.12, letterSpacing: "-0.01em" },
  bold: { fontFamily: "'Montserrat'", fontWeight: 800, fontSize: 60, textTransform: "uppercase", letterSpacing: "0.03em" },
};
const Word: React.FC<{ w: HuyWord }> = ({ w }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = interpolate(f / fps, [w.at, w.at + (w.dur ?? 0.22)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const orange = w.color === "orange";
  return (
    <span
      style={{
        ...base[w.kind],
        ...(w.size ? { fontSize: w.size } : {}),
        display: "inline-block",
        marginRight: "0.22em",
        opacity: k,
        translate: `0 ${(1 - k) * (w.dur ? 40 : 24)}px`,
        filter: `blur(${(1 - k) * 6}px) drop-shadow(0 4px 10px rgba(0,0,0,0.45))`,
        ...(orange ? { color: "transparent", backgroundImage: ORANGE, WebkitBackgroundClip: "text", backgroundClip: "text" } : { color: "#FFFFFF" }),
      }}
    >
      {w.text}
    </span>
  );
};
export const HuyBlock: React.FC<{ words: HuyWord[]; x: number; y: number; align: "left" | "right" | "center"; width?: number }> = ({ words, x, y, align, width = 760 }) => {
  const lines: HuyWord[][] = [[]];
  for (const w of words) {
    if (w.br && lines[lines.length - 1].length) lines.push([]);
    lines[lines.length - 1].push(w);
  }
  const left = align === "left" ? x : align === "right" ? x - width : x - width / 2;
  return (
    <div style={{ position: "absolute", left, top: y, width, textAlign: align, lineHeight: 1.18 }}>
      {lines.map((l, i) => (
        <div key={i} style={{ whiteSpace: "nowrap" }}>
          {l.map((w, j) => (
            <Word key={j} w={w} />
          ))}
        </div>
      ))}
    </div>
  );
};
export const HuyTextTest: React.FC<{ words: HuyWord[]; x: number; y: number; align: "left" | "right" | "center"; bg: { video?: string; img?: string; at?: number }; label?: string }> = ({ words, x, y, align, bg, label }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    {bg.video ? (
      <Video src={staticFile(bg.video)} trimBefore={Math.round((bg.at ?? 0) * 30)} muted objectFit="cover" style={{ width: "100%", height: "100%" }} />
    ) : (
      <Img src={staticFile(bg.img!)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    )}
    <HuyBlock words={words} x={x} y={y} align={align} />
    {label ? <div style={{ position: "absolute", bottom: 40, left: 0, right: 0, textAlign: "center", fontFamily: "'Be Vietnam Pro'", fontWeight: 800, fontSize: 44, color: "#FFE14D", textShadow: "0 3px 10px #000" }}>{label}</div> : null}
  </AbsoluteFill>
);
