import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type Word = { w: string; s: number; e: number; phrase_end: boolean };
export type Title = { at: number; dur: number; effect: "zoomPunch" | "popBounce" | "slideMask" | "typewriter"; text: string; y?: number };
export type Badge = { from: number; to: number; speed: number };
export type Sfx = { at: number; file: string; volume: number };
export type VideoData = { duration: number; bg: string; vo: string; titles: Title[]; badges: Badge[]; words: Word[]; sfx: Sfx[]; accent?: string[] };

const YEL = "#FFD21F";
const FONT = "Phudu";

// Chữ trắng/vàng, viền mảnh + bóng khối đổ chéo (giống mẫu)
const extrude = (depth: number, color = "#1a1a1a") => {
  const s: string[] = [];
  for (let i = 1; i <= depth; i++) s.push(`${i * 0.6}px ${i}px 0 ${color}`);
  s.push(`0 ${depth + 4}px 14px rgba(0,0,0,0.55)`);
  return s.join(",");
};
const textBase = (size: number): React.CSSProperties => ({
  fontFamily: FONT,
  fontWeight: 900,
  fontSize: size,
  lineHeight: 1.08,
  letterSpacing: "0.01em",
  textTransform: "uppercase",
  WebkitTextStroke: `${Math.max(2, size / 40)}px #151515`,
  paintOrder: "stroke fill",
  textShadow: extrude(Math.round(size / 16)),
  whiteSpace: "pre",
});

// "*VÀNG*" -> các đoạn [text, yellow]
const parseLine = (line: string) => {
  const out: { t: string; y: boolean }[] = [];
  line.split(/(\*[^*]+\*)/).forEach((p) => {
    if (!p) return;
    if (p.startsWith("*")) out.push({ t: p.slice(1, -1), y: true });
    else out.push({ t: p, y: false });
  });
  return out;
};
// dòng 2 trở đi vàng nếu không có * nào (giống mẫu: dòng dưới vàng)
const titleLines = (text: string) => {
  const lines = text.split("|");
  const hasStar = text.includes("*");
  return lines.map((l, i) => (hasStar ? parseLine(l) : [{ t: l, y: i > 0 }]));
};
const lineSize = (lines: { t: string }[][]) => {
  const maxChars = Math.max(...lines.map((l) => l.map((p) => p.t).join("").length));
  return Math.min(150, Math.floor(960 / Math.max(1, maxChars * 0.52)));
};

const Exit: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [dur - 8, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sc = interpolate(f, [dur - 8, dur], [1, 0.92], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ opacity: o, scale: sc }}>{children}</AbsoluteFill>;
};

