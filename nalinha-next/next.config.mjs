/**
 * Aplicação Next.js com servidor: precisa de um alojamento que corra Node.js
 * (por exemplo Vercel, ou "npm run build" + "npm start" num servidor).
 * Já não é uma exportação estática, porque o início de sessão, a área privada
 * e a publicação de artigos precisam de código a correr no servidor.
 */
const nextConfig = {
  trailingSlash: true,
  images: { unoptimized: true },
  // O envio de imagens (até 5 MB) passa por uma Server Action; o limite por omissão é 1 MB.
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
};
export default nextConfig;
