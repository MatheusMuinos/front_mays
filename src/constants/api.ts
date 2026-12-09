/**
 * Constantes da aplicação
 */

export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || "/api",
  TIMEOUT: parseInt(import.meta.env.VITE_API_TIMEOUT || "10000"),
};

export const APP_NAME = import.meta.env.VITE_APP_NAME || "May's Flowers";
export const APP_VERSION = import.meta.env.VITE_APP_VERSION || "1.0.0";

/**
 * Endpoints da API
 */
export const API_ENDPOINTS = {
  PRODUCTS: "/products",
  PRODUCT_DETAIL: (id: string) => `/products/${id}`,
  CREATE_ORDER: "/orders",
  ORDER_DETAIL: (id: string) => `/orders/${id}`,
  CONTACT: "/contact",
  STORE: "/store",
  SHIPPING: "/shipping",
};

export const PRODUCT_CATEGORIES = [
  "Buquês",
  "Arranjos",
  "Plantas",
  "Cestas",
  "Ocasiões Especiais",
];

export const ORDER_STATUS = {
  PENDING: "pending",
  PROCESSING: "processing",
  SHIPPED: "shipped",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
};

export const ORDER_STATUS_LABELS = {
  pending: "Aguardando confirmação",
  processing: "Em preparação",
  shipped: "Saiu para entrega",
  delivered: "Entregue",
  cancelled: "Cancelado",
};

