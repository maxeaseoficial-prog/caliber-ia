/** @type {import('next').NextConfig} */
const nextConfig = {
  // Garante que a base de conhecimento vá junto com a rota de chat na Vercel.
  outputFileTracingIncludes: {
    '/api/chat': ['./base-de-conhecimento/**/*.md'],
  },
};

export default nextConfig;
