
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";

import { AddToCartButton } from "./CartSystem";
import { AddToWishlistButton } from "./WishlistSystem";

type Product = {
  id: string;
  name: string;
  price: number | string;
  image: string;
  category: string;
  old?: string;
  discount?: string;
  rating?: string;
  reviews?: string;
  createdAt?: string;
};

type Review = {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
};

type ReviewStats = {
  average: number;
  count: number;
};

type BestSellersProps = {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
};

type SortOption = "featured" | "low-high" | "high-low" | "newest";

function formatPrice(price: string | number) {
  const value = String(price);
  return value.startsWith("$") ? value : `$${value}`;
}

function getNumericPrice(price: string | number): number {
  const numericPrice = Number(String(price).replace(/[^0-9.-]/g, ""));
  return Number.isFinite(numericPrice) ? numericPrice : 0;
}

export default function BestSellers({
  selectedCategory,
  onCategoryChange,
}: BestSellersProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [reviewStats, setReviewStats] = useState<Record<string, ReviewStats>>({});
  const [sortOption, setSortOption] = useState<SortOption>("featured");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const loadProducts = useCallback(async () => {
    try {
      const response = await fetch("/api/products", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Products API request failed");
      }

      const data = await response.json();

      if (!Array.isArray(data.products)) {
        throw new Error("Invalid products response");
      }

      const loadedProducts: Product[] = data.products.map(
        (product: {
          id: number | string;
          name: string;
          price: number | string;
          image?: string | null;
          category?: string | null;
          created_at?: string;
        }) => ({
          id: String(product.id),
          name: product.name,
          price: product.price,
          image: product.image || "https://placehold.co/600x600",
          category: product.category || "Other",
          createdAt: product.created_at,
        })
      );

      setProducts(loadedProducts);

      const updatedStats: Record<string, ReviewStats> = {};

      loadedProducts.forEach((product) => {
        const reviewKey = `megamart_reviews_${product.id}`;
        const savedReviews = localStorage.getItem(reviewKey);

        if (!savedReviews) return;

        try {
          const parsedReviews: Review[] = JSON.parse(savedReviews);

          if (!Array.isArray(parsedReviews)) return;

          const validReviews = parsedReviews.filter(
            (review) =>
              typeof review.rating === "number" &&
              Number.isFinite(review.rating) &&
              review.rating >= 1 &&
              review.rating <= 5
          );

          if (validReviews.length > 0) {
            const totalRating = validReviews.reduce(
              (total, review) => total + review.rating,
              0
            );

            updatedStats[product.id] = {
              average: totalRating / validReviews.length,
              count: validReviews.length,
            };
          }
        } catch (error) {
          console.error(
            `Reviews loading error for ${product.name}:`,
            error
          );
        }
      });

      setReviewStats(updatedStats);
    } catch (error) {
      console.error("Products loading error:", error);
      setProducts([]);
      setReviewStats({});
    }
  }, []);

  useEffect(() => {
    loadProducts();

    window.addEventListener("storage", loadProducts);
    window.addEventListener("focus", loadProducts);
    window.addEventListener("megamart-reviews-updated", loadProducts);

    return () => {
      window.removeEventListener("storage", loadProducts);
      window.removeEventListener("focus", loadProducts);
      window.removeEventListener("megamart-reviews-updated", loadProducts);
    };
  }, [loadProducts]);

  const categories = [
    "All",
    ...Array.from(
      new Set(
        products
          .map((product) => product.category)
          .filter((category): category is string => Boolean(category))
      )
    ),
  ];

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (selectedCategory !== "All") {
      result = result.filter(
        (product) =>
          product.category?.toLowerCase() ===
          selectedCategory.toLowerCase()
      );
    }

    if (minPrice.trim() !== "") {
      const minimum = Number(minPrice);

      if (Number.isFinite(minimum)) {
        result = result.filter(
          (product) => getNumericPrice(product.price) >= minimum
        );
      }
    }

    if (maxPrice.trim() !== "") {
      const maximum = Number(maxPrice);

      if (Number.isFinite(maximum)) {
        result = result.filter(
          (product) => getNumericPrice(product.price) <= maximum
        );
      }
    }

    switch (sortOption) {
      case "low-high":
        result.sort(
          (a, b) =>
            getNumericPrice(a.price) - getNumericPrice(b.price)
        );
        break;

      case "high-low":
        result.sort(
          (a, b) =>
            getNumericPrice(b.price) - getNumericPrice(a.price)
        );
        break;

      case "newest":
        result.sort((a, b) => {
          const dateA = a.createdAt
            ? new Date(a.createdAt).getTime()
            : 0;

          const dateB = b.createdAt
            ? new Date(b.createdAt).getTime()
            : 0;

          return dateB - dateA;
        });
        break;

      default:
        break;
    }

    return result;
  }, [products, selectedCategory, minPrice, maxPrice, sortOption]);

  const clearFilters = () => {
    onCategoryChange("All");
    setMinPrice("");
    setMaxPrice("");
    setSortOption("featured");
  };

  return (
    <section id="best-sellers" className="my-10 scroll-mt-5">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl md:text-2xl font-black text-[#151d2b]">
          🔥 Best Sellers
        </h2>

        <Link
          href="/search"
          className="text-orange-600 hover:text-orange-700 font-bold text-sm"
        >
          View All Products →
        </Link>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-4 mb-3">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => onCategoryChange(category)}
            className={`px-5 py-2 rounded-full text-sm font-bold whitespace-nowrap transition ${
              selectedCategory === category
                ? "bg-orange-500 text-white shadow-md"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-orange-50 hover:text-orange-600"
            }`}
          >
            {category === "All" ? "All Products" : category}
          </button>
        ))}
      </div>

      <div className="bg-white border border-gray-100 shadow-sm rounded-xl p-4 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div>
              <label
                htmlFor="min-price"
                className="block text-xs font-bold text-gray-600 mb-2"
              >
                Minimum Price ($)
              </label>

              <input
                id="min-price"
                type="number"
                min="0"
                placeholder="Min price"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full sm:w-36 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label
                htmlFor="max-price"
                className="block text-xs font-bold text-gray-600 mb-2"
              >
                Maximum Price ($)
              </label>

              <input
                id="max-price"
                type="number"
                min="0"
                placeholder="Max price"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full sm:w-36 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
            <div>
              <label
                htmlFor="sort-products"
                className="block text-xs font-bold text-gray-600 mb-2"
              >
                Sort Products
              </label>

              <select
                id="sort-products"
                value={sortOption}
                onChange={(e) =>
                  setSortOption(e.target.value as SortOption)
                }
                className="w-full sm:w-52 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-500 bg-white"
              >
                <option value="featured">Featured Products</option>
                <option value="low-high">Price: Low to High</option>
                <option value="high-low">Price: High to Low</option>
                <option value="newest">Newest Products</option>
              </select>
            </div>

            <button
              type="button"
              onClick={clearFilters}
              className="bg-[#151d2b] hover:bg-orange-500 text-white px-5 py-2 rounded-lg text-sm font-bold transition"
            >
              Clear Filters
            </button>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-gray-100 flex justify-between items-center">
          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-bold text-[#151d2b]">
              {filteredProducts.length}
            </span>{" "}
            of {products.length} products
          </p>

          <span className="text-xs text-orange-600 font-semibold">
            Filters Active
          </span>
        </div>
      </div>

      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {filteredProducts.map((product) => {
            const formattedPrice = formatPrice(product.price);
            const customerStats = reviewStats[product.id];

            const displayedRating = customerStats
              ? customerStats.average.toFixed(1)
              : product.rating || "5.0";

            const displayedReviews = customerStats
              ? customerStats.count.toLocaleString()
              : product.reviews || "New";

            return (
              <article
                key={product.id}
                className="bg-white border border-gray-100 shadow-sm hover:shadow-lg rounded-xl overflow-hidden p-3 transition-all duration-300"
              >
                <div className="relative bg-[#fafafa] rounded-lg h-44 md:h-52 overflow-hidden">
                  <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-full z-10">
                    {product.discount || "NEW"}
                  </span>

                  <Link
                    href={`/product/${product.id}`}
                    aria-label={`View ${product.name} details`}
                    className="block w-full h-full"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      className="w-full h-full object-contain p-2 hover:scale-105 transition-transform duration-300"
                    />
                  </Link>
                </div>

                <div className="pt-3">
                  <p className="text-[11px] text-gray-400 font-semibold uppercase tracking-wide mb-1">
                    {product.category}
                  </p>

                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-sm truncate">
                      <Link
                        href={`/product/${product.id}`}
                        className="hover:text-orange-600 transition"
                      >
                        {product.name}
                      </Link>
                    </h3>

                    <AddToWishlistButton
                      id={product.id}
                      name={product.name}
                      price={formattedPrice}
                      image={product.image}
                    />
                  </div>

                  <p className="text-yellow-500 text-xs mt-2">
                    ★★★★★{" "}
                    <span className="text-gray-600">
                      {displayedRating} ({displayedReviews})
                    </span>
                  </p>

                  <div className="flex gap-2 items-center mt-3">
                    <span className="text-orange-600 font-black">
                      {formattedPrice}
                    </span>

                    {product.old && (
                      <del className="text-gray-400 text-xs">
                        {product.old}
                      </del>
                    )}
                  </div>

                  <AddToCartButton
                    id={product.id}
                    name={product.name}
                    price={formattedPrice}
                    image={product.image}
                  />
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-xl text-center py-10 border border-gray-100">
          <p className="text-gray-500">
            No products available with these filters.
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg text-sm font-bold transition"
          >
            Clear Filters
          </button>
        </div>
      )}
    </section>
  );
}
