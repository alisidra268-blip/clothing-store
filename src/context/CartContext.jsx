import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { effectivePrice } from "../utils/format";

const CartContext = createContext(null);
const STORAGE_KEY = "cs:cart";

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }, [items]);

  const value = useMemo(() => {
    const addItem = (product, { size = "", qty = 1 } = {}) => {
      const key = `${product.id}__${size}`;
      setItems((prev) => {
        const existing = prev.find((it) => it.key === key);
        if (existing) return prev.map((it) => (it.key === key ? { ...it, qty: it.qty + qty } : it));
        return [
          ...prev,
          {
            key,
            productId: product.id,
            name: product.name,
            price: effectivePrice(product),
            image: product.images?.[0] || "",
            tone: product.tone || "",
            size,
            qty,
          },
        ];
      });
    };

    const updateQty = (key, qty) =>
      setItems((prev) => prev.map((it) => (it.key === key ? { ...it, qty: Math.max(1, qty) } : it)));
    const removeItem = (key) => setItems((prev) => prev.filter((it) => it.key !== key));
    const clear = () => setItems([]);

    return {
      items,
      addItem,
      updateQty,
      removeItem,
      clear,
      count: items.reduce((n, it) => n + it.qty, 0),
      subtotal: items.reduce((n, it) => n + it.price * it.qty, 0),
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
