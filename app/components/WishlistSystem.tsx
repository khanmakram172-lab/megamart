
"use client";

import { useEffect, useState } from "react";

export type WishlistProduct = {
  id: string;
  name: string;
  price: string;
  image: string;
};

const WISHLIST_KEY = "megamart-wishlist";
const WISHLIST_EVENT = "megamart-wishlist-updated";

function getWishlist(): WishlistProduct[] {
  if (typeof window === "undefined") return [];

  try {
    return JSON.parse(
      localStorage.getItem(WISHLIST_KEY) || "[]"
    );
  } catch {
    return [];
  }
}

function saveWishlist(items: WishlistProduct[]) {
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(WISHLIST_EVENT));
}

export function AddToWishlistButton({
  id,
  name,
  price,
  image,
}: WishlistProduct) {
  const [isAdded, setIsAdded] = useState(false);

  useEffect(() => {
    const updateStatus = () => {
      const items = getWishlist();
      setIsAdded(
        items.some((item) => String(item.id) === String(id))
      );
    };

    updateStatus();

    window.addEventListener(WISHLIST_EVENT, updateStatus);
    window.addEventListener("storage", updateStatus);

    return () => {
      window.removeEventListener(WISHLIST_EVENT, updateStatus);
      window.removeEventListener("storage", updateStatus);
    };
  }, [id]);

  function toggleWishlist() {
    const items = getWishlist();

    const exists = items.some(
      (item) => String(item.id) === String(id)
    );

    if (exists) {
      saveWishlist(
        items.filter((item) => String(item.id) !== String(id))
      );
      setIsAdded(false);
    } else {
      saveWishlist([...items, { id, name, price, image }]);
      setIsAdded(true);
    }
  }

  return (
    <button
      type="button"
      onClick={toggleWishlist}
      aria-label={isAdded ? "Remove from wishlist" : "Add to wishlist"}
      title={isAdded ? "Remove from Wishlist" : "Add to Wishlist"}
      className={`text-2xl transition ${
        isAdded
          ? "text-red-500"
          : "text-gray-400 hover:text-red-500"
      }`}
    >
      {isAdded ? "♥" : "♡"}
    </button>
  );
}

export function WishlistCount() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const updateCount = () => {
      setCount(getWishlist().length);
    };

    updateCount();

    window.addEventListener(WISHLIST_EVENT, updateCount);
    window.addEventListener("storage", updateCount);

    return () => {
      window.removeEventListener(WISHLIST_EVENT, updateCount);
      window.removeEventListener("storage", updateCount);
    };
  }, []);

  return (
    <a
      href="/wishlist"
      className="hover:text-orange-500 transition whitespace-nowrap"
    >
      ♡ Wishlist
      <span className="ml-1 text-orange-500">({count})</span>
    </a>
  );
}
