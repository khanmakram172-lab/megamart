
"use client";

import { useEffect, useState } from "react";
import { AddToCartButton } from "../components/CartSystem";
import { AddToWishlistButton } from "../components/WishlistSystem";

type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  stock: number;
};

export default function ShopPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch("/api/products");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Products load nahi ho sake");
        }

        setProducts(data.products || []);
      } catch (err) {
        console.error(err);
        setError("Products load nahi ho sake. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  if (loading) {
    return <p className="p-8 text-center">Loading products...</p>;
  }

  if (error) {
    return <p className="p-8 text-center text-red-500">{error}</p>;
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-2 text-3xl font-bold text-gray-800">
          Shop Our Products
        </h1>

        <p className="mb-8 text-gray-500">
          Discover our latest products at MegaMart.
        </p>

        {products.length === 0 ? (
          <p className="py-12 text-center text-gray-500">
            No products available.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <div
                key={product.id}
                className="overflow-hidden rounded-xl bg-white shadow transition hover:shadow-lg"
              >
                <div className="relative">
                  <img
                    src={product.image || "/placeholder.png"}
                    alt={product.name}
                    className="h-52 w-full object-cover"
                  />

                  <div className="absolute right-3 top-3 rounded-full bg-white p-2 shadow">
                    <AddToWishlistButton
                      id={String(product.id)}
                      name={product.name}
                      price={`$${Number(product.price).toFixed(2)}`}
                      image={product.image || "/placeholder.png"}
                    />
                  </div>
                </div>

                <div className="p-4">
                  <p className="mb-2 text-sm text-gray-500">
                    {product.category}
                  </p>

                  <h2 className="mb-2 text-lg font-semibold text-gray-800">
                    {product.name}
                  </h2>

                  <p className="mb-3 font-bold text-orange-600">
                    ${Number(product.price).toFixed(2)}
                  </p>

                  <p className="text-sm text-gray-500">
                    {product.stock > 0
                      ? `${product.stock} in stock`
                      : "Stock information unavailable"}
                  </p>

                  <AddToCartButton
                    id={String(product.id)}
                    name={product.name}
                    price={String(product.price)}
                    image={product.image || "/placeholder.png"}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
