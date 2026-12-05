#!/usr/bin/env node
// Lien ke Kinh Do mat tien 7m (Vinhomes Ocean Park 2) - dung theo phong cach Happy Home (12/2026):
// phoi 3 kieu chu (huyvid tren dau / chuyen gia so chot / chu xanh lopphovlog tren canh tram), hook chu lon,
// canh minh hoa dong (ban ve can, voucher), so do tu duy nen mo, SFX bo TikTok tongkronganclipper (giam 50%).
// Chay o goc repo: node projects/kinh-do-7m/build.mjs  -> projects/kinh-do-7m/plan.json
import fs from "node:fs";
import { autoSfx, REVEAL } from "../../scripts/refedit/finalize-plan.mjs";

const ms = (s) => Math.round(s * 1000);
const END = 62.4; // 62.4s tro di la logo CapCut -> cat

// ---- canh mat: punch-in luan phien dau moi cau ----
const CUTS = [0, 6.0, 9.6, 15.0, 21.2, 26.0, 28.1, 32.7, 37.7, 41.5, 44.3, 48.6, 52.0, 55.5, 58.6];
const segments = CUTS.map((a, i) => ({ srcStartMs: ms(a), srcEndMs: ms(CUTS[i + 1] ?? END), zoom: i % 2 ? 1.12 : 1 }));

// ---- canh tram (CHI khi giai thich khai niem / nguoi qua nho trong khung) ----
const broll = [
  { src: "", kind: "scene", name: "hhHouse", startMs: ms(15.0), durationMs: ms(17.7), note: "ban ve can Kinh Do 7m",
    pip: { x: 760, y: 1540, w: 280, h: 360 }, cues: { floors: 0.4, front: 2.6, area: 5.3, shop: 6.4, live: 13.3, both: 99, areaV: 316, frontV: 7, stay: 1 } },
  { src: "", kind: "scene", name: "hhVoucher", startMs: ms(32.7), durationMs: ms(5.0), note: "voucher 30%",
    pip: { x: 812, y: 70, w: 240, h: 320 }, cues: { what: 0.3, pay: 2.6, rest: 3.6, deadline: 99, stamp: 99 } },
];
// hhHouse dung cue "plot" cho dong mat tien
broll[0].cues.plot = broll[0].cues.front;

// ---- chu ----
const W = (text, kind, color, br, t, size) => ({ text, kind, color, br, t, ...(size ? { size } : {}) });
const huy = (a, b, y, ws, why) => ({ type: "huy", startMs: ms(a), endMs: ms(b), x: 540, y, align: "center", why, words: ws.map(({ t, ...r }) => ({ ...r, at: +Math.max(0, t - a).toFixed(2) })) });
const cond = (a, b, main, script, mainT, scriptT, why, o = {}) => ({ type: "cond", startMs: ms(a), endMs: ms(b), main, script, y: 1330, mainAt: +(mainT - a).toFixed(2), scriptAt: +(scriptT - a).toFixed(2), why, ...o });
const mind = (a, b, center, nodes, why) => ({ type: "mind", startMs: ms(a), endMs: ms(b), center, brand: "KINH ĐÔ", y: 960, why, nodes: nodes.map(([text, t]) => ({ text, at: +(t - a).toFixed(2) })) });

const mix = [
  { type: "hook", startMs: ms(0.6), endMs: ms(3.0), y: 1180, why: "HOOK", lines: [
    { text: "Căn Kinh Đô này", at: 0.3, size: 66, style: "small" },
    { text: "RẺ & ĐẸP", at: 0.7, size: 170, style: "big" },
    { text: "QUÁ ANH CHỊ Ạ", at: 1.5, size: 70, style: "mid" },
  ] },
  huy(3.05, 6.0, 140, [W("nằm gần", "lead", "white", false, 3.1), W("quảng trường", "small", "white", true, 4.4), W("Kinh Đô", "serif", "orange", true, 5.2), W("ÁNH SÁNG", "bold", "white", true, 5.5)], "vi tri"),
  huy(6.05, 9.6, 140, [W("mặt tiền lên tới", "lead", "white", false, 6.1), W("7m", "serif", "orange", true, 7.7, 190), W("xây hơn", "small", "white", true, 8.0), W("4 TẦNG", "bold", "white", false, 9.2)], "thong so"),
  cond(26.0, 28.1, "VỈA HÈ RỘNG", "mặt đường lớn", 26.0, 26.4, "tang 1 kinh doanh", { font: "bebas" }),
  cond(28.15, 32.65, "TẦNG 2 – 4", "kinh doanh & lưu trú", 28.6, 30.4, "tang tren", { font: "impact" }),
  huy(37.8, 41.5, 140, [W("phía đằng kia là", "small", "white", false, 37.8), W("quảng trường", "lead", "white", true, 38.5), W("Kinh Đô", "serif", "orange", true, 39.2), W("ÁNH SÁNG", "bold", "white", true, 39.5)], "vi tri (bo so do tu duy)"),
  huy(41.55, 44.3, 140, [W("kết nối trực tiếp", "lead", "white", false, 41.6), W("đại lộ Đại Dương", "small", "white", true, 42.9), W("30m", "serif", "orange", true, 43.6, 190)], "duong lon"),
  huy(44.35, 48.6, 140, [W("cạnh ngay đây", "small", "white", false, 44.4), W("35 tòa", "serif", "orange", true, 45.9), W("CHUNG CƯ", "bold", "white", true, 46.5), W("chuẩn bị bàn giao", "small", "white", true, 47.2)], "nguon khach"),
  huy(48.65, 51.95, 140, [W("đây chính là", "small", "white", false, 48.7), W("lợi thế", "serif", "orange", true, 49.8), W("KINH DOANH", "bold", "white", true, 50.9), W("về sau", "small", "white", false, 51.4)], "loi ich"),
  huy(55.55, 58.6, 140, [W("có nhu cầu", "small", "white", false, 55.6), W("đầu tư thêm", "lead", "white", true, 56.3), W("để kinh doanh", "serif", "orange", true, 58.0, 110)], "doi tuong"),
  huy(58.65, END, 120, [W("liên hệ trực tiếp", "lead", "white", false, 59.2), W("em Sơn", "serif", "orange", true, 60.0), W("quỹ hàng", "small", "white", true, 60.7), W("VINHOMES OCEAN PARK 2", "bold", "white", true, 61.2)], "CTA"),
];
mind; // (so do tu duy nam trong mix)

