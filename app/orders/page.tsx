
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
  subtotal: number;
  discount?: number;
  discountPercent?: number;
  couponCode?: string;
  total: number;
  paymentMethod: string;
  orderDate: string;
  status: string;
};

const trackingSteps = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedOrders = JSON.parse(
        localStorage.getItem("megamart_orders") || "[]"
      );

      setOrders(Array.isArray(savedOrders) ? [...savedOrders].reverse() : []);
    } catch {
      setOrders([]);
    }

    setLoaded(true);
  }, []);

  function getStatusStyle(status: string) {
    switch (status.toLowerCase()) {
      case "delivered":
        return "bg-green-100 text-green-700";

      case "shipped":
        return "bg-blue-100 text-blue-700";

      case "processing":
        return "bg-purple-100 text-purple-700";

      case "cancelled":
        return "bg-red-100 text-red-700";

      default:
        return "bg-yellow-100 text-yellow-700";
    }
  }

  function getTrackingStep(status: string) {
    const index = trackingSteps.findIndex(
      (step) => step.toLowerCase() === status.toLowerCase()
    );

    return index === -1 ? 0 : index;
  }

  function toggleDetails(orderNumber: string) {
    setExpandedOrder(
      expandedOrder === orderNumber ? null : orderNumber
    );
  }

  if (!loaded) {
    return (
      <div className="p-10 text-center">
        Loading orders...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-6 py-5">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <Link href="/" className="text-2xl font-black">
            Mega<span className="text-orange-500">Mart</span>
          </Link>

          <Link
            href="/"
            className="text-orange-500 font-semibold"
          >
            ← Continue Shopping
          </Link>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-black mb-2">
          My Orders
        </h1>

        <p className="text-gray-500 mb-8">
          View your order history and track your orders.
        </p>

        {orders.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center shadow-sm">
            <div className="text-6xl mb-5">📦</div>

            <h2 className="text-2xl font-bold">
              No Orders Yet
            </h2>

            <p className="text-gray-500 mt-3">
              You haven't placed any orders yet.
            </p>

            <Link
              href="/"
              className="inline-block bg-orange-500 text-white px-7 py-3 rounded-lg font-bold mt-6 hover:bg-orange-600"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const currentStatus = order.status || "Pending";
              const currentStep = getTrackingStep(currentStatus);
              const isCancelled =
                currentStatus.toLowerCase() === "cancelled";

              return (
                <section
                  key={order.orderNumber}
                  className="bg-white rounded-xl shadow-sm p-6"
                >
                  <div className="flex flex-wrap justify-between gap-4 border-b pb-5">
                    <div>
                      <p className="text-gray-500 text-sm">
                        Order Number
                      </p>

                      <h2 className="font-black text-lg">
                        {order.orderNumber}
                      </h2>
                    </div>

                    <div>
                      <p className="text-gray-500 text-sm">
                        Order Date
                      </p>

                      <p className="font-semibold">
                        {new Date(order.orderDate).toLocaleDateString()}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-500 text-sm">
                        Order Status
                      </p>

                      <span
                        className={`inline-block px-4 py-1 rounded-full text-sm font-bold mt-1 ${getStatusStyle(
                          currentStatus
                        )}`}
                      >
                        {currentStatus}
                      </span>
                    </div>
                  </div>

                  {/* ORDER TRACKING */}
                  <div className="border-b py-6">
                    <h3 className="font-bold text-lg mb-6">
                      📍 Track Your Order
                    </h3>

                    {isCancelled ? (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
                        <p className="font-bold">
                          ❌ This order has been cancelled.
                        </p>
                        <p className="text-sm mt-1">
                          Please contact customer support if you need help.
                        </p>
                      </div>
                    ) : (
                      <div className="flex items-start w-full">
                        {trackingSteps.map((step, index) => {
                          const completed = index <= currentStep;

                          return (
                            <div
                              key={step}
                              className="flex-1 flex flex-col items-center relative"
                            >
                              {index !== 0 && (
                                <div
                                  className={`absolute h-1 right-1/2 top-4 w-full ${
                                    index <= currentStep
                                      ? "bg-green-500"
                                      : "bg-gray-200"
                                  }`}
                                />
                              )}

                              <div
                                className={`relative z-10 w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm ${
                                  completed
                                    ? "bg-green-500 text-white"
                                    : "bg-gray-200 text-gray-500"
                                }`}
                              >
                                {completed ? "✓" : index + 1}
                              </div>

                              <p
                                className={`text-xs sm:text-sm text-center mt-3 font-semibold ${
                                  completed
                                    ? "text-green-600"
                                    : "text-gray-400"
                                }`}
                              >
                                {step}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {!isCancelled && (
                      <p className="text-gray-500 text-sm mt-5 text-center">
                        {currentStatus === "Delivered"
                          ? "Your order has been successfully delivered. Thank you for shopping with MegaMart!"
                          : `Your order is currently ${currentStatus.toLowerCase()}.`}
                      </p>
                    )}
                  </div>

                  {/* ORDER ITEMS */}
                  <div className="py-5 space-y-4">
                    {order.items.map((item, index) => (
                      <div
                        key={`${item.name}-${index}`}
                        className="flex items-center gap-4"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-20 h-20 object-contain bg-gray-50 rounded-lg"
                        />

                        <div className="flex-1">
                          <h3 className="font-bold">
                            {item.name}
                          </h3>

                          <p className="text-gray-500 text-sm mt-1">
                            Quantity: {item.quantity}
                          </p>
                        </div>

                        <p className="font-bold">
                          ${(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* DELIVERY AND PAYMENT DETAILS */}
                  <div className="border-t pt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <h3 className="font-bold mb-2">
                        Delivery Details
                      </h3>

                      <p className="text-gray-600 text-sm">
                        {order.customer.name}
                      </p>

                      <p className="text-gray-600 text-sm">
                        {order.customer.email}
                      </p>

                      <p className="text-gray-600 text-sm">
                        {order.customer.phone}
                      </p>

                      <p className="text-gray-600 text-sm mt-1">
                        {order.customer.address}
                      </p>
                    </div>

                    <div className="md:text-right">
                      <p className="text-gray-500 text-sm">
                        Payment Method
                      </p>

                      <p className="font-semibold mb-3">
                        {order.paymentMethod}
                      </p>

                      <p className="text-gray-500 text-sm">
                        Subtotal
                      </p>

                      <p className="font-semibold">
                        ${(order.subtotal ?? order.total).toFixed(2)}
                      </p>

                      {order.couponCode && (
                        <p className="text-sm text-green-600 mt-2">
                          Coupon: {order.couponCode}
                        </p>
                      )}

                      <p className="text-green-600 font-semibold mt-1">
                        Discount: -${(order.discount || 0).toFixed(2)}
                      </p>

                      <p className="text-gray-500 text-sm mt-3">
                        Total Amount
                      </p>

                      <p className="text-2xl font-black text-orange-600">
                        ${order.total.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  {/* EXPAND ORDER DETAILS */}
                  <div className="border-t mt-5 pt-5">
                    <button
                      onClick={() => toggleDetails(order.orderNumber)}
                      className="text-orange-600 font-bold hover:text-orange-700"
                    >
                      {expandedOrder === order.orderNumber
                        ? "Hide Order Details ↑"
                        : "View Order Details ↓"}
                    </button>

                    {expandedOrder === order.orderNumber && (
                      <div className="mt-5 rounded-lg bg-gray-50 p-5">
                        <h3 className="font-bold text-lg mb-4">
                          Complete Order Summary
                        </h3>

                        <div className="space-y-3 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-600">
                              Order Number
                            </span>
                            <span className="font-semibold">
                              {order.orderNumber}
                            </span>
                          </div>

                          <div className="flex justify-between">
                            <span className="text-gray-600">
                              Payment
                            </span>
                            <span className="font-semibold">
                              {order.paymentMethod}
                            </span>
                          </div>

                          <div className="flex justify-between">
                            <span className="text-gray-600">
                              Coupon
                            </span>
                            <span className="font-semibold">
                              {order.couponCode || "No coupon"}
                            </span>
                          </div>

                          <div className="flex justify-between">
                            <span className="text-gray-600">
                              Discount Percentage
                            </span>
                            <span className="font-semibold">
                              {order.discountPercent || 0}%
                            </span>
                          </div>

                          <div className="flex justify-between border-t pt-3">
                            <span className="text-gray-600">
                              Final Amount
                            </span>
                            <span className="font-black text-orange-600">
                              ${order.total.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
