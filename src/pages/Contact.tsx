import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { Button, Input } from "@components/index";
import { contactService } from "@services/api";
import { usePageMeta, useStoreInfo } from "@hooks/index";

export function Contact() {
  const pending = useRef(false);
  const store = useStoreInfo();
  usePageMeta("Contato", "Tire dúvidas sobre arranjos, entregas e pedidos com a floricultura.");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string }>();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    pending.current = true;
    setSending(true);
    setResult(undefined);
    try {
      const response = await contactService.send(data);
      if (response.success) form.reset();
      setResult({
        ok: response.success,
        message: response.success ? "Mensagem recebida pela loja." : (response.error || "Não foi possível enviar a mensagem."),
      });
    } finally {
      pending.current = false;
      setSending(false);
    }
  }

  return (
    <section className="max-w-2xl mx-auto px-5 py-12">
      <h1 className="section-title">Fale com a loja</h1>
      <p className="text-gray-600 mb-6">Use o formulário para esclarecer dúvidas sobre arranjos, entregas ou pedidos.</p>
      {(store.phone || store.whatsapp || store.address || store.hours) && (
        <div className="shop-panel mb-6 text-sm space-y-1">
          {store.address && <p>{store.address}</p>}
          {store.hours && <p>{store.hours}</p>}
          {store.phone && <p>Telefone: {store.phone}</p>}
          {store.whatsapp && <p><a className="store-link" href={`https://wa.me/${store.whatsapp}`} target="_blank" rel="noopener noreferrer">Chamar no WhatsApp</a></p>}
        </div>
      )}
      <form onSubmit={submit} className="shop-panel space-y-4">
        <fieldset disabled={sending} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Nome" name="name" autoComplete="name" maxLength={120} required />
            <Input label="E-mail" name="email" type="email" autoComplete="email" maxLength={254} required />
          </div>
          <Input label="Telefone com DDD (opcional)" name="phone" type="tel" autoComplete="tel" maxLength={24} />
          <Input label="Assunto" name="subject" maxLength={150} required />
          <label htmlFor="contact-message" className="block text-sm font-semibold">Mensagem</label>
          <textarea id="contact-message" name="message" rows={5} maxLength={3000} className="input-field" required />
        </fieldset>
        {result && <p role={result.ok ? "status" : "alert"} className={result.ok ? "text-gray-900" : "text-red-800"}>{result.message}</p>}
        <Button type="submit" isLoading={sending}>Enviar mensagem</Button>
      </form>
    </section>
  );
}

export default Contact;
