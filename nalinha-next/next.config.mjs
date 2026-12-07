/**
 * Aplicação Next.js com servidor: precisa de um alojamento que corra Node.js
 * (por exemplo Vercel, ou "npm run build" + "npm start" num servidor).
 * Já não é uma exportação estática, porque o início de sessão, a área privada
 * e a publicação de artigos precisam de código a correr no servidor.
 */
const nextConfig = {
  trailingSlash: true,
  images: { unoptimized: true },
};
export default nextConfig;
