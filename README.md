# PoseUp: deploy in about 10 minutes

PoseUp is an installable phone app (a PWA). It opens from a normal web address, uses the live camera, and can be added to the home screen like any other app.

You need two free things:
- A Cloudflare account (https://dash.cloudflare.com/sign-up)
- An Anthropic API key (https://console.anthropic.com, under API keys)

## 1. Put the app online

1. Log in to Cloudflare. Go to **Workers & Pages**, choose **Create**, then **Pages**, then **Upload assets** (direct upload).
2. Name the project, for example `poseup`.
3. Drag the whole `poseup-app` folder (the one with `index.html` and `_worker.js` in it) into the upload box, then choose **Deploy**.
4. When it finishes you get an address like `https://poseup.pages.dev`.

## 2. Add your secrets

In the project, open **Settings**, then **Variables and Secrets**, and add these as **Secret** type for **Production**:

| Name | Value |
|---|---|
| `ANTHROPIC_API_KEY` | your Anthropic key (required) |
| `APP_PASSCODE` | any word you choose (strongly recommended, keeps strangers from using up your key) |

Then go to **Deployments** and redeploy once (choose **Retry deployment** or upload the folder again) so the secrets take effect.

## 3. Install it on your phone

1. Open your `.pages.dev` address in the phone browser (Safari on iPhone, Chrome on Android).
2. Allow the camera when asked, and enter your passcode the first time you tap **Live tips**.
3. iPhone: tap Share, then **Add to Home Screen**. Android: open the Chrome menu, then **Install app** or **Add to Home screen**.

## How it works

- `index.html` is the app: live camera, pose and photo-idea cards, stick-figure and framing guides over the camera, six edited versions after each photo, and Save or Share.
- `_worker.js` is a small server function. The phone sends a small camera frame to `/api/suggest`, and the function asks Claude and sends back poses, photo ideas and the recommended edit. Your API key stays on the server and is never put in the app.
- `sw.js` and `manifest.webmanifest` make it installable and fast to open.

## Cost and limits

Live tips sends one small image to Claude about every 12 seconds while it is switched on. Turn it off with the **Live on** button when you are not using it. Each call costs a small amount, so keep the passcode on.

To use a different Claude model, add a plain variable named `MODEL` with the model name.

## Turning it into a store app later

This same folder can be wrapped for the Apple App Store and Google Play with Capacitor (https://capacitorjs.com) without rewriting it. Store review takes days, so it is not a same-day step.
