/**
 * Mau "So Lon" — hoc tu mau "Xay Nha So Lon" (AutoSocial, thu vien BDS – Noi that): nen sang, tong xanh ngoc.
 * Thong so (mau, co, vi tri, font) lay tu catalog cong khai cua mau [XM]; dong hoc uoc tu video xem truoc [UD].
 *  - big:    tu xanh ngoc KHONG LO troi len SAU nguoi + 2 cum chu manh xam hai ben          (sl-sau)
 *  - number: con so xanh ngoc khong lo SAU nguoi + chu doc in hoa ben phai                  (sl-so)
 *  - card:   the trang bo goc o nguc: dong xam nho + dong dam to, tu khoa xanh ngoc, tung tu theo loi (sl-pd)
 *  - hand:   chu viet tay xanh ngoc vien trang, nghieng -4°, hien tu nhoe                   (sl-vt)
 *  - chips:  o trang bong co o bieu tuong xanh ngoc gradient, bat nghieng theo loi           (sl-o)
 *  - report: the bao cao nghieng roi vao canh dau: nhan xanh, 3 o anh, dong dam              (sl-bc)
 *  - pixels: chum o vuong xanh ngoc chuyen y                                                (sl-px)
 *  - footer: dong in hoa Playfair xanh ngoc co hai vach, truot len o day (CTA)              (sl-day)
 * Timing theo frame@30 -> dung o 30/60 FPS. Moi tu/muc co moc `at` (ms tuyet doi).
 */
import React from "react";
import { AbsoluteFill, Easing, OffthreadVideo, Sequence, interpolate, random, staticFile, useVideoConfig } from "remotion";
import { FONTS } from "../../lib/fonts";
import { useFrame30, type SfxCue, type SfxName } from "../../lib/theme";
import { SfxTrack } from "../../compositions/shared";
import { WordByWord, type WbwWord } from "../textPresets/capcut/WordByWord";
import { BrollLayer, MatteGate, type SlBroll } from "./SoLonBroll";

export const SL = {
  teal: "#19C2B8", // [XM] chu khong lo
  tealDeep: "#12A79E", // [XM] tu khoa trong the, viet tay, chan
  tealLight: "#3FE0D4", // [XM] dau gradient o bieu tuong
  ink: "#12313A", // [XM] chu dam tren the trang
  grey: "#52666C", // [XM] dong nho trong the
  greySide: "#6C7A80", // [XM] chu manh hai ben tu khong lo
  shadow: "0 20px 50px rgba(20,60,70,.28)", // [XM]
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const PAD: React.CSSProperties = { paddingTop: "0.14em" }; // chua dau tieng Viet
const msTo30 = (ms: number) => (ms / 1000) * 30;

export type SlWord = { t: string; at: number; v?: boolean };
type Base = { startMs: number; endMs: number; sfx?: SfxName | "none" };
export type SlCue = Base &
  (
    | { type: "big"; text: string; at: number; left?: string; right?: string; y?: number; size?: number }
    | { type: "number"; text: string; at: number; side: string; x?: number; y?: number; size?: number }
    | { type: "card"; small: SlWord[]; big: SlWord[]; y?: number }
    | { type: "hand"; text: string; at: number; y?: number; size?: number }
    | { type: "chips"; items: Array<{ t: string; at: number; icon: IconName }>; x?: number; y?: number }
    | { type: "report"; label: string; title: string; at: number; x?: number; y?: number; tilt?: number }
    | { type: "pixels"; at: number }
    | { type: "footer"; text: string; at: number; y?: number }
  );

type IconName = "home" | "key" | "money" | "map" | "check" | "chart" | "tree" | "pin";
const ICONS: Record<IconName, string> = {
  home: "M4 11 L12 4 L20 11 M6 9.5 V20 H18 V9.5 M10 20 V14 H14 V20",
  key: "M14 10 a4 4 0 1 0 0.01 0 M11 13 L4 20 M6 18 L8 20 M8 16 L10 18",
  money: "M3 7 H21 V17 H3 Z M12 9.5 a2.5 2.5 0 1 0 0.01 0 M6 10 V14 M18 10 V14",
  map: "M3 6 L9 4 L15 6 L21 4 V18 L15 20 L9 18 L3 20 Z M9 4 V18 M15 6 V20",
  check: "M4 12 L10 18 L20 6",
  chart: "M4 20 V4 M4 20 H20 M8 16 V12 M12 16 V8 M16 16 V10",
  tree: "M12 3 L5 13 H9 L6 18 H18 L15 13 H19 Z M12 18 V21",
  pin: "M12 21 C 6 14, 5 11, 5 9 a7 7 0 0 1 14 0 C 19 11, 18 14, 12 21 Z M12 9 a2 2 0 1 0 0.01 0",
};

const useIn = (atMs: number, startMs: number, len = 8) => {
  const f = useFrame30();
  return interpolate(f, [msTo30(atMs - startMs), msTo30(atMs - startMs) + len], [0, 1], { ...clamp, easing: easeOut });
};

/** Tu khong lo sau nguoi [XM]: troi len tu duoi (mask) + 2 cum xam manh hai ben. */
const Big: React.FC<{ c: Extract<SlCue, { type: "big" }> }> = ({ c }) => {
  const k = useIn(c.at, c.startMs, 12);
  const side = useIn(c.startMs, c.startMs, 8);
  const size = Math.min(c.size ?? 300, Math.floor(1080 / (c.text.length * 0.56)));
  // cum xam dat DUOI hai goc tu khong lo (nguoi o gan may -> tu phai sat mep tren, khong con cho phia tren)
  const sideStyle: React.CSSProperties = { position: "absolute", top: "100%", marginTop: -14, fontWeight: 300, fontSize: 60, letterSpacing: 0, color: SL.greySide, opacity: side, textShadow: "0 0 12px rgba(255,255,255,.9), 0 0 3px rgba(255,255,255,.9)", ...PAD };
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: c.y ?? 150, textAlign: "center", fontFamily: FONTS.body, whiteSpace: "nowrap" }}>
      {c.left ? <small style={{ ...sideStyle, left: 90, translate: `${(1 - side) * -30}px 0` }}>{c.left}</small> : null}
      {c.right ? <small style={{ ...sideStyle, right: 90, translate: `${(1 - side) * 30}px 0` }}>{c.right}</small> : null}
      <div style={{ overflow: "hidden", paddingTop: 30, marginTop: -30 }}>
        <div style={{ fontWeight: 800, fontSize: size, letterSpacing: "-0.06em", lineHeight: 1, color: SL.teal, translate: `0 ${(1 - k) * 70}%`, opacity: Math.min(1, k * 2), ...PAD }}>{c.text}</div>
      </div>
    </div>
  );
};

