// Remove only the previous hashed bundle. Never touches desktop.html or anything else in sites/home.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../sites/home/assets');
fs.rmSync(dir, { recursive: true, force: true });
