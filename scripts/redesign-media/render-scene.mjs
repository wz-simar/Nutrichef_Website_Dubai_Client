#!/usr/bin/env node
// Render an HTML scene (scenes/*.html, which defines window.renderAt(seconds)) frame by frame
// in headless Chrome and encode it to an H.264 MP4 (+ optional WebP poster).
//
// Usage:
//   node scripts/redesign-media/render-scene.mjs <scene.html?query> <out.mp4> --size 1280x720 --dur 6
//        [--fps 30] [--crf 24] [--max-kb 1500] [--gop 60|1] [--poster out.webp] [--poster-t 0]
// Frames are first encoded to a near-lossless master, then re-encoded from --crf upwards (+2 per
// try, up to 36) until the file fits --max-kb.
// Needs: ffmpeg, cwebp, Google Chrome, and playwright-core (set PLAYWRIGHT_CORE to its entry file if
// it is not resolvable from here, e.g. PLAYWRIGHT_CORE=/path/node_modules/playwright-core/index.mjs).
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [scene, out, ...rest] = process.argv.slice(2);
if (!scene || !out) {
  process.stderr.write("usage: render-scene.mjs <scene.html?query> <out.mp4> --size WxH --dur S [--fps N] [--crf N] [--gop N] [--poster f.webp] [--poster-t S]\n");
  process.exit(2);
}
const opt = (name, fallback) => {
  const i = rest.indexOf(name);
  return i >= 0 ? rest[i + 1] : fallback;
};
const [W, H] = opt("--size", "1280x720").split("x").map(Number);
const DUR = Number(opt("--dur", "6"));
const FPS = Number(opt("--fps", "30"));
const CRF = Number(opt("--crf", "24"));
const MAX_KB = Number(opt("--max-kb", "0"));
const GOP = opt("--gop", String(FPS * 2));
const POSTER = opt("--poster", "");
const POSTER_T = Number(opt("--poster-t", "0"));
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const pw = await import(process.env.PLAYWRIGHT_CORE ? pathToFileURL(process.env.PLAYWRIGHT_CORE).href : "playwright-core");
const chromium = pw.chromium ?? pw.default.chromium;

const [file, query = ""] = scene.split("?");
const url = pathToFileURL(path.resolve(file)).href + (query ? "?" + query : "");

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
try {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("requestfailed", (r) => errors.push("failed: " + r.url()));
  await page.goto(url, { waitUntil: "load" });
  await page.waitForFunction(() => window.__mockReady === true, null, { timeout: 30000 });
  if (errors.length) throw new Error(errors.join("\n"));

  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  const master = path.join(os.tmpdir(), `scene-master-${process.pid}.mp4`);
  const ff = spawn(
    "ffmpeg",
    ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(FPS), "-i", "-",
      // JPEG frames are full-range BT.601: convert to limited-range BT.709 (what browsers expect)
      "-vf", "scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p",
      "-c:v", "libx264", "-preset", "veryfast", "-crf", "10", "-an", master],
    { stdio: ["pipe", "inherit", "inherit"] },
  );
  const done = new Promise((res, rej) => ff.on("close", (c) => (c === 0 ? res() : rej(new Error("ffmpeg exit " + c)))));
  const frames = Math.round(DUR * FPS);
  for (let i = 0; i < frames; i++) {
    await page.evaluate((t) => window.renderAt(t), i / FPS);
    const buf = await page.screenshot({ type: "jpeg", quality: 94 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
  }
  ff.stdin.end();
  await done;
  for (let crf = CRF; ; crf += 2) {
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", master,
      "-c:v", "libx264", "-preset", "slow", "-crf", String(crf), "-g", GOP, "-keyint_min", GOP === "1" ? "1" : String(FPS),
      "-pix_fmt", "yuv420p", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
      "-profile:v", "high", "-movflags", "+faststart", "-an", out]);
    if (!MAX_KB || fs.statSync(out).size / 1024 <= MAX_KB || crf >= 36) {
      process.stdout.write(`crf ${crf}  `);
      break;
    }
  }
  fs.rmSync(master, { force: true });

  if (POSTER) {
    await page.evaluate((t) => window.renderAt(t), POSTER_T);
    const tmp = path.join(os.tmpdir(), `poster-${process.pid}.png`);
    await page.screenshot({ path: tmp, type: "png" });
    fs.mkdirSync(path.dirname(path.resolve(POSTER)), { recursive: true });
    execFileSync("cwebp", ["-quiet", "-q", "76", "-m", "6", "-sharp_yuv", "-metadata", "none", tmp, "-o", POSTER]);
    fs.rmSync(tmp, { force: true });
  }
  const kb = (f) => Math.round(fs.statSync(f).size / 1024);
  process.stdout.write(`${path.basename(out)}  ${W}x${H}  ${DUR}s  ${kb(out)}KB${POSTER ? `  poster ${kb(POSTER)}KB` : ""}\n`);
} finally {
  await browser.close();
}
