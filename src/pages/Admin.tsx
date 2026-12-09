import { useCallback, useEffect, useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { Button, Input } from "@components/index";
import { ORDER_STATUS_LABELS } from "@constants/api";
import { useStoreInfo } from "@hooks/index";
import { adminRequest, AdminError, formatCep, uploadImage } from "@services/admin";
import type { Administrator, AdminOrder, AdminMessage, AdminProduct, DeliveryZone, Page, ProductFields } from "@services/admin";
import { formatCurrency } from "@utils/index";
import "@styles/admin.css";

const sections = [
  { to: "/admin", label: "Pedidos" },
  { to: "/admin/mensagens", label: "Mensagens" },
  { to: "/admin/catalogo", label: "Catálogo" },
  { to: "/admin/entrega", label: "Entrega" },
  { to: "/admin/usuarios", label: "Usuários", ownerOnly: true },
  { to: "/admin/conta", label: "Minha conta" },
];

const dateFormat = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });
const errorText = (error: unknown) => error instanceof AdminError ? error.message : "Não foi possível conectar à API da loja.";
const unauthorized = (error: unknown) => error instanceof AdminError && error.status === 401;
const roleName = (role: Administrator["role"]) => role === "owner" ? "Proprietário" : "Operador";

export function Admin() {
  const [phase, setPhase] = useState<"checking" | "login" | "ready" | "unavailable">("checking");
  const [user, setUser] = useState<Administrator>();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function checkSession() {
    setPhase("checking");
    try {
      const session = await adminRequest<{ user: Administrator }>("/session");
      setUser(session.user);
      setPhase("ready");
    } catch (error) {
      setPhase(unauthorized(error) ? "login" : "unavailable");
    }
  }

  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Administração | May’s Flowers";
    void checkSession();
    return () => { document.title = previousTitle; };
  }, []);

  const expireSession = useCallback(() => {
    setUser(undefined);
    setShowPassword(false);
    setError("Sessão encerrada. Entre novamente.");
    setPhase("login");
  }, []);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const { email, password } = Object.fromEntries(new FormData(form));
    setBusy(true);
    setError("");
    try {
      const session = await adminRequest<{ user: Administrator }>("/login", "POST", { email, password });
      form.reset();
      setShowPassword(false);
      setUser(session.user);
      setPhase("ready");
    } catch (error) {
      setError(errorText(error));
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    setError("");
    try {
      await adminRequest("/logout", "POST");
      setUser(undefined);
      setPhase("login");
    } catch (error) {
      setError(errorText(error));
    } finally {
      setBusy(false);
    }
  }

  if (phase !== "ready" || !user) {
    return (
      <div className="admin-login">
        <aside className="admin-login-brand">
          <strong>May’s Flowers</strong>
          <Link to="/">← Voltar à loja</Link>
        </aside>
        <main className="admin-login-main">
          <div className="admin-login-content">
            {phase === "checking" ? <p role="status">Verificando sessão…</p> : phase === "unavailable" ? (
              <>
                <h1>Painel indisponível</h1>
                <p className="mb-5 text-gray-600">Confira se a API da loja está ligada.</p>
                <Button onClick={checkSession}>Tentar novamente</Button>
              </>
            ) : (
              <>
                <h1>Acesso administrativo</h1>
                <form className="space-y-4" onSubmit={login}>
                  <Input label="E-mail" name="email" type="email" autoComplete="username" maxLength={254} required />
                  <div className="flex flex-wrap items-end gap-2">
                    <div className="min-w-36 flex-1">
                      <Input id="admin-password" label="Senha" name="password"
                        type={showPassword ? "text" : "password"} autoComplete="current-password"
                        maxLength={256} spellCheck={false} autoCapitalize="none" required />
                    </div>
                    <Button type="button" size="small" variant="outline" aria-controls="admin-password"
                      onClick={() => setShowPassword((visible) => !visible)}>
                      {showPassword ? "Ocultar senha" : "Mostrar senha"}
                    </Button>
                  </div>
                  {error && <p role="alert" className="text-red-800">{error}</p>}
                  <Button className="w-full" type="submit" isLoading={busy}>Entrar</Button>
                </form>
              </>
            )}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <Link to="/admin">May’s Flowers</Link>
          <span>Administração</span>
        </div>
        <nav aria-label="Administração" className="admin-nav">
          {sections.filter((section) => !section.ownerOnly || user.role === "owner").map(({ to, label }) => (
            <NavLink key={to} to={to} end>{label}</NavLink>
          ))}
        </nav>
        <Link to="/" className="admin-shop-link">← Ver loja</Link>
      </aside>
      <div className="admin-workspace">
        <header className="admin-session-bar">
          <div className="min-w-0">
            <strong className="block break-words">{user.name}</strong>
            <span className="text-sm text-gray-600">{roleName(user.role)}</span>
          </div>
          <Button variant="outline" size="small" onClick={logout} isLoading={busy}>Sair</Button>
        </header>
        <main className="admin-content">
          {error && <p role="alert" className="text-red-800 mb-4">{error}</p>}
          <Routes>
            <Route index element={<Orders onExpired={expireSession} />} />
            <Route path="mensagens" element={<Messages onExpired={expireSession} />} />
            <Route path="catalogo" element={<Catalog onExpired={expireSession} />} />
            <Route path="entrega" element={<Delivery onExpired={expireSession} />} />
            <Route path="conta" element={<Account onExpired={expireSession} />} />
            {user.role === "owner" && <Route path="usuarios" element={<Users onExpired={expireSession} />} />}
            <Route path="*" element={<div className="shop-panel"><p>Página indisponível para esta conta.</p><Link className="store-link" to="/admin">Voltar aos pedidos</Link></div>} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function useAdminData<T>(path: string, onExpired: () => void) {
  const [result, setResult] = useState<{ path: string; data: T }>();
  const [problem, setProblem] = useState({ path: "", message: "" });
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    adminRequest<T>(path).then((data) => {
      if (active) setResult({ path, data });
    }).catch((error: unknown) => {
      if (!active) return;
      if (unauthorized(error)) onExpired();
      else setProblem({ path, message: errorText(error) });
    });
    return () => { active = false; };
  }, [path, revision, onExpired]);

  function refresh() {
    setResult(undefined);
    setProblem({ path: "", message: "" });
    setRevision((previous) => previous + 1);
  }

  return {
    data: result?.path === path ? result.data : undefined,
    error: problem.path === path ? problem.message : "",
    refresh,
  };
}

