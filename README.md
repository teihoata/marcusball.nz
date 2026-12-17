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
