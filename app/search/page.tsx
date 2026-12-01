
import Link from "next/link";
import { Suspense } from "react";
import { AddToCartButton } from "../components/CartSystem";
import { AddToWishlistButton } from "../components/WishlistSystem";
import db from "@/lib/db";

type Product = {
  id: number;
  name: string;
  price: number | string;
  image: string | null;
  category: string | null;
};

type SearchPageProps = {
  searchParams: Promise<{
    q?: string;
  }>;
};

async function SearchResults({
  searchParams,
}: SearchPageProps) {
  const params = await searchParams;
  const query = (params.q || "").trim();

  let results: Product[] = [];
  let searchError = false;

  try {
    const searchTerm = `%${query}%`;

    const [products] = await db.execute(
      `SELECT id, name, price, image, category
       FROM products
       WHERE name LIKE ? OR category LIKE ?
       ORDER BY id DESC`,
      [searchTerm, searchTerm]
    );

    results = products as Product[];
  } catch (error) {
    console.error("Search Products Error:", error);
    searchError = true;
  }

  return (
    <section className="max-w-[1200px] mx-auto px-4 md:px-6 py-10">

      <h1 className="text-3xl font-black">
        Search Results
      </h1>

      <p className="text-gray-500 mt-2">
        Results for:{" "}
        <span className="font-bold text-[#151d2b]">
          {query || "All Products"}
        </span>
      </p>

      <p className="text-sm text-gray-500 mt-2 mb-7">
        {searchError
          ? "Unable to load products."
          : `${results.length} product(s) found`}
      </p>

      {searchError ? (
        <div className="bg-white rounded-xl border border-gray-100 text-center py-20 px-5">
          <h2 className="text-2xl font-bold">
            Something Went Wrong
          </h2>

          <p className="text-gray-500 mt-3">
            Products could not be loaded. Please try again.
          </p>

          <Link
            href="/"
            className="inline-block bg-orange-500 hover:bg-orange-600 text-white px-7 py-3 rounded-full font-bold mt-7 transition"
          >
            Back to Home →
          </Link>
        </div>
      ) : results.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 text-center py-20 px-5">
          <div className="text-5xl mb-4">🔍</div>

          <h2 className="text-2xl font-bold">
            No Products Found
          </h2>

          <p className="text-gray-500 mt-3">
            Sorry, we couldn't find any products matching "{query}".
          </p>

          <Link
            href="/"
            className="inline-block bg-orange-500 hover:bg-orange-600 text-white px-7 py-3 rounded-full font-bold mt-7 transition"
          >
            Continue Shopping →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">

          {results.map((product) => {
            const image =
              product.image || "https://placehold.co/600x600/png";

            const price = String(product.price).startsWith("$")
              ? String(product.price)
              : `$${product.price}`;

            return (
              <article
                key={product.id}
                className="bg-white border border-gray-100 shadow-sm hover:shadow-lg rounded-xl overflow-hidden p-3 transition-all"
              >
                <Link
                  href={`/product/${product.id}`}
                  className="block bg-[#fafafa] rounded-lg h-44 overflow-hidden"
                >
                  <img
                    src={image}
                    alt={product.name}
                    className="w-full h-full object-contain hover:scale-105 transition-transform"
                  />
                </Link>

                <div className="pt-4">

                  <div className="flex justify-between items-center gap-2">
                    <Link
                      href={`/product/${product.id}`}
                      className="font-bold text-sm hover:text-orange-600"
                    >
                      {product.name}
                    </Link>

                   <AddToWishlistButton
                      id={String(product.id)}
                      name={product.name}
                      price={price}
                      image={image}
                    />
                  </div>

                  <p className="text-orange-600 font-black text-lg mt-3">
                    {price}
                  </p>

                 <AddToCartButton
                    id={String(product.id)}
                    name={product.name}
                    price={price}
                    image={image}
                  />

                </div>
              </article>
            );
          })}

        </div>
      )}
    </section>
  );
}

function LoadingSearch() {
  return (
    <div className="text-center py-20 text-gray-500">
      Loading search results...
    </div>
  );
}

export default function SearchPage({
  searchParams,
}: SearchPageProps) {
  return (
    <main className="min-h-screen bg-[#f8f9fb] text-[#151d2b]">

      <header className="bg-white border-b border-gray-100">
        <div className="max-w-[1200px] mx-auto px-5 py-5 flex justify-between items-center">
          <Link href="/" className="text-2xl font-black">
            🛒 Mega<span className="text-orange-500">Mart</span>
          </Link>

          <Link
            href="/"
            className="text-sm font-semibold hover:text-orange-500"
          >
            ← Back to Home
          </Link>
        </div>
      </header>

      <Suspense fallback={<LoadingSearch />}>
        <SearchResults searchParams={searchParams} />
      </Suspense>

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
