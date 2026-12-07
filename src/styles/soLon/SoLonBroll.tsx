/**
 * Canh tram (B-roll) cho mau So lon: video/anh phu kin khung (Ken Burns) hoac khung ngang tren nen mo,
 * va 2 canh do hoa tong xanh ngoc: "voucher" (the voucher 30% + dau thang 12), "house" (nha pho 4 tang, tang tret kinh doanh).
 * Moc thoi gian (ms) tuyet doi tren timeline dau ra; giong noi giu nguyen (B-roll luon tat tieng).
 */
import React from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS } from "../../lib/fonts";
import { useFrame30 } from "../../lib/theme";

const SL = { teal: "#19C2B8", tealDeep: "#12A79E", tealLight: "#3FE0D4", ink: "#12313A", grey: "#52666C" };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const PAD: React.CSSProperties = { paddingTop: "0.14em" };

type View = { x: number; y: number; s: number }; // tam nhin (0..1) + do phong
export type SlBroll = {
  startMs: number;
  endMs: number;
  kind: "video" | "image" | "scene";
  src?: string;
  srcStartMs?: number;
  fit?: "cover" | "band"; // band: khung ngang rong 1080 o giua + nen mo cung nguon
  bandY?: number; // tam doc cua khung ngang (px)
  from?: View;
  to?: View;
  scene?: "voucher" | "house";
  cues?: Record<string, number>; // moc ms tuyet doi cho canh do hoa
  caption?: string; // chu nho goc duoi (vd "Hinh anh minh hoa" thay dong disclaimer bi cat)
  note?: string;
};

const Media: React.FC<{ b: SlBroll; style: React.CSSProperties }> = ({ b, style }) => {
  const { fps } = useVideoConfig();
  if (b.kind === "image") return <Img src={staticFile(b.src!)} style={style} />;
  return <OffthreadVideo src={staticFile(b.src!)} muted trimBefore={Math.round(((b.srcStartMs ?? 0) / 1000) * fps)} style={style} />;
};

