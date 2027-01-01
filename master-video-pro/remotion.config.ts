/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { existsSync } from "node:fs";
import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);

// iPhone-friendly output: H.264, 4:2:0, standard HD colors.
Config.setCodec("h264");
Config.setPixelFormat("yuv420p");
Config.setColorSpace("bt709");
Config.setCrf(18);

// Claude Code cloud sessions ship with a browser; use it instead of downloading one.
const cloudBrowser = "/opt/pw-browsers/chromium_headless_shell";
if (existsSync(cloudBrowser)) {
  Config.setBrowserExecutable(cloudBrowser);
}
