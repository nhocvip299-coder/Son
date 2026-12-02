import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Video } from "@remotion/media";
import { DEFAULT_THEME, type SfxCue, type Theme } from "../lib/theme";
import { EFFECTS, type EffectName } from "../typography";
import bds from "../../styles/bat-dong-san-chuyen-gia/style.json";
import { ContrastOverlay, SfxTrack } from "./shared";

/** Mau so sanh: chu + SFX cua style "bat-dong-san-chuyen-gia" tren boi canh Happy Home Pho Hien. */
type Bg = { video?: string; img?: string; from?: number };
const SCENES: Array<{ effect: EffectName; text: string; bg: Bg; dy?: number }> = [
  { effect: "slideMask", text: "Voucher *30%* | duy nhất tháng 12", bg: { video: "inputs/hh/goc.mp4", from: 54 }, dy: 330 }, // ha xuong nguc: khong de mat
  { effect: "typewriter", text: "*303 căn* nhà phố\u00A0thương\u00A0mại", bg: { img: "inputs/hh/tong-the-V1.jpg" } },
  { effect: "slideMask", text: "Chỉ *10 phút* | tới TP Hưng Yên", bg: { video: "inputs/hh/360/ket-noi.mp4", from: 1 } },
  { effect: "typewriter", text: "Sàn *233\u00A0m²* trên\u00A0đất\u00A070\u00A0m²", bg: { img: "inputs/hh/tuyen-pho-V3.jpg" } },
];
export const CG_SCENE_S = 3.2;
const SFX_BOOST = 1.6; // goc 0.5-0.6 -> 0.8-0.96: nghe ro tren giong noi

const BgLayer: React.FC<{ bg: Bg }> = ({ bg }) => {
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ scale: interpolate(f, [0, durationInFrames], [1.02, 1.1]) }}>
        {bg.video ? (
          <Video src={staticFile(bg.video)} trimBefore={Math.round((bg.from ?? 0) * fps)} objectFit="cover" style={{ width: "100%", height: "100%" }} />
        ) : (
          <Img src={staticFile(bg.img!)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        )}
      </AbsoluteFill>
      <ContrastOverlay vignette={0.45} scrim={0.25} />
    </AbsoluteFill>
  );
};

export const ChuyenGiaSample: React.FC = () => {
  const { fps } = useVideoConfig();
  const len = Math.round(CG_SCENE_S * fps);
  const theme: Theme = { ...DEFAULT_THEME, ...(bds.theme as Partial<Theme>) };
  const cues: SfxCue[] = SCENES.flatMap((s, i) =>
    EFFECTS[s.effect].cues(s.text).map((c) => ({ ...c, frame: Math.max(0, Math.round(i * len + (c.frame * fps) / 30)), volume: Math.min(1, (c.volume ?? 0.6) * SFX_BOOST) })),
  );
  return (
    <AbsoluteFill>
      {SCENES.map((s, i) => {
        const { Component } = EFFECTS[s.effect];
        return (
          <Sequence key={i} from={i * len} durationInFrames={len} name={`${i + 1}. ${EFFECTS[s.effect].label}`}>
            <BgLayer bg={s.bg} />
            <AbsoluteFill style={{ translate: `0px ${s.dy ?? 0}px` }}>
              <Component text={s.text} duration={len} theme={theme} />
            </AbsoluteFill>
          </Sequence>
        );
      })}
      <SfxTrack cues={cues} master={1} />
    </AbsoluteFill>
  );
};
