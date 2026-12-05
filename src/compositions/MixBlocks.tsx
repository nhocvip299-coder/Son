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
  | { type: "hook"; startMs: number; endMs: number; y: number; lines: Array<{ text: string; at: number; size: number; style: "small" | "big" | "mid" }>; why?: string }
  | { type: "mind"; startMs: number; endMs: number; center: string; brand?: string; nodes: Array<{ text: string; at: number }>; y: number; why?: string };

/** Cap font hoc tu video lopphovlog (ban thay the co dau tieng Viet) */
export type CondFont = "tall" | "bebas" | "wide" | "slant" | "impact";
// [HOC FONT tu video lopphovlog 12/2026] so tung chu mau voi font mien phi co dau tieng Viet (work/happyhome-pho-hien/fm/*.jpg)
// [12/2026] Cap font BDS cao cap (Phu Films goi y): Montserrat + Playfair Display Italic. Cac "kieu" chi khac do dam/gian chu.
const COND_FONTS: Record<CondFont, { family: string; weight: number; italic: boolean; ls: string; k: number; sy?: number }> = {
  tall: { family: "'Montserrat'", weight: 800, italic: false, ls: "0.02em", k: 0.74 },
  bebas: { family: "'Montserrat'", weight: 700, italic: false, ls: "0.04em", k: 0.76 },
  impact: { family: "'Montserrat'", weight: 800, italic: false, ls: "0.01em", k: 0.74 },
  wide: { family: "'Montserrat'", weight: 800, italic: false, ls: "0.12em", k: 0.88 },
  slant: { family: "'Montserrat'", weight: 800, italic: false, ls: "0.02em", k: 0.74 },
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
          position: "absolute", left: above ? "8%" : 0, right: 0, top: above ? -size * 0.42 : size * 1.08, textAlign: above ? "left" : "center",
          fontFamily: "'Playfair Display'", fontStyle: "italic", fontWeight: 700, fontSize: Math.max(64, size * 0.46), color: "#fff", whiteSpace: "nowrap", rotate: "0deg",
          textShadow: "0 0 10px rgba(255,255,255,0.75), 0 0 24px rgba(255,255,255,0.35), 0 3px 8px rgba(0,0,0,0.6)",
          clipPath: `inset(-40% ${(1 - s) * 100}% -40% -5%)`,
        }}
      >
        {b.script}
      </div>
    </div>
  );
};

