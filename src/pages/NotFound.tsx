import { Link } from "react-router-dom";
import { usePageMeta } from "@hooks/index";

export function NotFound() {
  usePageMeta("Página não encontrada");
  return (
    <section className="max-w-2xl mx-auto px-5 py-16">
      <h1 className="section-title">Página não encontrada</h1>
      <p className="text-gray-600 mb-6">Encontre seus arranjos no catálogo ou volte para o início.</p>
      <div className="flex flex-wrap items-center gap-5">
        <Link to="/products" className="store-cta">Ver catálogo</Link>
        <Link to="/" className="store-link">Voltar ao início</Link>
      </div>
    </section>
  );
}

export default NotFound;
