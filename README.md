# PoseUp

Installable phone camera app that suggests poses and photo ideas from your live camera view.

- `public/` holds the app (index.html, manifest, service worker, icons).
- `worker.js` is the backend. It answers `/api/suggest` by asking Claude, so the API key stays on the server.
- `wrangler.jsonc` tells Cloudflare how to deploy both together as one Worker named `poseup`.

Required secrets (Cloudflare: your Worker, Settings, Variables and Secrets): `ANTHROPIC_API_KEY` and `APP_PASSCODE`.
Optional variable: `MODEL` to choose another Claude model.
