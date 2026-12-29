/**
 * Mau "Pho Ngo Vang Dem" — tu viet lai bang Remotion, hoc tu video xem truoc cong khai + mo ta cua mau
 * `pho-ngo-vang-dem` (AutoSocial). Khong dung file tra phi cua mau.
 *  - tieude: dong viet tay vang + dong co chan trang IN HOA phia tren dau
 *  - pd:     phu de 2 tang: viet tay trang nho + co chan lon, tu khoa vang, hien tung tu theo loi
 *  - the:    the cam danh so, xep chong dan theo loi
 *  - so:     con so vang noi khoi + dong viet tay
 *  - huyhieu: huy hieu tron nau vien vang
 *  - thanh:  thanh go toi vien vang
 *  - nut:    nut vang bo tron
 *  - dai:    ba dai nau – cam – vang quet ngang (che cho doi khung hinh)
 * Moi moc thoi gian la ms tuyet doi tren timeline; chuyen dong tinh theo ms -> muot o 60 fps.
 */
import React from "react";
import { AbsoluteFill, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS } from "../../lib/fonts";
import type { SfxCue, SfxName } from "../../lib/theme";
import { SfxTrack } from "../../compositions/shared";
import { WordByWord, type WbwWord } from "../textPresets/capcut/WordByWord";

export const PN = { gold: "#F5B93A", goldLight: "#FFD978", goldDeep: "#A8690F", orange: "#E8641B", orangeDeep: "#B9440B", wood: "#2A1608" };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out3 = Easing.bezier(0.16, 1, 0.3, 1);
const back = Easing.bezier(0.34, 1.56, 0.64, 1);
const SCRIPT = `${FONTS.script}, cursive`;
const SERIF = `${FONTS.serif}, serif`;
const BODY = `${FONTS.body}, sans-serif`;

export type PnWord = { t: string; at: number; v?: boolean };
type Base = { startMs: number; endMs: number };
export type PnCue = Base &
  (
    | { type: "tieude"; small: string; big: string; at: number; y?: number }
    | { type: "pd"; small: PnWord[]; big: PnWord[]; y?: number }
    | { type: "the"; rows: Array<{ t: string; hand?: string; at: number }>; x?: number; y?: number }
    | { type: "so"; num: string; label: string; at: number; x: number; y: number; size?: number }
    | { type: "huyhieu"; big: string; small: string; at: number; x: number; y: number }
    | { type: "thanh"; gold: string; text: string; at: number; y?: number }
    | { type: "nut"; text: string; at: number; y?: number }
    | { type: "dai"; at: number }
  );
/** Khung hinh: phong tu `from` toi `to` quanh diem (ox, oy) tinh theo %. */
export type PnShot = { startMs: number; endMs: number; from: number; to: number; ox: number; oy: number };
export type PhoNgoPlan = {
  source: string;
  fps: number;
  durationMs: number;
  shots: PnShot[];
  cues: PnCue[];
  words?: WbwWord[];
  wordsY?: number;
  accentRe?: string;
  sfxVolume?: number;
  /** "c" = UI cong nghe (mac dinh), "d" = game/reward (scripts/style/sfx_kit_game.py, theo mau TikTok nguoi dung gui). */
  sfxKit?: "c" | "d";
  /** Tieng dat tay them (chi bo "d"), vd "blast" luc phong can. */
  extraSfx?: Array<{ ms: number; n: string; vol: number }>;
  /** Giong goc qua to -> ha truoc khi tron (master se dua ve -14 LUFS). */
  voiceVolume?: number;
};

