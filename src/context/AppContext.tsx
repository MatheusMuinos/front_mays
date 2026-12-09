/**
 * Context API para gerenciar estado global da aplicação
 */

import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from "react";
import type { Cart, CartItem, Product } from "@/types";

interface AppContextType {
  // Estado do carrinho
  cart: Cart;
  addToCart: (product: Product, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartItem: (productId: string, quantity: number) => void;
  clearCart: () => void;

  // Notificações
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, "id">) => void;
  removeNotification: (id: string) => void;
}

export interface Notification {
  id: string;
  type: "success" | "error" | "warning" | "info";
  message: string;
  duration?: number;
}

const cartStorageKey = "mays-cart-v1";

function loadCart(): Cart {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(cartStorageKey) ?? "[]");
    if (Array.isArray(saved)) {
      const items = saved.filter((item): item is CartItem =>
        typeof item?.productId === "string" &&
        item.productId === item.product?.id &&
        typeof item.product.name === "string" &&
        typeof item.product.image === "string" &&
        Number.isFinite(item.product.price) &&
        item.product.price >= 0 &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 && item.quantity <= 50
      );
      return calculateCartTotals(items);
    }
  } catch {
    // O carrinho continua disponível em memória quando o armazenamento falha.
  }
  return calculateCartTotals([]);
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [cart, setCart] = useState<Cart>(loadCart);
  const notificationId = useRef(0);

  useEffect(() => {
    try {
      localStorage.setItem(cartStorageKey, JSON.stringify(cart.items));
    } catch {
      // Mantém o carrinho em memória quando o armazenamento está indisponível.
    }
  }, [cart.items]);

  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Funções do carrinho
  const addToCart = useCallback((product: Product, quantity: number) => {
    if (!product.inStock || !Number.isInteger(quantity) || quantity < 1) return;
    setCart((prevCart) => {
      const existingItem = prevCart.items.find(
        (item) => item.productId === product.id
      );

      let updatedItems: CartItem[];
      if (existingItem) {
        updatedItems = prevCart.items.map((item) =>
          item.productId === product.id
            ? { ...item, product, quantity: Math.min(50, item.quantity + quantity) }
            : item
        );
      } else {
        updatedItems = [
          ...prevCart.items,
          {
            productId: product.id,
            product,
            quantity: Math.min(50, quantity),
          },
        ];
      }

      return calculateCartTotals(updatedItems);
    });

    addNotification({
      type: "success",
      message: `${product.name} adicionado ao carrinho!`,
      duration: 2000,
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prevCart) => {
      const updatedItems = prevCart.items.filter(
        (item) => item.productId !== productId
      );
      return calculateCartTotals(updatedItems);
    });
  }, []);

  const updateCartItem = useCallback(
    (productId: string, quantity: number) => {
      if (!Number.isInteger(quantity) || quantity > 50) return;
      if (quantity <= 0) {
        removeFromCart(productId);
        return;
      }

      setCart((prevCart) => {
        const updatedItems = prevCart.items.map((item) =>
          item.productId === productId ? { ...item, quantity } : item
        );
        return calculateCartTotals(updatedItems);
      });
    },
    [removeFromCart]
  );

  const clearCart = useCallback(() => {
    setCart({
      items: [],
      totalPrice: 0,
      totalItems: 0,
    });
  }, []);

  // Funções de notificação
  const addNotification = useCallback(
    (notification: Omit<Notification, "id">) => {
      const id = String(++notificationId.current);
      const newNotification: Notification = {
        ...notification,
        id,
      };

      setNotifications((prev) => [...prev, newNotification]);

      if (notification.duration) {
        setTimeout(() => {
          removeNotification(id);
        }, notification.duration);
      }
    },
    []
  );

  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((notif) => notif.id !== id));
  }, []);

  const value: AppContextType = {
    cart,
    addToCart,
    removeFromCart,
    updateCartItem,
    clearCart,
    notifications,
    addNotification,
    removeNotification,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext deve ser usado dentro de AppProvider");
  }
  return context;
};

/**
 * Calcula o total do carrinho
 */
function calculateCartTotals(items: CartItem[]): Cart {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return {
    items,
    totalPrice,
    totalItems,
  };
}

