import { showStatus } from './status.js';

// data-up is the way back to the site root: these pages sit one or two folders down.
showStatus(`${document.body.dataset.up}status.json`);
