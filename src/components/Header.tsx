import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAppContext } from "@context/AppContext";

const links = [
  { label: "Início", path: "/" },
  { label: "Catálogo", path: "/products" },
  { label: "Acompanhar pedido", path: "/track-order" },
  { label: "Contato", path: "/contact" },
];

export function Header() {
  const { cart } = useAppContext();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigation = links.map(({ label, path }) => (
    <NavLink key={path} to={path} end={path === "/"} onClick={() => setMenuOpen(false)} className="store-nav-link">
      {label}
    </NavLink>
  ));

  return (
    <header className="store-header">
      <nav aria-label="Principal" className="max-w-7xl mx-auto px-5 py-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <Link to="/" className="store-wordmark" onClick={() => setMenuOpen(false)}>May’s Flowers</Link>
        <div className="hidden md:flex items-center gap-6">{navigation}</div>
        <div className="flex items-center gap-3">
          <Link to="/cart" className="store-cart" onClick={() => setMenuOpen(false)}>Carrinho <span>{cart.totalItems}</span></Link>
          <button type="button" className="md:hidden store-nav-link" aria-expanded={menuOpen} aria-controls="mobile-nav" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? "Fechar" : "Menu"}
          </button>
        </div>
        <div id="mobile-nav" className={`w-full border-t flex-col gap-4 pt-3 md:hidden ${menuOpen ? "flex" : "hidden"}`}>{navigation}</div>
      </nav>
    </header>
  );
}

export default Header;
