/**
 * Cloudflare Worker entry for handnotes.app
 *
 * The site is deployed as a Worker with static assets (see wrangler.json), so the old
 * `functions/` folder (Cloudflare *Pages* Functions format) was never executed —
 * /api/export/* requests fell through to the SPA fallback and returned index.html.
 *
 * Only /api/* reaches this code (assets.run_worker_first). Everything else is served
 * straight from ./dist by the assets binding.
 *
 * Where to see the numbers:
 *   Workers & Pages -> handnotes-app -> Observability -> Logs  (filter: message = "export")
 *   Workers & Pages -> handnotes-app -> Metrics                (request counts)
 */

const ALLOWED_EVENTS = new Set(['pdf', 'png', 'jpg', 'print', 'download_page_open']);

const JSON_HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
};

async function handleExport(request, type) {
  if (request.method !== 'POST' && request.method !== 'GET') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, POST' } });
  }

  const event = ALLOWED_EVENTS.has(type) ? type : 'unknown';

  let meta = {};
  if (request.method === 'POST') {
    try {
      const body = await request.json();
      // Keep only small, known fields — never log arbitrary client payloads
      meta = {
        lang: typeof body.lang === 'string' ? body.lang.slice(0, 5) : undefined,
        totalPages: Number.isFinite(body.totalPages) ? body.totalPages : undefined,
      };
    } catch {
      /* empty or invalid body is fine for a beacon */
    }
  }

  console.log(
    JSON.stringify({
      message: 'export',
      event,
      ...meta,
      country: request.cf?.country,
    })
  );

  return new Response(JSON.stringify({ ok: true, event }), { status: 200, headers: JSON_HEADERS });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const match = url.pathname.match(/^\/api\/export\/([a-z0-9_-]{1,32})\/?$/i);

    if (match) {
      return handleExport(request, match[1].toLowerCase());
    }

    if (url.pathname.startsWith('/api/')) {
      return new Response(JSON.stringify({ ok: false, error: 'not_found' }), {
        status: 404,
        headers: JSON_HEADERS,
      });
    }

    return env.ASSETS.fetch(request);
  },
};
