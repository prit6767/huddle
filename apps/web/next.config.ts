import type {NextConfig} from 'next';
const config: NextConfig = {
  turbopack: { root: process.cwd() },
  // Publish the current browser-only preview on the existing edge host.
  // Normal builds retain server support for the upcoming analysis backend.
  ...(process.env.HUDDLE_STATIC_EXPORT === '1' ? { output: 'export' as const } : {}),
};
export default config;
