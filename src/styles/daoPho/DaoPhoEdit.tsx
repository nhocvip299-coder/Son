/**
 * Mau "Dao Pho" — hoc tu mau "Thue Nha Dao Pho" (AutoSocial, thu vien BDS – Noi that): vua di vua noi ngoai pho,
 * chu manh nhieu lop trang + xanh ngoc hien tu nhoe theo loi, tu do canh bao tren dau, danh sach kiem vien manh,
 * the so hai muc, duong cung co cham sang, vien xanh duong nhac viec, nhan chu de mo goc trai, man nhoe trang.
 * Thong so (mau, co, vi tri) lay tu catalog cong khai cua mau [XM]; dong hoc (nhoe, truot) uoc tu video xem truoc [UD].
 * Timing hieu ung theo frame@30 -> dung o 30/60 FPS. Moi tu co moc `at` (ms tuyet doi) -> hien dung luc noi.
 */
import React from "react";
import { AbsoluteFill, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import { evolvePath } from "@remotion/paths";
import { FONTS } from "../../lib/fonts";
import { useFrame30, type SfxCue, type SfxName } from "../../lib/theme";
import { SfxTrack } from "../../compositions/shared";
import { WordByWord, type WbwWord } from "../textPresets/capcut/WordByWord";

export const DP = {
  teal: "#3FD9E8", // [XM] tu khoa phat sang
  red: "#FF4D5E", // [XM] tu canh bao
  redSoft: "#FF6B79", // [XM] so ben phai the gia
  blue: "#1E8BFF", // [XM] vien nhac viec
  dark: "6,14,20", // [XM] nen kinh toi
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const VN_PAD: React.CSSProperties = { paddingTop: "0.14em" }; // chua dau tieng Viet

export type DpWord = { t: string; at: number; v?: boolean }; // v = tu khoa xanh ngoc

type Base = { startMs: number; endMs: number; sfx?: SfxName | "none" };
export type DpCue = Base &
  (
    | { type: "duo"; small: DpWord[]; big: DpWord[]; em?: DpWord[]; y?: number; bigSize?: number }
    | { type: "red"; small?: DpWord[]; red: DpWord[]; y?: number; size?: number }
    | { type: "arc"; label: string; at: number; x?: number; y?: number }
    | { type: "list"; items: Array<{ t: string; at: number }>; x?: number; y?: number }
    | { type: "compare"; left: { small: string; big: string; at: number }; right: { small: string; big: string; at: number }; y?: number; bigSize?: number }
    | { type: "pill"; small?: string; pill: string; at: number; x?: number; y?: number }
  );

/** Thoi gian (frame@30) tu luc Sequence bat dau. */
const useT = () => useFrame30();
const msTo30 = (ms: number) => (ms / 1000) * 30;

/** Mot tu hien tu nhoe (blur + mo + nho len) dung moc `at`. */
const BlurWord: React.FC<{ w: DpWord; start: number; style?: React.CSSProperties; glow?: string }> = ({ w, start, style, glow }) => {
  const f = useT();
  const k = interpolate(f, [msTo30(w.at - start), msTo30(w.at - start) + 7], [0, 1], { ...clamp, easing: easeOut });
  return (
    <span
      style={{
        display: "inline-block",
        whiteSpace: "pre",
        opacity: k,
        filter: `blur(${(1 - k) * 12}px)`,
        translate: `0 ${(1 - k) * 10}px`,
        ...(w.v && glow ? { color: glow, textShadow: `0 0 30px ${glow}99, 0 4px 16px rgba(0,0,0,0.6)` } : {}),
        ...style,
      }}
    >
      {w.t}
    </span>
  );
};
const Words: React.FC<{ ws: DpWord[]; start: number; glow?: string }> = ({ ws, start, glow }) => (
  <>
    {ws.map((w, i) => (
      <BlurWord key={i} w={{ ...w, t: (i ? " " : "") + w.t }} start={start} glow={glow} />
    ))}
  </>
);

/** Vao/ra mem (khong cat cung): khoi chu noi len tu duoi 8 frame@30, cuoi doan troi len + nhoe + mo 9 frame@30.
 * Plan cho cac cue chong nhau ~0.2s -> cau cu dang troi di thi cau moi da noi len. */
const Exit: React.FC<{ dur30: number; children: React.ReactNode }> = ({ dur30, children }) => {
  const f = useT();
  const i = interpolate(f, [0, 8], [0, 1], { ...clamp, easing: easeOut });
  const x = interpolate(f, [dur30 - 9, dur30], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const blur = x * 10 + (1 - i) * 4;
  return (
    <AbsoluteFill style={{ opacity: Math.min(i * 1.4, 1) * (1 - x), translate: `0 ${(1 - i) * 24 - x * 34}px`, filter: blur > 0.05 ? `blur(${blur}px)` : undefined }}>
      {children}
    </AbsoluteFill>
  );
};

/** Chu manh nhieu lop: dong nho trang + dong to (tu khoa xanh ngoc) + dong manh lech phai, co lop den mo phia sau [XM]. */
const Duo: React.FC<{ c: Extract<DpCue, { type: "duo" }> }> = ({ c }) => {
  const f = useT();
  const bg = interpolate(f, [0, 6], [0, 1], { ...clamp, easing: easeOut });
  const len = c.big.reduce((a, w) => a + w.t.length + 1, 0);
  const size = Math.min(c.bigSize ?? 124, Math.floor(1000 / (len * 0.5))); // vua 1 dong
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: c.y ?? 1070, display: "flex", flexDirection: "column", alignItems: "center", color: "#fff", whiteSpace: "nowrap", isolation: "isolate" }}>
      <i
        style={{
          position: "absolute", left: "50%", top: "50%", width: 1080, height: "calc(100% + 250px)", translate: "-50% -50%", zIndex: -1, opacity: bg,
          background: `radial-gradient(50% 50% at 50% 50%, rgba(${DP.dark},.72) 0%, rgba(${DP.dark},.42) 45%, rgba(${DP.dark},0) 100%)`,
        }}
      />
      <div style={{ fontFamily: FONTS.body, fontWeight: 400, fontSize: 46, lineHeight: 1.3, textShadow: "0 2px 10px rgba(0,0,0,.7)", ...VN_PAD }}>
        <Words ws={c.small} start={c.startMs} />
      </div>
      <div style={{ fontFamily: FONTS.body, fontWeight: 600, fontSize: size, lineHeight: 1.04, letterSpacing: "-0.04em", textShadow: "0 4px 18px rgba(0,0,0,.55)", ...VN_PAD }}>
        <Words ws={c.big} start={c.startMs} glow={DP.teal} />
      </div>
      {c.em ? (
        <div style={{ fontFamily: FONTS.body, fontWeight: 400, fontSize: 44, marginTop: "-0.1em", marginLeft: 260, textShadow: "0 2px 10px rgba(0,0,0,.7)", ...VN_PAD }}>
          <Words ws={c.em} start={c.startMs} />
        </div>
      ) : null}
    </div>
  );
};