/** Thoi gian (ms) tuyet doi, cong them moc bat dau cua Sequence. */
const Start = React.createContext(0);
const useMs = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return React.useContext(Start) + (f / fps) * 1000;
};
const useIn = (at: number, len = 280, ease = out3) => interpolate(useMs(), [at, at + len], [0, 1], { ...clamp, easing: ease });
/** Vet sang luot qua chu/khoi. */
const useShine = (at: number, len = 850) => interpolate(useMs(), [at, at + len], [-30, 130], { ...clamp, easing: Easing.inOut(Easing.quad) });
const shineBg = (p: number, a = 0.9) => `linear-gradient(105deg, transparent ${p - 14}%, rgba(255,255,255,${a}) ${p}%, transparent ${p + 14}%)`;
const clipText: React.CSSProperties = { WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" };
const DARK = "0 3px 3px rgba(20,8,0,.75), 0 6px 22px rgba(20,8,0,.7)";

const Soft: React.FC<{ endMs: number; children: React.ReactNode }> = ({ endMs, children }) => {
  const x = interpolate(useMs(), [endMs - 260, endMs], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return <AbsoluteFill style={{ opacity: 1 - x, translate: `0 ${-x * 22}px`, filter: x > 0.02 ? `blur(${x * 9}px)` : undefined }}>{children}</AbsoluteFill>;
};

const TieuDe: React.FC<{ c: Extract<PnCue, { type: "tieude" }> }> = ({ c }) => {
  const a = useIn(c.startMs, 620, Easing.inOut(Easing.cubic));
  const k = useIn(c.at, 380, back);
  const p = useShine(c.at + 260);
  const size = Math.min(124, 960 / (c.big.length * 0.68));
  return (
    <AbsoluteFill style={{ top: c.y ?? 170, height: 420, textAlign: "center", whiteSpace: "nowrap" }}>
      <div style={{ fontFamily: SCRIPT, fontWeight: 700, fontSize: 80, lineHeight: 1.35, color: PN.gold, textShadow: `${DARK}, 0 0 26px rgba(245,185,58,.45)`, clipPath: `inset(-20% ${(1 - a) * 100}% -20% 0)` }}>{c.small}</div>
      <div style={{ position: "relative", display: "block", fontFamily: SERIF, fontWeight: 900, fontSize: size, lineHeight: 1.3, color: "#fff", textShadow: DARK, opacity: Math.min(1, k * 1.5), scale: 0.8 + 0.2 * k, rotate: `${(1 - k) * -3}deg` }}>
        {c.big}
        <span style={{ position: "absolute", inset: 0, textShadow: "none", backgroundImage: shineBg(p, 1).replace(/255,255,255/, "255,214,110"), ...clipText }}>{c.big}</span>
      </div>
    </AbsoluteFill>
  );
};

const Word: React.FC<{ w: PnWord; i: number }> = ({ w, i }) => {
  const k = useIn(w.at, 240);
  const p = useShine(w.at + 160, 700);
  const t = (i ? " " : "") + w.t;
  return (
    <span style={{ position: "relative", display: "inline-block", whiteSpace: "pre", opacity: k, filter: k < 1 ? `blur(${(1 - k) * 8}px)` : undefined, translate: `0 ${(1 - k) * 22}px`, ...(w.v ? { color: PN.gold, textShadow: `${DARK}, 0 0 28px rgba(245,185,58,.55)` } : null) }}>
      {t}
      {w.v ? <span style={{ position: "absolute", inset: 0, textShadow: "none", backgroundImage: shineBg(p), ...clipText }}>{t}</span> : null}
    </span>
  );
};
const len = (ws: PnWord[]) => ws.reduce((a, w) => a + w.t.length + 1, 0);
const Pd: React.FC<{ c: Extract<PnCue, { type: "pd" }> }> = ({ c }) => {
  const bg = useIn(c.startMs, 260);
  const y = c.y ?? 1265;
  return (
    <>
      <div style={{ position: "absolute", left: 0, width: 1080, top: y - 130, height: 480, background: "radial-gradient(50% 50% at 50% 50%,rgba(30,14,3,.74) 0%,rgba(30,14,3,.44) 48%,rgba(30,14,3,0) 100%)", opacity: bg }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", whiteSpace: "nowrap", color: "#fff", textShadow: DARK }}>
        <div style={{ fontFamily: SCRIPT, fontWeight: 700, fontSize: Math.min(62, 960 / (len(c.small) * 0.42)), lineHeight: 1.35 }}>{c.small.map((w, i) => <Word key={i} w={w} i={i} />)}</div>
        <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: Math.min(112, 970 / (len(c.big) * 0.53)), lineHeight: 1.3, fontFeatureSettings: '"lnum"' }}>{c.big.map((w, i) => <Word key={i} w={w} i={i} />)}</div>
      </div>
    </>
  );
};

const Row: React.FC<{ r: { t: string; hand?: string; at: number }; n: number }> = ({ r, n }) => {
  const k = useIn(r.at, 420, back);
  const p = useShine(r.at + 300);
  return (
    <div style={{ position: "relative", overflow: "hidden", display: "flex", alignItems: "center", gap: 20, width: "max-content", height: 92, padding: "0 34px 0 18px", borderRadius: 14, marginBottom: 16, background: `linear-gradient(180deg,#F98238 0%,${PN.orange} 45%,#D9530F 100%)`, boxShadow: `0 7px 0 ${PN.orangeDeep}, 0 18px 34px rgba(20,8,0,.55), inset 0 2px 0 rgba(255,255,255,.35)`, opacity: Math.min(1, k * 1.6), translate: `${(1 - k) * -160}px 0`, color: "#fff", whiteSpace: "nowrap" }}>
      <span style={{ width: 56, height: 56, borderRadius: "50%", background: PN.wood, color: PN.gold, fontFamily: SERIF, fontWeight: 900, fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center", fontFeatureSettings: '"lnum"' }}>{n}</span>
      <b style={{ fontFamily: BODY, fontWeight: 800, fontSize: 48, textShadow: "0 2px 4px rgba(90,30,0,.5)" }}>{r.t}</b>
      {r.hand ? <span style={{ fontFamily: SCRIPT, fontWeight: 700, fontSize: 54, color: "#FFE7A8", paddingRight: 6 }}>{r.hand}</span> : null}
      <span style={{ position: "absolute", inset: 0, background: shineBg(p, 0.55) }} />
    </div>
  );
};

const So: React.FC<{ c: Extract<PnCue, { type: "so" }> }> = ({ c }) => {
  const k = useIn(c.at, 460, back);
  const l = useIn(c.at + 220, 380);
  const p = useShine(c.at + 300);
  const size = c.size ?? 210;
  const depth = Array.from({ length: 9 }, (_x, i) => `0 ${i + 1}px 0 ${PN.goldDeep}`).join(",");
  const bob = Math.sin((useMs() - c.at) / 420) * 5 * l;
  const num: React.CSSProperties = { fontFamily: SERIF, fontWeight: 900, fontSize: size, lineHeight: 1.12, fontFeatureSettings: '"lnum"' };
  return (
    <div style={{ position: "absolute", left: c.x - 300, width: 600, top: c.y + bob, textAlign: "center", whiteSpace: "nowrap" }}>
      <div style={{ position: "relative", ...num, color: PN.gold, textShadow: `${depth}, 0 20px 30px rgba(20,8,0,.6), 0 0 50px rgba(245,185,58,.5)`, opacity: Math.min(1, k * 1.6), scale: 0.4 + 0.6 * k }}>
        {c.num}
        <span style={{ position: "absolute", inset: 0, textShadow: "none", backgroundImage: `${shineBg(p, 1)}, linear-gradient(180deg,#FFE9A6 12%,${PN.gold} 55%,#E79A1C 95%)`, ...clipText }}>{c.num}</span>
      </div>
      <div style={{ fontFamily: SCRIPT, fontWeight: 700, fontSize: 64, lineHeight: 1.3, color: "#fff", textShadow: DARK, opacity: l, translate: `0 ${(1 - l) * 20}px` }}>{c.label}</div>
    </div>
  );
};

const HuyHieu: React.FC<{ c: Extract<PnCue, { type: "huyhieu" }> }> = ({ c }) => {
  const k = useIn(c.at, 480, back);
  const p = useShine(c.at + 320);
  const spin = (useMs() - c.at) / 90;
  const D = 280;
  return (
    <div style={{ position: "absolute", left: c.x - D / 2, top: c.y - D / 2, width: D, height: D, scale: 0.3 + 0.7 * k, rotate: `${-9 + (1 - k) * -60}deg`, opacity: Math.min(1, k * 1.8), filter: "drop-shadow(0 14px 26px rgba(20,8,0,.6)) drop-shadow(0 0 22px rgba(245,185,58,.4))" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `radial-gradient(circle at 40% 30%,#5A3315,${PN.wood} 72%)`, border: `7px solid ${PN.gold}`, boxSizing: "border-box" }} />
      <svg viewBox="0 0 280 280" style={{ position: "absolute", inset: 0, rotate: `${spin}deg` }}>
        <circle cx={140} cy={140} r={119} fill="none" stroke={PN.gold} strokeWidth={3} strokeDasharray="9 7" />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: SERIF, fontWeight: 900, color: PN.gold, lineHeight: 1.25, whiteSpace: "nowrap" }}>
        <span style={{ fontSize: 39 }}>{c.big}</span>
        <span style={{ fontFamily: SCRIPT, fontWeight: 700, fontSize: 52, color: "#fff" }}>{c.small}</span>
      </div>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: shineBg(p, 0.5) }} />
    </div>
  );
};

