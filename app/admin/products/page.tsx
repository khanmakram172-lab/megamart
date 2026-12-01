
"use client";

import { useEffect, useState } from "react";

type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  stock: number;
};

const categories = [
  "Electronics",
  "Computers",
  "Fashion",
  "Home",
  "Accessories",
  "Sports",
];

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState("");
  const [category, setCategory] = useState("Electronics");

  // Load products from MySQL
  async function fetchProducts() {
    try {
      const response = await fetch("/api/products");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Products loading failed");
      }

      setProducts(data.products || []);
    } catch (error) {
      console.error("Products loading error:", error);
      setMessage("Products load nahi ho sake. Please refresh the page.");
    } finally {
      setLoaded(true);
    }
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  function resetForm() {
    setName("");
    setPrice("");
    setImage("");
    setCategory("Electronics");
    setEditingId(null);
  }

  // Add or update product in MySQL
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (saving) return;

    setSaving(true);
    setMessage("");

    const productData = {
      name: name.trim(),
      description: "",
      price: Number(price),
      image,
      category,
      stock: 0,
    };

    try {
      const response = await fetch("/api/products", {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          editingId
            ? { ...productData, id: editingId }
            : productData
        ),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Product save failed");
      }

      await fetchProducts();

      setMessage(
        editingId
          ? "Product updated successfully!"
          : "Product added successfully!"
      );

      resetForm();
    } catch (error) {
      console.error("Product save error:", error);
      setMessage(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(product: Product) {
    setEditingId(product.id);
    setName(product.name);
    setPrice(String(product.price));
    setImage(product.image || "");
    setCategory(product.category || "Electronics");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Delete product from MySQL
  async function handleDelete(id: number) {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    setMessage("");

    try {
      const response = await fetch(`/api/products?id=${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Product delete failed");
      }

      await fetchProducts();

      if (editingId === id) {
        resetForm();
      }

      setMessage("Product deleted successfully!");
    } catch (error) {
      console.error("Product delete error:", error);
      setMessage(
        error instanceof Error ? error.message : "Something went wrong"
      );
    }
  }

  if (!loaded) {
    return <p className="p-8">Loading products...</p>;
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-2 text-3xl font-bold text-gray-800">
          Manage Products
        </h1>

        <p className="mb-8 text-gray-500">
          Add, edit and delete your MegaMart products.
        </p>

        {message && (
          <p className="mb-5 rounded-lg bg-white p-4 text-sm font-medium text-gray-700 shadow">
            {message}
          </p>
        )}

        <form
          onSubmit={handleSubmit}
          className="mb-10 rounded-xl bg-white p-6 shadow"
        >
          <h2 className="mb-5 text-xl font-semibold text-gray-800">
            {editingId ? "Edit Product" : "Add New Product"}
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            <input
              type="text"
              placeholder="Product name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="rounded-lg border p-3 outline-none focus:border-orange-500"
            />

            <input
              type="number"
              placeholder="Product price"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              min="0.01"
              step="0.01"
              required
              className="rounded-lg border p-3 outline-none focus:border-orange-500"
            />

            <input
              type="url"
              placeholder="Product image URL"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              required
              className="rounded-lg border p-3 outline-none focus:border-orange-500"
            />

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-lg border p-3 outline-none focus:border-orange-500"
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Product"
                  : "Add Product"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg bg-gray-200 px-6 py-3 font-semibold text-gray-700"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="rounded-xl bg-white p-6 shadow">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-800">
              All Products
            </h2>

            <span className="rounded-full bg-orange-100 px-4 py-2 text-sm font-semibold text-orange-600">
              {products.length} Products
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead>
                <tr className="border-b bg-gray-50 text-gray-600">
                  <th className="p-4">Product</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="border-b">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.image || "/placeholder.png"}
                          alt={product.name}
                          className="h-14 w-14 rounded-lg object-cover"
                        />

                        <span className="font-medium text-gray-800">
                          {product.name}
                        </span>
                      </div>
                    </td>

                    <td className="p-4 text-gray-600">
                      {product.category}
                    </td>

                    <td className="p-4 font-semibold text-gray-800">
                      ${Number(product.price).toFixed(2)}
                    </td>

                    <td className="p-4">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(product)}
                          className="rounded-md bg-blue-500 px-3 py-2 text-sm text-white hover:bg-blue-600"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(product.id)}
                          className="rounded-md bg-red-500 px-3 py-2 text-sm text-white hover:bg-red-600"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {products.length === 0 && (
              <p className="py-8 text-center text-gray-500">
                No products available.
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
