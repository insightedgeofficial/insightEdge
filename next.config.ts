import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* Planner QR codes: insightedge.org.in/1 to /12 open that month's activity in public/planner.
     Temporary (307) redirects, so the target can change later without breaking printed codes. */
  async redirects() {
    const months = Array.from({length: 12}, (_, i) => ({
      source: `/${i + 1}`,
      destination: `/planner/m${String(i + 1).padStart(2, '0')}/index.html`,
      permanent: false,
    }));
    const scratch = Array.from({length: 12}, (_, i) => ({
      source: `/s${i + 1}`,
      destination: `/planner/s${String(i + 1).padStart(2, '0')}/index.html`,
      permanent: false,
    }));
    return [...months, ...scratch, {source: '/planner', destination: '/planner/index.html', permanent: false},
      {source: '/support', destination: '/planner/support/index.html', permanent: false}];
  },
  /* Photos, fonts and the shared css/js: phones keep them for a day instead of re-checking each file on every visit
     (site.css/site.js are loaded with a ?v= version, so updates still show at once). */
  async headers() {
    return [
      {source: '/assets/:path*', headers: [{key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800'}, {key: 'Vary', value: 'User-Agent'}]},
      {source: '/site.:ext(css|js)', headers: [{key: 'Cache-Control', value: 'public, max-age=31536000, immutable'}]},
    ];
  },
  /* Website pages (static, from InsightEdge-content/website-combined) served at clean addresses. */
  async rewrites() {
    const pages = ['about', 'services', 'events', 'team', 'faq', 'contact', 'shop'];
    return {
      beforeFiles: [
        {source: '/', destination: '/index.html'},
        /* Phones get lighter photos (longest side 700px, in public/assets-m) so scrolling never stalls decoding big images. */
        {source: '/assets/:path(.*\\.jpg)', has: [{type: 'header', key: 'user-agent', value: '(?i).*(iphone|ipod|android.*mobile|windows phone|mobile safari).*'}], destination: '/assets-m/:path'},
        ...pages.map(p => ({source: `/${p}`, destination: `/${p}.html`})),
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
