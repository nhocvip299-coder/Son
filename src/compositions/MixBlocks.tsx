import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { HuyBlock, type HuyWord } from "./HuyText";

/**
 * Lop chu PHOI NHIEU KIEU (Happy Home 12/2026):
 *  - "huy": khoi chu quanh dau kieu huyvid.media (dan nho / serif nghieng cam / IN HOA dam)
 *  - "cond": chu dam hep gradient + chu ky trang chong len (kieu lopphovlog)
 * Moi khoi co vao (theo tung tu / truot + nhoe->net) va thoat (mo + nhoe 0.25s).
 */
export type MixBlock =
  | { type: "huy"; startMs: number; endMs: number; words: HuyWord[]; x: number; y: number; align: "left" | "right" | "center"; width?: number; soft?: boolean; why?: string }
  | { type: "cond"; startMs: number; endMs: number; main: string; script: string; y: number; size?: number; grad?: [string, string, string]; glow?: string; scriptAt?: number; mainAt?: number; font?: CondFont; scriptPos?: "below" | "above"; why?: string }
  | { type: "mind"; startMs: number; endMs: number; center: string; nodes: Array<{ text: string; at: number }>; y: number; why?: string };

/** Cap font hoc tu video lopphovlog (ban thay the co dau tieng Viet) */
export type CondFont = "tall" | "bebas" | "wide" | "slant" | "impact";
// [HOC FONT tu video lopphovlog 12/2026] so tung chu mau voi font mien phi co dau tieng Viet (work/happyhome-pho-hien/fm/*.jpg)
const COND_FONTS: Record<CondFont, { family: string; weight: number; italic: boolean; ls: string; k: number; sy?: number }> = {
  tall: { family: "'Big Shoulders Display'", weight: 900, italic: false, ls: "-0.01em", k: 0.42, sy: 1.12 }, // ~ MTD Morganite
  bebas: { family: "'Fjalla One'", weight: 400, italic: false, ls: "0.01em", k: 0.46 }, // ~ UTM Bebas
  impact: { family: "'Oswald'", weight: 700, italic: false, ls: "0", k: 0.48 }, // ~ UTM Impact
  wide: { family: "'Montserrat'", weight: 800, italic: false, ls: "0.06em", k: 0.82 }, // ~ UTM Magnesium
  slant: { family: "'Barlow Condensed'", weight: 900, italic: true, ls: "0", k: 0.5 }, // Barlow Condensed (dung font goc)
};
/** Gradient xanh nhu mau: 2 mep xanh duong dam, giua sang xanh ngoc */
const BLUE = "linear-gradient(100deg, #1747C9 0%, #1E86F2 28%, #2BF0F0 52%, #1E86F2 76%, #1747C9 100%)";

const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Exit: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = f / fps, D = durationInFrames / fps;
  const k = interpolate(t, [D - 0.25, D], [1, 0], { ...C, easing: Easing.in(Easing.quad) });
  return <AbsoluteFill style={{ opacity: k, filter: k < 1 ? `blur(${(1 - k) * 10}px)` : undefined, translate: `0 ${(1 - k) * -20}px` }}>{children}</AbsoluteFill>;
};

const Cond: React.FC<{ b: Extract<MixBlock, { type: "cond" }> }> = ({ b }) => {
  const f = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const t = f / fps;
  const F = COND_FONTS[b.font ?? "tall"];
  const mAt = b.mainAt ?? 0;
  const k = interpolate(t, [mAt, mAt + 0.35], [0, 1], { ...C, easing: Easing.out(Easing.cubic) });
  const sAt = b.scriptAt ?? 0.25;
  const s = interpolate(t, [sAt, sAt + 0.7], [0, 1], { ...C, easing: Easing.inOut(Easing.quad) });
  const size = b.size ?? Math.min(210, (width * 0.9) / Math.max(3, Array.from(b.main).length * F.k));
  const above = b.scriptPos === "above";
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: b.y, textAlign: "center" }}>
      {/* nen toi mem: doc duoc tren canh sang (360, phoi canh) */}
      <div style={{ position: "absolute", left: -40, right: -40, top: -size * 0.6, height: size * 2.6, opacity: Math.max(k, s), background: "radial-gradient(ellipse at center, rgba(4,10,30,0.55) 0%, rgba(4,10,30,0.3) 45%, rgba(4,10,30,0) 72%)" }} />
      <div
        style={{
          fontFamily: F.family, fontWeight: F.weight, fontStyle: F.italic ? "italic" : "normal", letterSpacing: F.ls, fontSize: size, lineHeight: 1.3, paddingTop: size * 0.12, whiteSpace: "nowrap", // du cho dau chong (TẦNG, TRỆT)
          color: "transparent", backgroundImage: BLUE, WebkitBackgroundClip: "text", backgroundClip: "text",
          filter: `drop-shadow(0 0 18px rgba(43,200,255,0.35)) drop-shadow(0 6px 10px rgba(0,0,0,0.5)) blur(${(1 - k) * 8}px)`,
          opacity: k, translate: `0 ${(1 - k) * 50}px`, scale: `${1.1 - 0.1 * k} ${(1.1 - 0.1 * k) * (F.sy ?? 1)}`,
        }}
      >
        {b.main}
      </div>
      <div
        style={{
          position: "absolute", left: above ? "8%" : 0, right: 0, top: above ? -size * 0.55 : size * 1.0, textAlign: above ? "left" : "center",
          fontFamily: "'Ms Madi'", fontSize: Math.max(90, size * 0.62), color: "#fff", whiteSpace: "nowrap", rotate: above ? "-6deg" : "-3deg",
          textShadow: "0 0 10px rgba(255,255,255,0.75), 0 0 24px rgba(255,255,255,0.35), 0 3px 8px rgba(0,0,0,0.6)",
          clipPath: `inset(-40% ${(1 - s) * 100}% -40% -5%)`,
        }}
      >
        {b.script}
      </div>
    </div>
  );
};

