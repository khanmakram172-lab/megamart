
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type CartItem = {
  id: string | number;
  name?: string;
  title?: string;
  price: number;
  quantity?: number;
  image?: string;
};

export default function CheckoutPage() {
  const router = useRouter();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [coupon, setCoupon] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [couponMessage, setCouponMessage] = useState("");
  const [couponError, setCouponError] = useState(false);
  const [loading, setLoading] = useState(false);

  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
  });

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("megamart_cart");

      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);
        setCart(Array.isArray(parsedCart) ? parsedCart : []);
      }
    } catch (error) {
      console.error("Cart loading error:", error);
    }
  }, []);

  const subtotal = cart.reduce(
    (sum, item) =>
      sum + Number(item.price) * Number(item.quantity || 1),
    0
  );

  const discount = (subtotal * discountPercent) / 100;
  const total = subtotal - discount;

  const formatPrice = (price: number) => `$${price.toFixed(2)}`;

  const handleCustomerChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setCustomer({
      ...customer,
      [e.target.name]: e.target.value,
    });
  };

  const applyCoupon = () => {
    const code = coupon.trim().toUpperCase();

    if (!code) {
      setCouponMessage("Please enter a coupon code.");
      setCouponError(true);
      return;
    }

    if (code === "SAVE10") {
      setDiscountPercent(10);
      setAppliedCoupon(code);
      setCouponMessage("10% discount applied successfully!");
      setCouponError(false);
    } else if (code === "SAVE20") {
      setDiscountPercent(20);
      setAppliedCoupon(code);
      setCouponMessage("20% discount applied successfully!");
      setCouponError(false);
    } else {
      setDiscountPercent(0);
      setAppliedCoupon("");
      setCouponMessage("Invalid coupon code. Please try again.");
      setCouponError(true);
    }
  };

  const removeCoupon = () => {
    setDiscountPercent(0);
    setAppliedCoupon("");
    setCoupon("");
    setCouponMessage("Coupon removed.");
    setCouponError(false);
  };

  const placeOrder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (cart.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customer,
          items: cart.map((item) => ({
            id: item.id,
            quantity: Number(item.quantity || 1),
          })),
          couponCode: appliedCoupon,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Order place nahi ho saka.");
      }

      const savedOrder = {
        id: data.order.orderNumber,
        items: cart,
        customer,
        subtotal: data.order.subtotal,
        discount: data.order.discount,
        couponCode: data.order.couponCode,
        total: data.order.total,
        status: data.order.status,
        date: new Date().toISOString(),
      };

      // Keep a local copy for the existing customer orders page
      const existingOrders = JSON.parse(
        localStorage.getItem("megamart_orders") || "[]"
      );

      localStorage.setItem(
        "megamart_orders",
        JSON.stringify([savedOrder, ...existingOrders])
      );

      localStorage.removeItem("megamart_cart");
      setCart([]);

      alert("Your order has been placed successfully!");

      router.push("/orders");
    } catch (error) {
      console.error("Order placement error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-2 text-3xl font-bold text-gray-900">
          Checkout
        </h1>

        <p className="mb-8 text-gray-500">
          Complete your information to place your order.
        </p>

        <form
          onSubmit={placeOrder}
          className="grid grid-cols-1 gap-8 lg:grid-cols-3"
        >
          {/* Customer Information */}
          <div className="space-y-6 lg:col-span-2">
            <section className="rounded-xl bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-xl font-bold text-gray-900">
                Billing Information
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={customer.name}
                    onChange={handleCustomerChange}
                    placeholder="Enter your full name"
                    required
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={customer.email}
                    onChange={handleCustomerChange}
                    placeholder="Enter your email"
                    required
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={customer.phone}
                    onChange={handleCustomerChange}
                    placeholder="Enter your phone number"
                    required
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    City
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={customer.city}
                    onChange={handleCustomerChange}
                    placeholder="Enter your city"
                    required
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium">
                    Full Address
                  </label>
                  <textarea
                    name="address"
                    value={customer.address}
                    onChange={handleCustomerChange}
                    placeholder="Enter your complete address"
                    required
                    rows={3}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    name="postalCode"
                    value={customer.postalCode}
                    onChange={handleCustomerChange}
                    placeholder="Postal code"
                    required
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </section>

            {/* Coupon Section */}
            <section className="rounded-xl bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-xl font-bold text-gray-900">
                Coupon & Discount
              </h2>

              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                  placeholder="Enter coupon code"
                  disabled={!!appliedCoupon}
                  className="flex-1 rounded-lg border border-gray-300 px-4 py-3 uppercase outline-none focus:border-blue-500"
                />

                {appliedCoupon ? (
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="rounded-lg bg-red-500 px-6 py-3 font-semibold text-white hover:bg-red-600"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={applyCoupon}
                    className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
                  >
                    Apply Coupon
                  </button>
                )}
              </div>

              {couponMessage && (
                <p
                  className={`mt-3 text-sm font-medium ${
                    couponError ? "text-red-600" : "text-green-600"
                  }`}
                >
                  {couponMessage}
                </p>
              )}

              <p className="mt-4 text-sm text-gray-500">
                Try codes: SAVE10 or SAVE20
              </p>
            </section>
          </div>

          {/* Order Summary */}
          <aside className="h-fit rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold text-gray-900">
              Order Summary
            </h2>

            <div className="mb-5 space-y-4">
              {cart.length === 0 ? (
                <p className="text-gray-500">
                  Your cart is empty.
                </p>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 border-b pb-3"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-gray-800">
                        {item.name || item.title || "Product"}
                      </p>
                      <p className="text-sm text-gray-500">
                        Qty: {item.quantity || 1}
                      </p>
                    </div>

                    <p className="whitespace-nowrap font-semibold">
                      {formatPrice(
                        Number(item.price) * Number(item.quantity || 1)
                      )}
                    </p>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-3 border-t pt-4">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>

              <div className="flex justify-between text-green-600">
                <span>
                  Discount {discountPercent > 0 && `(${discountPercent}%)`}
                </span>
                <span>-{formatPrice(discount)}</span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className="font-semibold text-green-600">
                  Free
                </span>
              </div>

              <div className="flex justify-between border-t pt-4 text-lg font-bold text-gray-900">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || cart.length === 0}
              className="mt-6 w-full rounded-lg bg-blue-600 px-6 py-4 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {loading ? "Processing..." : "Place Order"}
            </button>

            <p className="mt-4 text-center text-xs text-gray-500">
              Your order details will be saved after placing the order.
            </p>
          </aside>
        </form>
      </div>
    </main>
  );
}
