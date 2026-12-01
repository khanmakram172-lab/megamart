export default function SearchBar() {
  return (
    <form
      action="/search"
      method="GET"
      className="flex flex-1 max-w-2xl border-2 border-gray-200 rounded-full overflow-hidden h-12"
    >
      <input
        type="search"
        name="q"
        placeholder="Search for products..."
        required
        className="flex-1 px-5 outline-none min-w-0 text-sm"
      />

      <select
        name="category"
        className="hidden sm:block bg-white px-3 outline-none text-sm border-l"
      >
        <option value="all">All Categories</option>
        <option value="electronics">Electronics</option>
        <option value="fashion">Fashion</option>
        <option value="furniture">Furniture</option>
      </select>

      <button
        type="submit"
        aria-label="Search products"
        className="bg-orange-500 text-white px-7 text-xl hover:bg-orange-600 transition"
      >
        ⌕
      </button>
    </form>
  );
}