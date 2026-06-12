/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: "standalone",
  // Pin the trace root to this project so the standalone Docker output is
  // self-contained and Next doesn't infer a parent workspace from stray lockfiles.
  outputFileTracingRoot: import.meta.dirname,
};

export default nextConfig;
