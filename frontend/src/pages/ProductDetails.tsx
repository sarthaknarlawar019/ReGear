import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ShieldCheck,
  MapPin,
  ShoppingBag,
  Heart,
} from "lucide-react";

const products = [
  {
    id: 1,
    name: "Wireless Headphones",
    category: "Electronics",
    condition: "Like New",
    price: 2499,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900",
    description:
      "Experience immersive sound with these wireless headphones. A great choice for music lovers looking for quality at an affordable price.",
  },
  {
    id: 2,
    name: "Classic Backpack",
    category: "Accessories",
    condition: "Good",
    price: 1299,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900",
    description:
      "A practical everyday backpack with a spacious interior and a comfortable design. Ideal for college, travel and daily use.",
  },
  {
    id: 3,
    name: "Running Sneakers",
    category: "Footwear",
    condition: "Like New",
    price: 1899,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900",
    description:
      "Comfortable and stylish running sneakers suitable for everyday activities and casual outings.",
  },
  {
    id: 4,
    name: "Smart Watch",
    category: "Electronics",
    condition: "Good",
    price: 2999,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900",
    description:
      "A stylish smartwatch for keeping track of your daily activity while complementing your everyday look.",
  },
  {
    id: 5,
    name: "Casual T-Shirt",
    category: "Fashion",
    condition: "Like New",
    price: 499,
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=900",
    description:
      "A comfortable casual T-shirt with a simple design, perfect for everyday wear.",
  },
  {
    id: 6,
    name: "Digital Camera",
    category: "Electronics",
    condition: "Good",
    price: 8999,
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=900",
    description:
      "Capture memorable moments with this digital camera. A useful option for photography enthusiasts.",
  },
  {
    id: 7,
    name: "Leather Watch",
    category: "Accessories",
    condition: "Like New",
    price: 1599,
    image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=900",
    description:
      "A classic timepiece with a leather strap and a timeless design.",
  },
  {
    id: 8,
    name: "Sports Shoes",
    category: "Footwear",
    condition: "Good",
    price: 1499,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900",
    description:
      "Versatile sports shoes designed for comfort during everyday activities.",
  },
];

function ProductDetails() {
  const { id } = useParams();

  const product = products.find((item) => item.id === Number(id));

  if (!product) {
    return (
      <section className="min-h-[60vh] flex flex-col items-center justify-center px-6 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Product Not Found</h1>

        <p className="text-slate-500 mt-2">
          The product you're looking for doesn't exist.
        </p>

        <Link
          to="/products"
          className="mt-6 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg font-semibold transition"
        >
          Browse Products
        </Link>
      </section>
    );
  }

  return (
    <section className="bg-slate-50 min-h-screen py-10 lg:py-16">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600 transition mb-8"
        >
          <ArrowLeft size={17} />
          Back to Products
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="aspect-square bg-slate-100">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          <div className="py-2">
            <div className="flex items-center gap-3 mb-5">
              <span className="text-sm font-semibold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full">
                {product.category}
              </span>

              <span className="text-sm text-slate-500">
                {product.condition}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">
              {product.name}
            </h1>

            <p className="text-3xl font-bold text-blue-600 mt-5">
              ₹{product.price.toLocaleString("en-IN")}
            </p>

            <div className="border-t border-b border-slate-200 py-6 my-7">
              <h2 className="text-lg font-semibold text-slate-900 mb-3">
                Product Description
              </h2>

              <p className="text-slate-500 leading-8">{product.description}</p>
            </div>

            <div className="space-y-4 mb-8">
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <ShieldCheck size={20} className="text-blue-600" />
                Pre-owned product
              </div>

              <div className="flex items-center gap-3 text-sm text-slate-600">
                <MapPin size={20} className="text-blue-600" />
                Seller location: India
              </div>

              <div className="flex items-center gap-3 text-sm text-slate-600">
                <ShoppingBag size={20} className="text-blue-600" />
                Available on ReGear
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/login"
                className="flex-1 inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 px-6 rounded-lg transition"
              >
                Buy Now
              </Link>

              <button
                type="button"
                aria-label="Add to wishlist"
                onClick={() => alert("Wishlist will be available soon!")}
                className="inline-flex items-center justify-center gap-2 border border-slate-300 hover:border-blue-600 hover:text-blue-600 text-slate-700 font-semibold py-3.5 px-6 rounded-lg transition"
              >
                <Heart size={19} />
                Save
              </button>
            </div>

            <p className="text-xs text-slate-400 mt-5">
              Sign in to continue with your purchase.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ProductDetails;
