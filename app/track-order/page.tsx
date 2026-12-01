
"use client";

import { useState } from "react";
import Link from "next/link";

type Order = {
  orderNumber: string;
  customer: {
    name: string;
  };
  items: {
    name: string;
    quantity: number;
  }[];
  total: number;
  orderDate: string;
  status: string;
};

const statuses = ["Pending", "Processing", "Shipped", "Delivered"];

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [searched, setSearched] = useState(false);

  function trackOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setOrder(null);
    setSearched(true);

    try {
      const savedOrders = JSON.parse(
        localStorage.getItem("megamart_orders") || "[]"
      );

      const foundOrder = savedOrders.find(
        (item: Order) =>
          item.orderNumber.toLowerCase() === orderNumber.trim().toLowerCase()
      );

      if (foundOrder) {
        setOrder(foundOrder);
      }
    } catch {
      setOrder(null);
    }
  }

  const currentStatus = order
    ? statuses.indexOf(order.status)
    : -1;

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-6 py-5">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <Link href="/" className="text-2xl font-black">
            Mega<span className="text-orange-500">Mart</span>
          </Link>

          <Link href="/" className="text-orange-500 font-semibold">
            ← Home
          </Link>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-white rounded-2xl shadow-sm p-6 md:p-10">
          <div className="text-center mb-8">
            <div className="text-5xl mb-4">🚚</div>

            <h1 className="text-3xl font-black">
              Track Your Order
            </h1>

            <p className="text-gray-500 mt-2">
              Enter your order number to check your delivery status.
            </p>
          </div>

          <form onSubmit={trackOrder} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="Example: MM-123456789"
              className="flex-1 border rounded-lg px-4 py-3 outline-none focus:border-orange-500"
            />

            <button
              type="submit"
              className="bg-orange-500 hover:bg-orange-600 text-white px-7 py-3 rounded-lg font-bold"
            >
              Track Order
            </button>
          </form>

          {searched && !order && (
            <div className="bg-red-50 text-red-600 rounded-lg p-4 mt-6 text-center">
              No order found. Please check your order number.
            </div>
          )}

          {order && (
            <div className="mt-8 border-t pt-7">
              <div className="flex flex-wrap justify-between gap-3 mb-6">
                <div>
                  <p className="text-sm text-gray-500">Order Number</p>
                  <h2 className="font-black text-lg">
                    {order.orderNumber}
                  </h2>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Order Date</p>
                  <p className="font-semibold">
                    {new Date(order.orderDate).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {order.status === "Cancelled" ? (
                <div className="bg-red-50 text-red-600 rounded-lg p-5 font-bold text-center">
                  This order has been cancelled.
                </div>
              ) : (
                <div className="py-6">
                  <h3 className="font-bold text-xl mb-7">
                    Delivery Progress
                  </h3>

                  <div className="space-y-6">
                    {statuses.map((status, index) => {
                      const completed = currentStatus >= index;
                      const active = currentStatus === index;

                      return (
                        <div key={status} className="flex items-center gap-4">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                              completed
                                ? "bg-green-500 text-white"
                                : "bg-gray-200 text-gray-500"
                            }`}
                          >
                            {completed ? "✓" : index + 1}
                          </div>

                          <div>
                            <p className={`font-bold ${
                              active ? "text-orange-600" : completed ? "text-green-600" : "text-gray-400"
                            }`}>
                              {status}
                            </p>

                            <p className="text-xs text-gray-500">
                              {active
                                ? "Your current order status"
                                : completed
                                  ? "Completed"
                                  : "Not completed yet"}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="bg-gray-50 rounded-lg p-5 mt-5">
                <h3 className="font-bold mb-3">Order Details</h3>

                <p className="text-gray-600">
                  Customer: {order.customer.name}
                </p>

                {order.items.map((item, index) => (
                  <p key={`${item.name}-${index}`} className="text-gray-600 mt-2">
                    {item.name} × {item.quantity}
                  </p>
                ))}

                <div className="flex justify-between border-t mt-4 pt-4 font-black">
                  <span>Total</span>
                  <span className="text-orange-600">
                    ${order.total.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
