// PoseUp backend (Cloudflare Worker with static assets).
// Serves the static app and answers POST /api/suggest by asking Claude about the camera frame.
// Secrets to set in Cloudflare: ANTHROPIC_API_KEY (required), APP_PASSCODE (recommended).

const PROMPT = 'You are a friendly photo pose coach. Look at the photo: the outfit/costume and the background. ' +
  'Reply ONLY with JSON: {"outfit":"short phrase","background":"short phrase",' +
  '"poses":[{"emoji":"one emoji","title":"2-4 words","how":"max 16 words, concrete body direction","face":"max 8 words: head angle and expression","hands":"max 8 words: where the hands go","tilt":0,"pts":[[x,y] x14]}],' +
  '"ideas":[{"emoji":"one emoji","title":"2-4 words","how":"max 16 words: camera angle, framing, lighting or composition tip for THIS scene","box":[x,y,w,h],"crop":[x,y,w,h],"edit":"one of: warm, cool, vivid, soft, mono","vignette":true}],' +
  '"backgrounds":[{"title":"2-3 words","kind":"one of: gradient, bokeh, solid, blur","colors":["#rrggbb","#rrggbb"],"angle":90,"why":"max 12 words"}],' +
  '"best_edit":"one of: warm, cool, vivid, soft, mono","edit_reason":"max 14 words"}. ' +
  'Give exactly 5 poses and exactly 3 photo ideas that suit this outfit and this background. ' +
  'pts is a front-facing stick figure on a 100x160 grid (x 0-100 left to right, y 0-160 top to bottom) with exactly 14 points in this order: ' +
  'head, neck, left shoulder, right shoulder, left elbow, right elbow, left wrist, right wrist, left hip, right hip, left knee, right knee, left ankle, right ankle. ' +
  'Make each figure clearly show its pose, with arms and legs placed differently from the other poses. ' +
  'box is where the subject should stand in the frame, as percent of the frame: x, y, width, height. crop is the part of the frame to keep for a better composition that follows that idea, as percent of the frame: x, y, width, height (width and height each between 45 and 100, portrait shape, subject placed on a third). edit is the colour style that best suits that idea. vignette is true if darker edges would help. ' +
  'tilt is the head tilt in degrees from -25 to 25 (negative tilts to the left of the picture). face and hands are short practical tips for that exact pose. ' +
  'Give exactly 4 backgrounds that would improve on the current background for this outfit: vary the mood (for example clean studio, warm sunset glow, city night bokeh, soft pastel), choose colours that flatter the outfit colours, and do not repeat the current background. kind gradient is a smooth colour blend, bokeh is a blend with soft light circles, solid is one flat colour (repeat the colour twice), blur keeps the current scene but defocused (colors may be empty). angle is the gradient direction in degrees 0-360. ' +
  'If no person is visible, give poses for whoever will step into frame.';

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json' } });

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname !== '/api/suggest') return env.ASSETS.fetch(req);
    if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405);
    if (env.APP_PASSCODE && req.headers.get('x-passcode') !== env.APP_PASSCODE) {
      return json({ error: 'unauthorized' }, 401);
    }
    if (!env.ANTHROPIC_API_KEY) {
      const seen = Object.keys(env).filter(k => k !== 'ASSETS').join(', ') || 'none';
      return json({ error: 'ANTHROPIC_API_KEY is not set. Settings this Worker can see: ' + seen }, 500);
    }

    let body;
    try { body = await req.json(); } catch { return json({ error: 'bad request' }, 400); }
    const image = body && body.image;
    if (typeof image !== 'string' || image.length > 1500000) return json({ error: 'bad image' }, 400);

    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: env.MODEL || 'claude-sonnet-5-5',
        max_tokens: 4000,
        messages: [{
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: image } },
            { type: 'text', text: PROMPT }
          ]
        }]
      })
    });
    if (!upstream.ok) {
      let detail = '';
      try { const e = await upstream.json(); detail = (e.error && e.error.message) || ''; } catch {}
      return json({ error: 'Claude API ' + upstream.status + (detail ? ': ' + detail.slice(0, 160) : '') }, 502);
    }

    const data = await upstream.json();
    const text = (data.content || []).map(b => b.text || '').join('');
    const s = text.indexOf('{'), e = text.lastIndexOf('}');
    try { return json(JSON.parse(text.slice(s, e + 1))); }
    catch { return json({ error: 'bad model output' }, 502); }
  }
};
