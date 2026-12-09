import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ProductCard, LoadingContainer, ErrorMessage } from "@components/index";
import { productService } from "@services/api";
import { useFetch } from "@hooks/index";
import { useAppContext } from "@context/AppContext";
import { usePageMeta } from "@hooks/index";
import type { Product } from "@/types";

export function Home() {

  const { addToCart } = useAppContext();
  usePageMeta("Flores frescas online", "Escolha um arranjo, escreva uma mensagem no cartão e solicite a entrega de flores frescas.");
  const { data: products, loading, error, execute } = useFetch<Product[]>([]);

  useEffect(() => {
    execute(() => productService.getAll({ limit: 6 }));
  }, [execute]);

  return (
    <>
      <section className="store-hero">
        <div className="store-hero-inner">
          <div className="store-hero-copy">
            <p className="store-eyebrow">Floricultura May’s Flowers</p>
            <h1>Flores para dizer o que você sente.</h1>
            <p>Escolha um arranjo e escreva uma mensagem para quem vai receber.</p>
            <Link to="/products" className="store-cta">Ver catálogo <span aria-hidden="true">→</span></Link>
          </div>
          <img className="store-hero-image" src="/flor-jardim.jpg" alt="Buquê de rosas rosadas e flores claras" fetchPriority="high" />
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-5 py-12 lg:py-16">
        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
          <h2 className="section-title !mb-0">Escolha suas flores</h2>
          <Link to="/products" className="store-link">Ver todos os produtos →</Link>
        </div>
        <LoadingContainer isLoading={loading}>
          {error ? (
            <>
              <ErrorMessage message={error} />
              <button className="store-link mt-4" onClick={() => execute(() => productService.getAll({ limit: 6 }))}>Tentar novamente</button>
            </>
          ) : products?.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} onAddToCart={(item) => addToCart(item, 1)} />
              ))}
            </div>
          ) : <div className="shop-panel">
            <h3 className="section-subtitle">Catálogo em atualização</h3>
            <Link to="/contact" className="store-link">Consultar opções com a loja</Link>
          </div>}
        </LoadingContainer>
      </section>
    </>
  );
}

export default Home;