const Thanh: React.FC<{ c: Extract<PnCue, { type: "thanh" }> }> = ({ c }) => {
  const k = useIn(c.at, 460);
  const p = useShine(c.at + 320);
  const pulse = 0.65 + 0.35 * Math.sin((useMs() - c.at) / 160);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: c.y ?? 1530, display: "flex", justifyContent: "center" }}>
      <div style={{ position: "relative", overflow: "hidden", display: "flex", alignItems: "center", gap: 20, height: 100, padding: "0 36px", borderRadius: 12, border: `4px solid ${PN.gold}`, background: "linear-gradient(180deg,#4A2810,#2A1608 60%,#1C0E04)", boxShadow: "0 16px 34px rgba(20,8,0,.6), 0 0 24px rgba(245,185,58,.3)", whiteSpace: "nowrap", clipPath: k < 1 ? `inset(0 ${(1 - k) * 50}% 0 ${(1 - k) * 50}%)` : undefined, opacity: Math.min(1, k * 2) }}>
        <span style={{ width: 18, height: 18, borderRadius: "50%", background: PN.orange, boxShadow: `0 0 ${22 * pulse}px ${PN.orange}`, scale: 0.8 + 0.3 * pulse }} />
        <b style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 54, color: PN.gold }}>{c.gold}</b>
        <span style={{ fontFamily: BODY, fontWeight: 700, fontSize: 40, color: "#fff" }}>{c.text}</span>
        <span style={{ position: "absolute", inset: 0, background: shineBg(p, 0.35) }} />
      </div>
    </div>
  );
};