// ---- so chot kieu chuyen gia (Phudu trang + do, go chu) ----
const sp = (a, b, setup, punch, punchT, o = {}) => ({ type: "setupPunch", startMs: ms(a), endMs: ms(b), setup, punch, setupAt: 0, punchAt: +(punchT - a).toFixed(2), y: 0.6, ...o });
const items = [
  sp(9.65, 15.0, "Tài chính chỉ loanh quanh", "CHƯA TỚI 10 TỶ", 11.8, { why: "so chot gia" }),
  sp(52.0, 55.5, "Có voucher chưa sử dụng", "TRONG THÁNG 12", 54.6, { why: "khan cap", punchColor: "yellow" }),
];

// ---- SFX ----
const REMAP = { "pack/correct-jewel": "pack/tt-cyber", "pack/pop-bells-sang": "pack/tt-select", "pack/ui-notification": "pack/tt-bubble", "pack/ui-error": "pack/tt-clock" };
const sceneSfx = [[15.4, "pack/tt-select"], [17.6, "pack/tt-select"], [20.3, "pack/tt-cyber"], [21.4, "pack/tt-select"], [28.3, "pack/tt-select"], [33.0, "pack/tt-select"], [35.3, "pack/tt-cyber"]];
const mixSfx = mix.flatMap((m) => {
  const a = m.startMs / 1000;
  if (m.type === "hook") return m.lines.map((l) => [a + l.at, l.style === "big" ? "pack/tt-cyber" : "pack/tt-select"]);
  if (m.type === "mind") return [[a, "pack/tt-cyber"], ...m.nodes.map((nd) => [a + nd.at + 0.1, "pack/tt-select"])];
  if (m.type === "cond") return [[a + m.scriptAt, "pack/tt-bubble"], [a + m.mainAt, "pack/tt-cyber"]];
  const key = m.words.find((w) => w.kind === "serif");
  return [[a + m.words[0].at, "pack/tt-select"], ...(key ? [[a + key.at, "pack/tt-cyber"]] : [])];
});
const keySfx = mix.filter((m) => m.type === "huy").flatMap((m, j) => m.words.slice(1).filter((w) => w.kind !== "serif").map((w, i) => [m.startMs / 1000 + w.at, `pack/ty${((j * 5 + i) % 16) + 1}`, 0.6]));
const sfx = [
  ...autoSfx({ items, segments: [] }).map((c) => ({ ...c, sfx: REMAP[c.sfx] ?? c.sfx })),
  ...[...sceneSfx, ...mixSfx].map(([t, n]) => ({ atMs: ms(t), sfx: n, volume: 0.9 })),
  ...keySfx.map(([t, n, v]) => ({ atMs: ms(t), sfx: n, volume: v })),
].map((c) => ({ ...c, volume: +((c.volume ?? 1) * (/tt-select|tt-bubble/.test(c.sfx) ? 0.18 : 0.25)).toFixed(2) })).sort((a, b) => a.atMs - b.atMs); // [NGUOI DUNG] tieng bip to -> giam them

const plan = { source: "inputs/kd/goc.mp4", fps: 60, segments, broll, bigNumbers: [], items: [], mix, refLayer: { items, sfx, reveal: { ...REVEAL, keyVolume: 0.2 } } };
fs.writeFileSync(new URL("./plan.json", import.meta.url), JSON.stringify(plan, null, 1));
const missing = [...new Set(sfx.map((c) => c.sfx))].filter((n) => !fs.existsSync(`public/sfx/${n}.wav`));
console.log(`plan: ${segments.length} doan, ${broll.length} canh tram, ${mix.length} khoi phoi, ${items.length} so chot, ${sfx.length} SFX, dai ${END}s${missing.length ? " | THIEU " + missing : ""}`);
