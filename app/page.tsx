
"use client";

import { useState } from "react";
import BestSellers from "./components/BestSellers";
import Link from "next/link";
import SearchBar from "./components/SearchBar";

import { CartCount } from "./components/CartSystem";
import { WishlistCount } from "./components/WishlistSystem";


const categories = [
  ["▣", "Mobiles & Tablets", "Mobiles & Tablets"],
  ["▱", "Laptops & Computers", "Laptops & Computers"],
  ["▣", "TV & Home Appliances", "TV & Home Appliances"],
  ["♧", "Fashion & Clothing", "Fashion & Clothing"],
  ["♢", "Shoes & Footwear", "Shoes & Footwear"],
  ["⌂", "Home & Furniture", "Home & Furniture"],
  ["✿", "Beauty & Personal Care", "Beauty & Personal Care"],
  ["◎", "Sports & Outdoors", "Sports & Outdoors"],
  ["▣", "Grocery & Essentials", "Grocery & Essentials"],
  ["♧", "Toys & Games", "Toys & Games"],
  ["▤", "Books & Stationery", "Books & Stationery"],
  ["☷", "More Categories", "All"],
];


function Header() {
  return (
    <>
      {/* Top Bar */}
      <div className="bg-[#151d2b] text-white text-xs py-3 px-5 md:px-8 hidden md:flex justify-between items-center">
        <span>🚚 Free Shipping on Orders Over $50</span>

        <div className="flex gap-6">
          <Link href="/track-order" className="hover:text-orange-400">
            Track Order
          </Link>
          <a href="#" className="hover:text-orange-400">Help</a>
          <a href="#" className="hover:text-orange-400">Become a Seller</a>
        </div>

        <div className="flex gap-5">
          <span>English⌄</span>
          <span>♙ Sign In / Register</span>
        </div>
      </div>

      {/* Main Header */}
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-[1500px] mx-auto px-4 md:px-6 py-4 flex items-center justify-between gap-5 flex-wrap">
          <Link
            href="/"
            className="text-2xl md:text-3xl font-black tracking-tight text-[#151d2b]"
          >
            🛒 Mega<span className="text-orange-500">Mart</span>
          </Link>

          <SearchBar />

          <div className="flex items-center gap-4 md:gap-7 font-semibold text-sm">
            {/* <Link
              href="/wishlist"
              className="hover:text-orange-500 transition"
            >
              ❤️ Wishlist
            </Link> */}

            <Link
              href="/orders"
              className="hover:text-orange-500 transition"
            >
              📦 My Orders
            </Link>

            <WishlistCount />
            <CartCount />
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b border-gray-100">
        <div className="max-w-[1500px] mx-auto px-4 md:px-6 flex items-center gap-5 md:gap-8 overflow-x-auto whitespace-nowrap">
          <button className="bg-orange-500 text-white px-5 md:px-7 py-4 font-bold rounded-t-lg">
            ☰ All Categories
          </button>

          {[
            ["⌂ Home", "/"],
            ["Electronics", "#"],
            ["Fashion", "#"],
            ["Home & Living", "#"],
            ["Beauty", "#"],
            ["Sports", "#"],
            ["Grocery", "#"],
            ["More", "#"],
          ].map(([item, url]) => (
            <Link
              key={item}
              href={url}
              className="py-4 text-sm font-semibold hover:text-orange-500 transition"
            >
              {item}⌄
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}

type HeroProps = {
  onCategoryChange: (category: string) => void;
};

function Hero({ onCategoryChange }: HeroProps) {
  const handleCategoryClick = (category: string) => {
    onCategoryChange(category);

    setTimeout(() => {
      document.getElementById("best-sellers")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-[230px_1fr] gap-5">

      {/* Categories Sidebar */}
      <aside className="hidden lg:block bg-white rounded-xl shadow-sm border border-gray-100 p-3">
        {categories.map(([icon, name, category]) => (
          <button
            type="button"
            onClick={() => handleCategoryClick(category)}
            key={name}
            className="w-full flex items-center justify-between px-3 py-[9px] text-[13px] hover:bg-orange-50 hover:text-orange-600 rounded-lg transition text-left"
          >
            <span className="flex gap-3 items-center">
              <span className="text-lg">{icon}</span>
              {name}
            </span>

            <span>›</span>
          </button>
        ))}
      </aside>

      {/* Hero Banners */}
      <div className="grid grid-cols-1 xl:grid-cols-[2fr_0.72fr] gap-3">

        {/* Main Headphone Banner */}
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#fff0dc] to-[#ffdfb9] min-h-[350px] md:min-h-[400px] flex items-center">
          <div className="absolute top-0 right-0 w-40 h-40 bg-orange-200 rounded-full blur-3xl opacity-50" />

          <div className="relative z-10 p-6 md:p-12 w-[58%]">
            <p className="text-xl md:text-4xl font-medium">
              Grab Up to
            </p>

            <h1 className="text-5xl md:text-7xl font-black text-orange-500 mt-1">
              50% Off
            </h1>

            <h2 className="text-lg md:text-3xl font-bold mt-2">
              on Selected Headphones
            </h2>

            <p className="mt-3 text-sm md:text-lg text-gray-700">
              Experience premium sound with unbeatable deals!
            </p>

            <button className="bg-orange-500 hover:bg-orange-600 text-white rounded-full px-7 py-3 mt-6 font-bold transition shadow-md">
              Shop Now →
            </button>
          </div>

          <div className="absolute right-0 top-0 h-full w-[48%] flex items-center justify-center p-2 md:p-5">
            <img
              src="https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=900&auto=format&fit=crop"
              alt="Premium black headphones"
              className="w-full h-[85%] object-contain rounded-xl mix-blend-multiply"
            />
          </div>

          <div className="absolute bottom-4 left-1/2 flex gap-2">
            <span className="w-3 h-3 rounded-full bg-orange-500" />
            <span className="w-3 h-3 rounded-full bg-white" />
            <span className="w-3 h-3 rounded-full bg-white" />
          </div>
        </div>

        {/* Right Banners */}
        <div className="grid grid-rows-2 gap-3">

          {/* Smartphone */}
          <div className="rounded-xl bg-gradient-to-r from-sky-100 to-blue-200 overflow-hidden flex items-center relative p-5">
            <div className="relative z-10 w-[60%]">
              <h3 className="text-lg md:text-xl font-black">
                Latest Smartphones
              </h3>

              <p className="font-semibold mt-2">
                Up to 40% Off
              </p>

              <button className="bg-orange-500 hover:bg-orange-600 text-white rounded-full px-4 py-2 text-sm font-bold mt-4">
                Shop Now →
              </button>
            </div>

            <img
              src="https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&auto=format&fit=crop"
              alt="Smartphone"
              className="absolute right-0 h-full w-[43%] object-cover"
            />
          </div>

          {/* Furniture */}
          <div className="rounded-xl bg-gradient-to-r from-green-100 to-emerald-200 overflow-hidden flex items-center relative p-5">
            <div className="relative z-10 w-[60%]">
              <h3 className="text-lg md:text-xl font-black">
                Modern Furniture
              </h3>

              <p className="font-semibold mt-2">
                Up to 35% Off
              </p>

              <button className="bg-orange-500 hover:bg-orange-600 text-white rounded-full px-4 py-2 text-sm font-bold mt-4">
                Shop Now →
              </button>
            </div>

            <img
              src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500&auto=format&fit=crop"
              alt="Modern furniture"
              className="absolute right-0 h-full w-[43%] object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function Services() {
  const services = [
    ["🚚", "Free Shipping", "On All Orders"],
    ["🛡️", "Secure Payment", "100% Secure"],
    ["🎧", "24/7 Support", "Dedicated Support"],
    ["↩️", "Easy Returns", "30 Days Return"],
  ];

  return (
    <section className="bg-white shadow-sm border border-gray-100 rounded-xl grid grid-cols-2 lg:grid-cols-4 my-4 py-5">
      {services.map(([icon, title, subtitle], index) => (
        <div
          key={title}
          className={`flex justify-center items-center gap-3 p-3 ${
            index !== 3 ? "lg:border-r border-gray-200" : ""
          }`}
        >
          <span className="text-3xl">{icon}</span>

          <div>
            <h3 className="font-bold text-sm">{title}</h3>
            <p className="text-xs text-gray-500">{subtitle}</p>
          </div>
        </div>
      ))}
    </section>
  );
}

function Promotions() {
  const banners = [
    {
      title: "Fashion Sale",
      subtitle: "Up to 70% Off",
      button: "Shop Fashion",
      bg: "bg-pink-100",
      image:
        "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&auto=format&fit=crop",
    },
    {
      title: "Best Laptops",
      subtitle: "From $499",
      button: "Shop Laptops",
      bg: "bg-emerald-100",
      image:
        "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&auto=format&fit=crop",
    },
    {
      title: "Home Appliances",
      subtitle: "Up to 60% Off",
      button: "Shop Appliances",
      bg: "bg-orange-100",
      image:
        "https://images.unsplash.com/photo-1556911220-bff31c812dba?w=600&auto=format&fit=crop",
    },
  ];

  return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-3 my-5">
      {banners.map((banner) => (
        <div
          key={banner.title}
          className={`${banner.bg} rounded-xl min-h-[130px] md:min-h-[145px] overflow-hidden flex items-center relative`}
        >
          <img
            src={banner.image}
            alt={banner.title}
            className="absolute left-0 top-0 w-[52%] h-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-white/80" />

          <div className="relative z-10 ml-auto w-[55%] px-3 md:px-4">
            <h3 className="text-lg md:text-2xl font-black leading-tight">
              {banner.title}
            </h3>

            <p className="font-bold text-base md:text-lg mt-1">
              {banner.subtitle}
            </p>

            <button className="bg-[#151d2b] hover:bg-orange-500 text-white rounded-full px-4 py-2 text-xs font-bold mt-3 transition">
              {banner.button} →
            </button>
          </div>
        </div>
      ))}
    </section>
  );
}

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState("All");

  return (
    <main className="min-h-screen bg-[#f8f9fb] text-[#151d2b]">
      <Header />

      <div className="max-w-[1500px] mx-auto px-4 md:px-6 py-5">
        <Hero onCategoryChange={setSelectedCategory} />

        <Services />

        <Promotions />

        <BestSellers
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
        />
      </div>

      <footer className="bg-[#151d2b] text-white text-center py-9 mt-10">
        <h2 className="text-2xl font-black">
          Mega<span className="text-orange-500">Mart</span>
        </h2>

        <p className="text-gray-400 text-sm mt-2">
          Your One-Stop Shopping Destination
        </p>

        <div className="flex justify-center flex-wrap gap-5 text-sm mt-5 text-gray-300">
          <a href="#">About Us</a>
          <a href="#">Contact</a>
          <a href="#">Privacy Policy</a>
          <a href="#">Terms & Conditions</a>
        </div>

        <p className="text-gray-500 text-xs mt-5">
          © 2026 MegaMart. All rights reserved.
        </p>
      </footer>
    </main>
  );
}