function Queue<T extends { id: string }>({ path, onExpired, title, empty, render }: {
  path: string; onExpired: () => void; title: string; empty: string;
  render: (item: T, refresh: () => void) => ReactNode;
}) {
  const [page, setPage] = useState(1);
  const { data, error, refresh } = useAdminData<Page<T>>(`${path}?page=${page}`, onExpired);
  return (
    <>
      <div className="admin-page-heading">
        <h1>{title}</h1>
        <Button size="small" variant="outline" onClick={refresh}>Atualizar</Button>
      </div>
      {error ? <p role="alert" className="text-red-800">{error}</p> : !data ? <p role="status">Carregando…</p>
        : !data.items.length ? <p className="shop-panel">{empty}</p>
        : <ul className="space-y-3">{data.items.map((item) => <li key={item.id}>{render(item, refresh)}</li>)}</ul>}
      {(page > 1 || data?.hasNext) && (
        <nav aria-label={`Paginação de ${title.toLowerCase()}`} className="flex items-center gap-3 mt-5">
          <Button size="small" variant="outline" disabled={page === 1} onClick={() => setPage(page - 1)}>Anterior</Button>
          <span>Página {page}</span>
          <Button size="small" variant="outline" disabled={!data?.hasNext} onClick={() => setPage(page + 1)}>Próxima</Button>
        </nav>
      )}
    </>
  );
}

