
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type OrderItem = {
  name: string;
  price: number;
  quantity: number;
  image: string;
};

type Order = {
  orderNumber: string;
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
  };
  items: OrderItem[];
  total: number;
  paymentMethod: string;
  orderDate: string;
  status: string;
};

type Review = {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
};

type AdminReview = Review & {
  productId: string;
  productName: string;
};

type Product = {
  id: string;
  name: string;
};

export default function AdminPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Load Orders from MySQL API
  async function loadOrders() {
    try {
      const response = await fetch("/api/orders", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Orders load nahi huay.");
      }

      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch (error) {
      console.error("Orders loading error:", error);
      alert("Orders database se load nahi ho sake.");
    }
  }

  // Load Customer Reviews from localStorage
  function loadReviews() {
    try {
      const savedProducts: Product[] = JSON.parse(
        localStorage.getItem("megamart_products") || "[]"
      );

      const productMap = new Map(
        savedProducts.map((product) => [
          String(product.id),
          product.name,
        ])
      );

      const allReviews: AdminReview[] = [];

      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);

        if (!key || !key.startsWith("megamart_reviews_")) {
          continue;
        }

        const productId = key.replace("megamart_reviews_", "");

        try {
          const productReviews: Review[] = JSON.parse(
            localStorage.getItem(key) || "[]"
          );

          if (Array.isArray(productReviews)) {
            productReviews.forEach((review) => {
              allReviews.push({
                ...review,
                productId,
                productName: productMap.get(productId) || productId,
              });
            });
          }
        } catch (error) {
          console.error("Review loading error:", error);
        }
      }

      setReviews(
        allReviews.sort((a, b) => Number(b.id) - Number(a.id))
      );
    } catch (error) {
      console.error("Reviews loading error:", error);
      setReviews([]);
    }
  }

  useEffect(() => {
    async function loadDashboard() {
      await loadOrders();
      loadReviews();
      setLoaded(true);
    }

    loadDashboard();
  }, []);

  // Update Order Status in MySQL
  async function updateStatus(orderNumber: string, newStatus: string) {
    try {
      const response = await fetch("/api/orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderNumber,
          status: newStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Status update nahi hua.");
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.orderNumber === orderNumber
            ? { ...order, status: newStatus }
            : order
        )
      );
    } catch (error) {
      console.error("Order update error:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Could not update order status."
      );
    }
  }

  // Delete Customer Review
  function deleteReview(productId: string, reviewId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?"
    );

    if (!confirmed) return;

    try {
      const storageKey = `megamart_reviews_${productId}`;

      const productReviews: Review[] = JSON.parse(
        localStorage.getItem(storageKey) || "[]"
      );

      const updatedReviews = productReviews.filter(
        (review) => review.id !== reviewId
      );

      localStorage.setItem(
        storageKey,
        JSON.stringify(updatedReviews)
      );

      setReviews((previousReviews) =>
        previousReviews.filter(
          (review) =>
            !(
              review.productId === productId &&
              review.id === reviewId
            )
        )
      );

      alert("Review deleted successfully!");
    } catch (error) {
      console.error("Review deletion error:", error);
      alert("Could not delete this review.");
    }
  }

  const totalSales = orders.reduce(
    (sum, order) => sum + Number(order.total || 0),
    0
  );

  const pendingOrders = orders.filter(
    (order) => order.status === "Pending"
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status === "Delivered"
  ).length;

  if (!loaded) {
    return <div className="p-10 text-center">Loading Dashboard...</div>;
  }

  return (
    <main className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-[#151d2b] text-white px-6 py-5">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-black">
            Mega<span className="text-orange-500">Mart</span>
            <span className="text-sm font-medium text-gray-300 ml-3">
              Admin Panel
            </span>
          </h1>

          <Link
            href="/"
            className="text-sm font-semibold hover:text-orange-400"
          >
            ← View Website
          </Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="mb-8">
          <h2 className="text-3xl font-black">
            Dashboard Overview
          </h2>
          <p className="text-gray-500 mt-2">
            Manage your store orders, sales and customer reviews.
          </p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <p className="text-gray-500 font-semibold">Total Orders</p>
            <h3 className="text-3xl font-black mt-3">
              {orders.length}
            </h3>
            <p className="text-blue-500 text-sm mt-2">
              All customer orders
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">
            <p className="text-gray-500 font-semibold">Total Sales</p>
            <h3 className="text-3xl font-black mt-3 text-green-600">
              ${totalSales.toFixed(2)}
            </h3>
            <p className="text-green-500 text-sm mt-2">
              Order value
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">
            <p className="text-gray-500 font-semibold">Pending Orders</p>
            <h3 className="text-3xl font-black mt-3 text-orange-500">
              {pendingOrders}
            </h3>
            <p className="text-orange-500 text-sm mt-2">
              Awaiting processing
            </p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm">
            <p className="text-gray-500 font-semibold">Delivered Orders</p>
            <h3 className="text-3xl font-black mt-3 text-purple-600">
              {deliveredOrders}
            </h3>
            <p className="text-purple-500 text-sm mt-2">
              Successfully delivered
            </p>
          </div>
        </div>

        {/* Orders */}
        <section className="bg-white rounded-xl shadow-sm overflow-hidden mb-8">
          <div className="p-6 border-b">
            <h2 className="text-xl font-black">
              Recent Orders
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              View and manage customer orders.
            </p>
          </div>

          {orders.length === 0 ? (
            <div className="p-12 text-center">
              <div className="text-5xl mb-4">📦</div>
              <h3 className="text-xl font-bold">No Orders Found</h3>
              <p className="text-gray-500 mt-2">
                Customer orders will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[850px]">
                <thead className="bg-gray-50 text-gray-600 text-sm">
                  <tr>
                    <th className="p-4">Order ID</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Total</th>
                    <th className="p-4">Payment</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {orders.map((order) => (
                    <tr key={order.orderNumber}>
                      <td className="p-4 font-bold text-orange-600">
                        {order.orderNumber}
                      </td>

                      <td className="p-4">
                        <p className="font-bold">
                          {order.customer.name}
                        </p>
                        <p className="text-gray-500 text-xs">
                          {order.customer.email}
                        </p>
                      </td>

                      <td className="p-4 text-sm text-gray-600">
                        {new Date(order.orderDate).toLocaleDateString()}
                      </td>

                      <td className="p-4 font-bold">
                        ${Number(order.total).toFixed(2)}
                      </td>

                      <td className="p-4 text-sm">
                        {order.paymentMethod}
                      </td>

                      <td className="p-4">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            updateStatus(
                              order.orderNumber,
                              e.target.value
                            )
                          }
                          className="border rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-500"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Customer Reviews Management */}
        <section className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-6 border-b flex justify-between items-center flex-wrap gap-3">
            <div>
              <h2 className="text-xl font-black">
                Customer Reviews
              </h2>

              <p className="text-gray-500 text-sm mt-1">
                View and manage customer product reviews.
              </p>
            </div>

            <div className="bg-orange-50 text-orange-600 px-4 py-2 rounded-lg font-bold text-sm">
              Total Reviews: {reviews.length}
            </div>
          </div>

          {reviews.length === 0 ? (
            <div className="p-12 text-center">
              <div className="text-5xl mb-4">⭐</div>

              <h3 className="text-xl font-bold">
                No Reviews Found
              </h3>

              <p className="text-gray-500 mt-2">
                Customer product reviews will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[900px]">
                <thead className="bg-gray-50 text-gray-600 text-sm">
                  <tr>
                    <th className="p-4">Product</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Rating</th>
                    <th className="p-4">Review</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {reviews.map((review) => (
                    <tr key={`${review.productId}-${review.id}`}>
                      <td className="p-4 font-bold text-[#151d2b]">
                        {review.productName}
                      </td>

                      <td className="p-4 font-semibold">
                        {review.name}
                      </td>

                      <td className="p-4">
                        <span className="text-yellow-500 font-bold">
                          {"★".repeat(
                            Math.max(0, Math.min(5, review.rating))
                          )}
                        </span>

                        <span className="text-gray-500 text-xs ml-1">
                          ({review.rating}/5)
                        </span>
                      </td>

                      <td className="p-4 text-sm text-gray-600 max-w-[300px]">
                        <p className="whitespace-normal">
                          {review.comment}
                        </p>
                      </td>

                      <td className="p-4 text-sm text-gray-500">
                        {review.date}
                      </td>

                      <td className="p-4">
                        <button
                          type="button"
                          onClick={() =>
                            deleteReview(review.productId, review.id)
                          }
                          className="bg-red-100 text-red-600 px-4 py-2 rounded-lg text-sm font-bold hover:bg-red-600 hover:text-white transition"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