/** So khong lo sau nguoi + chu doc in hoa [XM]; so dem len khi bat ra [UD]. */
const NumberBig: React.FC<{ c: Extract<SlCue, { type: "number" }> }> = ({ c }) => {
  const k = useIn(c.at, c.startMs, 14);
  const side = useIn(c.at + 250, c.startMs, 10);
  const n = parseInt(c.text, 10);
  const shown = Number.isFinite(n) && String(n) === c.text ? String(Math.round(n * k)) : c.text;
  return (
    <div style={{ position: "absolute", left: c.x ?? 560, top: c.y ?? 120, display: "flex", alignItems: "flex-start", gap: 10, fontFamily: FONTS.body, color: SL.teal, lineHeight: 0.9 }}>
      <b style={{ fontWeight: 800, fontSize: c.size ?? 360, letterSpacing: "-0.06em", paddingTop: "0.12em", opacity: Math.min(1, k * 2), scale: 0.85 + 0.15 * k, fontVariantNumeric: "tabular-nums" }}>{shown}</b>
      <span style={{ writingMode: "vertical-rl", fontWeight: 600, fontSize: 54, letterSpacing: "0.2em", textTransform: "uppercase", paddingTop: 60, opacity: side, translate: `0 ${(1 - side) * -40}px` }}>{c.side}</span>
    </div>
  );
};

