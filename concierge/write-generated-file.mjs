import { closeSync, ftruncateSync, openSync, writeFileSync } from 'node:fs';

// Windows briefly locks a file another process just touched (antivirus scans, the search indexer, editors and
// file watchers): opens and truncates then fail with UNKNOWN, EBUSY or EPERM. Retry those for a few seconds.
const TRANSIENT = new Set(['UNKNOWN', 'EBUSY', 'EPERM']);
const pause = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

export function writeGeneratedFile(path, content) {
  for (let attempt = 0; ; attempt++) {
    try {
      writeOnce(path, content);
      return;
    } catch (error) {
      if (process.platform !== 'win32' || !TRANSIENT.has(error.code) || attempt >= 8) throw error;
      pause(150 * (attempt + 1));
    }
  }
}

function writeOnce(path, content) {
  try {
    writeFileSync(path, content);
    return;
  } catch (error) {
    if (process.platform !== 'win32' || error.syscall !== 'open' || error.code !== 'UNKNOWN') throw error;
  }

  // Windows can reject a truncating open on a recently copied, existing file.
  // Reopen without truncation, then trim any bytes left from a longer version.
  const bytes = Buffer.from(content);
  const fd = openSync(path, 'r+');
  try {
    writeFileSync(fd, bytes);
    ftruncateSync(fd, bytes.length);
  } finally {
    closeSync(fd);
  }
}
