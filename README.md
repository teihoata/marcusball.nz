# marcusball.nz on Synology via Cloudflare Tunnel

## 1. Create the tunnel (Cloudflare dashboard)
1. Zero Trust -> Networks -> Tunnels -> Create a tunnel -> Cloudflared.
2. Name it `synology`. Copy the token from the install command (the long string after `--token`).
3. Public Hostname tab -> Add:
   - Subdomain: blank, Domain: `marcusball.nz`, Service: `HTTP` / `web:80`
   - Add a second one for `www` if wanted.
   Cloudflare creates the DNS records automatically.

## 2. Run on the Synology (DSM 7, Container Manager)
1. Copy this folder to the NAS, e.g. `/volume1/docker/marcusball`.
2. `cp .env.example .env` and paste the token after `TUNNEL_TOKEN=`.
3. Container Manager -> Project -> Create -> choose that folder; it picks up docker-compose.yml. Start it.

## 3. Check
Open https://marcusball.nz. Edit files in `sites/` (or rebuild the homepage from `home-src/`) to change the page.

## 4. Case studies
A project can have one file in `home-src/work/`, built to `/work/<id>/` by `npm run build` in `home-src/`. A project without a file gets no page and no link. While its `draft` flag is `true` in the CONFIG block of `home-src/src/main.js`, the page is built but nothing links to it. To publish one, answer its open notes, set `draft: false` and build again. The build stops if a published study has no file or still has a note open.

## 5. Status dots
The `checker` container asks each project's public address whether it is up, every 5 minutes, and writes `status.json` for nginx to serve. A failed request is tried once more after 5 seconds before the project is marked down, and while anything is down the next round starts after a minute. The pages show nothing without that file, and "unknown" once it is older than 15 minutes. The addresses are in `checker/targets.json`, which the build writes from the CONFIG block. The checker runs on the same NAS as the sites, so it cannot report that the NAS is off.

## 6. Checks before copying to the NAS
```
cd home-src && npm test && npm run build && node scripts/verify.mjs /tmp
cd .. && node scripts/check-meta.mjs && node scripts/check-links.mjs
```

## 7. The table game
"Play" at the foot of the home page (or `marcusball.nz/#play`) opens a daily game on the same felt. The code is in `home-src/src/game/`: rules and scoring in `rules.js`, the physics run in `sim.js`, the screen in `ui.js`. The day's table turns over at midnight New Zealand time. Scores and streaks are kept in the browser only. `npm test` checks the layouts and scoring; after a build, `node scripts/verify-game.mjs <outDir>` plays it in headless Chromium.
