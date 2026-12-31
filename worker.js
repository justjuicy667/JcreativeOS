// Jcreative OS backend for Cloudflare Workers.
// Bindings: KV namespace JCOS. Secrets: SYNC_TOKEN, ANTHROPIC_API_KEY (only for /ai).
// Variable: ALLOW_ORIGIN, e.g. https://yourname.github.io
export default {
  async fetch(req, env) {
    const cors = {
      'Access-Control-Allow-Origin': env.ALLOW_ORIGIN || 'null',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type',
      'Access-Control-Allow-Methods': 'GET, PUT, POST, OPTIONS',
    };
    const json = (body, status = 200) =>
      new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (!env.SYNC_TOKEN || req.headers.get('Authorization') !== 'Bearer ' + env.SYNC_TOKEN)
      return json({ error: 'unauthorised' }, 401);

    const path = new URL(req.url).pathname;
    if (path === '/health') return json({ ok: true });

    if (path === '/sync' && req.method === 'GET') return json(JSON.parse((await env.JCOS.get('data')) || '{}'));
    if (path === '/sync' && req.method === 'PUT') {
      const text = await req.text();
      if (text.length > 2000000) return json({ error: 'too large' }, 413);
      try { JSON.parse(text); } catch { return json({ error: 'bad json' }, 400); }
      await env.JCOS.put('data', text);
      return json({ ok: true });
    }

    if (path === '/ai' && req.method === 'POST') {
      const { messages } = await req.json();
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'x-api-key': env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
        },
        body: JSON.stringify({ model: 'claude-sonnet-5-6', max_tokens: 4000, messages }),
      });
      if (!r.ok) return json({ error: 'ai failed' }, 502);
      const d = await r.json();
      return json({ text: d.content.filter((c) => c.type === 'text').map((c) => c.text).join('\n') });
    }
    return json({ error: 'not found' }, 404);
  },
};
