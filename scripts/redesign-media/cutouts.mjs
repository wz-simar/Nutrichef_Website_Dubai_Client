#!/usr/bin/env node
// Dish cut-out pipeline for the redesign.
// For every published recipe: download its photo -> lift the subject with Apple Vision
// (lift.swift) -> trim to the opaque area -> resize to max 900px -> transparent WebP in
// public/media/dishes/cut/<recipeId>.webp, and write lib/redesign/dish-cutouts.json.
//
// Usage (from the repo root, macOS 14+ only because of Vision):
//   node scripts/redesign-media/cutouts.mjs [--recipes <file.json|url>] [--work <dir>] [--force] [--only id,id]
// Defaults: --recipes http://localhost:3000/api-backend/api/v1/menu/list?type=recipes (dev server proxy)
//           --work    $TMPDIR/nutrichef-redesign-media (scratch: downloads + raw lifts, re-used on re-runs)
// See README.md in this folder.
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import sharp from "sharp";

const run = promisify(execFile);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const OUT_DIR = path.join(ROOT, "public/media/dishes/cut");
const MANIFEST = path.join(ROOT, "lib/redesign/dish-cutouts.json");
const EXCLUDE_FILE = path.join(HERE, "cutout-exclude.json");
const MAX_SIDE = 900;
/** Cut-outs whose longest side is below this come from tiny source photos and look blurry: skipped. */
const MIN_SIDE = 360;
const PARALLEL = 4;

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const RECIPES = opt("--recipes", "http://localhost:3000/api-backend/api/v1/menu/list?type=recipes");
const WORK = path.resolve(opt("--work", path.join(os.tmpdir(), "nutrichef-redesign-media")));
const FORCE = args.includes("--force");
const ONLY = opt("--only", "")
  .split(",")
  .filter(Boolean);
const TENANT = process.env.NEXT_PUBLIC_TENANT_ID || "69d33654260794a307cd4e27";

const say = (msg) => process.stdout.write(msg + "\n");

/** Drinks/condiments that are not plated dishes (no calories, bottled water, sodas). */
const NON_DISH = /\b(water(?!\s*melon)|fiji|evian|voss|vovic|cola|sprite|red bull|pickle)\b/i;
const isDish = (r) => {
  const kcal = Number(r?.nutrition?.calories) || 0;
  return r.status === "published" && kcal > 0 && !NON_DISH.test(r.title || "") && Boolean(r.media?.[0]);
};

async function loadRecipes() {
  let json;
  if (/^https?:/.test(RECIPES)) {
    const res = await fetch(RECIPES, { headers: { "X-Tenant-Id": TENANT } });
    if (!res.ok) throw new Error(`recipes ${res.status}`);
    json = await res.json();
  } else {
    json = JSON.parse(fs.readFileSync(RECIPES, "utf8"));
  }
  const list = json?.data?.recipes ?? json?.recipes ?? json;
  if (!Array.isArray(list)) throw new Error("could not find a recipes array");
  return list;
}