/** Tu do canh bao tren dau: dong nho trang + cum do rat to phat sang, hien tu nhoe [XM]. */
const Red: React.FC<{ c: Extract<DpCue, { type: "red" }> }> = ({ c }) => {
  const len = c.red.reduce((a, w) => a + w.t.length + 1, 0);
  const size = Math.min(c.size ?? 150, Math.floor(1000 / (len * 0.52)));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: c.y ?? 120, textAlign: "center", fontFamily: FONTS.body, whiteSpace: "nowrap" }}>
      {c.small ? (
        <div style={{ fontWeight: 400, fontSize: 46, color: "#fff", textShadow: "0 2px 10px rgba(0,0,0,.7)", marginBottom: "-0.02em", ...VN_PAD }}>
          <Words ws={c.small} start={c.startMs} />
        </div>
      ) : null}
      <div style={{ fontWeight: 600, fontSize: size, letterSpacing: "-0.04em", lineHeight: 1, color: DP.red, textShadow: `0 0 40px ${DP.red}8c, 0 4px 14px rgba(0,0,0,.5)`, ...VN_PAD }}>
        <Words ws={c.red} start={c.startMs} />
      </div>
    </div>
  );
};

/** Duong cung manh ve tu cham xanh ngoc phat sang + cum chu canh dau [XM]. */
const Arc: React.FC<{ c: Extract<DpCue, { type: "arc" }> }> = ({ c }) => {
  const f = useT();
  const t0 = msTo30(c.at - c.startMs);
  const dot = interpolate(f, [t0 - 4, t0 + 2], [0, 1], { ...clamp, easing: easeOut });
  const draw = interpolate(f, [t0, t0 + 12], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const lab = interpolate(f, [t0 + 6, t0 + 13], [0, 1], { ...clamp, easing: easeOut });
  const d = "M25 241 C 40 120, 150 30, 330 18";
  const ev = evolvePath(draw, d);
  return (
    <div style={{ position: "absolute", left: c.x ?? 80, top: c.y ?? 300, width: 340, height: 260, fontFamily: FONTS.body, color: "#fff" }}>
      <svg width={340} height={260} style={{ position: "absolute", overflow: "visible" }}>
        <path d={d} fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} style={{ filter: "drop-shadow(0 2px 6px rgba(0,0,0,.6))" }} />
      </svg>
      <u style={{ position: "absolute", left: 10, top: 226, width: 30, height: 30, borderRadius: "50%", background: DP.teal, boxShadow: `0 0 20px ${DP.teal}`, scale: dot, opacity: dot }} />
      <b style={{ position: "absolute", left: 56, top: 150, fontWeight: 600, fontSize: 54, whiteSpace: "nowrap", textShadow: "0 2px 12px rgba(0,0,0,.8)", opacity: lab, filter: `blur(${(1 - lab) * 10}px)`, ...VN_PAD }}>{c.label}</b>
    </div>
  );
};

