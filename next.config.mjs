/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // Prevent Next canary from generating AGENTS.md/CLAUDE.md during local dev runs.
  agentRules: false
};

export default nextConfig;
