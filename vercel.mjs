const value = process.env.MAYS_API_ORIGIN?.trim();

if (!value) {
  throw new Error("Defina MAYS_API_ORIGIN na Vercel com a origem HTTPS da API da loja.");
}

const backend = URL.parse(value);
if (!backend || backend.protocol !== "https:" || backend.username || backend.password ||
    backend.pathname !== "/" || backend.search || backend.hash) {
  throw new Error("MAYS_API_ORIGIN deve ser uma origem HTTPS, sem caminho ou credenciais.");
}

export const config = {
  framework: "vite",
  installCommand: "npm ci",
  buildCommand: "npm run build",
  outputDirectory: "dist",
  rewrites: [
    { source: "/api/:path*", destination: `${backend.origin}/api/:path*` },
    { source: "/sitemap.xml", destination: `${backend.origin}/api/sitemap.xml` },
    { source: "/robots.txt", destination: `${backend.origin}/api/robots.txt` },
    { source: "/(.*)", destination: "/index.html" },
  ],
};
