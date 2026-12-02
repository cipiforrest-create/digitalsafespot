import { closeSync, ftruncateSync, openSync, writeFileSync } from 'node:fs';

export function writeGeneratedFile(path, content) {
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
