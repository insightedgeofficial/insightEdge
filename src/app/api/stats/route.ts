// Read-only numbers for the InsightEdge desktop cards (the anonymous visit counter in middleware.ts).
// Needs the private key in the "x-stats-key" header. Only its SHA-256 fingerprint is stored here, never the key.
import {neon} from '@neondatabase/serverless';

export const dynamic = 'force-dynamic';
const KEY_SHA256 = '1beaff768f48afc3d4f9aa4f26f6c748b1d756e4a5514a52b64f660ef1297eb3';

async function sha256(s: string) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}

export async function GET(req: Request) {
  const given = req.headers.get('x-stats-key') || '';
  if (!given || (await sha256(given)) !== KEY_SHA256) {
    return Response.json({error: 'not allowed'}, {status: 401});
  }
  const sql = neon(process.env.DATABASE_URL!);
  const rows = await sql`
    select event, page,
      sum(n) filter (where day = (now() at time zone 'Asia/Kolkata')::date)::int as today,
      sum(n) filter (where day > (now() at time zone 'Asia/Kolkata')::date - 7)::int as week,
      sum(n)::int as total
    from daily_counts group by 1, 2`;
  const out: Record<string, any> = {};
  const add = (k: string, x: any) => {
    out[k] = out[k] || {today: 0, week: 0, total: 0};
    out[k].today += x.today || 0; out[k].week += x.week || 0; out[k].total += x.total || 0;
  };
  for (const x of rows as any[]) {
    if (x.event === 'visit') add('visit', x);
    if (x.event === 'view') add('view', x);
    if (x.event === 'scan') add(x.page === '/planner/support' ? 'support' : x.page.startsWith('/planner/s') ? 'scratch' : 'planner', x);
  }
  const top = await sql`select page, sum(n)::int as n from daily_counts
    where event = 'view' and day > (now() at time zone 'Asia/Kolkata')::date - 7
    group by page order by n desc, page limit 3`;
  out.top = top;
  return Response.json(out, {headers: {'cache-control': 'no-store'}});
}