function useMutation(onExpired: () => void) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  async function save(action: () => Promise<unknown>, success: string, after?: () => void) {
    if (busy) return;
    setBusy(true);
    setNotice("");
    setError("");
    try {
      await action();
      setNotice(success);
      after?.();
    } catch (error) {
      if (unauthorized(error)) onExpired();
      else setError(errorText(error));
    } finally {
      setBusy(false);
    }
  }
  return { busy, notice, error, save };
}

function Feedback({ error, notice }: { error: string; notice: string }) {
  return error ? <p role="alert" className="text-red-800">{error}</p> : notice ? <p role="status">{notice}</p> : null;
}

function Orders({ onExpired }: { onExpired: () => void }) {
  return <Queue<AdminOrder> path="/orders" onExpired={onExpired} title="Pedidos" empty="Nenhum pedido nesta página."
    render={(order) => <OrderRow order={order} onExpired={onExpired} />} />;
}

function OrderRow({ order, onExpired }: { order: AdminOrder; onExpired: () => void }) {
  const [status, setStatus] = useState(order.status);
  const { busy, notice, error, save } = useMutation(onExpired);
  const { customer } = order;
  return (
    <details className="shop-panel">
      <summary className="cursor-pointer">
        <strong>{customer.name}</strong> · {dateFormat.format(new Date(order.createdAt))} · {formatCurrency(order.subtotal)} · {ORDER_STATUS_LABELS[status]}
      </summary>
      <div className="mt-4 space-y-3 break-words">
        <p>Código <code className="select-all">{order.id}</code></p>
        <p><a className="store-link" href={`mailto:${encodeURIComponent(customer.email)}`}>{customer.email}</a> · {customer.phone}</p>
        <p>{customer.address}, {customer.city} – {customer.state}, {customer.zipCode}</p>
        <ul className="list-disc pl-5">{order.items.map((item) => (
          <li key={item.productId}>{item.quantity} × {item.name} · {formatCurrency(item.unitPriceCents / 100)} por unidade</li>
        ))}</ul>
        {order.giftMessage && <p className="whitespace-pre-wrap"><strong>Cartão</strong> · {order.giftMessage}</p>}
        <form className="flex flex-wrap items-end gap-3" onSubmit={(event) => {
          event.preventDefault();
          const next = new FormData(event.currentTarget).get("status") as AdminOrder["status"];
          void save(() => adminRequest(`/orders/${order.id}`, "PATCH", { status: next }), "Situação atualizada.", () => setStatus(next));
        }}>
          <label className="text-sm font-semibold">Situação
            <select name="status" className="input-field block" defaultValue={status} disabled={busy}>
              {Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <Button type="submit" size="small" isLoading={busy}>Salvar situação</Button>
        </form>
        <Feedback error={error} notice={notice} />
      </div>
    </details>
  );
}

function Messages({ onExpired }: { onExpired: () => void }) {
  return <Queue<AdminMessage> path="/messages" onExpired={onExpired} title="Mensagens" empty="Nenhuma mensagem nesta página."
    render={(message) => <MessageRow message={message} onExpired={onExpired} />} />;
}

function MessageRow({ message, onExpired }: { message: AdminMessage; onExpired: () => void }) {
  const [read, setRead] = useState(message.read);
  const { busy, notice, error, save } = useMutation(onExpired);
  return (
    <details className="shop-panel">
      <summary className="cursor-pointer break-words"><strong>{message.subject}</strong> · {message.name} · {read ? "Lida" : "Nova"}</summary>
      <div className="mt-4 space-y-3 break-words">
        <p>{dateFormat.format(new Date(message.createdAt))} · <a className="store-link" href={`mailto:${encodeURIComponent(message.email)}`}>{message.email}</a>{message.phone && ` · ${message.phone}`}</p>
        <p className="whitespace-pre-wrap">{message.message}</p>
        {!read && <Button size="small" variant="outline" isLoading={busy} onClick={() => save(
          () => adminRequest(`/messages/${message.id}`, "PATCH"), "Mensagem marcada como lida.", () => setRead(true)
        )}>Marcar como lida</Button>}
        <Feedback error={error} notice={notice} />
      </div>
    </details>
  );
}

function Catalog({ onExpired }: { onExpired: () => void }) {
  const { data, error, refresh } = useAdminData<AdminProduct[]>("/products", onExpired);
  const [editing, setEditing] = useState<AdminProduct | "new" | null>(null);
  const [notice, setNotice] = useState("");

  return (
    <>
      <div className="admin-page-heading">
        <h1>Catálogo</h1>
        {!editing && <Button size="small" onClick={() => { setNotice(""); setEditing("new"); }}>Novo produto</Button>}
      </div>
      {notice && <p role="status" className="mb-4">{notice}</p>}
      {editing && <ProductForm key={editing === "new" ? editing : editing.id} product={editing === "new" ? undefined : editing}
        onExpired={onExpired} onCancel={() => setEditing(null)} onSave={() => { setEditing(null); setNotice("Produto salvo no catálogo."); refresh(); }} />}
      {error ? <div className="space-y-3"><p role="alert" className="text-red-800">{error}</p><Button onClick={refresh}>Tentar novamente</Button></div>
        : !data ? <p role="status">Carregando…</p> : !data.length ? <p>Nenhum produto cadastrado.</p>
        : <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{data.map((product) => (
          <li key={product.id} className="shop-panel flex justify-between items-start gap-3">
            <div>
              <h3 className="font-semibold">{product.name}</h3>
              <p className="text-sm">{formatCurrency(product.priceCents / 100)} · {product.inStock ? "Disponível" : "Indisponível"}</p>
            </div>
            <Button size="small" variant="outline" onClick={() => { setNotice(""); setEditing(product); }}>Editar</Button>
          </li>
        ))}</ul>}
    </>
  );
}

function ProductForm({ product, onExpired, onSave, onCancel }: {
  product?: AdminProduct; onExpired: () => void; onSave: () => void; onCancel: () => void;
}) {
  const { busy, error, save } = useMutation(onExpired);
  const { categories } = useStoreInfo();
  const [image, setImage] = useState(product?.image ?? "");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  async function pickPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      setImage(await uploadImage(file));
    } catch (error) {
      if (unauthorized(error)) onExpired();
      else setUploadError(errorText(error));
    } finally {
      setUploading(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const price = String(form.get("price")).trim().replace(",", ".");
    const productFields: ProductFields = {
      name: String(form.get("name")),
      description: String(form.get("description")),
      category: String(form.get("category")),
      image: String(form.get("image")),
      priceCents: /^\d+(\.\d{1,2})?$/.test(price) ? Math.round(Number(price) * 100) : 0,
      inStock: form.get("inStock") === "on",
    };
    void save(() => adminRequest(product ? `/products/${product.id}` : "/products", product ? "PATCH" : "POST", productFields), "", onSave);
  }
  return (
    <form className="shop-panel mb-5" onSubmit={submit}>
      <h3 className="section-subtitle">{product ? "Editar produto" : "Novo produto"}</h3>
      <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
        <Input label="Nome" name="name" autoFocus maxLength={120} defaultValue={product?.name} required />
        <Input label="Preço em reais" name="price" inputMode="decimal" placeholder="129,90" defaultValue={product && (product.priceCents / 100).toFixed(2).replace(".", ",")} required />
        <label className="text-sm font-semibold">Categoria
          <select name="category" className="input-field block mt-2" defaultValue={product?.category}>
            {categories.map((category) => <option key={category}>{category}</option>)}
          </select>
        </label>
        <div className="sm:col-span-2 space-y-2">
          <Input label="Foto do produto" name="image" maxLength={500} value={image} onChange={(event) => setImage(event.target.value)}
            helperText="Envie uma foto do computador ou celular, ou informe um caminho (/flor-jardim.jpg) ou URL HTTPS." required />
          <div className="flex flex-wrap items-center gap-3">
            {image && <img src={image} alt="" className="h-20 w-20 rounded-lg object-cover border border-gray-200" />}
            <input type="file" accept="image/jpeg,image/png,image/webp" aria-label="Enviar foto do produto"
              onChange={pickPhoto} disabled={uploading || busy} />
            {uploading && <span role="status" className="text-sm">Enviando foto…</span>}
          </div>
          {uploadError && <p role="alert" className="text-red-800 text-sm">{uploadError}</p>}
        </div>
        <label className="text-sm font-semibold sm:col-span-2">Descrição
          <textarea name="description" rows={3} maxLength={1000} className="input-field block mt-2" defaultValue={product?.description} required />
        </label>
        <label className="flex items-center gap-2"><input type="checkbox" name="inStock" defaultChecked={product?.inStock ?? true} /> Disponível para pedidos</label>
      </fieldset>
      <div className="mt-4"><Feedback error={error} notice="" /></div>
      <div className="flex flex-wrap gap-3 mt-4">
        <Button type="submit" isLoading={busy} disabled={uploading}>Salvar produto</Button>
        <Button type="button" variant="outline" disabled={busy} onClick={onCancel}>Cancelar</Button>
      </div>
    </form>
  );
}

function Delivery({ onExpired }: { onExpired: () => void }) {
  const { data, error, refresh } = useAdminData<DeliveryZone[]>("/delivery-zones", onExpired);
  const [editing, setEditing] = useState<DeliveryZone | "new" | null>(null);
  const [notice, setNotice] = useState("");
  const mutation = useMutation(onExpired);

  return (
    <>
      <div className="admin-page-heading">
        <h1>Entrega</h1>
        {!editing && <Button size="small" onClick={() => { setNotice(""); setEditing("new"); }}>Nova região</Button>}
      </div>
      <p className="mb-4 text-sm text-gray-600">
        Cadastre as faixas de CEP atendidas e a taxa de cada uma. Com pelo menos uma região ativa, o site calcula o frete pelo CEP
        e só aceita pedidos para as regiões cadastradas. Sem nenhuma região, o frete fica “a combinar”.
      </p>
      {notice && <p role="status" className="mb-4">{notice}</p>}
      <Feedback error={mutation.error} notice="" />
      {editing && <ZoneForm key={editing === "new" ? editing : editing.id} zone={editing === "new" ? undefined : editing}
        onExpired={onExpired} onCancel={() => setEditing(null)}
        onSave={() => { setEditing(null); setNotice("Região salva."); refresh(); }} />}
      {error ? <div className="space-y-3"><p role="alert" className="text-red-800">{error}</p><Button onClick={refresh}>Tentar novamente</Button></div>
        : !data ? <p role="status">Carregando…</p> : !data.length ? <p className="shop-panel">Nenhuma região cadastrada.</p>
        : <ul className="grid gap-3 sm:grid-cols-2">{data.map((zone) => (
          <li key={zone.id} className="shop-panel flex justify-between items-start gap-3">
            <div>
              <h3 className="font-semibold">{zone.name}</h3>
              <p className="text-sm">CEP {formatCep(zone.cepStart)} a {formatCep(zone.cepEnd)}</p>
              <p className="text-sm">{formatCurrency(zone.feeCents / 100)} · {zone.active ? "Ativa" : "Desativada"}</p>
            </div>
            <div className="flex flex-col gap-2">
              <Button size="small" variant="outline" onClick={() => { setNotice(""); setEditing(zone); }}>Editar</Button>
              <Button size="small" variant="outline" disabled={mutation.busy} onClick={() => {
                if (window.confirm(`Remover a região "${zone.name}"?`)) {
                  void mutation.save(() => adminRequest(`/delivery-zones/${zone.id}`, "DELETE"), "", () => { setNotice("Região removida."); refresh(); });
                }
              }}>Remover</Button>
            </div>
          </li>
        ))}</ul>}
    </>
  );
}

function ZoneForm({ zone, onExpired, onSave, onCancel }: {
  zone?: DeliveryZone; onExpired: () => void; onSave: () => void; onCancel: () => void;
}) {
  const { busy, error, save } = useMutation(onExpired);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const fee = String(form.get("fee")).trim().replace(",", ".");
    const fields = {
      name: String(form.get("name")),
      cepStart: String(form.get("cepStart")),
      cepEnd: String(form.get("cepEnd")),
      feeCents: /^\d+(\.\d{1,2})?$/.test(fee) ? Math.round(Number(fee) * 100) : -1,
      active: form.get("active") === "on",
    };
    void save(() => adminRequest(zone ? `/delivery-zones/${zone.id}` : "/delivery-zones", zone ? "PATCH" : "POST", fields), "", onSave);
  }
  return (
    <form className="shop-panel mb-5" onSubmit={submit}>
      <h2 className="section-subtitle">{zone ? "Editar região" : "Nova região"}</h2>
      <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
        <Input label="Nome da região" name="name" autoFocus maxLength={80} defaultValue={zone?.name} placeholder="Centro" required />
        <Input label="Taxa de entrega (R$)" name="fee" inputMode="decimal" placeholder="15,00" defaultValue={zone && (zone.feeCents / 100).toFixed(2).replace(".", ",")} required />
        <Input label="CEP inicial" name="cepStart" inputMode="numeric" maxLength={9} placeholder="01000-000" defaultValue={zone && formatCep(zone.cepStart)} required />
        <Input label="CEP final" name="cepEnd" inputMode="numeric" maxLength={9} placeholder="01999-999" defaultValue={zone && formatCep(zone.cepEnd)} required />
        <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={zone?.active ?? true} /> Região ativa</label>
      </fieldset>
      <div className="mt-4"><Feedback error={error} notice="" /></div>
      <div className="flex flex-wrap gap-3 mt-4">
        <Button type="submit" isLoading={busy}>Salvar região</Button>
        <Button type="button" variant="outline" disabled={busy} onClick={onCancel}>Cancelar</Button>
      </div>
    </form>
  );
}

