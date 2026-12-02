"use client";

import { createContext, useContext, useMemo, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]); // [{slug, qty}]

  const add = (slug) =>
    setItems((prev) => {
      const found = prev.find((i) => i.slug === slug);
      if (found)
        return prev.map((i) =>
          i.slug === slug ? { ...i, qty: i.qty + 1 } : i
        );
      return [...prev, { slug, qty: 1 }];
    });

  const remove = (slug) => setItems((prev) => prev.filter((i) => i.slug !== slug));

  const setQty = (slug, qty) =>
    setItems((prev) =>
      qty <= 0
        ? prev.filter((i) => i.slug !== slug)
        : prev.map((i) => (i.slug === slug ? { ...i, qty } : i))
    );

  const count = useMemo(() => items.reduce((s, i) => s + i.qty, 0), [items]);

  const value = useMemo(
    () => ({ items, add, remove, setQty, count }),
    [items, count]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
