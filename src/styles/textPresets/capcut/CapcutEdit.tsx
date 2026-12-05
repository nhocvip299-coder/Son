import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { HdBigNumber, HdKeywordReveal, HdQuestionCard, HdSpinIcon3D, HdWatermark } from "../../hongDang/components";
import { CC_PRESETS, CapcutPreset, type CcFit } from "./CapcutPreset";
import { WordByWord, type WbwWord } from "./WordByWord";
import { renderItem, refLabel, type RefItem } from "../../refEdit/RefEdit";
import { RevealCtx, Typed, whiteText } from "../../refEdit/components";
import { IllustratedScene } from "../../refEdit/scenes";
import { MixLayer, type MixBlock } from "../../../compositions/MixBlocks";

/** Dung video BDS: cat canh theo plan + chen preset CapCut tai cac moc loi noi. */
export type CcEditPlan = {
  source: string;
  fps: number;
  segments: Array<{ srcStartMs: number; srcEndMs: number; zoom: number }>;
  items: Array<{ preset: string; startMs: number; durationMs: number; texts?: Record<string, string>; fit: CcFit; note?: string; extraSfx?: string }>;
  watermark?: { line1: string; line2?: string };
  broll?: CcBroll[];
  /** lop chu + SFX cua skill reference-video-edit-thinking ("chuyen gia"), giu nguyen canh tram kin */
  mix?: MixBlock[];
  /** phu de chay chu (go tung ky tu + tieng phim) theo cum loi noi */
  subs?: { y: number; size?: number; items: Array<{ text: string; startMs: number; endMs: number }> };
  refLayer?: { items: RefItem[]; sfx: Array<{ atMs: number; sfx: string; volume?: number }>; reveal: { mode: "orig" | "type"; cps: number; keyVolume: number; keyFiles?: string[] } }; // canh tram (theo moc thoi gian dau ra)
  hd?: Array<
    | { type: "keyword"; startMs: number; durationMs: number; lead?: string; keyword: string; y?: number; color?: "cyan" | "yellow"; icon?: { glyph: string; arrow: "up" | "down" | null } }
    | { type: "card"; startMs: number; durationMs: number; line1: string; line2?: string; y?: number }
  >;
  bigNumbers?: Array<{ text: string; startMs: number; durationMs: number; y?: number }>;
  words?: WbwWord[]; // co -> ban "chay chu tung chu"
  wordsY?: number;
  accentRe?: string;
};
/**
 * Canh tram: "pan" = anh phu kin chieu cao, lia ngang tu from->to (0..1 cua phan du);
 * "fit" = trang tai lieu ngang dat giua khung tren nen mo toi; "video" = flycam phu kin, cat tu srcStartMs.
 */
export type CcBroll = {
  /** khung nho nguoi noi (PiP) khi tram kin: vi tri goc */
  pip?: { x: number; y: number; w: number; h: number };
  src: string;
  kind: "pan" | "fit" | "video" | "videofit" | "scene";
  name?: string; // canh minh hoa (scenes.tsx) khi kind = "scene"
  cues?: Record<string, number>;
  startMs: number;
  durationMs: number;
  from?: number;
  to?: number;
  zoom?: [number, number];
  srcStartMs?: number;
  cy?: number; // tam doc cua anh "fit"
  note?: string;
};
export const ccPlanDurationMs = (p: CcEditPlan) => p.segments.reduce((a, s) => a + s.srcEndMs - s.srcStartMs, 0);

/** Thoat muot: 0.3s cuoi mo dan + thu nhe (tranh bien mat dot ngot). */
const ExitFade: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = Math.round(0.3 * fps);
  const p = interpolate(f, [dur - n, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ opacity: p, scale: 0.96 + 0.04 * p }}>{children}</AbsoluteFill>;
};

/** Lop toi mem hinh bau duc sau preset: giu chu dan nho doc duoc tren nen sang (troi, tuong vang). */
const Backdrop: React.FC<{ fit: CcFit; dur: number }> = ({ fit, dur }) => {
  const f = useCurrentFrame();
  if (typeof fit !== "object") return null;
  const a = interpolate(f, [0, 8, dur - 8, dur], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const w = fit.width * 1.25, h = Math.max(380, fit.width * 0.55);
  return (
    <div style={{ position: "absolute", left: fit.cx - w / 2, top: fit.cy - h / 2, width: w, height: h, opacity: a, background: "radial-gradient(ellipse at center, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.32) 45%, rgba(0,0,0,0) 72%)" }} />
  );
};

/** PiP: nguoi noi trong khung bo goc (dong bo thoi gian voi video goc), truot vao 0.3s */
const PipSpeaker: React.FC<{ src: string; fromMs: number; box: { x: number; y: number; w: number; h: number }; dur: number }> = ({ src, fromMs, box, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = interpolate(f, [0, Math.round(0.3 * fps), dur - Math.round(0.2 * fps), dur], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: 28, overflow: "hidden", border: "4px solid rgba(255,255,255,0.9)", boxShadow: "0 16px 40px rgba(0,0,0,0.5)", opacity: k, scale: String(0.85 + 0.15 * k) }}>
      <Video src={staticFile(src)} trimBefore={Math.round((fromMs / 1000) * fps)} muted objectFit="cover" style={{ width: "100%", height: "100%", objectFit: "cover", scale: "1.35", objectPosition: "50% 35%" }} />
    </div>
  );
};

