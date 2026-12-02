// Renders index.html frame by frame into demo.mp4 and ../demo.gif.
// Usage: npm install && node render.mjs [--chrome /path/to/chrome] [--preview SECONDS]
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import puppeteer from "puppeteer-core";

const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const FPS = 30;
const SCALE = 1.5; // the MP4 is 1920x1200; the GIF is scaled down from it
const browser = await puppeteer.launch({
  executablePath: arg("--chrome", "/usr/bin/google-chrome"),
  args: ["--allow-file-access-from-files", "--force-color-profile=srgb", "--hide-scrollbars"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: SCALE });
await page.goto("file://" + path.join(here, "index.html"));
await page.evaluate(() => window.READY);
const duration = await page.evaluate(() => window.DURATION);

const preview = arg("--preview");
if (preview) {
  for (const t of preview.split(",").map(Number)) {
    for (let f = 0; f <= Math.round(t * FPS); f++) await page.evaluate((x) => render(x), f / FPS);
    await page.screenshot({ path: path.join(here, `preview-${t}.png`) });
  }
  await browser.close();
  process.exit(0);
}

const mp4 = path.join(here, "demo.mp4");
const ffmpeg = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-",
  "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", mp4], { stdio: ["pipe", "inherit", "inherit"] });
const frames = Math.ceil(duration * FPS);
for (let f = 0; f < frames; f++) {
  await page.evaluate((x) => render(x), f / FPS);
  const png = await page.screenshot({ type: "png" });
  if (!ffmpeg.stdin.write(png)) await new Promise((r) => ffmpeg.stdin.once("drain", r));
  if (f % 150 === 0) console.log(`frame ${f}/${frames}`);
}
ffmpeg.stdin.end();
await new Promise((r) => ffmpeg.on("close", r));
await browser.close();

const gif = path.join(here, "..", "demo.gif");
const filter = "fps=12,scale=960:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=160:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle";
await new Promise((r) => spawn("ffmpeg", ["-v", "error", "-y", "-i", mp4, "-filter_complex", filter, gif], { stdio: "inherit" }).on("close", r));
console.log(`${duration.toFixed(1)} s -> ${mp4}, ${gif}`);