/** So do tu duy: o trung tam + nhanh ve dan ra tung o (tien ich) theo loi noi */
const Mind: React.FC<{ b: Extract<MixBlock, { type: "mind" }> }> = ({ b }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const cy = b.y;
  const c = interpolate(t, [0, 0.35], [0, 1], { ...C, easing: Easing.out(Easing.back(1.6)) });
  const n = b.nodes.length;
  const pos = (i: number) => {
    const ang = (-150 + (i * 300) / Math.max(1, n - 1)) * (Math.PI / 180); // quat tron quanh tam
    const rx = 360, ry = 210;
    return [540 + Math.cos(ang + Math.PI / 2) * rx * (i % 2 ? 1 : 0.95), cy + Math.sin(ang + Math.PI / 2) * ry] as const;
  };
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {b.nodes.map((nd, i) => {
          const [x, y] = pos(i);
          const d = interpolate(t, [nd.at - 0.15, nd.at + 0.25], [0, 1], { ...C, easing: Easing.out(Easing.cubic) });
          return <line key={i} x1={540} y1={cy} x2={540 + (x - 540) * d} y2={cy + (y - cy) * d} stroke="rgba(255,255,255,0.85)" strokeWidth={4} strokeDasharray="10 8" style={{ filter: "drop-shadow(0 0 6px rgba(43,200,255,0.8))" }} />;
        })}
      </svg>
      {b.nodes.map((nd, i) => {
        const [x, y] = pos(i);
        const p = interpolate(t, [nd.at + 0.1, nd.at + 0.4], [0, 1], { ...C, easing: Easing.out(Easing.back(1.8)) });
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", scale: String(p), opacity: Math.min(1, p * 1.5), padding: "14px 26px", borderRadius: 22, background: "rgba(12,28,48,0.62)", border: "2px solid rgba(120,220,255,0.75)", boxShadow: "0 0 18px rgba(43,200,255,0.45), 0 8px 18px rgba(0,0,0,0.4)", backdropFilter: "blur(6px)", fontFamily: "'Phudu'", fontWeight: 800, fontSize: 44, color: "#fff", whiteSpace: "nowrap" }}>
            {nd.text}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 540, top: cy, translate: "-50% -50%", scale: String(c), padding: "18px 34px", borderRadius: 999, backgroundImage: BLUE, boxShadow: "0 0 30px rgba(43,200,255,0.7), 0 10px 22px rgba(0,0,0,0.45)", fontFamily: "'Phudu'", fontWeight: 900, fontSize: 52, color: "#fff", whiteSpace: "nowrap", textShadow: "0 2px 6px rgba(0,0,0,0.45)" }}>
        {b.center}
      </div>
    </AbsoluteFill>
  );
};

export const MixLayer: React.FC<{ blocks: MixBlock[] }> = ({ blocks }) => {
  const { fps } = useVideoConfig();
  const toF = (ms: number) => Math.round((ms / 1000) * fps);
  return (
    <>
      {blocks.map((b, i) => (
        <Sequence key={i} from={toF(b.startMs)} durationInFrames={Math.max(1, toF(b.endMs) - toF(b.startMs))} name={`${b.type}: ${b.type === "cond" ? b.main : b.type === "mind" ? b.center : b.words.map((w) => w.text).join(" ")}`}>
          <Exit>
            {b.type === "huy" ? (
              <>
                {/* nen toi mem sau khoi chu: doc duoc tren nen ruoi (bien hieu, cay) */}
                <div style={{ position: "absolute", left: b.align === "left" ? b.x - 80 : b.align === "right" ? b.x - 840 : b.x - 460, top: b.y - 90, width: 920, height: 560, background: "radial-gradient(ellipse at center, rgba(0,0,0,0.32) 0%, rgba(0,0,0,0.16) 45%, rgba(0,0,0,0) 72%)" }} />
                <HuyBlock words={b.words} x={b.x} y={b.y} align={b.align} width={b.width} />
              </>
            ) : b.type === "mind" ? (
              <Mind b={b} />
            ) : (
              <Cond b={b} />
            )}
          </Exit>
        </Sequence>
      ))}
    </>
  );
};