const Nut: React.FC<{ c: Extract<PnCue, { type: "nut" }> }> = ({ c }) => {
  const k = useIn(c.at, 460, back);
  const t = useMs() - c.at;
  const p = interpolate(((t - 300) % 1500) / 850, [0, 1], [-30, 130], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: c.y ?? 1530, display: "flex", justifyContent: "center" }}>
      <div style={{ position: "relative", overflow: "hidden", padding: "0 58px", height: 116, lineHeight: "112px", borderRadius: 60, fontFamily: BODY, fontWeight: 800, fontSize: 56, color: PN.wood, whiteSpace: "nowrap", background: `linear-gradient(180deg,#FFE08A,${PN.gold} 60%,#EDA51F)`, boxShadow: "0 8px 0 #A8690F, 0 22px 40px rgba(20,8,0,.55), 0 0 40px rgba(245,185,58,.45), inset 0 3px 0 rgba(255,255,255,.6)", opacity: Math.min(1, k * 1.7), scale: (0.6 + 0.4 * k) * (1 + 0.025 * k * Math.sin(t / 210)) }}>
        {c.text}
        <span style={{ position: "absolute", inset: 0, background: shineBg(t > 300 ? p : -30, 0.75) }} />
      </div>
    </div>
  );
};

/** Ba dai quet trai -> phai; tai `at` dai nau phu kin khung (doi khung hinh ngay luc do). */
export const DAI_MS = 300;
const Dai: React.FC<{ c: Extract<PnCue, { type: "dai" }> }> = ({ c }) => {
  const ms = useMs();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {[PN.gold, PN.orange, PN.wood].map((col, i) => {
        // vang vao truoc – ra sau, nau vao sau – ra truoc; toc do gan deu nen chi kin khung vai khung hinh
        const lag = (2 - i) * 45;
        const e = interpolate(ms, [c.at - DAI_MS - lag, c.at - lag], [-140, 0], { ...clamp, easing: Easing.bezier(0.3, 0.1, 0.7, 0.8) });
        const o = interpolate(ms, [c.at + lag, c.at + DAI_MS + lag], [0, 140], { ...clamp, easing: Easing.bezier(0.3, 0.2, 0.7, 0.9) });
        return <div key={col} style={{ position: "absolute", left: "-12%", width: "124%", top: 0, bottom: 0, translate: `${e + o}% 0`, transform: "skewX(-9deg)", background: `linear-gradient(90deg, rgba(0,0,0,.25), transparent 12% 88%, rgba(255,255,255,.18)), ${col}` }} />;
      })}
    </AbsoluteFill>
  );
};

