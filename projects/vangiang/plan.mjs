#!/usr/bin/env node
// Ban tin chuyen gia (do hoa thong tin, KHONG nguoi noi): Dat dau gia Van Giang bi e.
// So lieu: tong hop tu loi video Facebook (out/fb-kichban/kich-ban-tom-tat.md). Khong dung lai hinh video goc.
// Phan "Goc nhin chuyen gia" = nhan dinh tong hop, ghi ro la nhan dinh.
import fs from "node:fs";
import { finalize } from "../../scripts/refedit/finalize-plan.mjs";
const ms = (s) => Math.round(s * 1000);
const END = 80;
const it = (type, a, b, o) => ({ type, startMs: ms(a), endMs: ms(b), ...o });
const sp = (a, b, setup, punch, punchAt, o = {}) => it("setupPunch", a, b, { setup, punch, setupAt: 0.1, punchAt, y: 0.47, ...o }); // khong co mat -> chu giua khung
const items = [
  it("scene", 0, END, { name: "briefBg", cues: { s1: 4.5, s2: 20.5, s3: 43, s4: 56 } }),
  sp(0, 4.5, "Đất đấu giá Văn Giang", "BỊ Ế?", 1.2, { why: "moc cau nghich ly" }),
  it("flare", 1.1, 1.5, { y: 0.66 }),
  it("stepBadge", 4.5, 6.5, { n: 1, label: "PHIÊN PHỤNG CÔNG", labelAt: 0.15 }),
  it("cards", 6.5, 11.5, { cards: [
    { at: 0.1, lines: [{ text: "Khoảng 20 người tham gia", at: 0.2 }] },
    { at: 1.1, lines: [{ text: "Vài chục bộ hồ sơ", at: 1.2 }] },
    { at: 2.1, lines: [{ text: "Lô 81 – 179m²", at: 2.2 }] },
  ] }),
  it("bars", 11.5, 17.5, { title: "Giá khởi điểm (triệu/m²)", bars: [
    { label: "Mức 1", value: 25, unit: "tr", at: 0.5 },
    { label: "Mức 2", value: 38, unit: "tr", at: 1.0 },
    { label: "Mức 3", value: 41.8, unit: "tr", at: 1.5, hot: true },
  ] }),
  sp(17.5, 20.5, "Tiền đặt trước", "400 – 700 TRIỆU/LÔ", 0.9, { punchColor: "yellow" }),
  it("stepBadge", 20.5, 22.5, { n: 2, label: "KẾT QUẢ", labelAt: 0.15 }),
  it("bigNumeral", 22.5, 26.5, { num: "6", line1: "lô đủ điều kiện", line2: "hợp lệ", at: 0.1, y: 0.55 }),
  it("bars", 26.5, 33.5, { title: "Giá trúng (triệu/m²)", bars: [
    { label: "Thấp nhất", value: 25.2, unit: "tr", at: 0.5 },
    { label: "Sát sàn", value: 38.2, unit: "tr", at: 1.1 },
    { label: "Đấu lên", value: 45, unit: "tr", at: 1.7 },
    { label: "Xuân Quan", value: 55.8, unit: "tr", at: 2.3, hot: true },
  ] }),
  sp(33.5, 37, "Nhiều lô trúng", "SÁT GIÁ SÀN", 1.0, {}),
  it("versus", 37, 43, { left: { title: "Trước đây", at: 0.3, rows: [{ text: "Nhà đầu tư đông", at: 1.0, good: false }] },
    right: { title: "Hiện nay", at: 2.2, rows: [{ text: "Chủ yếu mua ở thực", at: 2.9, good: true }] } }),
  it("stepBadge", 43, 45, { n: 3, label: "BỐI CẢNH VĂN GIANG", labelAt: 0.15 }),
  it("list", 45, 50, { title: "Chủ đầu tư lớn", titleAt: 0, layout: "zigzag", items: [
    { text: "Ecopark", at: 0.6 }, { text: "Vinhomes", at: 1.2 }, { text: "MIK", at: 1.8 }, { text: "Masterise", at: 2.4 },
  ] }),
  it("list", 50, 56, { title: "Hạ tầng kết nối", titleAt: 0, layout: "stack", items: [
    { text: "Vành đai 3.5 · Vành đai 4", at: 0.6 }, { text: "Cầu Ngọc Hồi · Cầu Mễ Sở", at: 1.6 }, { text: "Đường sắt đô thị", at: 2.6 },
  ] }),
  sp(56, 62.5, "Góc nhìn chuyên gia", "THỊ TRƯỜNG SÀNG LỌC", 1.4, { why: "nhan dinh" }),
  it("cards", 62.5, 70, { tilt3d: true, cards: [{ at: 0, lines: [
    { text: "Giá sát sàn: thanh khoản chậm", at: 0.3 },
    { text: "Người mua ở thực chiếm ưu thế", at: 1.8 },
    { text: "Hạ tầng là động lực dài hạn", at: 3.3 },
  ] }] }),
  it("pills", 70, 76, { pills: [{ text: "Giá trúng đã hợp lý chưa?", at: 0.2 }, { text: "Văn Giang có khởi sắc?", at: 1.6 }] }),
  sp(76, END, "Để lại", "Ý KIẾN CỦA BẠN", 0.9, { why: "CTA binh luan" }),
];
const segments = [{ srcStartMs: 0, srcEndMs: ms(END), kind: "bg", scene: true, pip: false, why: "do hoa thuan" }];
const plan = { ...finalize({ source: "inputs/brief-blank.mp4", fps: 60, segments, items, sfx: [] }), voiceVolume: 0, music: { src: "music/bed-ambient.wav", volume: 0.18 } };
fs.writeFileSync("work/vangiang/plan-final.json", JSON.stringify(plan, null, 1));
console.log(`plan: ${items.length} item, ${plan.sfx.length} SFX, dai ${END}s`);