const Plate: React.FC<{ b: SlBroll; dur30: number }> = ({ b, dur30 }) => {
  const f = useFrame30();
  const t = interpolate(f, [0, dur30], [0, 1], clamp);
  const a = b.from ?? { x: 0.5, y: 0.5, s: 1.04 };
  const z = b.to ?? { x: 0.5, y: 0.5, s: 1.12 };
  const x = a.x + (z.x - a.x) * t, y = a.y + (z.y - a.y) * t, s = a.s + (z.s - a.s) * t;
  const cover: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: `${x * 100}% ${y * 100}%`, transform: `scale(${s})`, transformOrigin: `${x * 100}% ${y * 100}%` };
  const cap = b.caption ? <div style={{ position: "absolute", left: 36, bottom: 26, fontFamily: FONTS.body, fontWeight: 500, fontSize: 24, color: "rgba(255,255,255,.85)", textShadow: "0 1px 4px rgba(0,0,0,.7)" }}>{b.caption}</div> : null;
  if (b.fit !== "band") return <AbsoluteFill><Media b={b} style={cover} />{cap}</AbsoluteFill>;
  const cy = b.bandY ?? 960;
  return (
    <AbsoluteFill>
      <Media b={b} style={{ ...cover, objectPosition: "50% 50%", transform: "scale(1.15)", filter: "blur(38px) brightness(.62) saturate(1.2)" }} />
      <div style={{ position: "absolute", left: 0, width: 1080, top: cy - 304, height: 608, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,.45)" }}>
        <Media b={b} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${s})`, transformOrigin: "50% 50%" }} />
      </div>
    </AbsoluteFill>
  );
};

/** Nen sang tong xanh ngoc cho canh do hoa. */
const LightBg: React.FC = () => {
  const f = useFrame30();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #F3FBFA 0%, #E2F5F2 55%, #FFFFFF 100%)" }}>
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(18,167,158,.16) 2px, transparent 2.5px)", backgroundSize: "44px 44px", backgroundPosition: `0 ${f * 0.6}px` }} />
      {[[90, 1500, 70], [900, 1380, 54], [130, 300, 46], [960, 560, 80]].map(([x, y, s], i) => (
        <u key={i} style={{ position: "absolute", left: x, top: y + Math.sin(f / 18 + i) * 14, width: s, height: s, borderRadius: 14, background: SL.teal, opacity: 0.16 }} />
      ))}
    </AbsoluteFill>
  );
};

const msIn = (f30: number, startMs: number, atMs: number | undefined, len = 10) =>
  atMs === undefined ? 1 : interpolate(f30, [((atMs - startMs) / 1000) * 30, ((atMs - startMs) / 1000) * 30 + len], [0, 1], { ...clamp, easing: easeOut });

/** The voucher 30% bay vao, vet sang quet qua; dau "THANG 12" dong xuong luc noi han. */
const VoucherScene: React.FC<{ b: SlBroll }> = ({ b }) => {
  const f = useFrame30();
  const k = interpolate(f, [0, 16], [0, 1], { ...clamp, easing: easeOut });
  const shine = ((f % 75) / 75) * 1.6 - 0.3;
  const st = msIn(f, b.startMs, b.cues?.stamp, 8);
  return (
    <AbsoluteFill>
      <LightBg />
      <div style={{ position: "absolute", left: 110, top: 430, width: 860, height: 470, borderRadius: 44, overflow: "hidden", background: `linear-gradient(135deg, ${SL.tealLight} 0%, ${SL.teal} 45%, ${SL.tealDeep} 100%)`, boxShadow: "0 40px 90px rgba(18,90,90,.35)", fontFamily: FONTS.body, color: "#fff", translate: `0 ${(1 - k) * 260}px`, rotate: `${(1 - k) * -9 - 2}deg`, opacity: Math.min(1, k * 1.6) }}>
        {/* rang cua ve */}
        <i style={{ position: "absolute", left: 610, top: 0, bottom: 0, borderLeft: "6px dashed rgba(255,255,255,.55)" }} />
        <i style={{ position: "absolute", left: 583, top: -30, width: 60, height: 60, borderRadius: 30, background: "#EAF8F6" }} />
        <i style={{ position: "absolute", left: 583, bottom: -30, width: 60, height: 60, borderRadius: 30, background: "#F6FCFB" }} />
        <div style={{ position: "absolute", left: 56, top: 40, fontWeight: 700, fontSize: 46, letterSpacing: "0.16em", ...PAD }}>VOUCHER</div>
        <div style={{ position: "absolute", left: 46, top: 96, fontWeight: 800, fontSize: 250, lineHeight: 1, letterSpacing: "-0.06em", textShadow: "0 10px 30px rgba(0,60,60,.3)", ...PAD }}>30%</div>
        <div style={{ position: "absolute", left: 56, top: 372, fontWeight: 500, fontSize: 40, opacity: 0.95, ...PAD }}>đặc quyền sở hữu nhà</div>
        <div style={{ position: "absolute", left: 640, top: 0, bottom: 0, width: 200, display: "flex", alignItems: "center", justifyContent: "center", writingMode: "vertical-rl", rotate: "180deg", fontWeight: 800, fontSize: 52, letterSpacing: "0.12em" }}>VINHOMES</div>
        <i style={{ position: "absolute", top: -200, bottom: -200, width: 160, left: `${shine * 100}%`, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.45), rgba(255,255,255,0))", rotate: "18deg" }} />
      </div>
      {b.cues?.stamp !== undefined ? (
        <div style={{ position: "absolute", left: 600, top: 760, padding: "10px 30px 2px", border: `8px solid ${SL.ink}`, borderRadius: 20, color: SL.ink, background: "rgba(255,255,255,.92)", fontFamily: FONTS.body, fontWeight: 800, fontSize: 64, letterSpacing: "0.04em", rotate: "-10deg", scale: 1.8 - 0.8 * st, opacity: st, whiteSpace: "nowrap", ...PAD }}>THÁNG 12</div>
      ) : null}
    </AbsoluteFill>
  );
};

/** Nha pho 4 tang: dung tung tang, tang tret sang den + bien doi cong nang, 3 tang tren phat sang "khong gian song". */
const HouseScene: React.FC<{ b: SlBroll }> = ({ b }) => {
  const f = useFrame30();
  const X = 250, W = 580, G = 1180; // mep trai, rong, mat dat
  const floorH = [250, 180, 180, 180];
  const signs: Array<[string, number | undefined]> = [["CỬA HÀNG", b.cues?.shop], ["VĂN PHÒNG", b.cues?.office], ["CHO THUÊ", b.cues?.rent]];
  let sign = "";
  for (const [t, at] of signs) if (at !== undefined && f >= ((at - b.startMs) / 1000) * 30) sign = t;
  const lit = msIn(f, b.startMs, b.cues?.shopLight, 10);
  const live = msIn(f, b.startMs, b.cues?.live, 12);
  let top = G;
  return (
    <AbsoluteFill>
      <LightBg />
      <div style={{ position: "absolute", left: 120, right: 120, top: G, height: 10, borderRadius: 5, background: SL.ink, opacity: 0.85 }} />
      {floorH.map((h, i) => {
        top -= h;
        const k = interpolate(f, [i * 5, i * 5 + 12], [0, 1], { ...clamp, easing: easeOut });
        const ground = i === 0;
        return (
          <div key={i} style={{ position: "absolute", left: X, top, width: W, height: h - 8, borderRadius: 10, background: ground ? `rgba(255,255,255,${0.9})` : "#FFFFFF", border: `5px solid ${SL.ink}`, boxSizing: "border-box", overflow: "hidden", translate: `0 ${(1 - k) * 120}px`, opacity: k, boxShadow: !ground && live > 0 ? `0 0 ${50 * live}px rgba(25,194,184,${0.55 * live})` : "0 12px 30px rgba(18,49,58,.12)" }}>
            {ground ? (
              <>
                <div style={{ position: "absolute", left: 24, right: 24, top: 70, bottom: 0, background: `linear-gradient(180deg, rgba(63,224,212,${0.25 + 0.55 * lit}), rgba(18,167,158,${0.15 + 0.5 * lit}))`, borderTop: `5px solid ${SL.ink}` }} />
                <div style={{ position: "absolute", left: 0, right: 0, top: 6, height: 58, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTS.body, fontWeight: 800, fontSize: 44, letterSpacing: "0.08em", color: SL.tealDeep, ...PAD }}>{sign}</div>
              </>
            ) : (
              <div style={{ position: "absolute", inset: "26px 30px", display: "flex", gap: 22 }}>
                {[0, 1, 2].map((j) => (
                  <i key={j} style={{ flex: 1, borderRadius: 8, background: `rgba(25,194,184,${0.14 + 0.5 * live})`, border: `4px solid ${SL.ink}` }} />
                ))}
              </div>
            )}
          </div>
        );
      })}
      {/* mai */}
      <div style={{ position: "absolute", left: X - 30, top: top - 46, width: W + 60, height: 46, borderRadius: 12, background: SL.ink, opacity: interpolate(f, [20, 30], [0, 1], clamp) }} />
      {/* nhan tang */}
      {[0, 1, 2, 3].map((i) => {
        const y = G - floorH.slice(0, i + 1).reduce((a, c) => a + c, 0) + floorH[i] / 2 - 30;
        return (
          <div key={i} style={{ position: "absolute", left: X + W + 22, top: y, fontFamily: FONTS.body, fontWeight: 800, fontSize: 42, color: SL.tealDeep, opacity: interpolate(f, [i * 5 + 8, i * 5 + 16], [0, 1], clamp), ...PAD }}>T{i + 1}</div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Lop B-roll: moi canh vao/ra mo nhanh 4 frame@30 (khong cat gat). */
export const BrollLayer: React.FC<{ items: SlBroll[] }> = ({ items }) => {
  const { fps } = useVideoConfig();
  const toF = (ms: number) => Math.round((ms / 1000) * fps);
  return (
    <>
      {items.map((b, i) => {
        const dur = toF(b.endMs) - toF(b.startMs);
        const dur30 = (dur * 30) / fps;
        return (
          <Sequence key={i} from={toF(b.startMs)} durationInFrames={dur} name={`Tram ${i + 1}: ${b.note ?? b.scene ?? b.src}`}>
            <Fade dur30={dur30}>{b.kind === "scene" ? (b.scene === "house" ? <HouseScene b={b} /> : <VoucherScene b={b} />) : <Plate b={b} dur30={dur30} />}</Fade>
          </Sequence>
        );
      })}
    </>
  );
};

const Fade: React.FC<{ dur30: number; children: React.ReactNode }> = ({ dur30, children }) => {
  const f = useFrame30();
  const o = Math.min(interpolate(f, [0, 4], [0, 1], clamp), interpolate(f, [dur30 - 4, dur30], [1, 0], clamp));
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

/** An lop nguoi tach nen khi dang co canh tram (nguoi khong o trong khung). */
export const MatteGate: React.FC<{ items: SlBroll[]; children: React.ReactNode }> = ({ items, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const on = items.some((b) => ms >= b.startMs + 60 && ms < b.endMs - 60);
  return <AbsoluteFill style={{ opacity: on ? 0 : 1 }}>{children}</AbsoluteFill>;
};
