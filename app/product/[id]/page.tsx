
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { AddToCartButton } from "../../components/CartSystem";

type Product = {
  id: string;
  name: string;
  price: string | number;
  old?: string | number;
  rating?: string | number;
  reviews?: string | number;
  description?: string;
  image: string;
  category?: string;
  discount?: string;
  createdAt?: string;
};

type Review = {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
};

function formatPrice(price: string | number) {
  const value = String(price);
  return value.startsWith("$") ? value : `$${value}`;
}

function ProductCard({ item }: { item: Product }) {
  return (
    <Link
      href={`/product/${encodeURIComponent(item.id)}`}
      className="bg-white rounded-xl shadow-sm overflow-hidden group hover:shadow-lg transition duration-300"
    >
      <div className="bg-gray-50 h-56 flex items-center justify-center p-5 overflow-hidden">
        <img
          src={item.image}
          alt={item.name}
          className="w-full h-full object-contain group-hover:scale-105 transition duration-300"
        />
      </div>

      <div className="p-5">
        <p className="text-orange-600 text-xs font-bold mb-2">
          {item.category || "General"}
        </p>

        <h3 className="font-bold text-lg text-[#151d2b] line-clamp-1 group-hover:text-orange-600 transition">
          {item.name}
        </h3>

        <div className="flex items-center justify-between mt-4 gap-2">
          <span className="text-xl font-black text-orange-600">
            {formatPrice(item.price)}
          </span>

          <span className="text-yellow-500 text-sm">
            ★ {item.rating || "5.0"}
          </span>
        </div>

        {item.old && (
          <del className="text-gray-400 text-sm block mt-1">
            {formatPrice(item.old)}
          </del>
        )}

        <div className="mt-5 text-center bg-orange-500 text-white py-2.5 rounded-lg font-bold text-sm group-hover:bg-orange-600 transition">
          View Product
        </div>
      </div>
    </Link>
  );
}

