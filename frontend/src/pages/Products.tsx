import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";

const products = [
  {
    id: 1,
    name: "Wireless Headphones",
    category: "Electronics",
    condition: "Like New",
    price: 2499,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600",
  },
  {
    id: 2,
    name: "Classic Backpack",
    category: "Accessories",
    condition: "Good",
    price: 1299,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600",
  },
  {
    id: 3,
    name: "Running Sneakers",
    category: "Footwear",
    condition: "Like New",
    price: 1899,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
  },
  {
    id: 4,
    name: "Smart Watch",
    category: "Electronics",
    condition: "Good",
    price: 2999,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600",
  },
  {
    id: 5,
    name: "Casual T-Shirt",
    category: "Fashion",
    condition: "Like New",
    price: 499,
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600",
  },
  {
    id: 6,
    name: "Digital Camera",
    category: "Electronics",
    condition: "Good",
    price: 8999,
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600",
  },
  {
    id: 7,
    name: "Leather Watch",
    category: "Accessories",
    condition: "Like New",
    price: 1599,
    image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=600",
  },
  {
    id: 8,
    name: "Sports Shoes",
    category: "Footwear",
    condition: "Good",
    price: 1499,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
  },
];

const categories = ["All", "Electronics", "Fashion", "Footwear", "Accessories"];

function Products() {
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(
    searchParams.get("category") || "All",
  );
  const [sort, setSort] = useState("default");

  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || product.category === category;

      return matchesSearch && matchesCategory;
    });

    if (sort === "low-high") {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (sort === "high-low") {
      result = [...result].sort((a, b) => b.price - a.price);
    }

    return result;
  }, [search, category, sort]);

  return (
    <section className="bg-slate-50 min-h-screen py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="mb-10">
          <p className="text-blue-600 text-sm font-semibold mb-2">
            THE REGEAR MARKETPLACE
          </p>

          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">
            Explore Products
          </h1>

          <p className="text-slate-500 mt-3">
            Find something great at a price you'll love.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex items-center flex-1 border border-slate-200 rounded-lg px-4 py-3 focus-within:border-blue-500">
              <Search size={19} className="text-slate-400 shrink-0" />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products..."
                className="w-full ml-3 outline-none text-sm text-slate-700 bg-transparent"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <SlidersHorizontal size={19} className="text-slate-500" />

              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="flex-1 lg:w-48 border border-slate-200 rounded-lg px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 bg-white"
              >
                <option value="default">Sort: Recommended</option>
                <option value="low-high">Price: Low to High</option>
                <option value="high-low">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mt-5">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  category === item
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-600"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-slate-600">
            Showing{" "}
            <span className="font-semibold text-slate-900">
              {filteredProducts.length}
            </span>{" "}
            products
          </p>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <Link
                to={`/products/${product.id}`}
                key={product.id}
                className="group bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-lg transition"
              >
                <div className="h-56 bg-slate-100 overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                      {product.category}
                    </span>

                    <span className="text-xs text-slate-500">
                      {product.condition}
                    </span>
                  </div>

                  <h2 className="font-semibold text-slate-900 group-hover:text-blue-600 transition">
                    {product.name}
                  </h2>

                  <p className="text-xl font-bold text-slate-900 mt-3">
                    ₹{product.price.toLocaleString("en-IN")}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl py-16 px-6 text-center">
            <Search size={35} className="text-slate-300 mx-auto mb-4" />

            <h2 className="text-xl font-semibold text-slate-900">
              No products found
            </h2>

            <p className="text-slate-500 text-sm mt-2">
              Try changing your search or category filter.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("All");
                setSort("default");
              }}
              className="mt-5 text-blue-600 font-semibold text-sm hover:text-blue-700"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default Products;
