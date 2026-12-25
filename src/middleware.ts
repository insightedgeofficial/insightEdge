// Anonymous visit counter for insightedge.org.in.
// Adds one tally per page and day in the daily_counts table (Neon, connected in Vercel Storage).
// No cookies, names, IP addresses or personal data are stored: only day, event, page and a count.
// Events: 'view' every page opened, 'visit' a page opened from outside the site (a new visit),
// 'scan' a planner page opened from a QR code (/1-/12, /s1-/s12, /support redirect to these).
import {NextResponse, type NextFetchEvent, type NextRequest} from 'next/server';
import {neon} from '@neondatabase/serverless';

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|curl|wget|python|headless|lighthouse|vercel/i;

function pageName(path: string): string {
  const m = path.match(/^\/planner\/(m\d\d|s\d\d|support)\//);
  if (m) return '/planner/' + m[1];
  return path.replace(/\/index\.html$/, '/').replace(/\.html$/, '').replace(/(.)\/$/, '$1') || '/';
}

export function middleware(req: NextRequest, event: NextFetchEvent) {
  const url = process.env.DATABASE_URL;
  const ua = req.headers.get('user-agent') || '';
  const isPage = req.method === 'GET' && req.headers.get('sec-fetch-dest') === 'document';
  if (url && isPage && !BOT.test(ua) && !req.headers.get('next-router-prefetch')) {
    const page = pageName(req.nextUrl.pathname);
    const ref = req.headers.get('referer') || '';
    let fromOutside = true;
    try { fromOutside = !ref || !new URL(ref).hostname.endsWith('insightedge.org.in'); } catch {}
    const events = ['view'];
    if (fromOutside) events.push('visit');
    if (page.startsWith('/planner/') && fromOutside) events.push('scan');
    const sql = neon(url);
    event.waitUntil(Promise.all(events.map(e => sql`
      insert into daily_counts (day, event, page, n)
      values ((now() at time zone 'Asia/Kolkata')::date, ${e}, ${page}, 1)
      on conflict (day, event, page) do update set n = daily_counts.n + 1`)).catch(() => {}));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/|api/|.*\\.(?:png|jpe?g|svg|webp|gif|ico|css|js|mjs|map|mp3|mp4|wav|woff2?|ttf|json|txt|xml|webmanifest)$).*)'],
};
