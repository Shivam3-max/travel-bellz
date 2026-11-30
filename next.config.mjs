/** @type {import('next').NextConfig} */
const DAY = 86400;
const nextConfig = {
  images: { unoptimized: true },
  // admin forms upload photos through server actions (default limit is 1 MB)
  experimental: { serverActions: { bodySizeLimit: '10mb' } },
  async headers() {
    return [
      // originals can be replaced under the same name: cache a week, refresh in the background
      { source: '/img/:path*', headers: [{ key: 'Cache-Control', value: `public, max-age=${7 * DAY}, stale-while-revalidate=${30 * DAY}` }] },
      // resized copies have a content hash in their name, so they never change (listed last: it wins over the rule above)
      { source: '/img/w/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    ];
  },
};
export default nextConfig;