const Body: React.FC<{ c: PnCue }> = ({ c }) => {
  switch (c.type) {
    case "tieude": return <TieuDe c={c} />;
    case "pd": return <Pd c={c} />;
    case "the": return <div style={{ position: "absolute", left: c.x ?? 60, top: c.y ?? 1320 }}>{c.rows.map((r, i) => <Row key={i} r={r} n={i + 1} />)}</div>;
    case "so": return <So c={c} />;
    case "huyhieu": return <HuyHieu c={c} />;
    case "thanh": return <Thanh c={c} />;
    case "nut": return <Nut c={c} />;
    case "dai": return <Dai c={c} />;
  }
};

// Bo SFX "C" (nguoi dung da chon o mau Vang dem). pre = da am truoc diem cham cua file am.
type Ev = { ms: number; n: string; vol: number; pre?: number; strong?: boolean };
const events = (cues: PnCue[]): Ev[] => {
  const ev: Ev[] = [];
  let key = 0;
  for (const c of cues) {
    if (c.type === "tieude") ev.push({ ms: c.at, n: "word", vol: 1, strong: true }, { ms: c.at, n: "key3", vol: 1, strong: true });
    else if (c.type === "dai") ev.push({ ms: c.at, n: "card", vol: 0.6, pre: 400, strong: true });
    else if (c.type === "so") ev.push({ ms: c.at, n: "ring", vol: 1, strong: true }, { ms: c.at, n: "node3", vol: 0.6, pre: 400, strong: true });
    else if (c.type === "huyhieu") ev.push({ ms: c.at, n: "node1", vol: 0.6, pre: 400, strong: true });
    else if (c.type === "the") c.rows.forEach((r, i) => ev.push({ ms: r.at, n: `row${Math.min(4, i + 1)}`, vol: 1, strong: true }, { ms: r.at, n: `key${i % 3 + 1}`, vol: 1, strong: true }, { ms: r.at, n: "node1", vol: 0.45, pre: 400, strong: true }));
    else if (c.type === "thanh") ev.push({ ms: c.at, n: "node2", vol: 0.55, pre: 400, strong: true });
    else if (c.type === "nut") ev.push({ ms: c.at, n: "node3", vol: 0.6, pre: 400, strong: true });
    else ev.push({ ms: (c.big.find((w) => w.v) ?? c.big[0]).at, n: `key${(key++ % 3) + 1}`, vol: 0.9 });
  }
  return ev.filter((e) => e.strong || !ev.some((o) => o.strong && Math.abs(o.ms - e.ms) < 450));
};

