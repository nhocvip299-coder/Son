/**
 * Mau "Vang Dem" — hoc tu AutoSocial "tich-san-vang-dem" (toi dien anh xanh dem – vang kim) + duong cong 3 nut
 * cua "chung-khoan-chu-lon" doi sang vang. Thong so lay tu CSS catalog cong khai.
 *  - sau:   mot tu Playfair 700 KHONG LO to chuyen sac vang kim, troi len SAU nguoi (can tach nen)       (vd-sau)
 *  - pd:    dong in hoa vang gian chu (Inter 700) + dong trang co chan Playfair 600, tu khoa vang nghieng  (vd-pd)
 *  - the:   the xanh dem phu khung: dong nghieng Playfair + cum Oswald in hoa rat to trang→vang            (vd-the)
 *  - vong:  the kinh xanh dem vien vang: vong phan bo + so vang rat to                                    (vd-vong)
 *  - ds:    the kinh xanh dem vien vang, danh sach dau ✓ vang (phoi tu vd-bd)
 *  - duong: the soc toi, duong cong vang phat sang ve dan noi 3 nut, nhan nghieng bat theo loi           (ck-the)
 * Moc thoi gian (ms) tuyet doi tren timeline dau ra; chuyen dong theo frame@30 -> muot o 60 FPS.
 */
