/**
 * Mau "Chuyen Gia Pop" (AutoSocial `caption-pop`, bo "or" cam) — dung lai tu CSS catalog cong khai, KHONG tach nen:
 *  - kl:    chu Oswald in hoa KHONG LO chuyen sac vang→cam (.or-kl) dat o khoang trong tren dau / duoi chan
 *  - cap:   dong trang nho + cum cam dam phat sang (.or-cap) tung tu theo loi, lop toi bau duc phia sau (.or-nen)
 *  - dt:    nen toi + dien thoai den, tin nhan xam (ban) / cam (ai) bat lan luot (.or-dt)
 *  - tia:   chum tia sang trang nhon toa tu dau roi xoay cham (.or-tia) — bam dau theo head track
 *  - tk:    thanh tim kiem trang go tung ky tu + nut den nhap (.or-tk), tuy chon vong cam quanh dau (.or-vong)
 *  - trang: nen trang + buc cam + bong nguoi gio tay + chu nho cam / chu den rat to (.or-trang)
 *  - kinh:  the kinh mo liet ke (.cp-kinh)
 * Moc ms tuyet doi; chuyen dong theo frame@30 -> muot o 60 FPS.
 */
import React from "react";
import { AbsoluteFill, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import { FONTS } from "../../lib/fonts";
import { useFrame30, type SfxCue, type SfxName } from "../../lib/theme";
import { SfxTrack } from "../../compositions/shared";
import { WordByWord, type WbwWord } from "../textPresets/capcut/WordByWord";

export const CP = {
  orange: "#FF8A1F",
  amber: "#FFB23A",
  gold: "#FFD24A",
  deep: "#D9480F",
  brown: "#C9701C",
  ink: "#1A1A1A",
  klGrad: "linear-gradient(180deg,#FFD24A 0%,#FF8A1F 55%,#D9480F 100%)",
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const back = Easing.bezier(0.34, 1.56, 0.64, 1);
const msTo30 = (ms: number) => (ms / 1000) * 30;
const VN = `${FONTS.body}, sans-serif`;
const OSW = `${FONTS.condensed}, sans-serif`;

export type CpWord = { t: string; at: number; v?: boolean };
export type Head = { ms: number; x: number; y: number; r: number };
type Base = { startMs: number; endMs: number; sfx?: "none" };
export type CpCue = Base &
  (
    | { type: "kl"; lines: string[]; at: number; y?: number; size?: number }
    | { type: "cap"; small?: CpWord[]; big: CpWord[]; y?: number }
    | { type: "dt"; title: string; msgs: Array<{ t: string; at: number; ai?: boolean }> }
    | { type: "tia"; at: number; n?: number; len?: number }
    | { type: "tk"; text: string; at: number; typeMs?: number; y?: number; ring?: number }
    | { type: "trang"; small: string; big: string; at: number; smallAt?: number }
    | { type: "kinh"; title: string; rows: Array<{ t: string; at: number }>; y?: number }
  );

const useIn = (atMs: number, startMs: number, len = 8, ease = easeOut) => {
  const f = useFrame30();
  return interpolate(f, [msTo30(atMs - startMs), msTo30(atMs - startMs) + len], [0, 1], { ...clamp, easing: ease });
};

/** Chu khong lo vang→cam: bat vuon len (truot len + phong qua dau) roi dung yen. */
const Kl: React.FC<{ c: Extract<CpCue, { type: "kl" }> }> = ({ c }) => {
  const k = useIn(c.at, c.startMs, 11, back);
  const longest = Math.max(...c.lines.map((l) => l.length));
  const size = Math.min(c.size ?? 300, Math.floor(960 / (longest * 0.56)));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: c.y ?? 90, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: OSW, fontWeight: 700, fontSize: size, lineHeight: 0.9, letterSpacing: "-.01em", textTransform: "uppercase", whiteSpace: "nowrap", opacity: Math.min(1, k * 2), translate: `0 ${(1 - k) * 40}%`, scale: 0.86 + 0.14 * k }}>
      {c.lines.map((l, i) => (
        <b key={i} style={{ display: "block", fontWeight: 700, padding: ".4em .06em .22em", margin: "-.3em 0 -.22em", background: CP.klGrad, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "drop-shadow(0 0 30px rgba(255,138,31,.45)) drop-shadow(0 6px 14px rgba(0,0,0,.35))" }}>
          {l}
        </b>
      ))}
    </div>
  );
};

