import type { OrderReceipt } from "@/types";

export interface AdminOrder extends OrderReceipt {
  customer: { name: string; email: string; phone: string; address: string; city: string; state: string; zipCode: string };
  giftMessage: string;
  items: { productId: string; name: string; quantity: number; unitPriceCents: number }[];
}

export interface AdminMessage {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  read: boolean;
}

export interface ProductFields {
  name: string;
  description: string;
  category: string;
  image: string;
  priceCents: number;
  inStock: boolean;
}

export interface AdminProduct extends ProductFields {
  id: string;
}

export interface Page<T> {
  items: T[];
  hasNext: boolean;
}

export class AdminError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function adminRequest<T>(path: string, method = "GET", data?: unknown): Promise<T> {
  const response = await fetch(`/api/admin${path}`, {
    method,
    credentials: "same-origin",
    headers: data === undefined ? {} : { "Content-Type": "application/json" },
    body: data === undefined ? undefined : JSON.stringify(data),
    signal: AbortSignal.timeout(10000),
  });
  const body = await response.json().catch(() => undefined);
  if (!response.ok || !body) throw new AdminError(response.status, body?.error || "O painel não conseguiu acessar a API.");
  return body;
}

export interface Administrator {
  id: string;
  email: string;
  name: string;
  role: "owner" | "operator";
  active: boolean;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface DeliveryZone {
  id: string;
  name: string;
  cepStart: number;
  cepEnd: number;
  feeCents: number;
  active: boolean;
}

export const formatCep = (value: number) => String(value).padStart(8, "0").replace(/^(\d{5})(\d{3})$/, "$1-$2");

const MAX_IMAGE_SIDE = 1600;

/** Reduz a foto no navegador (máx. 1600 px, JPEG) para o envio ser rápido e caber no limite da API. */
async function prepareImage(file: File): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new AdminError(400, "Não foi possível ler esta imagem. Use JPEG, PNG ou WebP.");
  }
  const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new AdminError(400, "Não foi possível preparar a imagem.");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  if (!blob) throw new AdminError(400, "Não foi possível preparar a imagem.");
  return blob;
}

export async function uploadImage(file: File): Promise<string> {
  const blob = await prepareImage(file);
  const response = await fetch("/api/admin/uploads", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "image/jpeg" },
    body: blob,
    signal: AbortSignal.timeout(30000),
  });
  const body = await response.json().catch(() => undefined);
  if (!response.ok || !body?.path) throw new AdminError(response.status, body?.error || "Não foi possível enviar a foto.");
  return body.path;
}