import React from "react";
import { AbsoluteFill, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import { FONTS } from "../../lib/fonts";
import { useFrame30, type SfxCue, type SfxName } from "../../lib/theme";
import { SfxTrack } from "../../compositions/shared";
import { WordByWord, type WbwWord } from "../textPresets/capcut/WordByWord";
import { BrollLayer, MatteGate, type SlBroll } from "../soLon/SoLonBroll";

export const VD = {
  gold: "#E8B84A",
  goldLight: "#F0CF7A",
  cream: "#FFF1C4",
  goldDeep: "#9A6A12",
  navy: "#16264A",
  navy2: "#0A1228",
  navy3: "#04070F",
  label: "#9FB0D0",
  goldGrad: "linear-gradient(180deg,#FFF1C4 0%,#E8B84A 50%,#9A6A12 100%)",
  glass: "linear-gradient(160deg,rgba(22,38,74,.92),rgba(6,10,22,.94))",
  glassBorder: "2px solid rgba(240,207,122,.4)",
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const back = Easing.bezier(0.34, 1.56, 0.64, 1);
const msTo30 = (ms: number) => (ms / 1000) * 30;
const INTER = `${FONTS.inter}, ${FONTS.body}, sans-serif`;
const SERIF = `${FONTS.serif}, serif`;

export type VdWord = { t: string; at: number; v?: boolean };
type Base = { startMs: number; endMs: number; sfx?: SfxName | "none" };
export type VdNode = { t: string; at: number };
export type VdCue = Base &
  (
    | { type: "sau"; text: string; at: number; y?: number; size?: number }
    | { type: "pd"; small?: VdWord[]; big: VdWord[]; y?: number }
    | { type: "the"; small: string; big: string; at: number; smallAt?: number; size?: number }
    | { type: "vong"; label: string; num: string; sub: string; pct: number; at: number; y?: number }
    | { type: "ds"; title: string; rows: Array<{ t: string; at: number }>; y?: number }
    | { type: "duong"; title: string; heading: string; nodes: VdNode[]; lit: number; prevLit: number; at: number }
  );

const useIn = (atMs: number, startMs: number, len = 8, ease = easeOut) => {
  const f = useFrame30();
  return interpolate(f, [msTo30(atMs - startMs), msTo30(atMs - startMs) + len], [0, 1], { ...clamp, easing: ease });
};
const goldText: React.CSSProperties = { background: VD.goldGrad, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" };

/** Tu vang co chan khong lo sau nguoi: troi len qua mat na + sang dan, lap lanh nhe. */
const Sau: React.FC<{ c: Extract<VdCue, { type: "sau" }>; dur30: number }> = ({ c, dur30 }) => {
  const f = useFrame30();
  const k = useIn(c.at, c.startMs, 14);
  const out = interpolate(f, [dur30 - 9, dur30], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const size = Math.min(c.size ?? 330, Math.floor(980 / (c.text.length * 0.6)));
  const shine = interpolate(f, [msTo30(c.at - c.startMs) + 6, msTo30(c.at - c.startMs) + 30], [-30, 130], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: c.y ?? 290, textAlign: "center", overflow: "hidden", paddingTop: 20, paddingBottom: 30 }}>
      <div style={{ position: "relative", display: "inline-block", fontFamily: SERIF, fontWeight: 700, fontSize: size, lineHeight: 1, whiteSpace: "nowrap", paddingTop: "0.1em", translate: `0 ${(1 - k) * 60 + out * -20}%`, opacity: Math.min(1, k * 1.8) * (1 - out), filter: `drop-shadow(0 0 40px rgba(232,184,74,.35))${out > 0.02 ? ` blur(${out * 12}px)` : ""}`, scale: 1.08 - 0.08 * k }}>
        <span style={goldText}>{c.text}</span>
        <span style={{ position: "absolute", inset: 0, paddingTop: "0.1em", background: `linear-gradient(100deg, transparent ${shine - 18}%, rgba(255,255,255,.85) ${shine}%, transparent ${shine + 18}%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{c.text}</span>
      </div>
    </div>
  );
};

const Word: React.FC<{ w: VdWord; i: number; start: number; keyStyle?: React.CSSProperties }> = ({ w, i, start, keyStyle }) => {
  const k = useIn(w.at, start, 7);
  return (
    <span style={{ display: "inline-block", whiteSpace: "pre", opacity: k, filter: k < 1 ? `blur(${(1 - k) * 10}px)` : undefined, translate: `0 ${(1 - k) * 16}px`, ...(w.v ? keyStyle : null) }}>
      {(i ? " " : "") + w.t}
    </span>
  );
};

/** Phu de nguc: dong in hoa vang gian chu + dong trang co chan. */
const Pd: React.FC<{ c: Extract<VdCue, { type: "pd" }> }> = ({ c }) => {
  const f = useFrame30();
  const bg = interpolate(f, [0, 8], [0, 1], clamp);
  const len = c.big.reduce((a, w) => a + w.t.length + 1, 0);
  const size = Math.min(108, Math.floor(980 / (len * 0.56)));
  const slen = (c.small ?? []).reduce((a, w) => a + w.t.length + 1, 0);
  const ssize = Math.min(40, Math.floor(1000 / (slen * 0.86)));
  const y = c.y ?? 1080;
  return (
    <>
      <div style={{ position: "absolute", left: 0, width: 1080, top: y - 170, height: 560, background: "radial-gradient(50% 50% at 50% 50%,rgba(4,8,22,.84) 0%,rgba(4,8,22,.52) 45%,rgba(4,8,22,0) 100%)", opacity: bg }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", flexDirection: "column", alignItems: "center", color: "#fff", textAlign: "center", whiteSpace: "nowrap" }}>
        {c.small ? (
          <small style={{ fontFamily: INTER, fontWeight: 700, fontSize: ssize, letterSpacing: ".18em", textTransform: "uppercase", color: VD.goldLight, lineHeight: 1.3, paddingTop: ".16em", textShadow: "0 2px 10px rgba(0,0,0,.7)" }}>
            {c.small.map((w, i) => (
              <Word key={i} w={w} i={i} start={c.startMs} />
            ))}
          </small>
        ) : null}
        <b style={{ fontFamily: SERIF, fontWeight: 600, fontSize: size, lineHeight: 1.14, paddingTop: ".12em", textShadow: "0 4px 18px rgba(0,0,0,.6)" }}>
          {c.big.map((w, i) => (
            <Word key={i} w={w} i={i} start={c.startMs} keyStyle={{ fontStyle: "italic", color: VD.goldLight, textShadow: "0 0 26px rgba(240,207,122,.45), 0 4px 18px rgba(0,0,0,.6)" }} />
          ))}
        </b>
      </div>
    </>
  );
};

/** Nen xanh dem phu khung (the + duong). */
const NightBg: React.FC<{ stripes?: boolean }> = ({ stripes }) => (
  <>
    <AbsoluteFill style={{ background: `radial-gradient(90% 60% at 50% 30%,${VD.navy} 0%,${VD.navy2} 55%,${VD.navy3} 100%)` }} />
    <AbsoluteFill style={{ background: stripes ? "repeating-linear-gradient(90deg,rgba(255,255,255,.035) 0 26px,transparent 26px 52px)" : "repeating-linear-gradient(90deg,rgba(255,255,255,.03) 0 2px,transparent 2px 60px)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(135deg,rgba(255,255,255,.08) 0%,rgba(255,255,255,0) 45%,rgba(0,0,0,.35) 100%)" }} />
  </>
);

/** Vao/ra cho the phu khung: mo + phong nhe, ra bang nhoe. */
const FullIn: React.FC<{ dur30: number; children: React.ReactNode }> = ({ dur30, children }) => {
  const f = useFrame30();
  const i = interpolate(f, [0, 7], [0, 1], { ...clamp, easing: easeOut });
  const o = interpolate(f, [dur30 - 7, dur30], [0, 1], clamp);
  return <AbsoluteFill style={{ opacity: i * (1 - o), scale: 1.05 - 0.05 * i + 0.03 * o, filter: o > 0.02 ? `blur(${o * 14}px)` : undefined }}>{children}</AbsoluteFill>;
};

const The: React.FC<{ c: Extract<VdCue, { type: "the" }> }> = ({ c }) => {
  const ks = useIn(c.smallAt ?? c.startMs, c.startMs, 8);
  const k = useIn(c.at, c.startMs, 10, back);
  const size = Math.min(c.size ?? 330, Math.floor(660 / (c.big.length * 0.42)));
  return (
    <AbsoluteFill>
      <NightBg />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", color: "#fff", textAlign: "center" }}>
        <small style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 500, fontSize: 74, paddingTop: ".12em", marginBottom: 56, opacity: ks, translate: `0 ${(1 - ks) * 20}px` }}>{c.small}</small>
        <b style={{ fontFamily: `${FONTS.condensed}, sans-serif`, fontWeight: 700, fontSize: size, lineHeight: 1, textTransform: "uppercase", paddingTop: ".08em", whiteSpace: "nowrap", transform: `scaleY(1.25) scale(${0.7 + 0.3 * k})`, opacity: Math.min(1, k * 1.6), background: `linear-gradient(180deg,#fff 0%,${VD.goldLight} 100%)`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "drop-shadow(0 0 30px rgba(240,207,122,.35))" }}>
          {c.big}
        </b>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** The kinh: vong phan bo + so vang. */
const Vong: React.FC<{ c: Extract<VdCue, { type: "vong" }> }> = ({ c }) => {
  const box = useIn(c.startMs, c.startMs, 9);
  const k = useIn(c.at, c.startMs, 22);
  const p = c.pct * k;
  return (
    <div style={{ position: "absolute", left: 100, width: 880, top: c.y ?? 1040, display: "flex", alignItems: "center", gap: 44, padding: "36px 44px", boxSizing: "border-box", borderRadius: 36, background: VD.glass, border: VD.glassBorder, boxShadow: "0 30px 80px rgba(0,0,0,.7)", fontFamily: INTER, color: "#fff", opacity: box, translate: `0 ${(1 - box) * 60}px` }}>
      <div style={{ flex: "none", width: 260, height: 260, borderRadius: "50%", background: `conic-gradient(${VD.goldLight} 0 ${p}%, rgba(255,255,255,.14) 0 100%)`, WebkitMaskImage: "radial-gradient(circle,transparent 84px,#000 85px)", maskImage: "radial-gradient(circle,transparent 84px,#000 85px)", filter: "drop-shadow(0 0 20px rgba(240,207,122,.5))", rotate: `${(1 - box) * -90}deg` }} />
      <div style={{ display: "flex", flexDirection: "column", whiteSpace: "nowrap" }}>
        <small style={{ fontWeight: 700, fontSize: 36, letterSpacing: ".14em", textTransform: "uppercase", color: VD.label, paddingTop: ".16em" }}>{c.label}</small>
        <b style={{ fontWeight: 800, fontSize: 130, lineHeight: 1.02, letterSpacing: "-.04em", color: VD.goldLight, paddingTop: ".12em", opacity: Math.min(1, k * 2), scale: 0.8 + 0.2 * Math.min(1, k * 1.5), transformOrigin: "0 50%" }}>{c.num}</b>
        <span style={{ fontWeight: 600, fontSize: 40, paddingTop: ".1em" }}>{c.sub}</span>
      </div>
    </div>
  );
};

/** The kinh danh sach dau ✓ vang. */
const Ds: React.FC<{ c: Extract<VdCue, { type: "ds" }> }> = ({ c }) => {
  const box = useIn(c.startMs, c.startMs, 9);
  return (
    <div style={{ position: "absolute", left: 100, width: 880, top: c.y ?? 1000, padding: "30px 44px 14px", boxSizing: "border-box", borderRadius: 36, background: VD.glass, border: VD.glassBorder, boxShadow: "0 30px 80px rgba(0,0,0,.7)", fontFamily: INTER, color: "#fff", opacity: box, scale: 0.94 + 0.06 * box, translate: `0 ${(1 - box) * 50}px` }}>
      <h5 style={{ margin: 0, fontWeight: 700, fontSize: 34, letterSpacing: ".14em", textTransform: "uppercase", color: VD.label, paddingTop: ".16em", paddingBottom: 10, whiteSpace: "nowrap" }}>{c.title}</h5>
      {c.rows.map((r, i) => (
        <DsRow key={i} r={r} start={c.startMs} />
      ))}
    </div>
  );
};
const DsRow: React.FC<{ r: { t: string; at: number }; start: number }> = ({ r, start }) => {
  const k = useIn(r.at, start, 8);
  const tick = useIn(r.at + 80, start, 9, back);
  return (
    <div style={{ height: interpolate(k, [0, 1], [0, 100]), overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 24, height: 100, borderTop: "2px solid rgba(240,207,122,.18)", opacity: k, translate: `${(1 - k) * -30}px 0` }}>
        <svg viewBox="0 0 56 56" style={{ flex: "none", width: 56, height: 56, scale: tick, filter: "drop-shadow(0 0 10px rgba(240,207,122,.7))" }}>
          <circle cx={28} cy={28} r={26} fill="none" stroke={VD.goldLight} strokeWidth={3} />
          <path d="M16 29 L24.5 37.5 L40 20" fill="none" stroke={VD.goldLight} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={40} strokeDashoffset={40 * (1 - tick)} />
        </svg>
        <b style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 56, whiteSpace: "nowrap", paddingTop: ".12em" }}>{r.t}</b>
      </div>
    </div>
  );
};

/** The soc toi, duong cong vang 3 nut (tu ck-the). Nut <= prevLit sang san; nut lit sang tai `at`. */
const NODE_XY = [
  { x: 260, y: 900, side: "r" },
  { x: 820, y: 1230, side: "l" },
  { x: 260, y: 1560, side: "r" },
] as const;
const PATH = "M260 640 C260 760 260 820 260 900 C260 1090 820 1040 820 1230 C820 1420 260 1370 260 1560 C260 1640 260 1700 260 1780";
const FRAC = [0.12, 0.5, 0.86, 1];
const Duong: React.FC<{ c: Extract<VdCue, { type: "duong" }> }> = ({ c }) => {
  const k = useIn(c.at - 350, c.startMs, 16, Easing.inOut(Easing.cubic));
  const kh = useIn(c.startMs + 60, c.startMs, 9);
  const from = c.prevLit > 0 ? FRAC[c.prevLit - 1] : 0;
  const to = FRAC[c.lit - 1];
  const reveal = from + (to - from) * k;
  return (
    <AbsoluteFill>
      <NightBg stripes />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: INTER, fontWeight: 700, fontSize: 40, letterSpacing: ".2em", textTransform: "uppercase", color: VD.label, paddingTop: ".16em", opacity: kh }}>{c.title}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 110, paddingTop: ".12em", opacity: kh, translate: `0 ${(1 - kh) * 30}px`, ...goldText, filter: "drop-shadow(0 0 24px rgba(240,207,122,.35))" }}>{c.heading}</div>
      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }}>
        <path d={PATH} fill="none" stroke="rgba(240,207,122,.16)" strokeWidth={5} strokeDasharray="2 14" strokeLinecap="round" />
        <path d={PATH} pathLength={1} fill="none" stroke={VD.goldLight} strokeWidth={7} strokeLinecap="round" strokeDasharray={`${reveal} 1`} style={{ filter: "drop-shadow(0 0 14px rgba(240,207,122,.9))" }} />
      </svg>
      {c.nodes.map((n, i) => (
        <Node key={i} n={n} i={i} c={c} />
      ))}
    </AbsoluteFill>
  );
};
const Node: React.FC<{ n: VdNode; i: number; c: Extract<VdCue, { type: "duong" }> }> = ({ n, i, c }) => {
  const idx = i + 1;
  const lit = useIn(n.at, c.startMs, 10, back);
  const on = idx <= c.prevLit ? 1 : idx === c.lit ? lit : 0;
  const p = NODE_XY[i];
  const glow = idx === c.lit ? on : 0.5 * on;
  return (
    <div style={{ position: "absolute", top: p.y - 50, height: 100, ...(p.side === "r" ? { left: p.x - 22 } : { right: 1080 - p.x - 22 }), display: "flex", flexDirection: p.side === "r" ? "row" : "row-reverse", alignItems: "center", gap: 30, whiteSpace: "nowrap" }}>
      <u style={{ flex: "none", width: 44, height: 44, borderRadius: "50%", background: on > 0.05 ? VD.cream : "rgba(240,207,122,.25)", boxShadow: on > 0.05 ? `0 0 0 ${12 * glow}px rgba(240,207,122,.25), 0 0 ${40 * glow}px rgba(240,207,122,1)` : undefined, scale: 0.7 + 0.3 * Math.max(on, 0.0001) }} />
      <b style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 80, paddingTop: ".12em", color: idx === c.lit ? "#fff" : on > 0 ? "rgba(255,255,255,.55)" : "rgba(255,255,255,.18)", opacity: idx > c.lit ? 1 : Math.max(on, idx <= c.prevLit ? 1 : 0), translate: `${(p.side === "r" ? -1 : 1) * (1 - on) * 30}px 0`, textShadow: idx === c.lit ? "0 0 24px rgba(240,207,122,.5)" : undefined }}>
        {idx > c.lit ? "…" : n.t}
      </b>
    </div>
  );
};

