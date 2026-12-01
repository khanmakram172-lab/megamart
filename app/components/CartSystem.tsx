
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
};

const CART_KEY = "megamart-cart";

export function getCart(): CartItem[] {
  if (typeof window === "undefined") return [];

  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveCart(cart: CartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  window.dispatchEvent(new Event("megamart-cart-updated"));
}

export function AddToCartButton({
  id,
  name,
  price,
  image,
}: {
  id: string;
  name: string;
  price: string;
  image: string;
}) {
  const [added, setAdded] = useState(false);

  function addProduct() {
    const numericPrice = Number(price.replace(/[^0-9.]/g, ""));

    if (!id || !Number.isFinite(numericPrice)) {
      alert("Invalid product information.");
      return;
    }

    const cart = getCart();

    const existing = cart.find(
      (item) => String(item.id) === String(id)
    );

    if (existing) {
      existing.quantity += 1;
      saveCart([...cart]);
    } else {
      saveCart([
        ...cart,
        {
          id: String(id),
          name,
          price: numericPrice,
          image,
          quantity: 1,
        },
      ]);
    }

    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  return (
    <button
      type="button"
      onClick={addProduct}
      className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-lg py-3 mt-3 transition"
    >
      {added ? "✓ Added to Cart" : "🛒 Add to Cart"}
    </button>
  );
}

export function CartCount() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    function updateCount() {
      const cart = getCart();
      setCount(
        cart.reduce((total, item) => total + item.quantity, 0)
      );
    }

    updateCount();

    window.addEventListener("megamart-cart-updated", updateCount);
    window.addEventListener("storage", updateCount);

    return () => {
      window.removeEventListener("megamart-cart-updated", updateCount);
      window.removeEventListener("storage", updateCount);
    };
  }, []);

  return (
    <Link
      href="/cart"
      className="hover:text-orange-500 transition font-semibold"
    >
      🛒 Cart ({count})
    </Link>
  );
}