/** The trang o nguc: dong xam nho + dong dam to, tu khoa xanh ngoc, tung tu hien theo loi [XM]. */
const Card: React.FC<{ c: Extract<SlCue, { type: "card" }> }> = ({ c }) => {
  const f = useFrame30();
  const box = interpolate(f, [0, 7], [0, 1], { ...clamp, easing: easeOut });
  const len = c.big.reduce((a, w) => a + w.t.length + 1, 0);
  const size = Math.min(96, Math.floor(900 / (len * 0.55)));
  const Word: React.FC<{ w: SlWord; i: number }> = ({ w, i }) => {
    const k = useIn(w.at, c.startMs, 6);
    return (
      <span style={{ display: "inline-block", whiteSpace: "pre", opacity: k, filter: k < 1 ? `blur(${(1 - k) * 8}px)` : undefined, translate: `0 ${(1 - k) * 8}px`, color: w.v ? SL.tealDeep : undefined }}>
        {(i ? " " : "") + w.t}
      </span>
    );
  };
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: c.y ?? 1120, display: "flex", justifyContent: "center", fontFamily: FONTS.body, whiteSpace: "nowrap" }}>
      <div style={{ padding: ".3em 46px .16em", borderRadius: 34, background: "rgba(255,255,255,.95)", boxShadow: SL.shadow, display: "flex", flexDirection: "column", alignItems: "center", color: SL.ink, opacity: box, scale: 0.94 + 0.06 * box, minWidth: 560 }}>
        <small style={{ fontWeight: 500, fontSize: 44, lineHeight: 1.3, color: SL.grey, ...PAD }}>{c.small.map((w, i) => <Word key={i} w={w} i={i} />)}</small>
        <b style={{ fontWeight: 800, fontSize: size, lineHeight: 1.14, letterSpacing: "-0.03em", ...PAD }}>{c.big.map((w, i) => <Word key={i} w={w} i={i} />)}</b>
      </div>
    </div>
  );
};

/** Chu viet tay xanh ngoc, vien trang day, nghieng -4°, hien tu nhoe [XM]. */
const Hand: React.FC<{ c: Extract<SlCue, { type: "hand" }> }> = ({ c }) => {
  const k = useIn(c.at, c.startMs, 10);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: c.y ?? 470, textAlign: "center", fontFamily: FONTS.script, fontWeight: 700, fontSize: c.size ?? 120, color: SL.tealDeep, whiteSpace: "nowrap", lineHeight: 1.1, paddingTop: "0.1em", WebkitTextStroke: "14px #fff", paintOrder: "stroke fill", rotate: "-4deg", opacity: k, filter: k < 1 ? `blur(${(1 - k) * 12}px)` : undefined, scale: 0.9 + 0.1 * k }}>
      {c.text}
    </div>
  );
};

/** O trang bong co o bieu tuong xanh ngoc, bat nghieng theo loi [XM]. */
const Chips: React.FC<{ c: Extract<SlCue, { type: "chips" }> }> = ({ c }) => (
  <div style={{ position: "absolute", left: c.x ?? 60, top: c.y ?? 760, display: "flex", flexDirection: "column", gap: 20, fontFamily: FONTS.body }}>
    {c.items.map((it, i) => (
      <Chip key={i} it={it} start={c.startMs} />
    ))}
  </div>
);
const Chip: React.FC<{ it: { t: string; at: number; icon: IconName }; start: number }> = ({ it, start }) => {
  const k = useIn(it.at, start, 9);
  return (
    <b style={{ display: "flex", alignItems: "center", gap: 18, padding: "14px 30px 14px 14px", borderRadius: 30, background: "#fff", color: SL.ink, fontWeight: 700, fontSize: 42, whiteSpace: "nowrap", boxShadow: "0 18px 40px rgba(20,60,70,.28)", opacity: Math.min(1, k * 1.5), scale: 0.7 + 0.3 * k, rotate: `${(1 - k) * -8}deg`, transformOrigin: "0% 50%" }}>
      <svg viewBox="0 0 24 24" style={{ flex: "none", width: 84, height: 84, padding: 18, boxSizing: "border-box", borderRadius: 22, background: `linear-gradient(150deg, ${SL.tealLight}, ${SL.tealDeep})` }}>
        <path d={ICONS[it.icon]} fill="none" stroke="#fff" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span style={PAD}>{it.t}</span>
    </b>
  );
};

/** The bao cao nghieng roi vao canh dau [XM]. */
const Report: React.FC<{ c: Extract<SlCue, { type: "report" }> }> = ({ c }) => {
  const k = useIn(c.at, c.startMs, 12);
  return (
    <div style={{ position: "absolute", left: c.x ?? 560, top: c.y ?? 330, width: 440, padding: "22px 22px 18px", boxSizing: "border-box", borderRadius: 28, background: "#fff", boxShadow: "0 24px 50px rgba(20,60,70,.3)", fontFamily: FONTS.body, color: SL.ink, rotate: `${(c.tilt ?? 4) + (1 - k) * 10}deg`, translate: `0 ${(1 - k) * -260}px`, opacity: Math.min(1, k * 2) }}>
      <small style={{ display: "block", fontWeight: 700, fontSize: 32, color: SL.tealDeep, whiteSpace: "nowrap", ...PAD }}>{c.label}</small>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, margin: "10px 0 12px" }}>
        {[0, 1, 2].map((i) => (
          <u key={i} style={{ display: "block", height: 110, borderRadius: 14, background: i === 1 ? "linear-gradient(160deg,#BFEFEA,#7AD7CF)" : "linear-gradient(160deg,#D8E2E4,#AEBFC4)" }} />
        ))}
      </div>
      <b style={{ display: "block", fontWeight: 800, fontSize: 33, whiteSpace: "nowrap", ...PAD }}>{c.title}</b>
    </div>
  );
};

