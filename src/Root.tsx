import React from "react";
import { Composition } from "remotion";
import { AutoEdit } from "./compositions/AutoEdit";
import { Demo } from "./compositions/Demo";
import { HongDangVerify } from "./styles/hongDang/Verify";
import { TextPresetsGallery } from "./styles/textPresets/Gallery";
import { TextPresetsCatalog40, TextPresetsGallery40 } from "./styles/textPresets/Gallery40";
import { CapcutCatalog } from "./styles/textPresets/capcut/CapcutCatalog";
import { CapcutPageCompare } from "./styles/textPresets/capcut/CapcutPageCompare";
import { CapcutSamples } from "./styles/textPresets/capcut/CapcutSamples";
import { ChuyenGiaSample, CG_SCENE_S } from "./compositions/ChuyenGiaSample";
import { FontTest } from "./compositions/FontTest";
import { StyleTest } from "./compositions/StyleTest";
import { HuyTextTest } from "./compositions/HuyText";
import { FontMatch } from "./compositions/FontMatch";
import { CapcutEdit, ccPlanDurationMs, type CcEditPlan } from "./styles/textPresets/capcut/CapcutEdit";
import { HongDangEdit, hdPlanDurationMs, type HdPlan } from "./styles/hongDang/HongDangEdit";
import { RefEdit, refPlanDurationMs, type RefPlan } from "./styles/refEdit/RefEdit";
import { RefThumbnail } from "./styles/refEdit/Thumbnail";
import { RefPoster } from "./styles/refEdit/Poster";
import { EMPTY_PLAN, planDurationMs, type EditPlan } from "./compositions/plan";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="ChuyenGiaSample" component={ChuyenGiaSample} durationInFrames={Math.round(4 * CG_SCENE_S * 30)} fps={30} width={1080} height={1920} />
      <Composition
        id="RefPoster"
        component={RefPoster}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1350}
        defaultProps={{ photo: "inputs/posters/vid4-nha.jpg", kicker: "Shophouse", title: "Ocean Park 2" }}
      />
      <Composition
        id="RefThumbnail"
        component={RefThumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ face: "inputs/vid2-thumb-face.png", topLabel: "Đất đấu giá", topBig: "146 triệu/m²", bottomLabel: "Liền kề Vinhomes", bottomBig: "Chỉ hơn 4 tỷ", question: "Chọn bên nào?" }}
      />
      <Composition
        id="RefEdit"
        component={RefEdit}
        durationInFrames={60}
        fps={60}
        width={1080}
        height={1920}
        defaultProps={{ plan: { source: "demo/bg.mp4", fps: 60, segments: [{ srcStartMs: 0, srcEndMs: 1000, kind: "bg" }], items: [], sfx: [] } as RefPlan }}
        calculateMetadata={({ props }) => ({ fps: props.plan.fps, durationInFrames: Math.max(1, Math.round((refPlanDurationMs(props.plan) / 1000) * props.plan.fps)) })}
      />
      <Composition id="FontTest" component={FontTest} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ font: "'Be Vietnam Pro'", weight: 800, label: "1", src: "inputs/hh/goc.mp4", at: 9.6 }} />
      <Composition id="StyleTest" component={StyleTest} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ v: { main: "10 PHÚT", script: "Kết nối", mainFont: "'Barlow Condensed'", mainWeight: 900, italic: true, grad: ["#FFFFFF", "#7FD3FF", "#1E6BFF"], glow: "rgba(30,107,255,0.6)", scriptFont: "'Great Vibes'", scriptWeight: 400, label: "A" }, bg: { video: "inputs/hh/goc.mp4", at: 84 } }} />
      <Composition id="HuyTextTest" component={HuyTextTest} durationInFrames={90} fps={30} width={1080} height={1920} defaultProps={{ words: [], x: 540, y: 200, align: "center", bg: { video: "inputs/hh/goc.mp4", at: 84 } }} />
      <Composition id="FontMatch" component={FontMatch} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ ref: "bebas", word: "BEBAS", vn: "TẦNG", cands: [] }} />
      <Composition id="Demo" component={Demo} durationInFrames={450} fps={30} width={1080} height={1920} />
      <Composition id="Demo60" component={Demo} durationInFrames={900} fps={60} width={1080} height={1920} />
      <Composition
        id="CapcutEdit"
        component={CapcutEdit}
        durationInFrames={60}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ plan: { source: "demo/bg.mp4", fps: 30, segments: [{ srcStartMs: 0, srcEndMs: 2000, zoom: 1 }], items: [] } as CcEditPlan }}
        calculateMetadata={({ props }) => ({ fps: props.plan.fps, durationInFrames: Math.max(1, Math.round((ccPlanDurationMs(props.plan) / 1000) * props.plan.fps)) })}
      />
      <Composition
        id="CapcutSamples"
        component={CapcutSamples}
        durationInFrames={60}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ items: [], eachS: 2.6, words: [] }}
        calculateMetadata={({ props }) => ({ durationInFrames: Math.round((props.items.length * props.eachS + (props.words?.length ? 6 : 0)) * 30) })}
      />
      <Composition id="CapcutPageCompare" component={CapcutPageCompare} durationInFrames={90} fps={30} width={1080} height={1920} defaultProps={{ cells: {}, k: 1 }} />
      <Composition id="CapcutCatalog" component={CapcutCatalog} durationInFrames={3600} fps={30} width={1080} height={1920} defaultProps={{ showLabel: true }} />
      <Composition id="TextPresetsGallery40" component={TextPresetsGallery40} durationInFrames={384} fps={30} width={1080} height={1920} />
      <Composition id="TextPresetsCatalog40" component={TextPresetsCatalog40} durationInFrames={2160} fps={30} width={1080} height={1920} />
      <Composition id="TextPresetsGallery" component={TextPresetsGallery} durationInFrames={240} fps={30} width={1080} height={1920} />
      <Composition id="HongDangVerify" component={HongDangVerify} durationInFrames={240} fps={30} width={1080} height={1920} />
      <Composition
        id="HongDangEdit"
        component={HongDangEdit}
        durationInFrames={60}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ plan: { source: "demo/bg.mp4", fps: 30, segments: [{ srcStartMs: 0, srcEndMs: 2000, zoom: 1 }], items: [] } as HdPlan }}
        calculateMetadata={({ props }) => ({
          fps: props.plan.fps,
          durationInFrames: Math.max(1, Math.round((hdPlanDurationMs(props.plan) / 1000) * props.plan.fps)),
        })}
      />
      <Composition
        id="AutoEdit"
        component={AutoEdit}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ plan: EMPTY_PLAN as EditPlan }}
        calculateMetadata={({ props }) => ({
          fps: props.plan.fps,
          width: props.plan.width,
          height: props.plan.height,
          durationInFrames: Math.max(1, Math.round((planDurationMs(props.plan) / 1000) * props.plan.fps)),
        })}
      />
    </>
  );
};