const glass = (alpha = 0.55): React.CSSProperties => ({
  border: "3px solid rgba(255,255,255,.85)",
  background: `rgba(${DP.dark},${alpha})`,
  backdropFilter: "blur(10px)",
  WebkitBackdropFilter: "blur(10px)",
});

/** Danh sach kiem vien manh: kinh toi, nut tron xanh ngoc, truot vao tu trai lan luot theo loi [XM]. */
const List: React.FC<{ c: Extract<DpCue, { type: "list" }> }> = ({ c }) => {
  const f = useT();
  return (
    <div style={{ position: "absolute", left: c.x ?? 90, top: c.y ?? 1180, display: "flex", flexDirection: "column", gap: 18, fontFamily: FONTS.body }}>
      {c.items.map((it, i) => {
        const k = interpolate(f, [msTo30(it.at - c.startMs), msTo30(it.at - c.startMs) + 8], [0, 1], { ...clamp, easing: easeOut });
        return (
          <b key={i} style={{ display: "flex", alignItems: "center", gap: 22, padding: ".24em 40px .1em 24px", borderRadius: 20, ...glass(), color: "#fff", fontWeight: 500, fontSize: 52, whiteSpace: "nowrap", opacity: k, translate: `${(1 - k) * -120}px 0`, filter: k < 1 ? `blur(${(1 - k) * 6}px)` : undefined }}>
            <span style={{ flex: "none", width: 40, height: 40, borderRadius: "50%", border: `4px solid ${DP.teal}`, boxSizing: "border-box", background: `radial-gradient(circle, ${DP.teal} 0 42%, transparent 46%)`, marginTop: "-0.12em", boxShadow: `0 0 12px ${DP.teal}88` }} />
            <span>{it.t}</span>
          </b>
        );
      })}
    </div>
  );
};

