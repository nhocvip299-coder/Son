// Ảnh kiểm nhanh nhiều mốc: node scripts/style/stills.mjs <Composition> <plan.json> <thu muc ra> <giay,giay,...>
import fs from "node:fs";
import { renderPreviews } from "../pipeline/render.mjs";
const [id, plan, dir, list] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
const inputProps = JSON.parse(fs.readFileSync(plan, "utf8"));
const framesList = list.split(",").map((s) => Math.round(Number(s) * inputProps.plan.fps));
await renderPreviews({ id, inputProps, framesList, outPattern: `${dir}/%d.jpg` });
