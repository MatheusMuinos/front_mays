import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, Input } from "@components/index";
import { useAppContext } from "@context/AppContext";
import { orderService, storeService } from "@services/api";
import { usePageMeta, useStoreInfo } from "@hooks/index";
import { formatCurrency } from "@utils/index";

export function Checkout() {
  const navigate = useNavigate();
  const { cart, clearCart } = useAppContext();
  const submission = useRef<{ payload: string; id: string } | undefined>(undefined);
  const pending = useRef(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const store = useStoreInfo();
  const zipRequest = useRef(0);
  const [quote, setQuote] = useState<{ state: "idle" | "loading" | "ok" | "unavailable" | "error"; fee: number | null; zone?: string }>({ state: "idle", fee: null });
  usePageMeta("Solicitar pedido");

  function checkZip(value: string) {
    const digits = value.replace(/\D/g, "");
    const request = ++zipRequest.current;
    if (digits.length !== 8) {
      setQuote({ state: "idle", fee: null });
      return;
    }
    setQuote({ state: "loading", fee: null });
    void storeService.quoteShipping(digits).then(({ data }) => {
      if (request !== zipRequest.current) return;
      if (!data) setQuote({ state: "error", fee: null });
      else if (data.covered === false) setQuote({ state: "unavailable", fee: null });
      else setQuote({ state: "ok", fee: data.fee === null ? null : data.fee / 100, zone: data.zone });
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const { giftMessage, ...customer } = Object.fromEntries(new FormData(event.currentTarget));
    const items = cart.items.map(({ productId, quantity }) => ({ productId, quantity }));
    const details = { customer, items, giftMessage };
    const payload = JSON.stringify(details);
    if (submission.current?.payload !== payload) submission.current = { payload, id: crypto.randomUUID() };

    pending.current = true;
    setSending(true);
    setError("");
    try {
      const response = await orderService.create({ ...details, requestId: submission.current.id });
      if (!response.data) {
        setError(response.error || "Não foi possível registrar o pedido. Tente novamente.");
        return;
      }
      clearCart();
      navigate("/track-order", { replace: true, state: { receipt: response.data } });
    } finally {
      pending.current = false;
      setSending(false);
    }
  }

  if (!cart.items.length) {
    return <section className="max-w-4xl mx-auto px-5 py-16">
      <h1 className="section-title">Seu carrinho está vazio</h1>
      <Link to="/products" className="store-link">Explorar o catálogo</Link>
    </section>;
  }

  return (
    <section className="max-w-6xl mx-auto px-5 py-10">
      <Link to="/cart" className="store-link">← Voltar ao carrinho</Link>
      <h1 className="section-title mt-5">Solicitar pedido</h1>
      <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
        <form onSubmit={submit} className="shop-panel space-y-6">
          <fieldset disabled={sending} className="space-y-4">
            <legend className="section-subtitle">Seus dados</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Nome completo" name="name" autoComplete="name" maxLength={120} required />
              <Input label="E-mail" name="email" type="email" autoComplete="email" maxLength={254} required />
              <Input label="Telefone com DDD" name="phone" type="tel" autoComplete="tel" maxLength={24} required />
            </div>
          </fieldset>
          <fieldset disabled={sending} className="space-y-4">
            <legend className="section-subtitle">Endereço de entrega</legend>
            <Input label="Rua, número, bairro e complemento" name="address" autoComplete="street-address" maxLength={250} required />
            <div className="grid gap-4 sm:grid-cols-[2fr_1fr_1fr]">
              <Input label="Cidade" name="city" autoComplete="address-level2" maxLength={100} required />
              <Input label="UF" name="state" autoComplete="address-level1" pattern="[A-Za-z]{2}" maxLength={2} required />
              <Input label="CEP" name="zipCode" autoComplete="postal-code" inputMode="numeric" pattern="[0-9]{5}-?[0-9]{3}" maxLength={9} onChange={(event) => checkZip(event.target.value)} required />
            </div>
            {quote.state === "unavailable" && <p role="alert" className="text-red-800">Ainda não entregamos neste CEP. <Link to="/contact" className="store-link">Fale com a loja</Link> para combinar.</p>}
            <label htmlFor="giftMessage" className="block font-semibold">Mensagem para o cartão (opcional)</label>
            <textarea id="giftMessage" name="giftMessage" rows={3} maxLength={300} className="input-field" />
          </fieldset>
          {error && <p role="alert" className="text-red-800">{error}</p>}
          <Button type="submit" isLoading={sending} disabled={quote.state === "unavailable"}>Enviar solicitação</Button>
        </form>
        <aside className="shop-panel h-fit">
          <h2 className="section-subtitle">Resumo</h2>
          <ul className="space-y-3 mb-4">
            {cart.items.map(({ productId, product, quantity }) => (
              <li key={productId} className="flex justify-between gap-3 text-sm">
                <span>{quantity} × {product.name}</span>
                <span className="shrink-0">{formatCurrency(product.price * quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="border-t pt-4 flex justify-between gap-3">
            <span>Subtotal dos produtos</span><span>{formatCurrency(cart.totalPrice)}</span>
          </p>
          <p className="pt-2 flex justify-between gap-3">
            <span>Entrega{quote.zone ? ` (${quote.zone})` : ""}</span>
            <span>{quote.state === "loading" ? "Calculando…" : quote.state === "ok" && quote.fee !== null ? formatCurrency(quote.fee) : quote.state === "ok" ? "A combinar" : quote.state === "unavailable" ? "Fora da área de entrega" : quote.state === "error" ? "Não foi possível calcular" : "Informe o CEP"}</span>
          </p>
          {quote.state === "ok" && quote.fee !== null && (
            <p className="pt-3 mt-3 border-t flex justify-between gap-3 font-semibold">
              <span>Total</span><span>{formatCurrency(cart.totalPrice + quote.fee)}</span>
            </p>
          )}
          <p className="mt-4 text-gray-600 text-sm">A loja confirma a disponibilidade e o prazo da entrega e combina o pagamento pelo contato informado.{store.paymentNote ? ` ${store.paymentNote}` : ""}</p>
          <p className="mt-3 text-sm"><Link to="/termos" className="store-link">Termos de uso</Link> · <Link to="/privacidade" className="store-link">Privacidade</Link></p>
        </aside>
      </div>
    </section>
  );
}

export default Checkout;