// zoomPunch: từng dòng lao vào từ rất to + nhoè chuyển động
const ZoomPunch: React.FC<{ t: Title }> = ({ t }) => {
  const f = useCurrentFrame();
  const lines = titleLines(t.text);
  const size = lineSize(lines);
  return (
    <>
      {lines.map((ln, i) => {
        const st = i * 9;
        const p = interpolate(f, [st, st + 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
        const settle = interpolate(f, [st + 9, st + 14], [1.06, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div key={i} style={{ ...textBase(i === 0 ? size : size * 0.92), opacity: p, scale: `${interpolate(p, [0, 1], [2.6, 1]) * (p >= 1 ? settle : 1)}`, filter: `blur(${(1 - p) * 18}px)`, textAlign: "center" }}>
            {ln.map((s, k) => (
              <span key={k} style={{ color: s.y ? YEL : "#fff" }}>{s.t}</span>
            ))}
          </div>
        );
      })}
    </>
  );
};

// popBounce: bật lần lượt từng chữ
const PopBounce: React.FC<{ t: Title }> = ({ t }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = titleLines(t.text);
  const size = lineSize(lines);
  let idx = 0;
  return (
    <>
      {lines.map((ln, i) => (
        <div key={i} style={{ ...textBase(i === 0 ? size : size * 0.92), textAlign: "center" }}>
          {ln.flatMap((s, k) =>
            s.t.split(/(\s+)/).map((w, j) => {
              if (!w.trim()) return <span key={`${k}-${j}`}>{w}</span>;
              const st = idx++ * 5;
              const sp = spring({ frame: f - st, fps, config: { damping: 9, stiffness: 260, mass: 0.6 } });
              return (
                <span key={`${k}-${j}`} style={{ display: "inline-block", color: s.y ? YEL : "#fff", scale: `${sp}`, opacity: f >= st ? 1 : 0 }}>
                  {w}
                </span>
              );
            }),
          )}
        </div>
      ))}
    </>
  );
};

// slideMask: từng dòng trượt lên từ sau mặt nạ
const SlideMask: React.FC<{ t: Title }> = ({ t }) => {
  const f = useCurrentFrame();
  const lines = titleLines(t.text);
  const size = lineSize(lines);
  return (
    <>
      {lines.map((ln, i) => {
        const st = i * 6;
        const p = interpolate(f, [st, st + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.exp) });
        const s2 = i === 0 ? size : size * 0.92;
        return (
          <div key={i} style={{ overflow: "hidden", padding: `${s2 * 0.12}px 40px ${s2 * 0.3}px` }}>
            <div style={{ ...textBase(s2), textAlign: "center", translate: `0 ${(1 - p) * s2 * 1.3}px`, filter: `blur(${(1 - p) * 6}px)` }}>
              {ln.map((s, k) => (
                <span key={k} style={{ color: s.y ? YEL : "#fff" }}>{s.t}</span>
              ))}
            </div>
          </div>
        );
      })}
    </>
  );
};

// typewriter: gõ từng ký tự + con trỏ vàng
const Typewriter: React.FC<{ t: Title }> = ({ t }) => {
  const f = useCurrentFrame();
  const lines = titleLines(t.text);
  const size = lineSize(lines);
  const chars: { c: string; y: boolean; line: number }[] = [];
  lines.forEach((ln, i) => ln.forEach((s) => [...s.t].forEach((c) => chars.push({ c, y: s.y, line: i }))));
  const per = 2.2;
  const shown = Math.min(chars.length, Math.floor(f / per) + 1);
  const blink = Math.floor(f / 8) % 2 === 0 || shown < chars.length;
  return (
    <>
      {lines.map((_, i) => {
        const lc = chars.map((c, k) => ({ ...c, k })).filter((c) => c.line === i);
        const isLast = lc.length > 0 && lc[0].k < shown && (lc[lc.length - 1].k >= shown - 1);
        return (
          <div key={i} style={{ ...textBase(i === 0 ? size : size * 0.92), textAlign: "center", minHeight: size }}>
            {lc.filter((c) => c.k < shown).map((c) => (
              <span key={c.k} style={{ color: c.y ? YEL : "#fff" }}>{c.c}</span>
            ))}
            {isLast && blink ? <span style={{ display: "inline-block", width: size * 0.09, height: size * 0.9, background: YEL, marginLeft: 6, verticalAlign: "-0.1em", WebkitTextStroke: 0 }} /> : null}
          </div>
        );
      })}
    </>
  );
};

const EFFECTS = { zoomPunch: ZoomPunch, popBounce: PopBounce, slideMask: SlideMask, typewriter: Typewriter };

const TitleView: React.FC<{ t: Title; dur: number }> = ({ t, dur }) => {
  const C = EFFECTS[t.effect];
  return (
    <Exit dur={dur}>
      <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: (t.y ?? 520) - 160 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <C t={t} />
        </div>
      </AbsoluteFill>
    </Exit>
  );
};

// Phụ đề: 2–4 từ/trang, viết hoa, từ đang đọc vàng + nảy
const Caption: React.FC<{ page: Word[]; startSec: number; dur: number }> = ({ page, startSec, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const now = startSec + f / fps;
  const enter = spring({ frame: f, fps, config: { damping: 14, stiffness: 240 } });
  const out = interpolate(f, [dur - 3, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const size = 74;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: 1390, opacity: out }}>
      <div style={{ ...textBase(size), textAlign: "center", maxWidth: 960, whiteSpace: "normal", scale: `${interpolate(enter, [0, 1], [0.85, 1])}`, translate: `0 ${interpolate(enter, [0, 1], [20, 0])}px` }}>
        {page.map((w, i) => {
          const active = now >= w.s && now < Math.max(w.e, w.s + 0.12);
          const since = now - w.s;
          const pop = active ? interpolate(since, [0, 0.08, 0.16], [1, 1.14, 1.06], { extrapolateRight: "clamp" }) : 1;
          return (
            <React.Fragment key={i}>
              {i ? " " : null}
              <span style={{ display: "inline-block", color: active ? YEL : "#fff", scale: `${pop}`, whiteSpace: "pre" }}>{w.w}</span>
            </React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const paginate = (words: Word[]) => {
  // không bao giờ vắt qua dấu câu; cụm dài chia đều, tối đa 4 từ/trang; cụm 1 từ gộp với cụm sau nếu cùng câu
  const phrases: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    cur.push(w);
    if (w.phrase_end) { phrases.push(cur); cur = []; }
  }
  if (cur.length) phrases.push(cur);
  const pages: Word[][] = [];
  let pend: Word[] = [];
  for (const ph of phrases) {
    if (pend.length && (pend.length + ph.length > 4 || /[.!?]$/.test(pend[pend.length - 1].w))) { pages.push(pend); pend = []; }
    pend = pend.concat(ph);
    if (pend.length >= 2 || /[.!?]$/.test(pend[pend.length - 1].w)) {
      const n = pend.length, k = Math.ceil(n / 4), size = Math.ceil(n / k);
      for (let i = 0; i < n; i += size) pages.push(pend.slice(i, i + size));
      pend = [];
    }
  }
  if (pend.length) pages.push(pend);
  return pages;
};


// Bản "chạy chữ từng chữ": mỗi lúc chỉ 1 từ đang đọc, bật vào + phát sáng (CapCut), từ nằm trong *...* của title -> vàng
const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const WbwWord: React.FC<{ w: Word; dur: number; accent: boolean }> = ({ w, dur, accent }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame: f, fps, config: { damping: 12, stiffness: 260, mass: 0.5 } });
  const out = interpolate(f, [dur - 3, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const text = w.w.replace(/[.,!?:;]+$/, "");
  const color = accent ? YEL : "#fff";
  const size = Math.min(124, Math.floor(900 / Math.max(3, [...text].length * 0.58)));
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: 1390 - size * 0.2 }}>
      <div style={{ ...textBase(size), color, opacity: Math.min(1, sp * 1.4) * out, scale: `${interpolate(sp, [0, 1], [0.6, 1])}`, translate: `0 ${interpolate(sp, [0, 1], [18, 0])}px`, filter: `drop-shadow(0 0 10px ${color}99) drop-shadow(0 0 24px ${color}44)` }}>
        {text}
      </div>
    </AbsoluteFill>
  );
};
const WordByWordCaptions: React.FC<{ words: Word[]; accent: string[] }> = ({ words, accent }) => {
  const { fps } = useVideoConfig();
  const A = new Set(accent.map(norm));
  return (
    <>
      {words.map((w, i) => {
        const from = Math.round(w.s * fps);
        const next = words[i + 1];
        const end = Math.min(next ? next.s : w.e + 0.6, w.e + 0.6);
        const dur = Math.max(2, Math.round(end * fps) - from);
        return (
          <Sequence key={`w${i}`} from={from} durationInFrames={dur} name={`W ${w.w}`}>
            <WbwWord w={w} dur={dur} accent={A.has(norm(w.w)) || /\d/.test(w.w)} />
          </Sequence>
        );
      })}
    </>
  );
};

// Hạ giọng ~5 dB trong 0.45 s quanh mỗi SFX để SFX nghe rõ (ramp 3 khung, không giật)
const DUCK = 0.56;
const voiceDuck = (t: number, sfx: Sfx[]) => {
  let v = 1;
  for (const s of sfx) {
    const a = s.at, b = s.at + 0.45, r = 0.05;
    if (t < a - r || t > b + r) continue;
    const k = t < a ? (a - t) / r : t > b ? (t - b) / r : 0;
    v = Math.min(v, DUCK + (1 - DUCK) * Math.min(1, k));
  }
  return v;
};

const FastBadge: React.FC<{ speed: number; dur: number }> = ({ speed, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = interpolate(f, [0, fps * 0.2], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
  const out = interpolate(f, [dur - 9, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const blink = 0.6 + 0.4 * Math.sin((f / fps) * Math.PI * 4);
  return (
    <div style={{ position: "absolute", top: 250, right: 150, padding: "10px 28px", borderRadius: 40, background: "rgba(0,0,0,0.45)", fontFamily: FONT, fontWeight: 900, fontSize: 64, color: YEL, scale: `${inn}`, opacity: out, textShadow: "0 3px 8px rgba(0,0,0,0.6)" }}>
      x{speed} <span style={{ opacity: blink }}>▶▶</span>
    </div>
  );
};

export const Review: React.FC<{ data: VideoData; wordByWord?: boolean }> = ({ data, wordByWord }) => {
  const { fps } = useVideoConfig();
  const F = (s: number) => Math.round(s * fps);
  const pages = paginate(data.words);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <OffthreadVideo src={staticFile(data.bg)} />
      <Audio src={staticFile(data.vo)} volume={(f) => voiceDuck(f / fps, data.sfx)} />
      {data.badges.map((b, i) => (
        <Sequence key={`b${i}`} from={F(b.from)} durationInFrames={F(b.to) - F(b.from)} name={`x${b.speed}`}>
          <FastBadge speed={b.speed} dur={F(b.to) - F(b.from)} />
        </Sequence>
      ))}
      {wordByWord ? <WordByWordCaptions words={data.words} accent={data.accent ?? []} /> : null}
      {!wordByWord && pages.map((p, i) => {
        const st = p[0].s;
        const next = pages[i + 1];
        const endS = next ? Math.min(next[0].s, p[p.length - 1].e + 0.4) : p[p.length - 1].e + 0.4;
        const from = F(st);
        const dur = Math.max(2, F(endS) - from);
        return (
          <Sequence key={`c${i}`} from={from} durationInFrames={dur} name={`Cap ${p.map((w) => w.w).join(" ")}`}>
            <Caption page={p} startSec={from / fps} dur={dur} />
          </Sequence>
        );
      })}
      {data.titles.map((t, i) => (
        <Sequence key={`t${i}`} from={F(t.at)} durationInFrames={F(t.dur)} name={`Title ${t.text}`}>
          <TitleView t={t} dur={F(t.dur)} />
        </Sequence>
      ))}
      {data.sfx.map((s, i) => (
        <Sequence key={`s${i}`} from={F(s.at)} name={`sfx ${s.file}`}>
          <Audio src={staticFile(s.file)} volume={s.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