/** The so hai muc: kinh toi chia doi, ben phai to do, hai cum to bat theo loi [XM]. */
const Compare: React.FC<{ c: Extract<DpCue, { type: "compare" }> }> = ({ c }) => {
  const f = useT();
  const box = interpolate(f, [0, 8], [0, 1], { ...clamp, easing: easeOut });
  const side = (s: { small: string; big: string; at: number }, right: boolean) => {
    const k = interpolate(f, [msTo30(s.at - c.startMs), msTo30(s.at - c.startMs) + 7], [0, 1], { ...clamp, easing: easeOut });
    const size = Math.min(c.bigSize ?? 120, Math.floor(390 / (s.big.length * 0.62)));
    return (
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", padding: "30px 10px 26px", ...(right ? { borderLeft: "3px solid rgba(255,255,255,.5)", background: "rgba(255,77,94,.22)" } : {}) }}>
        <small style={{ fontWeight: 400, fontSize: 40, whiteSpace: "nowrap", ...VN_PAD }}>{s.small}</small>
        <b style={{ fontWeight: 600, fontSize: size, lineHeight: 1.05, letterSpacing: "-0.04em", whiteSpace: "nowrap", color: right ? DP.redSoft : "#fff", opacity: k, scale: 0.8 + 0.2 * k, filter: `blur(${(1 - k) * 10}px)`, ...VN_PAD }}>{s.big}</b>
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", left: "50%", top: c.y ?? 1000, width: 860, marginLeft: -430, display: "flex", alignItems: "stretch", borderRadius: 28, ...glass(0.62), fontFamily: FONTS.body, color: "#fff", overflow: "hidden", opacity: box, scale: 0.92 + 0.08 * box }}>
      {side(c.left, false)}
      {side(c.right, true)}
    </div>
  );
};

/** Vien xanh duong + dong manh: loi nhac hanh dong canh nguoi [XM]. */
const Pill: React.FC<{ c: Extract<DpCue, { type: "pill" }> }> = ({ c }) => {
  const f = useT();
  const t0 = msTo30(c.at - c.startMs);
  const s = interpolate(f, [0, 6], [0, 1], { ...clamp, easing: easeOut });
  const p = interpolate(f, [t0, t0 + 4, t0 + 9], [0, 1.08, 1], { ...clamp, easing: easeOut });
  return (
    <div style={{ position: "absolute", left: c.x ?? 560, top: c.y ?? 760, display: "flex", flexDirection: "column", alignItems: "flex-start", fontFamily: FONTS.body, color: "#fff", whiteSpace: "nowrap" }}>
      {c.small ? <small style={{ fontWeight: 400, fontSize: 42, textShadow: "0 2px 10px rgba(0,0,0,.8)", opacity: s, filter: `blur(${(1 - s) * 8}px)`, ...VN_PAD }}>{c.small}</small> : null}
      <b style={{ padding: ".2em 30px .06em", borderRadius: 14, background: DP.blue, fontWeight: 600, fontSize: 52, boxShadow: "0 12px 30px rgba(0,60,160,.5)", scale: p, opacity: Math.min(1, p * 1.5), transformOrigin: "0% 50%" }}>{c.pill}</b>
    </div>
  );
};

/** Nhan chu de mo goc trai tren, truot vao va nam suot doan [XM]. */
const Topic: React.FC<{ text: string; y?: number }> = ({ text, y = 60 }) => {
  const f = useT();
  const k = interpolate(f, [4, 16], [0, 1], { ...clamp, easing: easeOut });
  return (
    <div style={{ position: "absolute", left: 50, top: y, fontFamily: FONTS.body, fontWeight: 500, fontSize: 84, letterSpacing: "-0.03em", color: "rgba(255,255,255,.55)", whiteSpace: "nowrap", opacity: k, translate: `${(1 - k) * -60}px 0`, filter: `blur(${(1 - k) * 8}px)`, textShadow: "0 2px 18px rgba(0,0,0,.18)", ...VN_PAD }}>
      {text}
    </div>
  );
};

/** Man nhoe trang chuyen canh [XM]: mo dan trong `dur30`. */
const WhiteBlur: React.FC<{ dur30: number }> = ({ dur30 }) => {
  const f = useT();
  const k = interpolate(f, [0, dur30], [1, 0], { ...clamp, easing: Easing.out(Easing.quad) });
  return <AbsoluteFill style={{ background: `rgba(255,255,255,${0.5 * k})`, backdropFilter: `blur(${30 * k}px)`, WebkitBackdropFilter: `blur(${30 * k}px)` }} />;
};

export type DaoPhoPlan = {
  source: string;
  fps: number;
  durationMs: number;
  topic?: string;
  introBlurMs?: number;
  zooms?: Array<{ startMs: number; endMs: number; zoom: number }>;
  cues: DpCue[];
  words?: WbwWord[];
  wordsY?: number;
  accentRe?: string;
  wordsOutline?: number;
  sfxVolume?: number;
  sfx?: boolean; // mau Dao pho mac dinh KHONG co am hieu ung (theo yeu cau nguoi dung)
};

// SFX giau cao tan de nghe ro tren giong (do tren 5 kHz: swish -22, hud -23, glitch -25, sparkle -22, mouse -27 dB)
const SFX_BY_TYPE: Record<DpCue["type"], SfxName> = { duo: "swish", red: "glitch", arc: "sparkle", list: "hud", compare: "swish", pill: "mouse" };

const cueSfx = (c: DpCue): Array<{ ms: number; sfx: SfxName }> => {
  if (c.sfx === "none") return [];
  const s = (c.sfx as SfxName) ?? SFX_BY_TYPE[c.type];
  switch (c.type) {
    case "list":
      return c.items.map((it) => ({ ms: it.at, sfx: s }));
    case "compare":
      return [{ ms: c.left.at, sfx: s }, { ms: c.right.at, sfx: "glitch" }];
    case "arc":
    case "pill":
      return [{ ms: c.at, sfx: s }];
    case "red":
      return [{ ms: c.red[0].at, sfx: s }];
    default:
      return [{ ms: (c.big.find((w) => w.v) ?? c.big[0]).at, sfx: s }];
  }
};

export const DaoPhoEdit: React.FC<{ plan: DaoPhoPlan }> = ({ plan }) => {
  const { fps } = useVideoConfig();
  const toF = (ms: number) => Math.round((ms / 1000) * fps);
  const Zoomed: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const t = (useFrame30() / 30) * 1000;
    let z = 1;
    for (const zm of plan.zooms ?? []) {
      const a = interpolate(t, [zm.startMs, zm.startMs + 250, zm.endMs - 250, zm.endMs], [0, 1, 1, 0], clamp);
      z = Math.max(z, 1 + (zm.zoom - 1) * easeOut(a));
    }
    return <AbsoluteFill style={{ scale: z, transformOrigin: "50% 35%" }}>{children}</AbsoluteFill>;
  };
  const sfx: SfxCue[] = plan.cues.flatMap(cueSfx).map((x) => ({ frame: toF(x.ms) + Math.round(fps * 0.02), sfx: x.sfx, volume: plan.sfxVolume ?? 0.6 }));
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Zoomed>
        <OffthreadVideo src={staticFile(plan.source)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </Zoomed>
      {plan.topic ? <Topic text={plan.topic} /> : null}
      {plan.cues.map((c, i) => {
        const dur = Math.max(4, toF(c.endMs) - toF(c.startMs));
        const dur30 = (dur * 30) / fps;
        const body =
          c.type === "duo" ? <Duo c={c} /> : c.type === "red" ? <Red c={c} /> : c.type === "arc" ? <Arc c={c} /> : c.type === "list" ? <List c={c} /> : c.type === "compare" ? <Compare c={c} /> : <Pill c={c} />;
        return (
          <Sequence key={i} from={toF(c.startMs)} durationInFrames={dur} name={`${c.type} ${i + 1}`}>
            <Exit dur30={dur30}>{body}</Exit>
          </Sequence>
        );
      })}
      {plan.introBlurMs ? (
        <Sequence durationInFrames={toF(plan.introBlurMs)} name="Man nhoe trang">
          <WhiteBlur dur30={msTo30(plan.introBlurMs)} />
        </Sequence>
      ) : null}
      {plan.words ? <WordByWord words={plan.words} y={plan.wordsY} accentRe={plan.accentRe} outline={plan.wordsOutline ?? 10} /> : null}
      {plan.sfx ? <SfxTrack cues={sfx} /> : null}
    </AbsoluteFill>
  );
};