const Word: React.FC<{ w: CpWord; i: number; start: number; pop?: boolean }> = ({ w, i, start, pop }) => {
  const k = useIn(w.at, start, pop ? 8 : 6, pop ? back : easeOut);
  return (
    <span style={{ display: "inline-block", whiteSpace: "pre", paddingTop: ".14em", marginTop: "-.14em", opacity: Math.min(1, k * 1.6), filter: k < 1 ? `blur(${(1 - Math.min(1, k)) * 8}px)` : undefined, scale: pop ? 0.6 + 0.4 * k : 1, translate: `0 ${(1 - k) * 14}px` }}>
      {(i ? " " : "") + w.t}
    </span>
  );
};

/** Phu de: dong trang nho + cum cam dam phat sang, nen toi bau duc. */
const Cap: React.FC<{ c: Extract<CpCue, { type: "cap" }> }> = ({ c }) => {
  const f = useFrame30();
  const bg = interpolate(f, [0, 8], [0, 1], clamp);
  const len = c.big.reduce((a, w) => a + w.t.length + 1, 0);
  const s2 = Math.min(110, Math.floor(1000 / (len * 0.58)));
  const slen = (c.small ?? []).reduce((a, w) => a + w.t.length + 1, 0);
  const s1 = Math.min(44, Math.floor(1000 / (slen * 0.56)));
  const y = c.y ?? 1360;
  return (
    <>
      <div style={{ position: "absolute", left: -60, width: 1200, top: y - 150, height: 460, opacity: bg, background: "radial-gradient(50% 50% at 50% 50%,rgba(10,6,2,.86) 0%,rgba(10,6,2,.62) 44%,rgba(10,6,2,.22) 74%,rgba(10,6,2,0) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", flexDirection: "column", alignItems: "center", whiteSpace: "nowrap", lineHeight: 1 }}>
        {c.small ? (
          <div style={{ fontFamily: VN, fontWeight: 500, fontSize: s1, color: "#fff", paddingTop: ".14em", textShadow: "0 2px 10px rgba(0,0,0,.85)" }}>
            {c.small.map((w, i) => (
              <Word key={i} w={w} i={i} start={c.startMs} />
            ))}
          </div>
        ) : null}
        <div style={{ fontFamily: VN, fontWeight: 700, fontSize: s2, letterSpacing: "-.03em", color: CP.amber, padding: ".14em .04em .1em", marginTop: "-.1em", textShadow: "0 0 14px rgba(255,140,30,.9),0 0 40px rgba(255,110,20,.6),0 4px 12px rgba(0,0,0,.6)" }}>
          {c.big.map((w, i) => (
            <Word key={i} w={w} i={i} start={c.startMs} pop />
          ))}
        </div>
      </div>
    </>
  );
};

