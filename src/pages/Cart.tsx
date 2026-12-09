import { Link } from "react-router-dom";
import { useAppContext } from "@context/AppContext";
import { formatCurrency } from "@utils/index";
import { usePageMeta } from "@hooks/index";

export function Cart() {
  const { cart, removeFromCart, updateCartItem } = useAppContext();
  usePageMeta("Seu carrinho");

  return (
    <section className="max-w-6xl mx-auto px-5 py-10 lg:py-14">
      <Link to="/products" className="store-link">← Voltar ao catálogo</Link>
      <h1 className="section-title mt-5">Seu carrinho</h1>
      {!cart.items.length ? (
        <div className="shop-panel">
          <p className="mb-5">Escolha suas flores para começar um pedido.</p>
          <Link to="/products" className="store-cta">Ver catálogo</Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <ul className="space-y-3">
            {cart.items.map(({ productId, product, quantity }) => (
              <li key={productId} className="shop-panel grid grid-cols-[4.25rem_minmax(0,1fr)] sm:grid-cols-[5.5rem_minmax(0,1fr)_auto] items-center gap-4">
                <Link to={`/products/${productId}`} aria-label={product.name}>
                  <img src={product.image} alt="" className="aspect-square w-full rounded-lg object-cover" />
                </Link>
                <div>
                  <Link to={`/products/${productId}`} className="font-serif text-xl font-semibold hover:underline">{product.name}</Link>
                  <p className="text-sm text-gray-600">{formatCurrency(product.price)} por unidade</p>
                </div>
                <div className="col-start-2 sm:col-start-auto flex flex-wrap sm:flex-col sm:items-end items-center gap-3">
                  <span className="font-semibold">{formatCurrency(product.price * quantity)}</span>
                  <div className="quantity-control" role="group" aria-label={`Quantidade de ${product.name}`}>
                    <button type="button" aria-label="Diminuir quantidade" disabled={quantity <= 1} onClick={() => updateCartItem(productId, quantity - 1)}>−</button>
                    <span>{quantity}</span>
                    <button type="button" aria-label="Aumentar quantidade" disabled={quantity >= 50} onClick={() => updateCartItem(productId, quantity + 1)}>+</button>
                  </div>
                  <button type="button" className="store-link text-sm" onClick={() => removeFromCart(productId)}>Remover</button>
                </div>
              </li>
            ))}
          </ul>
          <aside className="shop-panel h-fit">
            <h2 className="section-subtitle">Resumo do pedido</h2>
            <p className="flex justify-between gap-3 py-3 border-b border-gray-200">
              <span>Subtotal</span><strong>{formatCurrency(cart.totalPrice)}</strong>
            </p>
            <p className="text-sm text-gray-600 my-4">Prazo e valor da entrega serão confirmados pela loja.</p>
            <Link to="/checkout" className="store-cta justify-center w-full">Continuar para entrega <span aria-hidden="true">→</span></Link>
          </aside>
        </div>
      )}
    </section>
  );
}

export default Cart;
