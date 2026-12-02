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
  | { type: "cond"; startMs: number; endMs: number; main: string; script: string; y: number; size?: number; grad?: [string, string, string]; glow?: string; scriptAt?: number; mainAt?: number; why?: string };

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
  const grad = b.grad ?? ["#FFF6D0", "#F2C14E", "#B8860B"];
  const glow = b.glow ?? "rgba(242,193,78,0.6)";
  const mAt = b.mainAt ?? 0;
  const k = interpolate(t, [mAt, mAt + 0.3], [0, 1], { ...C, easing: Easing.out(Easing.cubic) });
  const sAt = b.scriptAt ?? 0.25;
  const s = interpolate(t, [sAt, sAt + 0.6], [0, 1], { ...C, easing: Easing.inOut(Easing.quad) });
  const size = b.size ?? Math.min(190, (width * 0.9) / Math.max(4, Array.from(b.main).length * 0.5));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: b.y, textAlign: "center" }}>
      <div
        style={{
          fontFamily: "'Barlow Condensed'", fontWeight: 900, fontStyle: "italic", fontSize: size, lineHeight: 1.3, paddingTop: size * 0.12, whiteSpace: "nowrap", // [SUA] du cho dau chong (TẦNG, TRỆT) - background-clip khong cat dau
          color: "transparent", backgroundImage: `linear-gradient(180deg, ${grad[0]} 0%, ${grad[1]} 55%, ${grad[2]} 100%)`, WebkitBackgroundClip: "text", backgroundClip: "text",
          filter: `drop-shadow(0 0 1.5px rgba(0,0,0,0.9)) drop-shadow(0 0 16px ${glow}) drop-shadow(0 6px 8px rgba(0,0,0,0.55)) blur(${(1 - k) * 8}px)`,
          opacity: k, translate: `0 ${(1 - k) * 60}px`, scale: String(1.15 - 0.15 * k),
        }}
      >
        {b.main}
      </div>
      <div
        style={{
          position: "absolute", left: 0, right: 0, top: size * 1.0, fontFamily: "'Great Vibes'", fontSize: Math.max(84, size * 0.62), color: "#fff", whiteSpace: "nowrap", rotate: "-4deg",
          textShadow: "0 0 2px rgba(0,0,0,0.9), 0 0 14px rgba(255,255,255,0.55), 0 4px 10px rgba(0,0,0,0.6)",
          clipPath: `inset(-30% ${(1 - s) * 100}% -30% -5%)`,
        }}
      >
        {b.script}
      </div>
    </div>
  );
};

export const MixLayer: React.FC<{ blocks: MixBlock[] }> = ({ blocks }) => {
  const { fps } = useVideoConfig();
  const toF = (ms: number) => Math.round((ms / 1000) * fps);
  return (
    <>
      {blocks.map((b, i) => (
        <Sequence key={i} from={toF(b.startMs)} durationInFrames={Math.max(1, toF(b.endMs) - toF(b.startMs))} name={`${b.type}: ${b.type === "cond" ? b.main : b.words.map((w) => w.text).join(" ")}`}>
          <Exit>
            {b.type === "huy" ? (
              <>
                {/* nen toi mem sau khoi chu: doc duoc tren nen ruoi (bien hieu, cay) */}
                <div style={{ position: "absolute", left: b.align === "left" ? b.x - 80 : b.align === "right" ? b.x - 840 : b.x - 460, top: b.y - 90, width: 920, height: 560, background: "radial-gradient(ellipse at center, rgba(0,0,0,0.32) 0%, rgba(0,0,0,0.16) 45%, rgba(0,0,0,0) 72%)" }} />
                <HuyBlock words={b.words} x={b.x} y={b.y} align={b.align} width={b.width} />
              </>
            ) : (
              <Cond b={b} />
            )}
          </Exit>
        </Sequence>
      ))}
    </>
  );
};