/** Ra mem cho cue khong phu khung. */
const Soft: React.FC<{ dur30: number; children: React.ReactNode }> = ({ dur30, children }) => {
  const f = useFrame30();
  const x = interpolate(f, [dur30 - 8, dur30], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return <AbsoluteFill style={{ opacity: 1 - x, translate: `0 ${-x * 24}px`, filter: x > 0.02 ? `blur(${x * 10}px)` : undefined }}>{children}</AbsoluteFill>;
};

export type VangDemPlan = {
  source: string;
  matte?: string;
  fps: number;
  durationMs: number;
  grade?: boolean;
  cues: VdCue[];
  broll?: SlBroll[];
  words?: WbwWord[];
  wordsY?: number;
  accentRe?: string;
  wordsOutline?: number;
  sfx?: boolean;
  sfxVolume?: number;
  /** Bo SFX rieng tong hop (scripts/style/sfx_kit_vang.py): "a" = anh vang (co cao do), "b" = chat lieu (foley). Bo trong = bo pho thong cu. */
  sfxKit?: "a" | "b" | "c";
};

const FULL: VdCue["type"][] = ["the", "duong"];
const SFX_BY_TYPE: Record<VdCue["type"], SfxName> = { sau: "whoosh", pd: "swish", the: "hit", vong: "shimmer", ds: "blip8", duong: "ding" };
const cueSfx = (c: VdCue): Array<{ ms: number; sfx: SfxName }> => {
  if (c.sfx === "none") return [];
  const s = (c.sfx as SfxName) ?? SFX_BY_TYPE[c.type];
  if (c.type === "ds") return [{ ms: c.startMs, sfx: "swish" as SfxName }, ...c.rows.map((r) => ({ ms: r.at, sfx: s }))];
  if (c.type === "duong") return [{ ms: c.startMs, sfx: "whoosh" as SfxName }, { ms: c.nodes[c.lit - 1].at, sfx: s }];
  if (c.type === "the") return [{ ms: c.startMs, sfx: "whoosh" as SfxName }, { ms: c.at, sfx: s }];
  if (c.type === "pd") return [{ ms: (c.big.find((w) => w.v) ?? c.big[0]).at, sfx: s }];
  return [{ ms: c.at, sfx: s }];
};

// Bo rieng: it am hon, co cao do theo Re truong, diem cham dat dung chu. pre = giay "dang len" truoc diem cham.
type KitEv = { ms: number; name: string; vol: number; pre?: number; strong?: boolean };
const KIT_PRE = 0.4;
// bo C (UI cong nghe) toan am ngan -> can day tick/hang len moi nghe ro tren giong
const KIT_GAIN: Record<string, Partial<Record<string, number>>> = { c: { key: 1.8, row: 1.6, ring: 1.3 } };
const kitEvents = (cues: VdCue[]): KitEv[] => {
  const ev: KitEv[] = [];
  let key = 0;
  for (const c of cues) {
    if (c.sfx === "none") continue;
    if (c.type === "sau") ev.push({ ms: c.at, name: "word", vol: 0.55, strong: true });
    else if (c.type === "the") ev.push({ ms: c.at, name: "card", vol: 0.75, pre: KIT_PRE, strong: true });
    else if (c.type === "duong") ev.push({ ms: c.nodes[c.lit - 1].at, name: `node${c.lit}`, vol: 0.6, pre: KIT_PRE, strong: true });
    else if (c.type === "vong") ev.push({ ms: c.at, name: "ring", vol: 0.55, strong: true });
    else if (c.type === "ds") c.rows.forEach((r, i) => ev.push({ ms: r.at, name: `row${Math.min(4, i + 1)}`, vol: 0.5, strong: true }));
    else if (c.type === "pd") ev.push({ ms: (c.big.find((w) => w.v) ?? c.big[0]).at, name: `key${(key++ % 3) + 1}`, vol: 0.32 });
  }
  // chu dong khong chen len am chinh trong 0.6s quanh no
  return ev.filter((e) => e.strong || !ev.some((o) => o.strong && Math.abs(o.ms - e.ms) < 600));
};

export const VangDemEdit: React.FC<{ plan: VangDemPlan }> = ({ plan }) => {
  const { fps } = useVideoConfig();
  const toF = (ms: number) => Math.round((ms / 1000) * fps);
  const filter = plan.grade === false ? undefined : "brightness(1.02) contrast(1.06) saturate(1.04)";
  const renderCue = (c: VdCue, i: number) => {
    const dur = Math.max(4, toF(c.endMs) - toF(c.startMs));
    const dur30 = (dur * 30) / fps;
    const body =
      c.type === "sau" ? <Sau c={c} dur30={dur30} /> : c.type === "pd" ? <Pd c={c} /> : c.type === "the" ? <The c={c} /> : c.type === "vong" ? <Vong c={c} /> : c.type === "ds" ? <Ds c={c} /> : <Duong c={c} />;
    return (
      <Sequence key={i} from={toF(c.startMs)} durationInFrames={dur} name={`${c.type} ${i + 1}`}>
        {c.type === "sau" ? body : FULL.includes(c.type) ? <FullIn dur30={dur30}>{body}</FullIn> : <Soft dur30={dur30}>{body}</Soft>}
      </Sequence>
    );
  };
  const sfx: SfxCue[] = plan.sfxKit
    ? kitEvents(plan.cues).map((e) => ({ frame: toF(e.ms - (e.pre ?? 0) * 1000), sfx: `vd-${plan.sfxKit}-${e.name}` as SfxName, volume: Math.min(1, e.vol * (KIT_GAIN[plan.sfxKit!]?.[e.name.replace(/\d+$/, "")] ?? 1) * ((plan.sfxVolume ?? 0.6) / 0.6)) }))
    : plan.cues.flatMap(cueSfx).map((x) => ({ frame: toF(x.ms) + Math.round(fps * 0.02), sfx: x.sfx, volume: plan.sfxVolume ?? 0.6 }));
  const Vid: React.FC<{ src: string; matte?: boolean }> = ({ src, matte }) => (
    <AbsoluteFill style={{ filter }}>
      <OffthreadVideo src={staticFile(src)} transparent={matte} muted={matte} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Vid src={plan.source} />
      {plan.broll ? <BrollLayer items={plan.broll} /> : null}
      <AbsoluteFill>{plan.cues.map((c, i) => (c.type === "sau" ? renderCue(c, i) : null))}</AbsoluteFill>
      {plan.matte ? (
        <MatteGate items={plan.broll ?? []}>
          <Vid src={plan.matte} matte />
        </MatteGate>
      ) : null}
      {plan.grade === false ? null : <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.15) 100%)" }} />}
      <AbsoluteFill>{plan.cues.map((c, i) => (c.type !== "sau" && !FULL.includes(c.type) ? renderCue(c, i) : null))}</AbsoluteFill>
      {plan.words ? <WordByWord words={plan.words} y={plan.wordsY} accentRe={plan.accentRe} outline={plan.wordsOutline ?? 10} /> : null}
      <AbsoluteFill>{plan.cues.map((c, i) => (FULL.includes(c.type) ? renderCue(c, i) : null))}</AbsoluteFill>
      {plan.sfx === false ? null : <SfxTrack cues={sfx} />}
    </AbsoluteFill>
  );
};
