
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CartItem,
  getCart,
  saveCart,
} from "../components/CartSystem";

type CustomerDetails = {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
};

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState("");

  const [coupon, setCoupon] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [couponMessage, setCouponMessage] = useState("");
  const [couponError, setCouponError] = useState(false);

  const [customer, setCustomer] = useState<CustomerDetails>({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
  });

  useEffect(() => {
    setCart(getCart());
    setLoaded(true);
  }, []);

  function updateQuantity(id: string, change: number) {
    const updated = cart
      .map((item) =>
        String(item.id) === String(id)
          ? { ...item, quantity: item.quantity + change }
          : item
      )
      .filter((item) => item.quantity > 0);

    setCart(updated);
    saveCart(updated);
  }

  function removeProduct(id: string) {
    const updated = cart.filter(
      (item) => String(item.id) !== String(id)
    );

    setCart(updated);
    saveCart(updated);
  }

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const discount = (subtotal * discountPercent) / 100;
  const total = subtotal - discount;

  function applyCoupon() {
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
  }

  function removeCoupon() {
    setDiscountPercent(0);
    setAppliedCoupon("");
    setCoupon("");
    setCouponMessage("Coupon removed successfully.");
    setCouponError(false);
  }

  async function placeOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (cart.length === 0) {
      setOrderError("Your cart is empty!");
      return;
    }

    if (cart.some((item) => !item.id)) {
      setOrderError(
        "Some cart products are missing their database ID. Please remove them and add the products again."
      );
      return;
    }

    setPlacingOrder(true);
    setOrderError("");

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customer,
          items: cart.map((item) => ({
            id: Number(item.id),
            quantity: item.quantity,
          })),
          couponCode: appliedCoupon,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || data.error || "Unable to place your order."
        );
      }

      const savedOrderNumber = data.orderNumber;

      if (!savedOrderNumber) {
        throw new Error(
          "Order was submitted, but the server did not return an order number. Please check your orders table before trying again."
        );
      }

      setOrderNumber(savedOrderNumber);
      saveCart([]);
      setCart([]);
      setOrderPlaced(true);
      setShowCheckout(false);
    } catch (error) {
      console.error("Place Order Error:", error);

      setOrderError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setPlacingOrder(false);
    }
  }

  if (!loaded) {
    return <div className="p-10 text-center">Loading cart...</div>;
  }

  if (orderPlaced) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-sm p-10 max-w-lg w-full text-center">
          <div className="text-7xl mb-5">🎉</div>

          <h1 className="text-3xl font-black text-green-600">
            Order Placed Successfully!
          </h1>

          <p className="text-gray-500 mt-4">
            Thank you for shopping with MegaMart.
          </p>

          <div className="bg-gray-50 rounded-lg p-4 mt-6">
            <p className="text-gray-500 text-sm">Your Order Number</p>
            <p className="text-xl font-black text-orange-600 mt-1">
              {orderNumber}
            </p>
          </div>

          <p className="text-gray-600 mt-5">
            Your order has been saved in our database. Payment method: Cash on Delivery.
          </p>

          <Link
            href="/"
            className="inline-block bg-orange-500 text-white px-8 py-3 rounded-lg font-bold mt-7 hover:bg-orange-600"
          >
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-6 py-5">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <Link href="/" className="text-2xl font-black">
            Mega<span className="text-orange-500">Mart</span>
          </Link>

          <Link href="/" className="text-orange-500 font-semibold">
            ← Continue Shopping
          </Link>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-black mb-8">
          Shopping Cart
        </h1>

        {cart.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center shadow-sm">
            <div className="text-6xl mb-5">🛒</div>

            <h2 className="text-2xl font-bold">
              Your Cart is Empty
            </h2>

            <p className="text-gray-500 mt-3">
              You haven't added any products yet.
            </p>

            <Link
              href="/"
              className="inline-block bg-orange-500 text-white px-7 py-3 rounded-lg font-bold mt-6 hover:bg-orange-600"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_330px] gap-6">
            <section className="bg-white rounded-xl shadow-sm p-5">
              <h2 className="font-bold text-xl mb-5">
                Cart Items (
                {cart.reduce((sum, item) => sum + item.quantity, 0)})
              </h2>

              <div className="divide-y">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="py-5 flex flex-wrap sm:flex-nowrap items-center gap-4"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-24 h-24 object-contain bg-gray-50 rounded-lg"
                    />

                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold">{item.name}</h3>

                      <p className="text-orange-600 font-bold mt-2">
                        ${item.price.toFixed(2)}
                      </p>

                      <button
                        onClick={() => removeProduct(item.id)}
                        className="text-red-500 text-sm mt-2 hover:underline"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="flex items-center border rounded-lg">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        className="px-3 py-2 hover:bg-gray-100"
                      >
                        −
                      </button>

                      <span className="px-3 font-bold">
                        {item.quantity}
                      </span>

                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        className="px-3 py-2 hover:bg-gray-100"
                      >
                        +
                      </button>
                    </div>

                    <p className="font-bold min-w-20 text-right">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <aside className="bg-white rounded-xl shadow-sm p-6 h-fit">
              <h2 className="font-bold text-xl mb-6">
                Order Summary
              </h2>

              <div className="mb-6">
                <h3 className="font-semibold mb-3">
                  Coupon & Discount
                </h3>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    disabled={!!appliedCoupon}
                    placeholder="Enter coupon code"
                    className="min-w-0 flex-1 border rounded-lg px-3 py-2 uppercase outline-none focus:border-orange-500"
                  />

                  {appliedCoupon ? (
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="bg-red-500 text-white px-3 rounded-lg font-semibold hover:bg-red-600"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={applyCoupon}
                      className="bg-orange-500 text-white px-3 rounded-lg font-semibold hover:bg-orange-600"
                    >
                      Apply
                    </button>
                  )}
                </div>

                {couponMessage && (
                  <p
                    className={`text-sm mt-2 ${
                      couponError ? "text-red-600" : "text-green-600"
                    }`}
                  >
                    {couponMessage}
                  </p>
                )}

                <p className="text-xs text-gray-400 mt-2">
                  Try SAVE10 or SAVE20
                </p>
              </div>

              <hr className="mb-5" />

              <div className="flex justify-between mb-4 text-gray-600">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between mb-4 text-green-600">
                <span>
                  Discount {discountPercent > 0 && `(${discountPercent}%)`}
                </span>
                <span>-${discount.toFixed(2)}</span>
              </div>

              <div className="flex justify-between mb-4 text-gray-600">
                <span>Shipping</span>
                <span>Free</span>
              </div>

              <hr className="my-5" />

              <div className="flex justify-between font-black text-xl">
                <span>Total</span>
                <span className="text-orange-600">
                  ${total.toFixed(2)}
                </span>
              </div>

              <button
                onClick={() => setShowCheckout(!showCheckout)}
                className="w-full bg-orange-500 text-white py-3 rounded-lg font-bold mt-7 hover:bg-orange-600 transition"
              >
                {showCheckout ? "Close Checkout" : "Proceed to Checkout"}
              </button>

              <Link
                href="/"
                className="block text-center text-orange-600 font-semibold mt-5"
              >
                Continue Shopping
              </Link>
            </aside>

            {showCheckout && (
              <section className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-2xl font-black mb-2">
                  Checkout Details
                </h2>

                <p className="text-gray-500 mb-6">
                  Please enter your details to complete your order.
                </p>

                <form onSubmit={placeOrder} className="space-y-5">
                  <div>
                    <label className="block font-semibold mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      minLength={3}
                      value={customer.name}
                      onChange={(e) =>
                        setCustomer({ ...customer, name: e.target.value })
                      }
                      placeholder="Enter your full name"
                      className="w-full border rounded-lg px-4 py-3 outline-none focus:border-orange-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block font-semibold mb-2">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={customer.email}
                        onChange={(e) =>
                          setCustomer({ ...customer, email: e.target.value })
                        }
                        placeholder="example@email.com"
                        className="w-full border rounded-lg px-4 py-3 outline-none focus:border-orange-500"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold mb-2">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        required
                        value={customer.phone}
                        onChange={(e) =>
                          setCustomer({ ...customer, phone: e.target.value })
                        }
                        placeholder="Enter your phone number"
                        className="w-full border rounded-lg px-4 py-3 outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold mb-2">
                      Complete Address
                    </label>
                    <textarea
                      required
                      minLength={10}
                      rows={4}
                      value={customer.address}
                      onChange={(e) =>
                        setCustomer({ ...customer, address: e.target.value })
                      }
                      placeholder="Enter your complete delivery address"
                      className="w-full border rounded-lg px-4 py-3 outline-none focus:border-orange-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block font-semibold mb-2">
                        City
                      </label>
                      <input
                        type="text"
                        required
                        value={customer.city}
                        onChange={(e) =>
                          setCustomer({ ...customer, city: e.target.value })
                        }
                        placeholder="Enter your city"
                        className="w-full border rounded-lg px-4 py-3 outline-none focus:border-orange-500"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold mb-2">
                        Postal Code
                      </label>
                      <input
                        type="text"
                        required
                        value={customer.postalCode}
                        onChange={(e) =>
                          setCustomer({
                            ...customer,
                            postalCode: e.target.value,
                          })
                        }
                        placeholder="Enter your postal code"
                        className="w-full border rounded-lg px-4 py-3 outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold mb-2">
                      Payment Method
                    </label>
                    <div className="border rounded-lg p-4 bg-gray-50">
                      <p className="font-semibold">
                        💵 Cash on Delivery
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        Pay when your order arrives.
                      </p>
                    </div>
                  </div>

                  {orderError && (
                    <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-4 text-sm">
                      {orderError}
                    </div>
                  )}

                  <div className="border-t pt-5">
                    <div className="flex justify-between text-sm text-gray-600 mb-2">
                      <span>Subtotal</span>
                      <span>${subtotal.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between text-sm text-green-600 mb-3">
                      <span>Discount</span>
                      <span>-${discount.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between text-xl font-black mb-5">
                      <span>Order Total</span>
                      <span className="text-orange-600">
                        ${total.toFixed(2)}
                      </span>
                    </div>

                    <button
                      type="submit"
                      disabled={placingOrder}
                      className="w-full bg-orange-500 text-white py-3 rounded-lg font-bold hover:bg-orange-600 transition disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {placingOrder ? "Placing Order..." : "Place Order"}
                    </button>
                  </div>
                </form>
              </section>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