const BrollShot: React.FC<{ b: CcBroll; dur: number; joinPrev?: boolean; joinNext?: boolean }> = ({ b, dur, joinPrev, joinNext }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = interpolate(f, [0, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });
  const nIn = Math.round(0.22 * fps);
  const inP = interpolate(f, [0, nIn], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  // canh tram noi lien nhau -> cat thang (khong mo dan), tranh lo mat nguoi noi giua 2 canh
  const outP = joinNext ? 1 : interpolate(f, [dur - Math.round(0.15 * fps), dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const [z0, z1] = b.zoom ?? (b.kind === "fit" ? [1, 1.05] : [1.04, 1.12]);
  const z = (z0 + (z1 - z0) * t) * (1 + 0.08 * (1 - inP));
  const wrap: React.CSSProperties = { opacity: (joinPrev ? 1 : Math.min(inP * 1.6, 1)) * outP };
  if (b.kind === "video") {
    return (
      <AbsoluteFill style={wrap}>
        <AbsoluteFill style={{ scale: z }}>
          <Video src={staticFile(b.src)} trimBefore={Math.round(((b.srcStartMs ?? 0) / 1000) * fps)} muted objectFit="cover" style={{ width: "100%", height: "100%" }} />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }
  if (b.kind === "scene") {
    return (
      <AbsoluteFill style={{ opacity: joinPrev ? 1 : Math.min(inP * 1.6, 1) }}>
        <IllustratedScene name={b.name ?? ""} cues={b.cues} />
      </AbsoluteFill>
    );
  }
  if (b.kind === "videofit") {
    const w = width * 0.96;
    const tb = Math.round(((b.srcStartMs ?? 0) / 1000) * fps);
    return (
      <AbsoluteFill style={wrap}>
        <AbsoluteFill style={{ filter: "blur(34px) brightness(0.5)", scale: 1.2 }}>
          <Video src={staticFile(b.src)} trimBefore={tb} muted objectFit="cover" style={{ width: "100%", height: "100%" }} />
        </AbsoluteFill>
        <div style={{ position: "absolute", left: (width - w) / 2, top: (b.cy ?? height * 0.44) - (w * 9) / 32, width: w, height: (w * 9) / 16, borderRadius: 26, overflow: "hidden", scale: z, boxShadow: "0 30px 80px rgba(0,0,0,0.6), 0 0 0 3px rgba(255,255,255,0.18)" }}>
          <Video src={staticFile(b.src)} trimBefore={tb} muted style={{ width: "100%", height: "100%" }} />
        </div>
      </AbsoluteFill>
    );
  }
  if (b.kind === "fit") {
    const w = width * 0.96;
    return (
      <AbsoluteFill style={wrap}>
        <Img src={staticFile(b.src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "blur(38px) brightness(0.45)", scale: 1.2 }} />
        <div style={{ position: "absolute", left: (width - w) / 2, top: (b.cy ?? height * 0.52) - (w * 9) / 32, width: w, height: (w * 9) / 16, borderRadius: 26, overflow: "hidden", scale: z, boxShadow: "0 30px 80px rgba(0,0,0,0.6), 0 0 0 3px rgba(255,255,255,0.18)" }}>
          <Img src={staticFile(b.src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      </AbsoluteFill>
    );
  }
  const x = (b.from ?? 0.3) + ((b.to ?? 0.7) - (b.from ?? 0.3)) * t;
  return (
    <AbsoluteFill style={wrap}>
      <AbsoluteFill style={{ scale: z }}>
        <Img src={staticFile(b.src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${x * 100}% 50%` }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const CapcutEdit: React.FC<{ plan: CcEditPlan }> = ({ plan }) => {
  const { fps } = useVideoConfig();
  const toF = (ms: number) => Math.round((ms / 1000) * fps);
  let cursor = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {plan.segments.map((s, i) => {
        const from = cursor;
        const dur = toF(s.srcEndMs) - toF(s.srcStartMs);
        cursor += dur;
        return (
          <Sequence key={i} from={from} durationInFrames={dur} name={`Shot ${i + 1}`}>
            <AbsoluteFill style={{ scale: s.zoom }}>
              <Video src={staticFile(plan.source)} trimBefore={toF(s.srcStartMs)} trimAfter={toF(s.srcEndMs)} objectFit="cover" />
            </AbsoluteFill>
          </Sequence>
        );
      })}
      {(plan.broll ?? []).map((b, i, all) => {
        const end = b.startMs + b.durationMs;
        const joinPrev = all.some((o) => o !== b && Math.abs(o.startMs + o.durationMs - b.startMs) < 60);
        const joinNext = all.some((o) => o !== b && Math.abs(o.startMs - end) < 60);
        return (
          <Sequence key={`b${i}`} from={toF(b.startMs)} durationInFrames={toF(b.durationMs)} name={`Tram: ${b.note ?? b.src}`}>
            <BrollShot b={b} dur={toF(b.durationMs)} joinPrev={joinPrev} joinNext={joinNext} />
            {b.pip ? <PipSpeaker src={plan.source} fromMs={b.startMs} box={b.pip} dur={toF(b.durationMs)} /> : null}
          </Sequence>
        );
      })}
      {(plan.bigNumbers ?? []).map((n, i) => (
        <Sequence key={`n${i}`} from={toF(n.startMs)} durationInFrames={toF(n.durationMs)} name={`So: ${n.text}`}>
          <Audio src={staticFile("sfx/coin.wav")} volume={1} />
          <HdBigNumber text={n.text} y={n.y ?? 0.1} duration={Math.round((n.durationMs / 1000) * 30)} />
        </Sequence>
      ))}
      {(plan.hd ?? []).map((it, i) => {
        const d30 = Math.round((it.durationMs / 1000) * 30);
        return (
          <Sequence key={`h${i}`} from={toF(it.startMs)} durationInFrames={toF(it.durationMs)} name={`HD: ${it.type === "keyword" ? it.keyword : it.line1}`}>
            {it.type === "keyword" ? (
              <>
                <Sequence from={it.lead ? toF(130) : 0} layout="none">
                  <Audio src={staticFile("sfx/whoosh.wav")} volume={0.7} />
                </Sequence>
                {it.icon ? (
                  <Sequence from={toF(270)} layout="none">
                    <Audio src={staticFile("sfx/shine.wav")} volume={0.6} />
                  </Sequence>
                ) : null}
                <HdKeywordReveal lead={it.lead} keyword={it.keyword} y={it.y} color={it.color} duration={d30} icon={it.icon ? <HdSpinIcon3D glyph={it.icon.glyph} arrow={it.icon.arrow} size={190} /> : undefined} />
              </>
            ) : (
              <>
                <Audio src={staticFile("sfx/typing.wav")} volume={0.65} />
                <HdQuestionCard line1={it.line1} line2={it.line2} y={it.y} duration={d30} />
              </>
            )}
          </Sequence>
        );
      })}
      {plan.items.map((it, i) => {
        const p = CC_PRESETS.find((x) => x.id === it.preset);
        if (!p) return null;
        return (
          <Sequence key={i} from={toF(it.startMs)} durationInFrames={toF(it.durationMs)} name={`${it.preset}: ${it.note ?? ""}`}>
            {it.extraSfx ? <Audio src={staticFile(`sfx/${it.extraSfx}.wav`)} volume={1} /> : null}
            <Backdrop fit={it.fit} dur={toF(it.durationMs)} />
            <ExitFade dur={toF(it.durationMs)}>
              <CapcutPreset preset={p} texts={it.texts} fit={it.fit} />
            </ExitFade>
          </Sequence>
        );
      })}
      {plan.refLayer ? (
        <RevealCtx.Provider value={plan.refLayer.reveal}>
          {plan.refLayer.items.map((it, i) => (
            <Sequence key={`r${i}`} from={toF(it.startMs)} durationInFrames={Math.max(1, toF(it.endMs) - toF(it.startMs))} name={refLabel(it)}>
              {renderItem(it)}
            </Sequence>
          ))}
          {plan.refLayer.sfx.map((c, i) => (
            <Sequence key={`rs${i}`} from={toF(c.atMs)} layout="none" name={`SFX ${c.sfx}`}>
              <Audio src={staticFile(`sfx/${c.sfx}.wav`)} volume={c.volume ?? 1} />
            </Sequence>
          ))}
          {plan.subs?.items.map((c, i) => {
            const dur = (c.endMs - c.startMs) / 1000;
            const cps = Math.max(18, Array.from(c.text).length / Math.max(0.25, dur * 0.7));
            return (
              <Sequence key={`sub${i}`} from={toF(c.startMs)} durationInFrames={Math.max(1, toF(c.endMs) - toF(c.startMs))} layout="none" name={`Phu de: ${c.text}`}>
                <div style={{ position: "absolute", left: 0, right: 0, top: plan.subs!.y, textAlign: "center", translate: "0 -50%" }}>
                  <Typed text={c.text} cps={cps} style={{ ...whiteText(plan.subs!.size ?? 64) }} />
                </div>
              </Sequence>
            );
          })}
        </RevealCtx.Provider>
      ) : null}
      {plan.mix ? <MixLayer blocks={plan.mix} /> : null}
      {plan.words ? <WordByWord words={plan.words} y={plan.wordsY} accentRe={plan.accentRe} /> : null}
      {plan.watermark ? <HdWatermark line1={plan.watermark.line1} line2={plan.watermark.line2} /> : null}
    </AbsoluteFill>
  );
};
