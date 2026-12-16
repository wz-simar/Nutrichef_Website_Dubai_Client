/**
 * Media contract for the redesign (dummy media produced by the media agent).
 * Use these constants instead of hand-writing /media/... paths.
 *
 *   <Image src={MEDIA.img["chef-hands"].src} … />           // ≈1600w WebP
 *   <VideoLoop {...videoSources("made-fresh")} />            // { src, poster }
 *   <VideoLoop {...weekVideo("week-macros", "9x16")} />
 */

export const IMG_NAMES = [
  "chef-hands",
  "kitchen",
  "nutritionist",
  "packaging",
  "delivery",
  "desk-lunch",
  "gym-lunch",
  "family-dinner",
  "protein-shake",
] as const;
export type ImgName = (typeof IMG_NAMES)[number];

/** Intrinsic aspect of each generated photo (w × h at the large size). */
const IMG_RATIO: Record<ImgName, [number, number]> = {
  "chef-hands": [16, 9],
  kitchen: [16, 9],
  nutritionist: [4, 5],
  packaging: [1, 1],
  delivery: [2, 3],
  "desk-lunch": [2, 3],
  "gym-lunch": [2, 3],
  "family-dinner": [2, 3],
  "protein-shake": [1, 1],
};

export interface ImgAsset {
  /** ≈1600w */
  src: string;
  /** ≈800w */
  srcSm: string;
  width: number;
  height: number;
}

function img(name: ImgName): ImgAsset {
  const [rw, rh] = IMG_RATIO[name];
  const width = 1600;
  return {
    src: `/media/redesign/img/${name}.webp`,
    srcSm: `/media/redesign/img/${name}-sm.webp`,
    width,
    height: Math.round((width * rh) / rw),
  };
}

export const VIDEO_NAMES = [
  "made-fresh",
  "week-macros-16x10",
  "week-macros-9x16",
  "week-swap-16x10",
  "week-swap-9x16",
  "week-pause-16x10",
  "week-pause-9x16",
  "week-delivery-16x10",
  "week-delivery-9x16",
  "how-goal",
  "how-cook",
  "how-deliver",
  "chef-plating",
  "chef-plating-9x16",
  "reel-desk",
  "reel-gym",
  "reel-family",
  "reel-kitchen",
  "reel-shake",
  "reel-ambassador",
  "reel-shawarma",
  "reel-salmon",
  /** Results video testimonial (720×1080): slow push-in on a real dish cut-out, not reused elsewhere. */
  "story-muscle",
] as const;
export type VideoName = (typeof VIDEO_NAMES)[number];

export interface VideoAsset {
  src: string;
  poster: string;
  width: number;
  height: number;
}

function videoSize(name: VideoName): [number, number] {
  if (name.endsWith("-9x16") || name.startsWith("reel-")) return [720, 1280];
  if (name.endsWith("-16x10")) return [1280, 800];
  if (name.startsWith("how-")) return [864, 1080];
  if (name.startsWith("story-")) return [720, 1080];
  return [1280, 720];
}

export function videoSources(name: VideoName): VideoAsset {
  const [width, height] = videoSize(name);
  return {
    src: `/media/redesign/video/${name}.mp4`,
    poster: `/media/redesign/poster/${name}.webp`,
    width,
    height,
  };
}

export type WeekClip = "week-macros" | "week-swap" | "week-pause" | "week-delivery";

export function weekVideo(clip: WeekClip, crop: "16x10" | "9x16"): VideoAsset {
  return videoSources(`${clip}-${crop}` as VideoName);
}

export const MEDIA = {
  img: Object.fromEntries(IMG_NAMES.map((n) => [n, img(n)])) as Record<ImgName, ImgAsset>,
  video: Object.fromEntries(VIDEO_NAMES.map((n) => [n, videoSources(n)])) as Record<VideoName, VideoAsset>,
  /** Existing brand assets already in /public. */
  brand: {
    logo: { src: "/brand/logo.webp", width: 480, height: 115 },
  },
} as const;

/** Cut-out path for a recipe id (check dish.cutout before using). */
export function dishCutoutPath(recipeId: string): string {
  return `/media/dishes/cut/${recipeId}.webp`;
}