/** Chum o vuong xanh ngoc chuyen y [XM]: o hien ngau nhien phu kin roi tan [UD]. */
const Pixels: React.FC<{ c: Extract<SlCue, { type: "pixels" }> }> = ({ c }) => {
  const f = useFrame30();
  const t0 = msTo30(c.at - c.startMs);
  const cells = [];
  for (let y = 0; y < 20; y++) {
    for (let x = 0; x < 11; x++) {
      const r = random(`px-${x}-${y}`);
      const inF = t0 + r * 6;
      const outF = t0 + 8 + random(`po-${x}-${y}`) * 6;
      const on = f >= inF && f < outF;
      if (on) cells.push(<u key={`${x}-${y}`} style={{ position: "absolute", left: x * 100 - 10, top: y * 100 - 40, width: 100, height: 100, background: SL.teal, opacity: 0.9 }} />);
    }
  }
  return <AbsoluteFill>{cells}</AbsoluteFill>;
};

/** Dong in hoa Playfair xanh ngoc co hai vach, truot len o day khung (CTA) [XM]. */
const Footer: React.FC<{ c: Extract<SlCue, { type: "footer" }> }> = ({ c }) => {
  const k = useIn(c.at, c.startMs, 12);
  const line: React.CSSProperties = { width: 110 * k, height: 6, background: SL.tealDeep };
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: c.y ?? 1540, display: "flex", alignItems: "center", justifyContent: "center", gap: 30, fontFamily: FONTS.serif, fontWeight: 700, fontSize: 96, letterSpacing: "0.04em", textTransform: "uppercase", color: SL.tealDeep, whiteSpace: "nowrap" }}>
      <i style={line} />
      <span style={{ paddingTop: "0.12em", textShadow: "0 4px 0 rgba(255,255,255,.9)", opacity: k, translate: `0 ${(1 - k) * 60}px` }}>{c.text}</span>
      <i style={line} />
    </div>
  );
};

