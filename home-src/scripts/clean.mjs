// Remove only what the build writes: the previous hashed bundle and the case studies.
// Never touches desktop.html or anything else in sites/home.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const home = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../sites/home');
for (const dir of ['assets', 'work']) fs.rmSync(path.join(home, dir), { recursive: true, force: true });
