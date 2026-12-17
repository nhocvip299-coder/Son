import { Config } from "@remotion/cli/config";
import fs from "node:fs";

// Trên máy chủ cloud: dùng Chromium headless shell có sẵn (remotion.media bị chặn). Windows: không có file -> Remotion tự tải.
const LOCAL_SHELL =
  process.env.REMOTION_BROWSER ??
  "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
if (fs.existsSync(LOCAL_SHELL)) {
  Config.setBrowserExecutable(LOCAL_SHELL);
  Config.setChromiumOpenGlRenderer("swangle");
}
Config.setOverwriteOutput(true);