/** Vao/ra mem: 8f@30 noi len, 9f@30 cuoi troi len + nhoe + mo (khong cat cung). */
const Soft: React.FC<{ dur30: number; children: React.ReactNode; enter?: boolean }> = ({ dur30, children, enter = true }) => {
  const f = useFrame30();
  const i = enter ? interpolate(f, [0, 8], [0, 1], { ...clamp, easing: easeOut }) : 1;
  const x = interpolate(f, [dur30 - 9, dur30], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const blur = x * 10;
  return <AbsoluteFill style={{ opacity: Math.min(i * 1.4, 1) * (1 - x), translate: `0 ${(1 - i) * 18 - x * 30}px`, filter: blur > 0.05 ? `blur(${blur}px)` : undefined }}>{children}</AbsoluteFill>;
};

export type SoLonPlan = {
  source: string;
  matte?: string; // WebM alpha chi co nguoi -> chu "big"/"number" nam SAU nguoi
  fps: number;
  durationMs: number;
  segments?: Array<{ srcStartMs: number; srcEndMs: number; zoom?: number }>; // cat bo khoang lang/hong (mac dinh: ca video)
  grade?: boolean; // mau theo mau: sang 1.02, tuong phan 1.06, bao hoa 1.04, vignette .15 [XM]
  cues: SlCue[]; // moc thoi gian theo TIMELINE DAU RA
  broll?: SlBroll[]; // canh tram thay hinh (giong giu nguyen)
  words?: WbwWord[];
  wordsY?: number;
  accentRe?: string;
  wordsOutline?: number;
  sfx?: boolean;
  sfxVolume?: number;
  sfxSound?: SfxName; // 1 am cho moi hieu ung (vd "mouse" = click chuot) — thay bang SFX_BY_TYPE
};

const BEHIND: SlCue["type"][] = ["big", "number"];
// SFX giau cao tan (do >5 kHz): swish -22, sparkle -22, hud -23, paper -20, blip8 -15 dB
const SFX_BY_TYPE: Record<SlCue["type"], SfxName> = { big: "swish", number: "hud", card: "swish", hand: "sparkle", chips: "blip8", report: "paper", pixels: "swish", footer: "sparkle" };

const cueSfx = (c: SlCue, all?: SfxName): Array<{ ms: number; sfx: SfxName }> => {
  if (c.sfx === "none") return [];
  const s = (c.sfx as SfxName) ?? all ?? SFX_BY_TYPE[c.type];
  if (c.type === "chips") return c.items.map((it) => ({ ms: it.at, sfx: s }));
  if (c.type === "card") return [{ ms: (c.big.find((w) => w.v) ?? c.big[0]).at, sfx: s }];
  return [{ ms: (c as { at: number }).at, sfx: s }];
};

export const SoLonEdit: React.FC<{ plan: SoLonPlan }> = ({ plan }) => {
  const { fps } = useVideoConfig();
  const toF = (ms: number) => Math.round((ms / 1000) * fps);
  const segs = plan.segments ?? [{ srcStartMs: 0, srcEndMs: plan.durationMs }];
  const filter = plan.grade === false ? undefined : "brightness(1.02) contrast(1.06) saturate(1.04)";

  const Layer: React.FC<{ src: string; matte?: boolean }> = ({ src, matte }) => {
    let cursor = 0;
    return (
      <>
        {segs.map((s, i) => {
          const from = cursor;
          const dur = toF(s.srcEndMs) - toF(s.srcStartMs);
          cursor += dur;
          return (
            <Sequence key={i} from={from} durationInFrames={dur} name={`${matte ? "Nguoi" : "Shot"} ${i + 1}`}>
              <AbsoluteFill style={{ scale: s.zoom ?? 1, transformOrigin: "50% 35%", filter }}>
                <OffthreadVideo src={staticFile(src)} trimBefore={toF(s.srcStartMs)} trimAfter={toF(s.srcEndMs)} transparent={matte} muted={matte} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </AbsoluteFill>
            </Sequence>
          );
        })}
      </>
    );
  };
  const renderCue = (c: SlCue, i: number) => {
    const dur = Math.max(4, toF(c.endMs) - toF(c.startMs));
    const dur30 = (dur * 30) / fps;
    const body =
      c.type === "big" ? <Big c={c} /> : c.type === "number" ? <NumberBig c={c} /> : c.type === "card" ? <Card c={c} /> : c.type === "hand" ? <Hand c={c} /> : c.type === "chips" ? <Chips c={c} /> : c.type === "report" ? <Report c={c} /> : c.type === "pixels" ? <Pixels c={c} /> : <Footer c={c} />;
    return (
      <Sequence key={i} from={toF(c.startMs)} durationInFrames={dur} name={`${c.type} ${i + 1}`}>
        {c.type === "pixels" ? body : <Soft dur30={dur30} enter={c.type !== "big" && c.type !== "number"}>{body}</Soft>}
      </Sequence>
    );
  };
  const sfx: SfxCue[] = plan.cues.flatMap((c) => cueSfx(c, plan.sfxSound)).map((x) => ({ frame: toF(x.ms) + Math.round(fps * 0.02), sfx: x.sfx, volume: plan.sfxVolume ?? 0.6 }));

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Layer src={plan.source} />
      {plan.broll ? <BrollLayer items={plan.broll} /> : null}
      <AbsoluteFill>{plan.cues.map((c, i) => (BEHIND.includes(c.type) ? renderCue(c, i) : null))}</AbsoluteFill>
      {plan.matte ? <MatteGate items={plan.broll ?? []}><Layer src={plan.matte} matte /></MatteGate> : null}
      {plan.grade === false ? null : <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.15) 100%)" }} />}
      <AbsoluteFill>{plan.cues.map((c, i) => (BEHIND.includes(c.type) ? null : renderCue(c, i)))}</AbsoluteFill>
      {plan.words ? <WordByWord words={plan.words} y={plan.wordsY} accentRe={plan.accentRe} outline={plan.wordsOutline ?? 10} /> : null}
      {plan.sfx === false ? null : <SfxTrack cues={sfx} />}
    </AbsoluteFill>
  );
};
