
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AddToCartButton,
} from "../components/CartSystem";

type WishlistProduct = {
  id: string;
  name: string;
  price: string;
  image: string;
};

const WISHLIST_KEY = "megamart-wishlist";
const WISHLIST_EVENT = "megamart-wishlist-updated";

export default function WishlistPage() {
  const [wishlist, setWishlist] = useState<WishlistProduct[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    function loadWishlist() {
      try {
        const saved = JSON.parse(
          localStorage.getItem(WISHLIST_KEY) || "[]"
        );
        setWishlist(Array.isArray(saved) ? saved : []);
      } catch {
        setWishlist([]);
      }

      setLoaded(true);
    }

    loadWishlist();

    window.addEventListener(WISHLIST_EVENT, loadWishlist);
    window.addEventListener("storage", loadWishlist);

    return () => {
      window.removeEventListener(WISHLIST_EVENT, loadWishlist);
      window.removeEventListener("storage", loadWishlist);
    };
  }, []);

  function removeProduct(id: string) {
    const updatedWishlist = wishlist.filter(
      (item) => String(item.id) !== String(id)
    );

    localStorage.setItem(
      WISHLIST_KEY,
      JSON.stringify(updatedWishlist)
    );

    window.dispatchEvent(new Event(WISHLIST_EVENT));
    setWishlist(updatedWishlist);
  }

  if (!loaded) {
    return (
      <main className="min-h-screen bg-[#f8f9fb] flex items-center justify-center">
        <p className="text-gray-500">Loading Wishlist...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f9fb] text-[#151d2b]">

      <header className="bg-white border-b border-gray-100">
        <div className="max-w-[1200px] mx-auto px-5 py-5 flex justify-between items-center">
          <Link
            href="/"
            className="text-2xl font-black"
          >
            🛒 Mega<span className="text-orange-500">Mart</span>
          </Link>

          <Link
            href="/"
            className="text-sm font-semibold hover:text-orange-500"
          >
            ← Continue Shopping
          </Link>
        </div>
      </header>

      <section className="max-w-[1200px] mx-auto px-4 md:px-6 py-10">

        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-black">
              My Wishlist ❤️
            </h1>

            <p className="text-gray-500 mt-2">
              Your favourite products are saved here.
            </p>
          </div>

          <span className="bg-orange-100 text-orange-600 px-4 py-2 rounded-full font-bold text-sm">
            {wishlist.length} Items
          </span>
        </div>

        {wishlist.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 text-center py-20 px-5">

            <div className="text-6xl mb-5">♡</div>

            <h2 className="text-2xl font-bold">
              Your Wishlist is Empty
            </h2>

            <p className="text-gray-500 mt-3">
              You haven't added any products to your wishlist yet.
            </p>

            <Link
              href="/"
              className="inline-block bg-orange-500 hover:bg-orange-600 text-white px-7 py-3 rounded-full font-bold mt-7 transition"
            >
              Start Shopping →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

            {wishlist.map((product) => (
              <article
                key={product.id}
                className="bg-white border border-gray-100 rounded-xl shadow-sm p-4"
              >

                <div className="bg-[#fafafa] rounded-lg h-52 overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="mt-4">
                  <h2 className="font-bold text-lg">
                    {product.name}
                  </h2>

                  <p className="text-orange-600 font-black text-xl mt-2">
                    {product.price}
                  </p>

                  <div className="flex gap-2 mt-5">
                    <div className="flex-1">
                      <AddToCartButton
                        id={String(product.id)}
                        name={product.name}
                        price={product.price}
                        image={product.image}
                      />
                    </div>

                    <button
                      onClick={() => removeProduct(product.id)}
                      className="border border-red-200 text-red-500 hover:bg-red-50 px-4 py-2 rounded-lg font-semibold transition"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}

          </div>
        )}
      </section>

      <footer className="bg-[#151d2b] text-white text-center py-7 mt-10">
        <h2 className="text-xl font-black">
          Mega<span className="text-orange-500">Mart</span>
        </h2>

        <p className="text-gray-400 text-sm mt-2">
          Your One-Stop Shopping Destination
        </p>
      </footer>

    </main>
  );
}