// Bo "D": moi loai khoi mot tieng rieng. pre = ms tu dau file toi diem cham.
const eventsD = (cues: PnCue[], extra: Ev[]): Ev[] => {
  const ev: Ev[] = extra.map((e) => ({ ...e, strong: true }));
  let num = 0;
  for (const c of cues) {
    if (c.type === "tieude") ev.push({ ms: c.at, n: "chan", vol: 0.85, strong: true });
    else if (c.type === "dai") ev.push({ ms: c.at, n: "riser", vol: 0.6, pre: 740, strong: true }, { ms: c.at, n: "woosh", vol: 0.75, pre: 170, strong: true });
    else if (c.type === "so") ev.push({ ms: c.at, n: num++ % 2 ? "unlock" : "levelup", vol: 0.75, strong: true });
    else if (c.type === "huyhieu" || c.type === "thanh") ev.push({ ms: c.at, n: "reward", vol: 0.75, strong: true });
    else if (c.type === "the") c.rows.forEach((r) => ev.push({ ms: r.at, n: "coin", vol: 0.75, strong: true }));
    else if (c.type === "nut") ev.push({ ms: c.at, n: "click", vol: 0.65, strong: true }, { ms: c.at, n: "choir", vol: 0.65, strong: true });
    else ev.push({ ms: (c.big.find((w) => w.v) ?? c.big[0]).at, n: "click", vol: 0.65 });
  }
  return ev.filter((e) => e.strong || !ev.some((o) => o.strong && Math.abs(o.ms - e.ms) < 350));
};

const Cam: React.FC<{ shots: PnShot[]; children: React.ReactNode }> = ({ shots, children }) => {
  const ms = useMs();
  const s = shots.find((x) => ms >= x.startMs && ms < x.endMs) ?? shots[shots.length - 1];
  const z = s ? interpolate(ms, [s.startMs, s.endMs], [s.from, s.to], { ...clamp, easing: Easing.inOut(Easing.sin) }) : 1;
  return <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: s ? `${s.ox}% ${s.oy}%` : undefined, filter: "brightness(.95) contrast(1.07) saturate(1.1) sepia(.07)" }}>{children}</AbsoluteFill>;
};

export const PhoNgoEdit: React.FC<{ plan: PhoNgoPlan }> = ({ plan }) => {
  const { fps } = useVideoConfig();
  const toF = (ms: number) => Math.round((ms / 1000) * fps);
  const layer = (c: PnCue, i: number) => (
    <Sequence key={i} from={toF(c.startMs)} durationInFrames={Math.max(2, toF(c.endMs) - toF(c.startMs))} name={`${c.type} ${i + 1}`}>
      <Start.Provider value={c.startMs}>{c.type === "dai" ? <Body c={c} /> : <Soft endMs={c.endMs}><Body c={c} /></Soft>}</Start.Provider>
    </Sequence>
  );
  const kit = plan.sfxKit ?? "c";
  const sfx: SfxCue[] = (kit === "d" ? eventsD(plan.cues, plan.extraSfx ?? []) : events(plan.cues)).map((e) => ({ frame: Math.max(0, toF(e.ms - (e.pre ?? 0))), sfx: `vd-${kit}-${e.n}` as SfxName, volume: Math.min(1, e.vol * (plan.sfxVolume ?? 1)) }));
  return (
    <AbsoluteFill style={{ backgroundColor: PN.wood }}>
      <Cam shots={plan.shots}>
        <OffthreadVideo src={staticFile(plan.source)} volume={plan.voiceVolume ?? 1} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </Cam>
      {/* tong go toi – vang am: toi dan tu tren xuong (tuong trang) + goc */}
      <AbsoluteFill style={{ mixBlendMode: "multiply", background: "linear-gradient(180deg,#6B4425 0%,#A47C55 17%,#EBD9C2 31%,#FFF6EA 45%,#FFF6EA 72%,#C9A47E 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 62% at 52% 50%, rgba(42,22,8,0) 55%, rgba(42,22,8,.5) 100%)" }} />
      {plan.cues.map((c, i) => (c.type !== "dai" ? layer(c, i) : null))}
      {plan.words ? <WordByWord words={plan.words} y={plan.wordsY} accentRe={plan.accentRe} outline={10} /> : null}
      {plan.cues.map((c, i) => (c.type === "dai" ? layer(c, i) : null))}
      <SfxTrack cues={sfx} />
    </AbsoluteFill>
  );
};
