import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Button, LoadingContainer, ErrorMessage } from "@components/index";
import { productService } from "@services/api";
import { useFetch, usePageMeta } from "@hooks/index";
import { useAppContext } from "@context/AppContext";
import type { Product } from "@/types";
import { formatCurrency } from "@utils/index";

export function ProductDetail() {
  const { id = "" } = useParams<{ id: string }>();
  const { addToCart } = useAppContext();
  const [quantity, setQuantity] = useState(1);
  const { data: product, loading, error, execute } = useFetch<Product>();

  usePageMeta(product?.name, product?.description.slice(0, 155));

  useEffect(() => {
    setQuantity(1);
    execute(() => productService.getById(id));
  }, [id, execute]);

  return (
    <section className="max-w-6xl mx-auto px-5 py-10 lg:py-14">
      <Link to="/products" className="store-link">← Voltar ao catálogo</Link>
      <div className="mt-5">
        <LoadingContainer isLoading={loading}>
          {error ? <ErrorMessage message={error} /> : product && (
            <article className="grid gap-8 md:grid-cols-2 md:items-center lg:gap-14">
              <img src={product.image} alt={product.name} className="w-full aspect-[5/4] rounded-xl object-cover" />
              <div>
                <p className="store-eyebrow">{product.category}</p>
                <h1 className="section-title">{product.name}</h1>
                <p className="text-gray-600 mb-6 leading-relaxed">{product.description}</p>
                <p className="font-semibold text-2xl mb-5">{formatCurrency(product.price)}</p>
                {product.inStock && (
                  <div className="quantity-control w-fit mb-5" role="group" aria-label="Quantidade">
                    <button type="button" aria-label="Diminuir quantidade" disabled={quantity <= 1} onClick={() => setQuantity(quantity - 1)}>−</button>
                    <span>{quantity}</span>
                    <button type="button" aria-label="Aumentar quantidade" disabled={quantity >= 50} onClick={() => setQuantity(quantity + 1)}>+</button>
                  </div>
                )}
                <Button disabled={!product.inStock} onClick={() => addToCart(product, quantity)}>
                  {product.inStock ? "Adicionar ao carrinho" : "Indisponível"}
                </Button>
                <p className="mt-6 text-sm text-gray-600">Você pode incluir uma mensagem no cartão na hora de solicitar o pedido.</p>
                <Link to="/contact" className="store-link inline-block mt-3 text-sm">Tirar uma dúvida com a loja</Link>
              </div>
            </article>
          )}
        </LoadingContainer>
      </div>
    </section>
  );
}

export default ProductDetail;
