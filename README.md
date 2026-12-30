# LovePixels

Official community website for **LovePixels** — [discord.gg/lovepixel](https://discord.gg/lovepixel).

Live site: **https://gg-lovepixel.vercel.app**

## Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router 7, GSAP + Lenis
- **Backend (local / persistent host):** Express 5, Node `node:sqlite`, live Discord Gateway WebSocket + REST v10, Server-Sent Events (SSE)
- **Vercel Deployment:** Static Vite SPA with `vercel.json` rewrites, security headers, edge caching, and a lightweight read-only Discord API function (`api/index.ts`)

## Pages

- `/` — Home (Heavenly Blossom entrance, live pulse, highlights)
- `/community` — Live Discord channel mirror (`#general`, `#media`, `#events-promotions`, `#gaming-chat`) and voice rooms
- `/management` (alias `/staff`) — Verified leadership cards & expanded Discord profiles
- `/events`, `/partners`, `/payouts`, `/gallery`
- `/admin/inbox` — Admin-protected support inbox (requires `ADMIN_DISCORD_IDS` on full backend)
- `/dev/discord-debug` — Gateway & profile diagnostics (admin-only in production)

## Local Development

1. Copy `.env.example` to `.env` and fill in your Discord credentials (never commit `.env`):
   ```bash
   cp .env.example .env
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the backend and frontend in separate terminals:
   ```bash
   npm run server   # http://localhost:3001
   npm run dev      # http://localhost:5173
   ```

## Checks & Build

```bash
npx tsc -b --pretty false
npx tsc -p tsconfig.server.json --noEmit --pretty false
npm run lint
npm run build
```

## Security

- Secrets live strictly in local `.env` / host environment variables (`.env`, `*.sqlite*`, `server/data/`, `*.pem`, `*.key` are gitignored).
- Explicit CORS allowlist, security headers (`nosniff`, `DENY`, `CORP`, `COOP`, `Referrer-Policy`, `CSP`, production `HSTS`), Slowloris HTTP timeouts, secret redaction in logs, bounded in-memory anti-DDoS rate limiters, and per-IP SSE connection caps.
- For volumetric network-layer (L3/L4) DDoS protection in production, place your domain behind Cloudflare WAF/DDoS and set `NODE_ENV=production`, `TRUST_PROXY=true`, and `ALLOWED_ORIGINS=https://your-domain.com`.