/** So do tu duy SANG: nen lam mo toan khung + o kinh vien vang manh, duong noi vang ve dan */
const GOLD = "#D9B66A";
const Mind: React.FC<{ b: Extract<MixBlock, { type: "mind" }> }> = ({ b }) => {
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = f / fps, D = durationInFrames / fps;
  const bg = interpolate(t, [0, 0.4, D - 0.3, D], [0, 1, 1, 0], C);
  const cy = 960;
  const c = interpolate(t, [0.15, 0.55], [0, 1], { ...C, easing: Easing.out(Easing.cubic) });
  const n = b.nodes.length;
  const pos = (i: number) => {
    const ang = (-90 + (i * 360) / n) * (Math.PI / 180);
    return [540 + Math.cos(ang) * 330, cy + Math.sin(ang) * 380] as const;
  };
  return (
    <AbsoluteFill>
      {/* nen mo: lam mo toan bo video phia sau + lop toi am */}
      <AbsoluteFill style={{ opacity: bg, backdropFilter: `blur(${bg * 22}px) saturate(0.8)`, WebkitBackdropFilter: `blur(${bg * 22}px)`, background: "radial-gradient(ellipse at center, rgba(14,18,26,0.45) 0%, rgba(8,10,16,0.72) 75%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: bg }}>
        <circle cx={540} cy={cy} r={260 + c * 30} fill="none" stroke="rgba(217,182,106,0.18)" strokeWidth={1.5} />
        {b.nodes.map((nd, i) => {
          const [x, y] = pos(i);
          const d = interpolate(t, [nd.at - 0.2, nd.at + 0.3], [0, 1], { ...C, easing: Easing.inOut(Easing.cubic) });
          return <line key={i} x1={540} y1={cy} x2={540 + (x - 540) * d} y2={cy + (y - cy) * d} stroke={GOLD} strokeWidth={2.5} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 6px rgba(217,182,106,0.7))" }} />;
        })}
      </svg>
      {b.nodes.map((nd, i) => {
        const [x, y] = pos(i);
        const p = interpolate(t, [nd.at + 0.15, nd.at + 0.55], [0, 1], { ...C, easing: Easing.out(Easing.cubic) });
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, translate: `-50% calc(-50% + ${(1 - p) * 24}px)`, opacity: p, filter: `blur(${(1 - p) * 6}px)`, padding: "18px 30px", borderRadius: 18, background: "rgba(255,255,255,0.08)", border: `1.5px solid rgba(217,182,106,0.8)`, boxShadow: "0 10px 30px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.15)", backdropFilter: "blur(8px)", textAlign: "center", whiteSpace: "nowrap" }}>
            <div style={{ fontFamily: "'Playfair Display'", fontStyle: "italic", fontWeight: 700, fontSize: 30, color: GOLD, lineHeight: 1 }}>{String(i + 1).padStart(2, "0")}</div>
            <div style={{ fontFamily: "'Montserrat'", fontWeight: 600, fontSize: 44, color: "#F5F1E8", marginTop: 6 }}>{nd.text}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 540, top: cy, translate: "-50% -50%", opacity: c, scale: String(0.9 + 0.1 * c), width: 360, height: 360, borderRadius: "50%", border: `2px solid ${GOLD}`, background: "radial-gradient(circle, rgba(217,182,106,0.22) 0%, rgba(20,24,32,0.75) 70%)", boxShadow: "0 0 40px rgba(217,182,106,0.35)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        <div style={{ fontFamily: "'Montserrat'", fontWeight: 500, fontSize: 28, letterSpacing: 6, color: "rgba(245,241,232,0.8)" }}>{b.brand ?? "HAPPY HOME"}</div>
        <div style={{ fontFamily: "'Playfair Display'", fontStyle: "italic", fontWeight: 800, fontSize: 66, color: GOLD, lineHeight: 1.1, padding: "0 20px" }}>{b.center}</div>
      </div>
    </AbsoluteFill>
  );
};

/** HOOK mo dau: tung dong DAP vao (phong to -> dung, loe trang, rung khung), dong chinh rat to gradient vang-cam phat sang */
const Hook: React.FC<{ b: Extract<MixBlock, { type: "hook" }> }> = ({ b }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const slam = (at: number) => interpolate(t, [at, at + 0.16], [0, 1], { ...C, easing: Easing.out(Easing.back(2.2)) });
  const big = b.lines.find((l) => l.style === "big");
  const since = big ? t - big.at : -1;
  const shake = since > 0 && since < 0.35 ? Math.sin(since * 90) * 14 * (1 - since / 0.35) : 0;
  const flash = since > 0 && since < 0.25 ? 0.55 * (1 - since / 0.25) : 0;
  return (
    <AbsoluteFill style={{ translate: `${shake}px ${shake * 0.5}px` }}>
      <AbsoluteFill style={{ background: "#fff", opacity: flash, mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: b.y - 140, height: 640, background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.45) 30%, rgba(0,0,0,0.45) 75%, rgba(0,0,0,0) 100%)", opacity: interpolate(t, [0, 0.3], [0, 1], C) }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: b.y, textAlign: "center" }}>
        {b.lines.map((l, i) => {
          const k = slam(l.at);
          const st: React.CSSProperties =
            l.style === "big"
              ? { fontFamily: "'Montserrat'", fontWeight: 900, letterSpacing: "-0.01em", color: "transparent", backgroundImage: "linear-gradient(180deg,#FFF3C4 0%,#FFC93C 45%,#FF7A1A 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", filter: "drop-shadow(0 0 2px rgba(0,0,0,0.9)) drop-shadow(0 0 26px rgba(255,140,30,0.75)) drop-shadow(0 8px 10px rgba(0,0,0,0.6))", lineHeight: 1.15, paddingTop: l.size * 0.1 }
              : l.style === "mid"
                ? { fontFamily: "'Montserrat'", fontWeight: 800, color: "#fff", textShadow: "0 0 3px #000, 0 4px 14px rgba(0,0,0,0.7)", letterSpacing: "0.04em", lineHeight: 1.2 }
                : { fontFamily: "'Playfair Display'", fontStyle: "italic", fontWeight: 700, color: "#fff", textShadow: "0 0 3px #000, 0 4px 14px rgba(0,0,0,0.7)", lineHeight: 1.2 };
          return (
            <div key={i} style={{ ...st, fontSize: l.size, whiteSpace: "nowrap", opacity: Math.min(1, k * 1.5), scale: String(interpolate(k, [0, 1], [l.style === "big" ? 2.4 : 1.6, 1])), filter: `${st.filter ?? ""} blur(${(1 - Math.min(1, k)) * 10}px)` }}>
              {l.text}
            </div>
          );
        })}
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
        <Sequence key={i} from={toF(b.startMs)} durationInFrames={Math.max(1, toF(b.endMs) - toF(b.startMs))} name={`${b.type}: ${b.type === "cond" ? b.main : b.type === "mind" ? b.center : b.type === "hook" ? b.lines.map((l) => l.text).join(" ") : b.words.map((w) => w.text).join(" ")}`}>
          <Exit>
            {b.type === "huy" ? (
              <>
                {/* nen toi mem sau khoi chu: doc duoc tren nen ruoi (bien hieu, cay) */}
                <div style={{ position: "absolute", left: b.align === "left" ? b.x - 80 : b.align === "right" ? b.x - 840 : b.x - 460, top: b.y - 90, width: 920, height: 560, background: "radial-gradient(ellipse at center, rgba(0,0,0,0.32) 0%, rgba(0,0,0,0.16) 45%, rgba(0,0,0,0) 72%)" }} />
                <HuyBlock words={b.words} x={b.x} y={b.y} align={b.align} width={b.width} />
              </>
            ) : b.type === "hook" ? (
              <Hook b={b} />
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
