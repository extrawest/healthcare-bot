/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  reactStrictMode: false,
  // mem0ai loads its vector store and LLM SDKs with dynamic imports of optional peers.
  serverExternalPackages: ["mem0ai", "@qdrant/js-client-rest"],
  agentRules: false,
};

export default nextConfig;