function Account({ onExpired }: { onExpired: () => void }) {
  const { busy, notice, error, save } = useMutation(onExpired);
  const [mismatch, setMismatch] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const { current, next, confirm } = Object.fromEntries(new FormData(form));
    if (next !== confirm) {
      setMismatch("A confirmação não é igual à nova senha.");
      return;
    }
    setMismatch("");
    void save(() => adminRequest("/password", "POST", { current, next }), "Senha alterada. As outras sessões desta conta foram encerradas.", () => form.reset());
  }

  return (
    <>
      <div className="admin-page-heading"><h1>Minha conta</h1></div>
      <form onSubmit={submit} className="shop-panel max-w-md space-y-4">
        <h2 className="section-subtitle">Alterar senha</h2>
        <fieldset disabled={busy} className="space-y-4">
          <Input label="Senha atual" name="current" type="password" autoComplete="current-password" maxLength={256} required />
          <Input label="Nova senha" name="next" type="password" autoComplete="new-password" minLength={8} maxLength={256} helperText="Mínimo de 8 caracteres." required />
          <Input label="Confirmar nova senha" name="confirm" type="password" autoComplete="new-password" minLength={8} maxLength={256} required />
        </fieldset>
        <Feedback error={mismatch || error} notice={notice} />
        <Button type="submit" isLoading={busy}>Alterar senha</Button>
      </form>
    </>
  );
}

