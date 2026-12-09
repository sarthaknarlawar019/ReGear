import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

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
];

function FeaturedProducts() {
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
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

                <h3 className="text-base font-semibold text-slate-900 group-hover:text-blue-600 transition">
                  {product.name}
                </h3>

                <p className="text-xl font-bold text-slate-900 mt-3">
                  ₹{product.price.toLocaleString("en-IN")}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default FeaturedProducts;
