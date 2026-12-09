import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import ProductCard from "./ProductCard";
import { useApiResource } from "../services/marketplace";
import type { Product } from "../services/marketplace";

function FeaturedProducts() {
  const { data: products, loading, error } = useApiResource<Product[]>("/products?limit=4", "Unable to load featured products.");
  return (
    <section className="bg-slate-50 py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mb-10">
          <div>
            <p className="text-blue-600 text-sm font-semibold mb-2">
              HANDPICKED FOR YOU
            </p>

            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
              Explore Popular Picks
            </h2>

            <p className="text-slate-500 mt-3">
              Discover quality pre-owned products worth another life.
            </p>
          </div>

          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-blue-600 font-semibold hover:text-blue-700 transition"
          >
            View All Products
            <ArrowRight size={18} />
          </Link>
        </div>

        {loading && <p role="status" className="text-slate-600">Loading products…</p>}
        {error && <p role="alert" className="text-red-600">{error}</p>}
        {products?.length === 0 && <p className="text-slate-600">No products have been listed yet.</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products?.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </div>
    </section>
  );
}

export default FeaturedProducts;
