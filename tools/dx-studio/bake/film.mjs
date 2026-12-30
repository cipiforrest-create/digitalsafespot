// node tools/dx-studio/bake/film.mjs <lampa|kofer|sofa|kuhinja> <video.mp4>   Needs ffmpeg with libwebp.
// Cuts one movement out of a product video into the frames the viewer scrubs through, plus the gallery image and thumbnail.
// The viewer closes a product by playing the same frames backwards, so only the way from closed to fully open is used.
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// `from` is the closed frame and `to` the fully open one; a video that closes better than it opens is read backwards (from > to).
// Before frame `quick` only every second frame is kept. `crop` is width:height:x:y in the 720x1280 source.
// `tile` is the still used in the gallery: frame and square crop. `room` writes media/room-<slug>.webp for a product that fills
// the frame: only the outer strips, so the blurred surroundings continue the room and not the product.
const cuts = {
  lampa: { from: 0, to: 122, quick: 48, crop: '720:1280:0:0', tile: [0, '720:720:0:182'], room: 26 },
  kofer: { from: 204, to: 138, crop: '720:1152:0:88', tile: [204, '720:720:0:424'] },
  sofa: { from: 0, to: 102, crop: '720:1056:0:96', tile: [0, '720:720:0:430'] },
  kuhinja: { from: 0, to: 136, crop: '720:1152:0:64', tile: [239, '720:720:0:260'] },
};
const [slug, video] = process.argv.slice(2);
if (!cuts[slug] || !video) throw new Error(`Usage: film.mjs <${Object.keys(cuts).join('|')}> <video.mp4>`);
const { from, to, quick = 0, crop, tile: [still, square], room } = cuts[slug], media = fileURLToPath(new URL('../media/', import.meta.url));
const ffmpeg = (filter, quality, ...out) => execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', video, '-an', '-filter_complex', filter, '-fps_mode', 'passthrough', '-c:v', 'libwebp', '-quality', String(quality), '-compression_level', '6', ...out], { stdio: 'inherit' });

rmSync(`${media}film/${slug}`, { recursive: true, force: true });
mkdirSync(`${media}film/${slug}`, { recursive: true });
ffmpeg(`select='between(n,${Math.min(from, to)},${Math.max(from, to)})*(gte(n,${quick})+not(mod(n,2)))',crop=${crop}${from > to ? ',reverse' : ''}`, 56, '-start_number', '0', `${media}film/${slug}/%03d.webp`);
for (const [folder, size, quality] of [['gallery', 760, 84], ['thumb', 320, 80]])
  ffmpeg(`select='eq(n,${still})',crop=${square},scale=${size}:${size}:flags=lanczos`, quality, '-frames:v', '1', '-update', '1', `${media}${folder}/${slug}.webp`);
if (room) ffmpeg(`select='eq(n,${still})',crop=${crop},split[a][b];[a]crop=${room}:ih:0:0,scale=48:96[l];[b]crop=${room}:ih:iw-${room}:0,scale=48:96[r];[l][r]hstack`, 80, '-frames:v', '1', '-update', '1', `${media}room-${slug}.webp`);
