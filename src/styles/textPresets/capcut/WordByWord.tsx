import React from "react";
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS } from "../../../lib/fonts";

/** Phu de "chay chu tung chu": moi lan hien DUNG 1 tu dang noi, nay nhe + phat sang (phong cach preset CapCut). */
export type WbwWord = { text: string; startMs: number; endMs: number; maxEndMs?: number }; // maxEndMs: khong giu tu qua diem cat

const Word: React.FC<{ w: WbwWord; dur: number; accent: boolean; y: number; k: number }> = ({ w, dur, accent, y, k }) => {
  const f = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 12, stiffness: 260, mass: 0.5 } });
  const out = interpolate(f, [dur - 3, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const color = accent ? "#FFE14D" : "#FFFFFF";
  const size = k * Math.min(118, (width * 0.8) / Math.max(3, w.text.length * 0.62));
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: y,
        textAlign: "center",
        fontFamily: FONTS.phudu,
        fontWeight: 900,
        letterSpacing: "0.03em",
        fontSize: size,
        color,
        whiteSpace: "nowrap",
        opacity: Math.min(1, s * 1.4) * out,
        scale: interpolate(s, [0, 1], [0.6, 1]),
        translate: `0 calc(-50% + ${interpolate(s, [0, 1], [18, 0])}px)`,
        textShadow: `0 4px 10px rgba(0,0,0,0.75), 0 0 2px #000`,
        filter: `drop-shadow(0 0 10px ${color}aa) drop-shadow(0 0 26px ${color}55)`,
      }}
    >
      {w.text}
    </div>
  );
};

/** scale: he so co chu (1 = mac dinh). */
export const WordByWord: React.FC<{ words: WbwWord[]; y?: number; accentRe?: string; scale?: number }> = ({ words, y = 1350, accentRe, scale = 1 }) => {
  const { fps } = useVideoConfig();
  const re = accentRe ? new RegExp(accentRe, "i") : null;
  return (
    <AbsoluteFill>
      {words.map((w, i) => {
        const from = Math.round((w.startMs / 1000) * fps);
        const next = words[i + 1];
        // giu tu den khi tu sau bat dau (toi da +0.6s sau khi noi xong) -> khong nhap nhay
        const endMs = Math.min(next ? next.startMs : w.endMs + 600, w.endMs + 600, w.maxEndMs ?? Infinity);
        const dur = Math.max(2, Math.round((endMs / 1000) * fps) - from);
        return (
          <Sequence key={i} from={from} durationInFrames={dur} layout="none" name={`W ${w.text}`}>
            <Word w={w} dur={dur} accent={!!re && re.test(w.text)} y={y} k={scale} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
