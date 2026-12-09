import { useState } from "react";
import type { FormEvent } from "react";
import { useLocation } from "react-router-dom";
import { Button, Input } from "@components/index";
import { ORDER_STATUS_LABELS } from "@constants/api";
import { orderService } from "@services/api";
import type { OrderReceipt } from "@/types";
import { formatCurrency } from "@utils/index";
import { usePageMeta, useStoreInfo } from "@hooks/index";

export function TrackOrder() {
  const location = useLocation();
  const store = useStoreInfo();
  usePageMeta("Acompanhar pedido");
  const received = (location.state as { receipt?: OrderReceipt } | null)?.receipt;
  const [receipt, setReceipt] = useState(received);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function track(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = String(new FormData(event.currentTarget).get("orderCode") || "").trim();
    setLoading(true);
    setError("");
    try {
      const response = await orderService.getById(id);
      setReceipt(response.data);
      if (!response.data) setError(response.error || "Não foi possível consultar o pedido.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="max-w-2xl mx-auto px-5 py-12">
      <h1 className="section-title">{received && receipt?.id === received.id ? "Solicitação recebida" : "Acompanhar pedido"}</h1>
      {receipt && (
        <article className="shop-panel mb-6" aria-live="polite">
          <p className="text-sm">Guarde o código para consultar o pedido.</p>
          <p className="my-3 break-all select-all font-mono font-semibold">{receipt.id}</p>
          <dl className="grid gap-4 sm:grid-cols-2 pt-3">
            <div><dt className="text-sm">Situação</dt><dd className="font-semibold">{ORDER_STATUS_LABELS[receipt.status]}</dd></div>
            <div><dt className="text-sm">Subtotal dos produtos</dt><dd className="font-semibold">{formatCurrency(receipt.subtotal)}</dd></div>
            <div><dt className="text-sm">Entrega</dt><dd className="font-semibold">{receipt.shipping === null ? "A combinar com a loja" : formatCurrency(receipt.shipping)}</dd></div>
            {receipt.total !== null && <div><dt className="text-sm">Total</dt><dd className="font-semibold">{formatCurrency(receipt.total)}</dd></div>}
          </dl>
          {(store.pixKey || store.paymentNote || store.whatsapp) && (
            <div className="mt-5 pt-4 border-t space-y-2 text-sm">
              <p className="font-semibold">Pagamento</p>
              {store.paymentNote && <p>{store.paymentNote}</p>}
              {store.pixKey && <p>Chave Pix: <span className="font-mono select-all">{store.pixKey}</span></p>}
              {store.whatsapp && (
                <a className="store-link inline-block" target="_blank" rel="noopener noreferrer"
                  href={`https://wa.me/${store.whatsapp}?text=${encodeURIComponent(`Olá! Meu código de pedido é ${receipt.id}`)}`}>
                  Falar com a loja pelo WhatsApp
                </a>
              )}
            </div>
          )}
          {receipt.status === "pending" && <p className="text-sm mt-4">Aguardando confirmação da loja.</p>}
        </article>
      )}
      <form onSubmit={track} className="shop-panel space-y-4">
        <Input label="Código do pedido" name="orderCode" defaultValue={received?.id} maxLength={36} required />
        {error && <p role="alert" className="text-red-800">{error}</p>}
        <Button type="submit" isLoading={loading}>Consultar pedido</Button>
      </form>
    </section>
  );
}
