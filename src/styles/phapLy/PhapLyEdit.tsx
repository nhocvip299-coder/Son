/**
 * Mau "Phap Ly Xanh Dem" — hoc tu mau AutoSocial "phap-ly-xanh-dem" (catalog cong khai: mau, co, vi tri, font).
 *  - man: man xanh toan khung, cau o giua Inter 500, tu khoa Playfair nghieng; tung tu hien roi tan      (pl-man)
 *  - nua: dai xanh phia tren cao 560 + 2 the trang (dong nho xam, so/dong dam, o mau)                 (pl-nua)
 *  - ds:  the trang danh sach kiem, dau ✓ tron xanh, tung dong hien theo loi                          (pl-ds)
 *  - so:  the "so" hong nghieng 5°, vien trai dam, roi xuong canh dau                                 (pl-so)
 *  - dau: dau tron do nghieng -14°, vong trong net dut, dong xuong                                     (pl-dau)
 *  - gia: vien cam co o "!" trang, phat sang                                                           (pl-gia)
 *  - pd:  phu de nguc y 1070: dong nho + dong to, tu khoa Playfair nghieng xanh nhat, nen toi toa tron   (pl-pd)
 * Moi moc thoi gian (ms) tuyet doi tren timeline dau ra. Chuyen dong theo frame@30 -> muot o 60 FPS.
 */
