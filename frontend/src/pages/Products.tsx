import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { conditions, useApiResource, useApiResponse } from "../services/marketplace";
import type { Category, Product } from "../services/marketplace";
import ProductCard from "../components/ProductCard";

type ProductPage = { data: Product[]; page: number; total: number; totalPages: number };
const filterClass = "block w-full mt-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-normal";

function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") ?? "";
  const category = searchParams.get("category") ?? "";
  const sort = searchParams.get("sort") ?? "newest";
  const { data: categories = [], error: categoryError } = useApiResource<Category[]>("/categories", "Unable to load categories.");
  const { data, loading, error, reload } = useApiResponse<ProductPage>(`/products?${searchParams}`, "Unable to load products. Please try again.", 200);
  const products = data?.data ?? [];

  function updateFilter(name: string, value: string, replace = false) {
    const next = new URLSearchParams(searchParams);
    if (name !== "page") next.delete("page");
    if (value) next.set(name, value);
    else next.delete(name);
    setSearchParams(next, { replace, preventScrollReset: true });
  }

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
                onChange={(event) => updateFilter("search", event.target.value, true)}
                aria-label="Search products"
                maxLength={120}
                placeholder="Search products..."
                className="w-full ml-3 outline-none text-sm text-slate-700 bg-transparent"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => updateFilter("search", "")}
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
                onChange={(event) => updateFilter("sort", event.target.value)}
                aria-label="Sort products"
                className="flex-1 lg:w-48 border border-slate-200 rounded-lg px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 bg-white"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="low-high">Price: Low to High</option>
                <option value="high-low">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mt-5">
            <button
              type="button"
              onClick={() => updateFilter("category", "")}
              aria-pressed={!category}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                !category
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-600"
              }`}
            >
              All
            </button>

            {categories.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => updateFilter("category", item.slug)}
                aria-pressed={category === item.slug}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  category === item.slug
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-600"
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>
          {categoryError && <p role="alert" className="mt-4 text-sm text-red-600">{categoryError}</p>}
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <label className="text-sm font-medium text-slate-700">Condition
              <select className={filterClass} value={searchParams.get("condition") ?? ""} onChange={(event) => updateFilter("condition", event.target.value)}>
                <option value="">Any condition</option>
                {Object.entries(conditions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label className="text-sm font-medium text-slate-700">Minimum price (₹)
              <input className={filterClass} type="number" min="0" max="99999999.99" step="0.01" value={searchParams.get("minPrice") ?? ""} onChange={(event) => updateFilter("minPrice", event.target.value, true)} />
            </label>
            <label className="text-sm font-medium text-slate-700">Maximum price (₹)
              <input className={filterClass} type="number" min="0" max="99999999.99" step="0.01" value={searchParams.get("maxPrice") ?? ""} onChange={(event) => updateFilter("maxPrice", event.target.value, true)} />
            </label>
          </div>
        </div>

        {data && <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-slate-600">
            Showing {products.length} of{" "}
            <span className="font-semibold text-slate-900">
              {data.total}
            </span>{" "}
            products
          </p>
        </div>}

        {loading ? (
          <div role="status" className="text-center py-16 text-slate-500">
            Loading products...
          </div>
        ) : error ? (
          <div className="bg-white border border-slate-200 rounded-xl py-16 px-6 text-center">
            <p role="alert" className="text-red-600">{error}</p>
            <button type="button" onClick={reload} className="mt-3 text-sm font-semibold text-blue-600">Try again</button>
            <button type="button" onClick={() => setSearchParams({})} className="ml-4 text-sm font-semibold text-slate-600">Clear filters</button>
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl py-16 px-6 text-center">
            <Search size={35} className="text-slate-300 mx-auto mb-4" />

            <h2 className="text-xl font-semibold text-slate-900">
              No products found
            </h2>

            <p className="text-slate-500 text-sm mt-2">
              Try changing your search or filters.
            </p>

            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="mt-5 text-blue-600 font-semibold text-sm hover:text-blue-700"
            >
              Clear all filters
            </button>
          </div>
        )}
        {data && (data.page > 1 || data.totalPages > 1) && (
          <nav aria-label="Product pages" className="mt-8 flex flex-wrap items-center justify-center gap-4 text-sm">
            <button type="button" disabled={data.page <= 1} onClick={() => updateFilter("page", String(Math.min(data.page - 1, Math.max(data.totalPages, 1))))} className="rounded-lg border px-4 py-2 text-blue-600 disabled:opacity-40">Previous</button>
            <span>Page {data.page} of {Math.max(data.totalPages, 1)}</span>
            <button type="button" disabled={data.page >= data.totalPages} onClick={() => updateFilter("page", String(data.page + 1))} className="rounded-lg border px-4 py-2 text-blue-600 disabled:opacity-40">Next</button>
          </nav>
        )}
      </div>
    </section>
  );
}

export default Products;
