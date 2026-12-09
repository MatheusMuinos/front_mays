import { Link } from "react-router-dom";
import { useStoreInfo } from "@hooks/index";

export function Footer() {
  const store = useStoreInfo();
  const whatsapp = store.whatsapp && `https://wa.me/${store.whatsapp}`;
  const instagram = store.instagram && `https://instagram.com/${store.instagram.replace(/^@/, "")}`;

  return (
    <footer className="store-footer">
      <div className="max-w-7xl mx-auto px-5 py-10 flex flex-wrap justify-between items-start gap-8">
        <div className="max-w-sm">
          <Link to="/" className="store-wordmark">{store.name}</Link>
          <address className="not-italic text-sm mt-3 space-y-1">
            {store.address && <p>{store.address}</p>}
            {store.hours && <p>{store.hours}</p>}
            {store.phone && <p>Telefone: <a href={`tel:${store.phone.replace(/[^\d+]/g, "")}`} className="underline">{store.phone}</a></p>}
            {store.email && <p><a href={`mailto:${store.email}`} className="underline">{store.email}</a></p>}
            {whatsapp && <p><a href={whatsapp} className="underline" target="_blank" rel="noopener noreferrer">WhatsApp</a></p>}
            {instagram && <p><a href={instagram} className="underline" target="_blank" rel="noopener noreferrer">Instagram</a></p>}
          </address>
        </div>
        <nav aria-label="Rodapé" className="flex flex-col gap-3 text-sm">
          <Link to="/products">Catálogo</Link>
          <Link to="/track-order">Acompanhar pedido</Link>
          <Link to="/contact">Contato</Link>
        </nav>
        <nav aria-label="Informações legais" className="flex flex-col gap-3 text-sm">
          <Link to="/privacidade">Política de privacidade</Link>
          <Link to="/termos">Termos de uso</Link>
          <Link to="/trocas">Entrega, trocas e cancelamentos</Link>
        </nav>
      </div>
      <p className="max-w-7xl mx-auto px-5 pb-8 text-sm">
        © {new Date().getFullYear()} {store.legalName || store.name}{store.cnpj && ` · CNPJ ${store.cnpj}`}
      </p>
    </footer>
  );
}

export default Footer;