async function download(url, file) {
  if (fs.existsSync(file) && fs.statSync(file).size > 0) return;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download ${res.status}`);
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
}

async function ensureLifter() {
  const bin = path.join(WORK, "lift");
  if (!fs.existsSync(bin)) {
    say("compiling lift.swift ...");
    await run("swiftc", ["-O", path.join(HERE, "lift.swift"), "-o", bin]);
  }
  return bin;
}

/** Bounding box of pixels whose alpha is above `min`. */
async function alphaBox(file, min = 24) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  let x0 = width;
  let y0 = height;
  let x1 = -1;
  let y1 = -1;
  let solid = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const a = data[(y * width + x) * channels + 3];
      if (a > min) {
        solid++;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) return null;
  return { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1, solid, srcW: width, srcH: height };
}

async function processRecipe(r, lifter) {
  const id = r._id;
  const photo = path.join(WORK, "photos", `${id}.jpg`);
  const lifted = path.join(WORK, "lifted", `${id}.png`);
  const out = path.join(OUT_DIR, `${id}.webp`);
  await download(r.media[0], photo);
  const orig = await sharp(photo).metadata();
  if (FORCE || !fs.existsSync(lifted)) {
    // Vision handles JPEG/PNG; normalise odd inputs (CMYK, huge) to an sRGB PNG first.
    const norm = path.join(WORK, "lifted", `${id}.src.png`);
    await sharp(photo).rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }).toColourspace("srgb").png().toFile(norm);
    await run(lifter, [norm, lifted]);
    fs.rmSync(norm, { force: true });
  }
  const box = await alphaBox(lifted);
  if (!box) throw new Error("empty mask");
  if (Math.max(box.width, box.height) < MIN_SIDE) {
    fs.rmSync(out, { force: true });
    throw new Error(`source too small (${box.width}x${box.height} subject)`);
  }
  const liftedMeta = await sharp(lifted).metadata();
  // Share of the (normalised) photo the subject covers, and how filled its own box is.
  const k = Math.min(1, 2000 / Math.max(orig.width, orig.height));
  const normArea = orig.width * k * (orig.height * k);
  const cover = (liftedMeta.width * liftedMeta.height) / normArea;
  const fill = box.solid / (box.width * box.height);
  const { data, info } = await sharp(lifted)
    .extract({ left: box.left, top: box.top, width: box.width, height: box.height })
    .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80, alphaQuality: 90, effort: 6, smartSubsample: true })
    .toBuffer({ resolveWithObject: true });
  fs.writeFileSync(out, data);
  return { id, title: r.title, w: info.width, h: info.height, kb: Math.round(data.length / 1024), cover: +cover.toFixed(2), fill: +fill.toFixed(2) };
}

async function main() {
  for (const d of [OUT_DIR, path.dirname(MANIFEST), path.join(WORK, "photos"), path.join(WORK, "lifted")]) {
    fs.mkdirSync(d, { recursive: true });
  }
  const exclude = new Set(fs.existsSync(EXCLUDE_FILE) ? Object.keys(JSON.parse(fs.readFileSync(EXCLUDE_FILE, "utf8"))) : []);
  const all = await loadRecipes();
  const dishes = all.filter(isDish).filter((r) => !exclude.has(r._id) && (!ONLY.length || ONLY.includes(r._id)));
  say(`${all.length} recipes, ${dishes.length} dishes to process (${exclude.size} excluded by cutout-exclude.json)`);
  const lifter = await ensureLifter();

  const results = [];
  const failures = [];
  const queue = [...dishes];
  const worker = async () => {
    for (let r = queue.shift(); r; r = queue.shift()) {
      try {
        const res = await processRecipe(r, lifter);
        results.push(res);
        say(`ok   ${res.id}  ${res.w}x${res.h}  ${res.kb}KB  cover=${res.cover} fill=${res.fill}  ${res.title}`);
      } catch (e) {
        failures.push({ id: r._id, title: r.title, error: String(e.message || e).split("\n")[0] });
        say(`FAIL ${r._id}  ${r.title}: ${e.message || e}`);
      }
    }
  };
  await Promise.all(Array.from({ length: PARALLEL }, worker));

  // Manifest: merge with the existing one when processing a subset (--only).
  const prev = ONLY.length && fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, "utf8")) : {};
  for (const r of results) prev[r.id] = { w: r.w, h: r.h };
  for (const f of failures) delete prev[f.id];
  for (const id of exclude) {
    delete prev[id];
    fs.rmSync(path.join(OUT_DIR, `${id}.webp`), { force: true });
  }
  const sorted = Object.fromEntries(Object.keys(prev).sort().map((k) => [k, prev[k]]));
  fs.writeFileSync(MANIFEST, JSON.stringify(sorted, null, 2) + "\n");
  fs.writeFileSync(path.join(WORK, "cutouts-report.json"), JSON.stringify({ results, failures }, null, 2));
  say(`\nmanifest: ${Object.keys(sorted).length} cut-outs -> ${path.relative(ROOT, MANIFEST)}; ${failures.length} failed`);
  say(`report:   ${path.join(WORK, "cutouts-report.json")}`);
}

main().catch((e) => {
  process.stderr.write(String(e.stack || e) + "\n");
  process.exit(1);
});