import React from "react";
import { AbsoluteFill, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import { FONTS } from "../../lib/fonts";
import { useFrame30, type SfxCue, type SfxName } from "../../lib/theme";
import { SfxTrack } from "../../compositions/shared";
import { WordByWord, type WbwWord } from "../textPresets/capcut/WordByWord";
import { BrollLayer, type SlBroll } from "../soLon/SoLonBroll";

export const PL = {
  blue: "#2F7DE1",
  blueGrad: "linear-gradient(100deg,#2F7DE1 0%,#4C98F2 30%,#2B74D6 55%,#5AA4F5 78%,#2F7DE1 100%)",
  grey: "#5B6B88",
  ink: "#0E1F3D",
  line: "#E3E9F3",
  key: "#8FC0FF",
  pink0: "#FFC4D2",
  pink1: "#F58BA6",
  pinkEdge: "#D9506F",
  red: "#FF5B4A",
  orange: "#FF7A2F",
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const back = Easing.bezier(0.34, 1.56, 0.64, 1);
const PAD: React.CSSProperties = { paddingTop: "0.12em" };
const msTo30 = (ms: number) => (ms / 1000) * 30;
const SHADOW_TXT = "0 2px 10px rgba(0,0,0,.55), 0 0 2px rgba(0,0,0,.4)";

export type PlWord = { t: string; at: number; v?: boolean };
type Base = { startMs: number; endMs: number; sfx?: SfxName | "none" };
export type PlCue = Base &
  (
    | { type: "man"; words: PlWord[] }
    | { type: "nua"; cards: Array<{ big?: string; small: string; em: string; at: number; color?: string }> }
    | { type: "ds"; title: string; rows: Array<{ t: string; at: number }>; y?: number }
    | { type: "so"; b: string; s: string; at: number; x?: number; y?: number }
    | { type: "dau"; b: string; s: string; at: number; x?: number; y?: number }
    | { type: "gia"; text: string; at: number; y?: number }
    | { type: "pd"; small?: PlWord[]; big: PlWord[]; y?: number }
  );

const useIn = (atMs: number, startMs: number, len = 8, ease = easeOut) => {
  const f = useFrame30();
  return interpolate(f, [msTo30(atMs - startMs), msTo30(atMs - startMs) + len], [0, 1], { ...clamp, easing: ease });
};

/** Tu hien tu nhoe + troi nhe len. */
const W: React.FC<{ w: PlWord; i: number; start: number; keyStyle?: React.CSSProperties }> = ({ w, i, start, keyStyle }) => {
  const k = useIn(w.at, start, 7);
  return (
    <span style={{ display: "inline-block", whiteSpace: "pre", opacity: k, filter: k < 1 ? `blur(${(1 - k) * 10}px)` : undefined, translate: `0 ${(1 - k) * 14}px`, ...(w.v ? keyStyle : null) }}>
      {(i ? " " : "") + w.t}
    </span>
  );
};
const KEY_SERIF: React.CSSProperties = { fontFamily: FONTS.serif, fontStyle: "italic", fontWeight: 500, letterSpacing: "-0.01em" };

/** Man xanh toan khung. */
const Man: React.FC<{ c: Extract<PlCue, { type: "man" }>; dur30: number }> = ({ c, dur30 }) => {
  const f = useFrame30();
  const inK = interpolate(f, [0, 6], [0, 1], { ...clamp, easing: easeOut });
  const out = interpolate(f, [dur30 - 7, dur30], [0, 1], clamp);
  const sheen = interpolate(f, [0, dur30], [-20, 20], clamp);
  return (
    <AbsoluteFill style={{ background: PL.blueGrad, backgroundSize: "160% 100%", backgroundPosition: `${50 + sheen}% 50%`, opacity: inK * (1 - out), filter: out > 0.02 ? `blur(${out * 14}px)` : undefined, scale: 1.04 - 0.04 * inK + out * 0.03 }}>
      <AbsoluteFill style={{ background: "repeating-linear-gradient(90deg, rgba(255,255,255,.05) 0 2px, transparent 2px 120px)" }} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 90px" }}>
        <div style={{ fontFamily: FONTS.inter, fontWeight: 500, fontSize: 96, letterSpacing: "-0.03em", lineHeight: 1.18, color: "#fff", textAlign: "center", textShadow: "0 6px 30px rgba(10,40,110,.35)", ...PAD }}>
          {c.words.map((w, i) => (
            <W key={i} w={w} i={i} start={c.startMs} keyStyle={{ ...KEY_SERIF, fontSize: 112 }} />
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Dai xanh phia tren + 2 the trang. */
const Nua: React.FC<{ c: Extract<PlCue, { type: "nua" }> }> = ({ c }) => {
  const f = useFrame30();
  const band = interpolate(f, [0, 9], [0, 1], { ...clamp, easing: easeOut });
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 560, background: PL.blueGrad, translate: `0 ${(band - 1) * 100}%`, boxShadow: "0 24px 60px rgba(5,20,60,.45)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, display: "flex", justifyContent: "center", gap: 44, fontFamily: FONTS.inter }}>
        {c.cards.map((x, i) => (
          <NuaCard key={i} x={x} start={c.startMs} />
        ))}
      </div>
    </>
  );
};
const NuaCard: React.FC<{ x: { big?: string; small: string; em: string; at: number; color?: string }; start: number }> = ({ x, start }) => {
  const k = useIn(x.at, start, 10, back);
  const k2 = useIn(x.at + 120, start, 9);
  return (
    <div style={{ width: 380, padding: "26px 26px 30px", borderRadius: 28, background: "#fff", boxShadow: "0 24px 50px rgba(5,20,60,.35)", opacity: Math.min(1, k * 1.6), scale: 0.75 + 0.25 * k, translate: `0 ${(1 - k) * 60}px`, display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ height: 120, borderRadius: 18, background: x.color ?? `linear-gradient(135deg, #6FB0FF, ${PL.blue})`, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 800, fontSize: 66, letterSpacing: "-0.03em", ...PAD }}>
        <span style={{ opacity: k2, scale: 0.8 + 0.2 * k2 }}>{x.big ?? x.em.split(" ")[0]}</span>
      </div>
      <small style={{ fontWeight: 600, fontSize: 30, color: PL.grey, ...PAD }}>{x.small}</small>
      <b style={{ fontWeight: 800, fontSize: 44, color: PL.ink, lineHeight: 1.1, letterSpacing: "-0.02em", ...PAD }}>{x.em}</b>
    </div>
  );
};

/** The danh sach kiem. */
const Ds: React.FC<{ c: Extract<PlCue, { type: "ds" }> }> = ({ c }) => {
  const f = useFrame30();
  const box = interpolate(f, [0, 8], [0, 1], { ...clamp, easing: easeOut });
  return (
    <div style={{ position: "absolute", left: 110, width: 860, top: c.y ?? 960, borderRadius: 30, background: "#fff", padding: "34px 44px 18px", boxSizing: "border-box", boxShadow: "0 30px 70px rgba(0,0,0,.45)", fontFamily: FONTS.inter, opacity: box, scale: 0.92 + 0.08 * box, translate: `0 ${(1 - box) * 40}px` }}>
      <h5 style={{ margin: 0, fontWeight: 700, fontSize: 36, color: PL.grey, ...PAD }}>{c.title}</h5>
      {c.rows.map((r, i) => (
        <DsRow key={i} r={r} start={c.startMs} />
      ))}
    </div>
  );
};
const DsRow: React.FC<{ r: { t: string; at: number }; start: number }> = ({ r, start }) => {
  const k = useIn(r.at, start, 8);
  const tick = useIn(r.at + 80, start, 8, back);
  const h = interpolate(k, [0, 1], [0, 104]);
  return (
    <div style={{ height: h, overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 24, height: 104, borderTop: `2px solid ${PL.line}`, opacity: k, translate: `${(1 - k) * -30}px 0` }}>
        <svg viewBox="0 0 58 58" style={{ flex: "none", width: 58, height: 58, scale: tick, rotate: `${(1 - tick) * -60}deg` }}>
          <circle cx={29} cy={29} r={29} fill={PL.blue} />
          <path d="M17 30 L25.5 38.5 L42 21" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={40} strokeDashoffset={40 * (1 - tick)} />
        </svg>
        <b style={{ fontWeight: 700, fontSize: 48, color: PL.ink, letterSpacing: "-0.02em", whiteSpace: "nowrap", ...PAD }}>{r.t}</b>
      </div>
    </div>
  );
};

/** The so hong nghieng. */
const So: React.FC<{ c: Extract<PlCue, { type: "so" }> }> = ({ c }) => {
  const k = useIn(c.at, c.startMs, 12, back);
  return (
    <div style={{ position: "absolute", left: c.x ?? 680, top: c.y ?? 330, width: 330, padding: "28px 30px 30px 34px", boxSizing: "border-box", borderRadius: 18, background: `linear-gradient(160deg, ${PL.pink0}, ${PL.pink1})`, borderLeft: `16px solid ${PL.pinkEdge}`, boxShadow: "0 30px 60px rgba(0,0,0,.45)", fontFamily: FONTS.inter, color: "#5A1023", rotate: `${5 + (1 - k) * 18}deg`, translate: `0 ${(1 - k) * -260}px`, opacity: Math.min(1, k * 2) }}>
      <b style={{ display: "block", fontWeight: 800, fontSize: 46, letterSpacing: "-0.02em", ...PAD }}>{c.b}</b>
      <span style={{ display: "block", fontWeight: 600, fontSize: 32, marginTop: 4, ...PAD }}>{c.s}</span>
      <div style={{ height: 4, background: "rgba(90,16,35,.3)", marginTop: 22, borderRadius: 2 }} />
      <div style={{ height: 4, width: "70%", background: "rgba(90,16,35,.3)", marginTop: 16, borderRadius: 2 }} />
    </div>
  );
};

/** Dau tron do dong xuong. */
const Dau: React.FC<{ c: Extract<PlCue, { type: "dau" }> }> = ({ c }) => {
  const f = useFrame30();
  const t = f - msTo30(c.at - c.startMs);
  const s = interpolate(t, [0, 5, 8, 11], [2.2, 0.92, 1.04, 1], clamp);
  const o = interpolate(t, [0, 3], [0, 1], clamp);
  const ring = interpolate(t, [4, 16], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: c.x ?? 60, top: c.y ?? 300 }}>
      <div style={{ position: "absolute", left: 150, top: 150, width: 300, height: 300, margin: -150, borderRadius: "50%", border: `6px solid ${PL.red}`, opacity: (1 - ring) * 0.8 * (ring > 0 ? 1 : 0), scale: 1 + ring * 0.6 }} />
      <div style={{ width: 300, height: 300, borderRadius: "50%", border: `10px solid ${PL.red}`, boxSizing: "border-box", background: "rgba(20,6,6,.45)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", rotate: "-14deg", scale: s, opacity: o, fontFamily: FONTS.inter, color: PL.red, textAlign: "center", boxShadow: "0 0 40px rgba(255,91,74,.35)" }}>
        <div style={{ position: "absolute", inset: 14, borderRadius: "50%", border: `3px dashed ${PL.red}`, opacity: 0.85 }} />
        <b style={{ fontWeight: 800, fontSize: 36, textTransform: "uppercase", letterSpacing: "0.02em", lineHeight: 1.1, padding: "0 30px", ...PAD }}>{c.b}</b>
        <span style={{ fontWeight: 600, fontSize: 26, marginTop: 6, ...PAD }}>{c.s}</span>
      </div>
    </div>
  );
};

/** Vien cam "!". */
const Gia: React.FC<{ c: Extract<PlCue, { type: "gia" }> }> = ({ c }) => {
  const k = useIn(c.at, c.startMs, 10, back);
  const f = useFrame30();
  const pulse = 0.6 + 0.4 * Math.sin(f / 6);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: c.y ?? 1360, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "12px 44px 12px 14px", borderRadius: 999, background: PL.orange, boxShadow: `0 0 ${30 + 30 * pulse}px rgba(255,122,47,.6), 0 14px 30px rgba(0,0,0,.35)`, fontFamily: FONTS.inter, color: "#fff", opacity: Math.min(1, k * 1.6), scale: 0.6 + 0.4 * k }}>
        <span style={{ width: 76, height: 76, borderRadius: "50%", background: "#fff", color: PL.orange, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 52 }}>!</span>
        <b style={{ fontWeight: 800, fontSize: 58, letterSpacing: "-0.02em", whiteSpace: "nowrap", ...PAD }}>{c.text}</b>
      </div>
    </div>
  );
};

/** Phu de nguc. */
const Pd: React.FC<{ c: Extract<PlCue, { type: "pd" }> }> = ({ c }) => {
  const f = useFrame30();
  const bg = interpolate(f, [0, 8], [0, 1], clamp);
  const len = c.big.reduce((a, w) => a + w.t.length + 1, 0);
  const size = Math.min(100, Math.floor(960 / (len * 0.58)));
  return (
    <>
      <div style={{ position: "absolute", left: -200, right: -200, top: (c.y ?? 1070) - 230, height: 560, background: "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(2,8,24,.84), rgba(2,8,24,0))", opacity: bg }} />
      <div style={{ position: "absolute", left: 30, right: 30, top: c.y ?? 1070, textAlign: "center", color: "#fff", fontFamily: FONTS.inter, textShadow: SHADOW_TXT }}>
        {c.small ? (
          <div style={{ fontWeight: 500, fontSize: 44, lineHeight: 1.25, ...PAD }}>
            {c.small.map((w, i) => (
              <W key={i} w={w} i={i} start={c.startMs} keyStyle={{ ...KEY_SERIF, color: PL.key }} />
            ))}
          </div>
        ) : null}
        <div style={{ fontWeight: 600, fontSize: size, lineHeight: 1.12, letterSpacing: "-0.03em", whiteSpace: "nowrap", ...PAD }}>
          {c.big.map((w, i) => (
            <W key={i} w={w} i={i} start={c.startMs} keyStyle={{ ...KEY_SERIF, color: PL.key, fontSize: size * 1.08, textShadow: `0 0 24px rgba(143,192,255,.55), ${SHADOW_TXT}` }} />
          ))}
        </div>
      </div>
    </>
  );
};

/** Vao/thoat mem cho moi cue (tru man tu xu ly). */
const Soft: React.FC<{ dur30: number; children: React.ReactNode }> = ({ dur30, children }) => {
  const f = useFrame30();
  const x = interpolate(f, [dur30 - 8, dur30], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return <AbsoluteFill style={{ opacity: 1 - x, translate: `0 ${-x * 24}px`, filter: x > 0.02 ? `blur(${x * 10}px)` : undefined }}>{children}</AbsoluteFill>;
};

export type PhapLyPlan = {
  source: string;
  fps: number;
  durationMs: number;
  grade?: boolean;
  cues: PlCue[];
  broll?: SlBroll[];
  words?: WbwWord[];
  wordsY?: number;
  accentRe?: string;
  wordsOutline?: number;
  sfx?: boolean;
  sfxVolume?: number;
};

const SFX_BY_TYPE: Record<PlCue["type"], SfxName> = { man: "whoosh", nua: "pop", ds: "blip8", so: "paper", dau: "impact", gia: "ding", pd: "swish" };
const cueSfx = (c: PlCue): Array<{ ms: number; sfx: SfxName }> => {
  if (c.sfx === "none") return [];
  const s = (c.sfx as SfxName) ?? SFX_BY_TYPE[c.type];
  if (c.type === "ds") return [{ ms: c.startMs, sfx: "swish" as SfxName }, ...c.rows.map((r) => ({ ms: r.at, sfx: s }))];
  if (c.type === "nua") return [{ ms: c.startMs, sfx: "whoosh" as SfxName }, ...c.cards.map((r) => ({ ms: r.at, sfx: s }))];
  if (c.type === "man") return [{ ms: c.startMs, sfx: s }];
  if (c.type === "pd") return [{ ms: (c.big.find((w) => w.v) ?? c.big[0]).at, sfx: s }];
  return [{ ms: c.at, sfx: s }];
};

export const PhapLyEdit: React.FC<{ plan: PhapLyPlan }> = ({ plan }) => {
  const { fps } = useVideoConfig();
  const toF = (ms: number) => Math.round((ms / 1000) * fps);
  const filter = plan.grade === false ? undefined : "brightness(1.02) contrast(1.06) saturate(1.04)";
  const order = (c: PlCue) => (c.type === "man" ? 1 : 0); // man xanh nam tren cung
  const renderCue = (c: PlCue, i: number) => {
    const dur = Math.max(4, toF(c.endMs) - toF(c.startMs));
    const dur30 = (dur * 30) / fps;
    const body =
      c.type === "man" ? <Man c={c} dur30={dur30} /> : c.type === "nua" ? <Nua c={c} /> : c.type === "ds" ? <Ds c={c} /> : c.type === "so" ? <So c={c} /> : c.type === "dau" ? <Dau c={c} /> : c.type === "gia" ? <Gia c={c} /> : <Pd c={c} />;
    return (
      <Sequence key={i} from={toF(c.startMs)} durationInFrames={dur} name={`${c.type} ${i + 1}`}>
        {c.type === "man" ? body : <Soft dur30={dur30}>{body}</Soft>}
      </Sequence>
    );
  };
  const sfx: SfxCue[] = plan.cues.flatMap(cueSfx).map((x) => ({ frame: toF(x.ms) + Math.round(fps * 0.02), sfx: x.sfx, volume: plan.sfxVolume ?? 0.6 }));
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ filter }}>
        <OffthreadVideo src={staticFile(plan.source)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      {plan.broll ? <BrollLayer items={plan.broll} /> : null}
      {plan.grade === false ? null : <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.15) 100%)" }} />}
      <AbsoluteFill>{plan.cues.map((c, i) => (order(c) === 0 ? renderCue(c, i) : null))}</AbsoluteFill>
      {plan.words ? <WordByWord words={plan.words} y={plan.wordsY} accentRe={plan.accentRe} outline={plan.wordsOutline ?? 10} /> : null}
      <AbsoluteFill>{plan.cues.map((c, i) => (order(c) === 1 ? renderCue(c, i) : null))}</AbsoluteFill>
      {plan.sfx === false ? null : <SfxTrack cues={sfx} />}
    </AbsoluteFill>
  );
};