function Users({ onExpired }: { onExpired: () => void }) {
  const { data, error, refresh } = useAdminData<Administrator[]>("/users", onExpired);
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState("");
  const mutation = useMutation(onExpired);

  function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const { name, email, password } = Object.fromEntries(new FormData(form));
    void mutation.save(() => adminRequest("/users", "POST", { name, email, password }), "", () => {
      setCreating(false);
      setNotice("Conta de operador cadastrada.");
      refresh();
    });
  }

  return (
    <>
      <div className="admin-page-heading">
        <h1>Usuários</h1>
        {!creating && <Button size="small" onClick={() => { setNotice(""); setCreating(true); }}>Cadastrar operador</Button>}
      </div>
      {notice && <p className="mb-4" role="status">{notice}</p>}
      {creating && (
        <form onSubmit={register} className="shop-panel mb-5 space-y-4">
          <h2 className="section-subtitle">Novo operador</h2>
          <fieldset disabled={mutation.busy} className="grid gap-4 sm:grid-cols-2">
            <Input label="Nome" name="name" autoComplete="off" maxLength={120} required />
            <Input label="E-mail" name="email" type="email" autoComplete="off" maxLength={254} required />
            <Input label="Senha inicial" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={256}
              helperText="Mínimo de 8 caracteres." required />
          </fieldset>
          <Feedback error={mutation.error} notice="" />
          <div className="flex flex-wrap gap-3">
            <Button type="submit" isLoading={mutation.busy}>Cadastrar</Button>
            <Button variant="outline" disabled={mutation.busy} onClick={() => setCreating(false)}>Cancelar</Button>
          </div>
        </form>
      )}
      {error ? (
        <div className="space-y-3"><p role="alert" className="text-red-800">{error}</p><Button onClick={refresh}>Tentar novamente</Button></div>
      ) : !data ? <p role="status">Carregando…</p> : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {data.map((user) => <li key={user.id}><UserCard user={user} onExpired={onExpired} onChanged={(message) => {
            setNotice(message);
            refresh();
          }} /></li>)}
        </ul>
      )}
    </>
  );
}

