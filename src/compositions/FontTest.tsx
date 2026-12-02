import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { Video } from "@remotion/media";
import { whiteText, redText } from "../styles/refEdit/components";

/** Thu font chu TRANG tren khung that (vien toi + quang sang nhu whiteText), chu do giu Phudu. */
export const FontTest: React.FC<{ font: string; weight: number; label: string; src: string; at: number }> = ({ font, weight, label, src, at }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Video src={staticFile(src)} trimBefore={Math.round(at * 30)} muted objectFit="cover" style={{ width: "100%", height: "100%" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1110, textAlign: "center" }}>
      <div style={{ ...whiteText(74), fontFamily: font, fontWeight: weight }}>Cùng em Sơn khám phá</div>
      <div style={{ ...redText(112), marginTop: 6 }}>HAPPY HOME PHỐ HIẾN</div>
      <div style={{ ...whiteText(54), fontFamily: font, fontWeight: weight, marginTop: 34 }}>Trả 800 triệu – 1 tỷ</div>
      <div style={{ ...whiteText(54), fontFamily: font, fontWeight: weight, marginTop: 6 }}>NỘI KHU · KHỞI ĐIỂM · Sàn 233 m²</div>
    </div>
    <div style={{ position: "absolute", top: 60, left: 0, right: 0, textAlign: "center", fontFamily: "'Be Vietnam Pro'", fontWeight: 800, fontSize: 64, color: "#FFE14D", textShadow: "0 3px 10px #000" }}>{label}</div>
  </AbsoluteFill>
);