/** Dien thoai tro chuyen nen toi. */
const Dt: React.FC<{ c: Extract<CpCue, { type: "dt" }> }> = ({ c }) => {
  const f = useFrame30();
  const up = interpolate(f, [0, 12], [0, 1], { ...clamp, easing: easeOut });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(80% 60% at 50% 50%,#1A1612 0%,#060504 100%)" }} />
      <div style={{ position: "absolute", left: "50%", top: "50%", width: 680, height: 1000, margin: "-500px 0 0 -340px", borderRadius: 70, background: "#0B0B0D", boxShadow: "0 0 0 4px #2A2A2E,0 40px 80px rgba(0,0,0,.6)", padding: "110px 34px 40px", fontFamily: VN, display: "flex", flexDirection: "column", gap: 26, translate: `0 ${(1 - up) * 300}px`, opacity: up }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 34, textAlign: "center", fontWeight: 700, fontSize: 36, color: "#EDEDED", paddingTop: ".14em" }}>{c.title}</div>
        {c.msgs.map((m, i) => (
          <Msg key={i} m={m} start={c.startMs} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
const Msg: React.FC<{ m: { t: string; at: number; ai?: boolean }; start: number }> = ({ m, start }) => {
  const k = useIn(m.at, start, 8, back);
  return (
    <div style={{ alignSelf: m.ai ? "flex-start" : "flex-end", maxWidth: 520, padding: "26px 34px", borderRadius: 34, fontSize: 46, lineHeight: 1.3, color: "#fff", paddingTop: 30, background: m.ai ? `linear-gradient(135deg,${CP.orange},${CP.deep})` : "#2B2B30", [m.ai ? "borderBottomLeftRadius" : "borderBottomRightRadius"]: 8, opacity: Math.min(1, k * 2), scale: 0.6 + 0.4 * k, transformOrigin: m.ai ? "0% 100%" : "100% 100%" } as React.CSSProperties}>
      {m.t}
    </div>
  );
};

const headAt = (track: Head[] | undefined, ms: number): Head => {
  if (!track?.length) return { ms, x: 540, y: 700, r: 60 };
  let i = track.findIndex((h) => h.ms >= ms);
  if (i <= 0) return track[Math.max(0, i)];
  const a = track[i - 1];
  const b = track[i];
  const u = (ms - a.ms) / Math.max(1, b.ms - a.ms);
  return { ms, x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, r: a.r + (b.r - a.r) * u };
};

/** Tia sang trang toa tu dau, bung ra roi xoay cham; bam dau. */
const Tia: React.FC<{ c: Extract<CpCue, { type: "tia" }>; track?: Head[] }> = ({ c, track }) => {
  const f = useFrame30();
  const k = useIn(c.at, c.startMs, 12, easeOut);
  const h = headAt(track, c.startMs + (f / 30) * 1000);
  const n = c.n ?? 14;
  const L = (c.len ?? 380) * Math.max(0.7, Math.min(1.6, h.r / 60));
  const rot = f * 0.35;
  return (
    <div style={{ position: "absolute", left: h.x, top: h.y, width: 0, height: 0, opacity: k }}>
      {Array.from({ length: n }, (_, i) => {
        const ang = -180 + (180 / (n - 1)) * i + rot * (i % 2 ? 1 : -1) * 0.3;
        const l = L * (i % 3 === 0 ? 1 : i % 3 === 1 ? 0.78 : 0.9) * k;
        return (
          <i key={i} style={{ position: "absolute", left: h.r * 1.25, top: -7, height: 14, width: l, transformOrigin: `${-h.r * 1.25}px 50%`, rotate: `${ang}deg`, background: "linear-gradient(90deg,rgba(255,255,255,0) 0%,rgba(255,255,255,.95) 30%,rgba(255,255,255,0) 100%)", clipPath: "polygon(0 50%,100% 0,100% 100%)", filter: "drop-shadow(0 0 8px rgba(255,255,255,.8))" }} />
        );
      })}
    </div>
  );
};

/** Thanh tim kiem go tung ky tu, nut den nhap; vong cam quanh dau (tuy chon). */
const Tk: React.FC<{ c: Extract<CpCue, { type: "tk" }>; track?: Head[] }> = ({ c, track }) => {
  const f = useFrame30();
  const t = (f / 30) * 1000 + c.startMs;
  const k = interpolate(f, [0, 9], [0, 1], { ...clamp, easing: back });
  const typeMs = c.typeMs ?? 55;
  const shown = Math.max(0, Math.min(c.text.length, Math.floor((t - c.at) / typeMs)));
  const doneAt = c.at + c.text.length * typeMs;
  const click = interpolate(t, [doneAt + 150, doneAt + 250, doneAt + 400], [1, 0.82, 1], clamp);
  const ringK = interpolate(t, [doneAt + 200, doneAt + 500], [0, 1], { ...clamp, easing: back });
  const h = headAt(track, t);
  const s = (c.ring ?? 0) * Math.max(0.6, h.r / 60);
  return (
    <>
      {c.ring ? <div style={{ position: "absolute", left: h.x, top: h.y, width: s, height: s, margin: `${-s / 2}px 0 0 ${-s / 2}px`, borderRadius: "50%", border: `${Math.max(8, s * 0.036)}px solid ${CP.orange}`, boxSizing: "border-box", boxShadow: "0 0 40px rgba(255,138,31,.8),inset 0 0 30px rgba(255,138,31,.5)", opacity: ringK, scale: 0.5 + 0.5 * ringK }} /> : null}
      <div style={{ position: "absolute", left: 70, right: 70, top: c.y ?? 1180, height: 110, borderRadius: 999, background: "#fff", boxShadow: "0 18px 40px rgba(0,0,0,.45)", display: "flex", alignItems: "center", padding: "0 16px 0 40px", fontFamily: VN, fontWeight: 500, fontSize: 38, color: CP.ink, whiteSpace: "nowrap", overflow: "hidden", scale: `${0.3 + 0.7 * k} 1`, opacity: Math.min(1, k * 2) }}>
        <span style={{ flex: 1, overflow: "hidden", paddingTop: ".14em" }}>
          {c.text.slice(0, shown)}
          <span style={{ opacity: shown < c.text.length && Math.floor(f / 8) % 2 === 0 ? 1 : shown < c.text.length ? 0 : 0, color: CP.orange }}>|</span>
        </span>
        <u style={{ textDecoration: "none", flex: "none", width: 80, height: 80, borderRadius: "50%", background: "#111", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, scale: click }}>➜</u>
      </div>
    </>
  );
};

/** Nen trang + buc cam + bong nguoi gio tay vuon len. */
const Trang: React.FC<{ c: Extract<CpCue, { type: "trang" }> }> = ({ c }) => {
  const ks = useIn(c.smallAt ?? c.startMs, c.startMs, 8);
  const kb = useIn(c.at, c.startMs, 9, back);
  const kp = useIn(c.startMs, c.startMs, 14);
  const rise = useIn(c.at, c.startMs, 16, easeOut);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg,#FFFFFF 0%,#F4EEE6 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontFamily: VN, whiteSpace: "nowrap", lineHeight: 1 }}>
        <small style={{ display: "block", fontWeight: 500, fontSize: 44, color: CP.brown, paddingTop: ".14em", opacity: ks, translate: `0 ${(1 - ks) * 16}px` }}>{c.small}</small>
        <b style={{ display: "block", fontWeight: 800, fontSize: Math.min(120, Math.floor(1000 / (c.big.length * 0.55))), letterSpacing: "-.04em", color: CP.ink, paddingTop: ".14em", opacity: Math.min(1, kb * 2), scale: 0.8 + 0.2 * kb }}>{c.big}</b>
      </div>
      <div style={{ position: "absolute", left: "50%", top: 1240, width: 520, height: 220, marginLeft: -260, opacity: kp }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(50% 50% at 50% 50%,#FFB23A 0%,rgba(255,138,31,.6) 40%,rgba(255,138,31,0) 75%)", filter: "blur(4px)", opacity: 0.5 + 0.5 * rise }} />
        <div style={{ position: "absolute", left: 110, right: 110, top: 70, height: 420, background: "linear-gradient(180deg,#C9701C,#7A3A0A)", clipPath: "polygon(6% 0,94% 0,100% 100%,0 100%)" }} />
      </div>
      <div style={{ position: "absolute", left: "50%", top: 640 - 40 * rise, width: 300, marginLeft: -150, opacity: kp }}>
        <svg viewBox="0 0 300 640" width={300} height={640} style={{ filter: "drop-shadow(0 20px 30px rgba(0,0,0,.25))" }}>
          <g fill="#151515">
            <circle cx="150" cy="78" r="56" />
            <path d="M92 150 Q150 128 208 150 L222 360 L190 360 L186 620 L156 620 L150 400 L144 620 L114 620 L110 360 L78 360 Z" />
            <path d="M200 160 Q236 120 238 40 L262 44 Q262 150 214 205 Z" style={{ transformOrigin: "205px 170px", rotate: `${(1 - rise) * 60}deg` }} />
            <path d="M100 160 Q70 230 74 330 L98 328 Q100 250 118 205 Z" />
          </g>
        </svg>
      </div>
    </AbsoluteFill>
  );
};

/** The kinh mo liet ke. */
const Kinh: React.FC<{ c: Extract<CpCue, { type: "kinh" }> }> = ({ c }) => {
  const k = useIn(c.startMs, c.startMs, 9, back);
  return (
    <div style={{ position: "absolute", left: 150, right: 150, top: c.y ?? 1240, padding: "30px 34px 22px", borderRadius: 22, background: "rgba(20,14,8,.42)", border: "2px solid rgba(255,255,255,.4)", backdropFilter: "blur(14px) brightness(.85)", WebkitBackdropFilter: "blur(14px) brightness(.85)", textAlign: "center", fontFamily: VN, color: "#fff", opacity: Math.min(1, k * 2), scale: 0.85 + 0.15 * k, boxShadow: "0 20px 50px rgba(0,0,0,.35)" }}>
      <div style={{ fontWeight: 800, fontSize: 32, letterSpacing: ".06em", textTransform: "uppercase", marginBottom: 14, color: CP.amber, paddingTop: ".14em" }}>{c.title}</div>
      {c.rows.map((r, i) => (
        <Row key={i} r={r} start={c.startMs} />
      ))}
    </div>
  );
};
const Row: React.FC<{ r: { t: string; at: number }; start: number }> = ({ r, start }) => {
  const k = useIn(r.at, start, 8, back);
  return (
    <div style={{ fontWeight: 600, fontSize: 52, margin: "8px 0", paddingTop: ".14em", whiteSpace: "nowrap", opacity: Math.min(1, k * 2), scale: 0.7 + 0.3 * k }}>
      <span style={{ color: CP.amber, margin: "0 16px" }}>•</span>
      {r.t}
      <span style={{ color: CP.amber, margin: "0 16px" }}>•</span>
    </div>
  );
};

const Soft: React.FC<{ dur30: number; children: React.ReactNode }> = ({ dur30, children }) => {
  const f = useFrame30();
  const x = interpolate(f, [dur30 - 8, dur30], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return <AbsoluteFill style={{ opacity: 1 - x, translate: `0 ${-x * 24}px`, filter: x > 0.02 ? `blur(${x * 10}px)` : undefined }}>{children}</AbsoluteFill>;
};
const FullIn: React.FC<{ dur30: number; children: React.ReactNode }> = ({ dur30, children }) => {
  const f = useFrame30();
  const i = interpolate(f, [0, 7], [0, 1], { ...clamp, easing: easeOut });
  const o = interpolate(f, [dur30 - 7, dur30], [0, 1], clamp);
  return <AbsoluteFill style={{ opacity: i * (1 - o), scale: 1.05 - 0.05 * i + 0.03 * o, filter: o > 0.02 ? `blur(${o * 14}px)` : undefined }}>{children}</AbsoluteFill>;
};

export type CgPopPlan = {
  source: string;
  fps: number;
  durationMs: number;
  cues: CpCue[];
  head?: Head[];
  words?: WbwWord[];
  wordsY?: number;
  accentRe?: string;
  wordsOutline?: number;
  sfx?: boolean;
  sfxVolume?: number;
};

const FULL: CpCue["type"][] = ["dt", "trang"];

// Bo SFX C (scripts/style/sfx_kit_vang.py, file vd-c-*): pop cho tin nhan / dong liet ke, tick cho cum cam.
type Ev = { ms: number; name: string; vol: number; pre?: number; strong?: boolean };
const PRE = 0.4;
const events = (cues: CpCue[]): Ev[] => {
  const ev: Ev[] = [];
  let key = 0;
  let row = 0;
  for (const c of cues) {
    if (c.sfx === "none") continue;
    if (c.type === "kl") ev.push({ ms: c.at, name: "word", vol: 0.6, pre: PRE, strong: true });
    else if (c.type === "trang") ev.push({ ms: c.at, name: "card", vol: 0.75, pre: PRE, strong: true });
    else if (c.type === "tia") ev.push({ ms: c.at, name: "ring", vol: 0.7, strong: true });
    else if (c.type === "dt") c.msgs.forEach((m) => ev.push({ ms: m.at, name: `row${(row++ % 4) + 1}`, vol: 0.8, strong: true }));
    else if (c.type === "kinh") c.rows.forEach((r) => ev.push({ ms: r.at, name: `row${(row++ % 4) + 1}`, vol: 0.8, strong: true }));
    else if (c.type === "tk") {
      for (let i = 0; i < c.text.length; i += 2) ev.push({ ms: c.at + i * (c.typeMs ?? 55), name: `key${(i % 3) + 1}`, vol: 0.28, strong: true });
      ev.push({ ms: c.at + c.text.length * (c.typeMs ?? 55) + 180, name: "row1", vol: 0.8, strong: true });
    } else if (c.type === "cap") {
      const w = c.big[0];
      ev.push({ ms: w.at, name: `key${(key++ % 3) + 1}`, vol: 0.55 });
    }
  }
  return ev.filter((e) => e.strong || !ev.some((o) => o.strong && Math.abs(o.ms - e.ms) < 600));
};

export const CgPopEdit: React.FC<{ plan: CgPopPlan }> = ({ plan }) => {
  const { fps } = useVideoConfig();
  const toF = (ms: number) => Math.round((ms / 1000) * fps);
  const renderCue = (c: CpCue, i: number) => {
    const dur = Math.max(4, toF(c.endMs) - toF(c.startMs));
    const dur30 = (dur * 30) / fps;
    const body =
      c.type === "kl" ? <Kl c={c} /> : c.type === "cap" ? <Cap c={c} /> : c.type === "dt" ? <Dt c={c} /> : c.type === "tia" ? <Tia c={c} track={plan.head} /> : c.type === "tk" ? <Tk c={c} track={plan.head} /> : c.type === "trang" ? <Trang c={c} /> : <Kinh c={c} />;
    return (
      <Sequence key={i} from={toF(c.startMs)} durationInFrames={dur} name={`${c.type} ${i + 1}`}>
        {FULL.includes(c.type) ? <FullIn dur30={dur30}>{body}</FullIn> : <Soft dur30={dur30}>{body}</Soft>}
      </Sequence>
    );
  };
  const sfx: SfxCue[] = events(plan.cues).map((e) => ({ frame: toF(e.ms - (e.pre ?? 0) * 1000), sfx: `vd-c-${e.name}` as SfxName, volume: Math.min(1, e.vol * ((plan.sfxVolume ?? 0.6) / 0.6)) }));
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ filter: "contrast(1.08) saturate(1.1)" }}>
        <OffthreadVideo src={staticFile(plan.source)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.2) 100%)" }} />
      <AbsoluteFill>{plan.cues.map((c, i) => (!FULL.includes(c.type) ? renderCue(c, i) : null))}</AbsoluteFill>
      {plan.words ? <WordByWord words={plan.words} y={plan.wordsY} accentRe={plan.accentRe} outline={plan.wordsOutline ?? 8} /> : null}
      <AbsoluteFill>{plan.cues.map((c, i) => (FULL.includes(c.type) ? renderCue(c, i) : null))}</AbsoluteFill>
      {plan.sfx === false ? null : <SfxTrack cues={sfx} />}
    </AbsoluteFill>
  );
};
