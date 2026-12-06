/**
 * Mau "Duo Word" (nam tinh) — hoc tu video mau dau trang AutoSocial (nguoi dan ong quay ngoai troi khu chung cu).
 * Dac trung [XM = da xem tren khung hinh mau]:
 *  - Cap chu: chu dan nho trang manh + TU KHOA rat dam, mau vang chanh / xanh duong / trang [XM]
 *  - Tu khoa vao bang nhoe chuyen dong ngang (motion blur) roi khung lai [XM], thoat nhoe + mo [UD]
 *  - Mot so tu khoa nam SAU nguoi (sau dau/vai) [XM] -> can lop tach nguoi (scripts/style/person_matte.py)
 *  - Khong phu de chay lien tuc; moi y 1 cap chu, ~1 cap / 1.5–3 s [XM]
 * Timing hieu ung tinh theo frame@30 -> chay dung o 30/60 FPS.
 */
import React from "react";
import { AbsoluteFill, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import { FONTS } from "../../lib/fonts";
import { useFrame30, type SfxCue, type SfxName } from "../../lib/theme";
import { useFitOneLine } from "../../lib/useFit";
import { SfxTrack } from "../../compositions/shared";
import { WordByWord, type WbwWord } from "../textPresets/capcut/WordByWord";

export const DUO = {
  lime: "#EEF20A", // [XM] vang chanh "100%", "4–5 tieng", "duy nhat"
  blue: "#1F4EF2", // [XM] xanh duong "video", "ChatGPT", "edit"
  white: "#FFFFFF",
};
export type DuoColor = keyof typeof DUO;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

export type DuoCue = {
  startMs: number;
  endMs: number;
  key: string; // tu khoa lon
  keyAtMs?: number; // tu khoa bat ra dung luc duoc noi (mac dinh = startMs)
  lead?: string; // chu dan nho
  color?: DuoColor;
  leadPos?: "top" | "bottom"; // chu dan tren hay duoi tu khoa
  y?: number; // tam khoi chu (px tren khung 1920)
  behind?: boolean; // dat sau nguoi
  from?: "left" | "right"; // huong nhoe vao
  size?: number; // co toi da tu khoa
  sfx?: SfxName | "none";
};

/** Mot cap chu: dan nho + tu khoa lon vao bang nhoe chuyen dong ngang. */
export const DuoPair: React.FC<{ cue: DuoCue; dur30: number }> = ({ cue, dur30 }) => {
  const f = useFrame30();
  const { width } = useVideoConfig();
  const color = DUO[cue.color ?? "lime"];
  const keySize = useFitOneLine(cue.key, FONTS.geo, 900, width * 0.86, cue.size ?? 178);
  const leadSize = useFitOneLine(cue.lead ?? " ", FONTS.body, 500, width * 0.8, Math.max(50, Math.round(keySize * 0.36)));
  const dir = cue.from === "left" ? -1 : 1;
  const k0 = cue.keyAtMs ? ((cue.keyAtMs - cue.startMs) / 1000) * 30 : 0;

  // vao: 0–7f nhoe ngang -> net; thoat: 5f cuoi nhoe nguoc + mo
  const kIn = interpolate(f, [k0 + 1, k0 + 8], [0, 1], { ...clamp, easing: easeOut });
  const kOut = interpolate(f, [dur30 - 5, dur30], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const kx = dir * 90 * (1 - kIn) - dir * 70 * kOut;
  const kBlur = 16 * (1 - kIn) + 12 * kOut;
  const kOpacity = Math.min(kIn * 1.6, 1) * (1 - kOut);
  const kScale = 1.12 - 0.12 * kIn;

  const lIn = interpolate(f, [0, 6], [0, 1], { ...clamp, easing: easeOut });
  const lOut = interpolate(f, [dur30 - 5, dur30], [1, 0], clamp);

  const glow = cue.color === "white" ? "rgba(0,0,0,0.35)" : `${color}66`;
  // xanh duong tren troi xanh: vien sang mong de tach nen
  const rim = cue.color === "blue" ? " drop-shadow(0 0 1.5px rgba(255,255,255,0.95)) drop-shadow(0 0 1px rgba(255,255,255,0.9))" : "";
  const keyEl = (
    <div
      style={{
        fontFamily: FONTS.geo,
        fontWeight: 900,
        fontSize: keySize,
        lineHeight: 1.05,
        letterSpacing: "-0.01em",
        color,
        whiteSpace: "nowrap",
        translate: `${kx}px 0`,
        scale: `${kScale} 1`,
        opacity: kOpacity,
        filter: `blur(${kBlur.toFixed(2)}px) drop-shadow(0 6px 14px rgba(0,0,0,0.32)) drop-shadow(0 0 18px ${glow})${rim}`,
        paddingTop: "0.2em",
        marginTop: "-0.2em", // chua dau tieng Viet
      }}
    >
      {cue.key}
    </div>
  );
  const leadEl = cue.lead ? (
    <div
      style={{
        fontFamily: FONTS.body,
        fontWeight: 500,
        fontSize: leadSize,
        color: DUO.white,
        whiteSpace: "nowrap",
        opacity: lIn * lOut,
        translate: `0 ${(1 - lIn) * 14}px`,
        textShadow: "0 3px 12px rgba(0,0,0,0.7), 0 1px 3px rgba(0,0,0,0.6)",
        margin: "4px 0",
      }}
    >
      {cue.lead}
    </div>
  ) : null;

  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: cue.y ?? 1180, translate: "0 -50%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        {cue.leadPos === "bottom" ? null : leadEl}
        {keyEl}
        {cue.leadPos === "bottom" ? leadEl : null}
      </div>
    </AbsoluteFill>
  );
};

export type DuoPlan = {
  source: string; // video nen (da xoa logo)
  matte?: string; // WebM alpha chi co nguoi (cung kich thuoc/fps voi source)
  fps: number;
  durationMs: number;
  zooms?: Array<{ startMs: number; endMs: number; zoom: number }>; // punch-in (ap cho ca nen + lop nguoi)
  cues: DuoCue[];
  words?: WbwWord[]; // co -> ban "chay chu tung chu"
  wordsY?: number;
  accentRe?: string;
  wordsOutline?: number;
  sfxVolume?: number;
  topShade?: number; // 0–1: lam toi nhe vung troi phia tren de chu dan trang doc duoc
};

// SFX phai nghe ro tren giong: chon am giau cao tan (do: swish -22 dB, sparkle -22 dB tren 5 kHz; whoosh chi -32 dB)
const DEFAULT_SFX: SfxName[] = ["swish", "swish"];

export const DuoEdit: React.FC<{ plan: DuoPlan }> = ({ plan }) => {
  const { fps } = useVideoConfig();
  const toF = (ms: number) => Math.round((ms / 1000) * fps);
  const cuesAt = (behind: boolean) =>
    plan.cues
      .map((c, i) => ({ c, i }))
      .filter(({ c }) => !!c.behind === behind)
      .map(({ c, i }) => {
        const dur = Math.max(4, toF(c.endMs) - toF(c.startMs));
        return (
          <Sequence key={i} from={toF(c.startMs)} durationInFrames={dur} name={`${behind ? "Sau" : "Truoc"}: ${c.lead ?? ""} ${c.key}`}>
            <DuoPair cue={c} dur30={(dur * 30) / fps} />
          </Sequence>
        );
      });

  // zoom: chuyen muot 6 frame@30 o dau/cuoi moi doan
  const Zoomed: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const f = useFrame30();
    const t = (f / 30) * 1000;
    let z = 1;
    for (const zm of plan.zooms ?? []) {
      const a = interpolate(t, [zm.startMs, zm.startMs + 200, zm.endMs - 200, zm.endMs], [0, 1, 1, 0], clamp);
      z = Math.max(z, 1 + (zm.zoom - 1) * easeOut(a));
    }
    return <AbsoluteFill style={{ scale: z, transformOrigin: "50% 35%" }}>{children}</AbsoluteFill>;
  };

  const sfx: SfxCue[] = plan.cues
    .map((c, i) => ({ c, i }))
    .filter(({ c }) => c.sfx !== "none")
    .map(({ c, i }) => ({ frame: toF(c.keyAtMs ?? c.startMs) + Math.round(fps * 0.02), sfx: (c.sfx as SfxName) ?? DEFAULT_SFX[i % 2], volume: plan.sfxVolume ?? 0.55 }));

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Zoomed>
        <OffthreadVideo src={staticFile(plan.source)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </Zoomed>
      {plan.topShade ? (
        <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,${plan.topShade}) 0%, rgba(0,0,0,${plan.topShade * 0.6}) 18%, rgba(0,0,0,0) 34%)` }} />
      ) : null}
      <AbsoluteFill>{cuesAt(true)}</AbsoluteFill>
      {plan.matte ? (
        <Zoomed>
          <OffthreadVideo src={staticFile(plan.matte)} transparent muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </Zoomed>
      ) : null}
      <AbsoluteFill>{cuesAt(false)}</AbsoluteFill>
      {plan.words ? <WordByWord words={plan.words} y={plan.wordsY} accentRe={plan.accentRe} outline={plan.wordsOutline ?? 10} /> : null}
      <SfxTrack cues={sfx} />
    </AbsoluteFill>
  );
};