function UserCard({ user, onExpired, onChanged }: {
  user: Administrator; onExpired: () => void; onChanged: (message: string) => void;
}) {
  const { busy, error, save } = useMutation(onExpired);
  const [resetting, setResetting] = useState(false);

  function resetPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get("password");
    void save(() => adminRequest(`/users/${user.id}`, "PATCH", { password }), "", () => onChanged("Senha redefinida. As sessões do operador foram encerradas."));
  }

  return (
    <article className="shop-panel break-words">
      <h2 className="section-subtitle !mb-1">{user.name}</h2>
      <p>{user.email}</p>
      <p className="text-sm text-gray-600 mt-1">{roleName(user.role)} · {user.active ? "Conta ativa" : "Conta desativada"}</p>
      <p className="text-sm text-gray-600 mt-2">Último acesso {user.lastLoginAt ? dateFormat.format(new Date(user.lastLoginAt)) : "ainda não registrado"}</p>
      {user.role === "operator" && (
        <div className="mt-4">
          {resetting ? (
            <form onSubmit={resetPassword} className="space-y-3">
              <Input label="Nova senha" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={256} required />
              <div className="flex flex-wrap gap-2">
                <Button type="submit" size="small" isLoading={busy}>Salvar nova senha</Button>
                <Button variant="outline" size="small" disabled={busy} onClick={() => setResetting(false)}>Cancelar</Button>
              </div>
            </form>
          ) : (
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="small" disabled={busy} onClick={() => setResetting(true)}>Redefinir senha</Button>
              <Button variant="outline" size="small" disabled={busy} onClick={() => save(
                () => adminRequest(`/users/${user.id}`, "PATCH", { active: !user.active }),
                "", () => onChanged(user.active ? "Conta desativada. As sessões do operador foram encerradas." : "Conta reativada."),
              )}>{user.active ? "Desativar acesso" : "Reativar acesso"}</Button>
            </div>
          )}
          {error && <p role="alert" className="mt-2 text-red-800">{error}</p>}
        </div>
      )}
    </article>
  );
}
