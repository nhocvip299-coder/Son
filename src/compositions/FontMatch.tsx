import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

/** So font: anh chu mau (video lopphovlog) o tren + cung chu do in bang cac font ung vien (co dau tieng Viet). */
const BLUE = "linear-gradient(100deg, #1747C9 0%, #1E86F2 28%, #2BF0F0 52%, #1E86F2 76%, #1747C9 100%)";
export const FontMatch: React.FC<{ ref: string; word: string; vn: string; cands: Array<{ fam: string; w: number; it?: boolean; ls?: string; label: string }> }> = ({ ref: r, word, vn, cands }) => (
  <AbsoluteFill style={{ backgroundColor: "#060a24", padding: 20 }}>
    <Img src={staticFile(`inputs/hh/fontref/${r}.jpg`)} style={{ width: 1040, height: 318, objectFit: "cover", borderRadius: 12, border: "3px solid #FFE14D" }} />
    {cands.map((c, i) => (
      <div key={i} style={{ position: "relative", height: 260, marginTop: 10, borderBottom: "1px solid rgba(255,255,255,0.12)", display: "flex", alignItems: "center", justifyContent: "center", gap: 40 }}>
        <div style={{ position: "absolute", left: 6, top: 4, fontFamily: "'Be Vietnam Pro'", fontWeight: 800, fontSize: 30, color: "#FFE14D" }}>{i + 1}. {c.label}</div>
        {[word, vn].map((t, j) => (
          <div key={j} style={{ fontFamily: `'${c.fam}'`, fontWeight: c.w, fontStyle: c.it ? "italic" : "normal", letterSpacing: c.ls ?? "0", fontSize: j ? 120 : 150, lineHeight: 1.3, paddingTop: 20, color: "transparent", backgroundImage: BLUE, WebkitBackgroundClip: "text", backgroundClip: "text", whiteSpace: "nowrap" }}>
            {t}
          </div>
        ))}
      </div>
    ))}
  </AbsoluteFill>
);
