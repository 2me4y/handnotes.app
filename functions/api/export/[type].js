/**
 * Cloudflare Pages Function: /api/export/:type
 * Lightweight download counter for PDF / PNG / JPG / print exports.
 *
 * Where to see the numbers:
 *   Workers & Pages -> handnotes-app -> Functions / Metrics   (invocation counts)
 *   Workers & Pages -> handnotes-app -> Deployments -> View details -> Functions -> Real-time logs
 *     (filter on "export")
 */

const ALLOWED_EVENTS = new Set(['pdf', 'png', 'jpg', 'print', 'download_page_open']);

const JSON_HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
};

export async function onRequest({ request, params }) {
  if (request.method !== 'POST' && request.method !== 'GET') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, POST' } });
  }

  const raw = String(params.type || '').toLowerCase();
  const event = ALLOWED_EVENTS.has(raw) ? raw : 'unknown';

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

  console.log(JSON.stringify({ message: 'export', event, ...meta, country: request.cf?.country }));

  return new Response(JSON.stringify({ ok: true, event }), { status: 200, headers: JSON_HEADERS });
}