export default function ProductDetails() {
  const [id, setId] = useState("");

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Review states
  const [reviewList, setReviewList] = useState<Review[]>([]);
  const [reviewName, setReviewName] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewMessage, setReviewMessage] = useState("");

  // Get product ID from URL
  useEffect(() => {
    const pathParts = window.location.pathname
      .split("/")
      .filter(Boolean);

    const productId = decodeURIComponent(
      pathParts[pathParts.length - 1] || ""
    );

    setId(productId);
  }, []);

  // Load products from MySQL database
  useEffect(() => {
    if (!id) return;

    let isMounted = true;

    const loadProduct = async () => {
      setLoading(true);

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

        const allProducts: Product[] = data.products.map(
          (item: {
            id: number | string;
            name: string;
            price: number | string;
            description?: string | null;
            image?: string | null;
            category?: string | null;
            created_at?: string;
          }) => ({
            id: String(item.id),
            name: item.name,
            price: item.price,
            description: item.description || "",
            image: item.image || "https://placehold.co/600x600/png",
            category: item.category || "Other",
            createdAt: item.created_at,
          })
        );

        if (!isMounted) return;

        const foundProduct = allProducts.find(
          (item) => String(item.id) === String(id)
        );

        setProduct(foundProduct || null);

        // Related Products
        if (foundProduct?.category) {
          const related = allProducts
            .filter(
              (item) =>
                String(item.id) !== String(id) &&
                item.category?.toLowerCase().trim() ===
                  foundProduct.category?.toLowerCase().trim()
            )
            .slice(0, 4);

          setRelatedProducts(related);
        } else {
          setRelatedProducts([]);
        }

        // Recently Viewed Products
        if (foundProduct) {
          const savedRecent = localStorage.getItem(
            "megamart_recently_viewed"
          );

          const previousProducts: Product[] = savedRecent
            ? JSON.parse(savedRecent)
            : [];

          const updatedRecent = [
            foundProduct,
            ...previousProducts.filter(
              (item) => String(item.id) !== String(foundProduct.id)
            ),
          ].slice(0, 5);

          localStorage.setItem(
            "megamart_recently_viewed",
            JSON.stringify(updatedRecent)
          );

          setRecentlyViewed(
            updatedRecent
              .filter(
                (item) => String(item.id) !== String(foundProduct.id)
              )
              .slice(0, 4)
          );
        } else {
          setRecentlyViewed([]);
        }
      } catch (error) {
        console.error("Product loading error:", error);

        if (isMounted) {
          setProduct(null);
          setRelatedProducts([]);
          setRecentlyViewed([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadProduct();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Load reviews for this product
  useEffect(() => {
    if (!id) return;

    try {
      const savedReviews = localStorage.getItem(
        `megamart_reviews_${id}`
      );

      if (savedReviews) {
        const parsedReviews: Review[] = JSON.parse(savedReviews);

        setReviewList(
          Array.isArray(parsedReviews) ? parsedReviews : []
        );
      } else {
        setReviewList([]);
      }
    } catch (error) {
      console.error("Review loading error:", error);
      setReviewList([]);
    }
  }, [id]);

  // Submit review
  const handleReviewSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = reviewName.trim();
    const trimmedComment = reviewComment.trim();

    if (!trimmedName || !trimmedComment) {
      setReviewMessage("Please enter your name and review.");
      return;
    }

    const newReview: Review = {
      id: `${Date.now()}`,
      name: trimmedName,
      rating: reviewRating,
      comment: trimmedComment,
      date: new Date().toLocaleDateString(),
    };

    const updatedReviews = [newReview, ...reviewList];

    try {
      localStorage.setItem(
        `megamart_reviews_${id}`,
        JSON.stringify(updatedReviews)
      );

      setReviewList(updatedReviews);

      window.dispatchEvent(
        new Event("megamart-reviews-updated")
      );

      setReviewName("");
      setReviewComment("");
      setReviewRating(5);
      setReviewMessage("Your review has been submitted successfully!");
    } catch (error) {
      console.error("Review saving error:", error);
      setReviewMessage("Could not save your review. Please try again.");
    }
  };

  // Calculate average rating
  const averageRating =
    reviewList.length > 0
      ? (
          reviewList.reduce(
            (total, review) => total + review.rating,
            0
          ) / reviewList.length
        ).toFixed(1)
      : product?.rating || "5.0";

  const ratingStars = Math.min(
    5,
    Math.max(0, Math.round(Number(averageRating)))
  );

  // Loading screen
  if (loading || !id) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#f8f9fb]">
        <p className="text-lg font-bold text-gray-600">
          Loading Product...
        </p>
      </main>
    );
  }

  // Product not found
  if (!product) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center bg-[#f8f9fb] text-[#151d2b]">
        <h1 className="text-3xl font-black">
          Product Not Found
        </h1>

        <p className="text-gray-500 mt-3">
          Sorry, this product is not available.
        </p>

        <Link
          href="/"
          className="bg-orange-500 text-white px-6 py-3 rounded-full font-bold mt-6 hover:bg-orange-600"
        >
          Back to Home
        </Link>
      </main>
    );
  }

  const price = formatPrice(product.price);

  const oldPrice = product.old
    ? formatPrice(product.old)
    : null;

  return (
    <main className="min-h-screen bg-[#f8f9fb] text-[#151d2b]">

      <header className="bg-white border-b px-5 py-5">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <Link href="/" className="text-2xl font-black">
            Mega<span className="text-orange-500">Mart</span>
          </Link>

          <Link
            href="/cart"
            className="font-semibold hover:text-orange-500"
          >
            🛒 Shopping Cart
          </Link>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-5">

        <div className="text-sm text-gray-500 mb-7">
          <Link href="/" className="hover:text-orange-500">
            Home
          </Link>
          {" / "}
          {product.category || "Products"}
          {" / "}
          <span className="text-gray-900">
            {product.name}
          </span>
        </div>

        <section className="bg-white rounded-2xl shadow-sm p-5 md:p-9 grid grid-cols-1 md:grid-cols-2 gap-10">

          <div className="bg-gray-50 rounded-xl min-h-[350px] md:min-h-[480px] flex items-center justify-center p-5">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-[350px] object-contain"
            />
          </div>

          <div className="flex flex-col justify-center">

            <span className="text-orange-600 font-semibold text-sm">
              {product.category || "General"}
            </span>

            <h1 className="text-3xl md:text-4xl font-black mt-3">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 mt-4">
              <span className="text-yellow-500 text-lg">
                {"★".repeat(ratingStars)}
                {"☆".repeat(5 - ratingStars)}
              </span>

              <span className="font-bold">
                {averageRating}
              </span>

              <span className="text-gray-500 text-sm">
                (
                {reviewList.length > 0
                  ? `${reviewList.length} customer reviews`
                  : `${product.reviews || "New"} reviews`}
                )
              </span>
            </div>

            <div className="flex items-center gap-4 mt-7 flex-wrap">
              <span className="text-3xl font-black text-orange-600">
                {price}
              </span>

              {oldPrice && (
                <del className="text-gray-400 text-lg">
                  {oldPrice}
                </del>
              )}

              {product.discount && (
                <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-xs font-bold">
                  {product.discount} OFF
                </span>
              )}

              {!product.discount && (
                <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-xs font-bold">
                  Special Offer
                </span>
              )}
            </div>

            <div className="border-t border-b py-6 my-7">
              <h2 className="font-bold text-lg mb-2">
                Product Description
              </h2>

              <p className="text-gray-600 leading-7">
                {product.description ||
                  `Discover ${product.name} at MegaMart. Order now and enjoy shopping with us.`}
              </p>
            </div>

            <div className="flex items-center gap-3 text-sm text-green-700 mb-7">
              <span>✓</span>
              In Stock
              <span className="text-gray-400">|</span>
              Free Shipping Available
            </div>

           <AddToCartButton
              id={String(product.id)}
              name={product.name}
              price={price}
              image={product.image}
            />

            <Link
              href="/"
              className="text-center text-orange-600 font-semibold mt-5 hover:underline"
            >
              ← Continue Shopping
            </Link>

          </div>
        </section>

        {/* Customer Reviews Section */}
        <section className="bg-white rounded-xl p-6 mt-7">
          <h2 className="text-2xl font-black mb-2">
            Customer Reviews
          </h2>

          <p className="text-gray-500 text-sm mb-6">
            Share your experience with {product.name}.
          </p>

          <div className="bg-gray-50 rounded-xl p-5 mb-7">
            <div className="flex items-center gap-3">
              <span className="text-4xl font-black text-orange-600">
                {averageRating}
              </span>

              <div>
                <div className="text-yellow-500 text-xl">
                  {"★".repeat(ratingStars)}
                  {"☆".repeat(5 - ratingStars)}
                </div>

                <p className="text-sm text-gray-500">
                  {reviewList.length} customer review(s)
                </p>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleReviewSubmit}
            className="space-y-5"
          >

            <h3 className="text-lg font-bold">
              Write Your Review
            </h3>

            <div>
              <label className="block font-semibold text-sm mb-2">
                Your Name
              </label>

              <input
                type="text"
                value={reviewName}
                onChange={(event) =>
                  setReviewName(event.target.value)
                }
                placeholder="Enter your name"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-orange-500"
                required
              />
            </div>

            <div>
              <label className="block font-semibold text-sm mb-2">
                Your Rating
              </label>

              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className={`text-3xl ${
                      star <= reviewRating
                        ? "text-yellow-400"
                        : "text-gray-300"
                    } hover:scale-110 transition`}
                    aria-label={`Rate ${star} stars`}
                  >
                    ★
                  </button>
                ))}
              </div>

              <p className="text-sm text-gray-500 mt-1">
                {reviewRating} out of 5 stars
              </p>
            </div>

            <div>
              <label className="block font-semibold text-sm mb-2">
                Your Review
              </label>

              <textarea
                value={reviewComment}
                onChange={(event) =>
                  setReviewComment(event.target.value)
                }
                placeholder="Write your experience about this product..."
                rows={4}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-orange-500 resize-none"
                required
              />
            </div>

            <button
              type="submit"
              className="bg-orange-500 text-white px-7 py-3 rounded-lg font-bold hover:bg-orange-600 transition"
            >
              Submit Review
            </button>

            {reviewMessage && (
              <p className="text-sm font-semibold text-green-700">
                {reviewMessage}
              </p>
            )}
          </form>

          <div className="border-t mt-8 pt-7">
            <h3 className="text-xl font-black mb-5">
              Customer Feedback ({reviewList.length})
            </h3>

            {reviewList.length === 0 ? (
              <div className="text-center py-8 bg-gray-50 rounded-xl">
                <p className="text-gray-500">
                  No customer reviews yet.
                </p>

                <p className="text-sm text-gray-400 mt-2">
                  Be the first to review this product!
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {reviewList.map((review) => (
                  <div
                    key={review.id}
                    className="border-b border-gray-100 pb-5 last:border-0"
                  >
                    <div className="flex justify-between items-start gap-3 flex-wrap">
                      <div>
                        <h4 className="font-bold text-[#151d2b]">
                          {review.name}
                        </h4>

                        <div className="text-yellow-500 mt-1">
                          {"★".repeat(
                            Math.min(5, Math.max(0, review.rating))
                          )}
                          {"☆".repeat(
                            5 -
                              Math.min(5, Math.max(0, review.rating))
                          )}
                        </div>
                      </div>

                      <span className="text-xs text-gray-400">
                        {review.date}
                      </span>
                    </div>

                    <p className="text-gray-600 mt-3 leading-7">
                      {review.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <section className="mt-10">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl md:text-3xl font-black">
                  Related Products
                </h2>

                <p className="text-gray-500 text-sm mt-2">
                  More products from {product.category}
                </p>
              </div>

              <Link
                href="/"
                className="text-orange-600 font-bold text-sm hover:underline"
              >
                View All
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}

        {/* Recently Viewed Products Section */}
        {recentlyViewed.length > 0 && (
          <section className="mt-10">
            <div className="mb-6">
              <h2 className="text-2xl md:text-3xl font-black">
                Recently Viewed Products
              </h2>

              <p className="text-gray-500 text-sm mt-2">
                Products you have recently explored
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recentlyViewed.map((item) => (
                <ProductCard key={item.id} item={item} />
              ))}
            </div>
          </section>
        )}

        {/* Why Shop With MegaMart */}
        <section className="bg-white rounded-xl p-6 mt-7">
          <h2 className="text-xl font-black mb-4">
            Why Shop With MegaMart?
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 text-sm text-gray-600">
            <p>🚚 Free Shipping</p>
            <p>🛡️ Secure Shopping</p>
            <p>↩️ Easy Returns</p>
            <p>🎧 Customer Support</p>
          </div>
        </section>

      </div>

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
