// node tools/dx-studio/bake/film.mjs <sofa|kuhinja> <video.mp4>   Needs ffmpeg with libwebp.
// Cuts the opening of a product video into the frames the viewer scrubs through, plus the gallery image and thumbnail.
// Closing plays the same frames backwards, so only the part from closed to fully open is used.
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// `last` is the frame where everything is open; `crop` is width:height:x:y in the 720x1280 source; `tile` is the still used in the gallery.
const cuts = {
  sofa: { last: 102, crop: '720:1056:0:96', tile: [0, '720:720:0:430'] },
  kuhinja: { last: 136, crop: '720:1152:0:64', tile: [239, '720:720:0:260'] },
};
const [slug, video] = process.argv.slice(2);
if (!cuts[slug] || !video) throw new Error('Usage: film.mjs <sofa|kuhinja> <video.mp4>');
const { last, crop, tile } = cuts[slug], media = fileURLToPath(new URL('../media/', import.meta.url));
const ffmpeg = (filter, quality, ...out) => execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', video, '-an', '-vf', filter, '-fps_mode', 'passthrough', '-c:v', 'libwebp', '-quality', String(quality), '-compression_level', '6', ...out], { stdio: 'inherit' });

rmSync(`${media}film/${slug}`, { recursive: true, force: true });
mkdirSync(`${media}film/${slug}`, { recursive: true });
ffmpeg(`select='lte(n,${last})',crop=${crop}`, 56, '-start_number', '0', `${media}film/${slug}/%03d.webp`);
for (const [folder, size, quality] of [['gallery', 760, 84], ['thumb', 320, 80]])
  ffmpeg(`select='eq(n,${tile[0]})',crop=${tile[1]},scale=${size}:${size}:flags=lanczos`, quality, '-frames:v', '1', '-update', '1', `${media}${folder}/${slug}.webp`);
