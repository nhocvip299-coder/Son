import React from "react";
import { Composition, Still } from "remotion";
import { AutoEdit } from "./compositions/AutoEdit";
import { Demo } from "./compositions/Demo";
import { HongDangVerify } from "./styles/hongDang/Verify";
import { TextPresetsGallery } from "./styles/textPresets/Gallery";
import { TextPresetsCatalog40, TextPresetsGallery40 } from "./styles/textPresets/Gallery40";
import { CapcutCatalog } from "./styles/textPresets/capcut/CapcutCatalog";
import { CapcutPageCompare } from "./styles/textPresets/capcut/CapcutPageCompare";
import { CapcutSamples } from "./styles/textPresets/capcut/CapcutSamples";
import { DuoEdit, type DuoPlan } from "./styles/duoWord/DuoEdit";
import { DaoPhoEdit, type DaoPhoPlan } from "./styles/daoPho/DaoPhoEdit";
import { DaoPhoThumb } from "./styles/daoPho/DaoPhoThumb";
import { SoLonThumb } from "./styles/soLon/SoLonThumb";
import { VangDemThumb } from "./styles/vangDem/VangDemThumb";
import { SoLonEdit, type SoLonPlan } from "./styles/soLon/SoLonEdit";
import { PhapLyEdit, type PhapLyPlan } from "./styles/phapLy/PhapLyEdit";
import { VangDemEdit, type VangDemPlan } from "./styles/vangDem/VangDemEdit";
import { CgPopEdit, type CgPopPlan } from "./styles/chuyenGiaPop/CgPopEdit";
import { CgPopThumb } from "./styles/chuyenGiaPop/CgPopThumb";
import { CapcutEdit, ccPlanDurationMs, type CcEditPlan } from "./styles/textPresets/capcut/CapcutEdit";
import { HongDangEdit, hdPlanDurationMs, type HdPlan } from "./styles/hongDang/HongDangEdit";
import { EMPTY_PLAN, planDurationMs, type EditPlan } from "./compositions/plan";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Demo" component={Demo} durationInFrames={450} fps={30} width={1080} height={1920} />
      <Composition id="Demo60" component={Demo} durationInFrames={900} fps={60} width={1080} height={1920} />
      <Composition
        id="SoLonEdit"
        component={SoLonEdit}
        durationInFrames={60}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ plan: { source: "demo/bg.mp4", fps: 30, durationMs: 2000, cues: [] } as SoLonPlan }}
        calculateMetadata={({ props }) => ({ fps: props.plan.fps, durationInFrames: Math.max(1, Math.round((props.plan.durationMs / 1000) * props.plan.fps)) })}
      />
      <Composition
        id="PhapLyEdit"
        component={PhapLyEdit}
        durationInFrames={60}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ plan: { source: "demo/bg.mp4", fps: 30, durationMs: 2000, cues: [] } as PhapLyPlan }}
        calculateMetadata={({ props }) => ({ fps: props.plan.fps, durationInFrames: Math.max(1, Math.round((props.plan.durationMs / 1000) * props.plan.fps)) })}
      />
      <Composition
        id="VangDemEdit"
        component={VangDemEdit}
        durationInFrames={60}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ plan: { source: "demo/bg.mp4", fps: 30, durationMs: 2000, cues: [] } as VangDemPlan }}
        calculateMetadata={({ props }) => ({ fps: props.plan.fps, durationInFrames: Math.max(1, Math.round((props.plan.durationMs / 1000) * props.plan.fps)) })}
      />
      <Composition
        id="CgPopEdit"
        component={CgPopEdit}
        durationInFrames={60}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ plan: { source: "demo/bg.mp4", fps: 30, durationMs: 2000, cues: [] } as CgPopPlan }}
        calculateMetadata={({ props }) => ({ fps: props.plan.fps, durationInFrames: Math.max(1, Math.round((props.plan.durationMs / 1000) * props.plan.fps)) })}
      />
      <Still id="CgPopThumb" component={CgPopThumb} width={1080} height={1920} defaultProps={{ bg: "demo/thumb.png", giant: "", small: "", big: "" }} />
      <Still id="DaoPhoThumb" component={DaoPhoThumb} width={1080} height={1920} defaultProps={{ bg: "demo/thumb.png", small: "", big: "", accent: "" }} />
      <Still id="VangDemThumb" component={VangDemThumb} width={1080} height={1920} defaultProps={{ bg: "demo/thumb.png", person: "demo/thumb.png", top: "", giant: "", small: "", big: "" }} />
      <Still id="SoLonThumb" component={SoLonThumb} width={1080} height={1920} defaultProps={{ bg: "demo/thumb.png", person: "demo/thumb.png", num: "5", side: "", small: "", big: "" }} />
      <Composition
        id="DaoPhoEdit"
        component={DaoPhoEdit}
        durationInFrames={60}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ plan: { source: "demo/bg.mp4", fps: 30, durationMs: 2000, cues: [] } as DaoPhoPlan }}
        calculateMetadata={({ props }) => ({ fps: props.plan.fps, durationInFrames: Math.max(1, Math.round((props.plan.durationMs / 1000) * props.plan.fps)) })}
      />
      <Composition
        id="DuoEdit"
        component={DuoEdit}
        durationInFrames={60}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ plan: { source: "demo/bg.mp4", fps: 30, durationMs: 2000, cues: [] } as DuoPlan }}
        calculateMetadata={({ props }) => ({ fps: props.plan.fps, durationInFrames: Math.max(1, Math.round((props.plan.durationMs / 1000) * props.plan.fps)) })}
      />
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
