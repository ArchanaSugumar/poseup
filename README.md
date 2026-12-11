# PoseUp

Installable phone camera app that suggests poses and photo ideas from your live camera view.

- `public/` holds the app (index.html, manifest, service worker, icons).
- `worker.js` is the backend. It answers `/api/suggest` by asking Claude, so the API key stays on the server.
- `wrangler.jsonc` tells Cloudflare how to deploy both together as one Worker named `poseup`.

Required secrets (Cloudflare: your Worker, Settings, Variables and Secrets, runtime section):
- `ANTHROPIC_API_KEY` for pose and background suggestions
- `APP_PASSCODE` to keep strangers from using your keys
- `GEMINI_API_KEY` for the AI studio (real generated pictures), from https://aistudio.google.com/apikey

Optional variables: `MODEL` to choose another Claude model, `GEMINI_MODEL` to choose another Gemini image model (default `gemini-3.1-flash-image`).
