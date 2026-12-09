import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ShieldCheck,
  MapPin,
  ShoppingBag,
} from "lucide-react";
import api, { apiError } from "../services/api";
import { formatPrice, formatStatus, imageSrc, useApiResource } from "../services/marketplace";
import type { Product } from "../services/marketplace";
import { useAuth } from "../services/auth-context";

function ProductDetails() {
  const { id } = useParams();
  const { data: product, loading, error } = useApiResource<Product>(`/products/${id}`, "Product not found or could not be loaded.");

  if (loading) {
    return (
      <section className="min-h-[60vh] flex items-center justify-center">
        <p className="text-slate-500">Loading product details...</p>
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="min-h-[60vh] flex flex-col items-center justify-center px-6 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Product Not Found</h1>

        <p className="text-slate-500 mt-2">
          {error || "The product you're looking for doesn't exist."}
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

  return <ProductView key={product.id} product={product} />;
}

function ProductView({ product }: { product: Product }) {
  const { user, loading: checkingSession } = useAuth();
  const navigate = useNavigate();
  const [ordering, setOrdering] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [selectedId, setSelectedId] = useState(product.images[0]?.id);
  const selectedImage = product.images.find((image) => image.id === selectedId) ?? product.images[0];
  const canManage = user?.role === "ADMIN" || (user?.role === "SELLER" && user.id === product.seller.id);
  const ownListing = user?.id === product.seller.id;

  async function buyNow() {
    setOrdering(true);
    setOrderError("");
    try {
      const { data } = await api.post<{ data: { id: string } }>("/orders", { productId: product.id });
      navigate(`/dashboard/orders/${data.data.id}`);
    } catch (error) {
      setOrderError(apiError(error, "Could not place your order. Please try again."));
    } finally {
      setOrdering(false);
    }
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
          <div>
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="aspect-square bg-slate-100">
                <img
                  src={
                    selectedImage ? imageSrc(selectedImage.imageUrl) :
                    "https://placehold.co/600x600?text=No+Image"
                  }
                  alt={product.title}
                  className="w-full h-full object-contain"
                />
              </div>
            </div>

            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-5 gap-3 mt-4">
                {product.images.map((image, index) => (
                  <button
                    key={image.id}
                    type="button"
                    onClick={() => setSelectedId(image.id)}
                    aria-label={`Show image ${index + 1}`}
                    aria-pressed={selectedImage?.id === image.id}
                    className={`aspect-square rounded-lg overflow-hidden border-2 ${
                      selectedImage?.id === image.id
                        ? "border-blue-600"
                        : "border-slate-200"
                    }`}
                  >
                    <img
                      src={imageSrc(image.imageUrl)}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="py-2">
            <div className="flex items-center gap-3 mb-5">
              <span className="text-sm font-semibold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full">
                {product.category.name}
              </span>

              <span className="text-sm text-slate-500">
                {formatStatus(product.condition)}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">
              {product.title}
            </h1>

            <p className="text-3xl font-bold text-blue-600 mt-5">
              {formatPrice(product.price)}
            </p>

            <div className="border-t border-b border-slate-200 py-6 my-7">
              <h2 className="text-lg font-semibold text-slate-900 mb-3">
                Product Description
              </h2>

              <p className="text-slate-500 leading-8">
                {product.description || "No description provided."}
              </p>
            </div>

            <div className="space-y-4 mb-8">
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <ShieldCheck size={20} className="text-blue-600" />
                Pre-owned product
              </div>

              <div className="flex items-center gap-3 text-sm text-slate-600">
                <MapPin size={20} className="text-blue-600" />
                Seller location: {product.location || "Not specified"}
              </div>

              <div className="flex items-center gap-3 text-sm text-slate-600">
                <ShoppingBag size={20} className="text-blue-600" />
                Sold by {product.seller.name}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              {product.status === "AVAILABLE" && canManage ? (
                <Link to={`/dashboard/listings/${product.id}/edit`} className="flex-1 inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 px-6 rounded-lg">Edit listing</Link>
              ) : product.status !== "AVAILABLE" ? <p className="rounded-lg bg-slate-100 px-6 py-3.5 font-semibold text-slate-600">Sold</p> :
              ownListing ? <p className="text-sm text-slate-600">This is your listing.</p> :
              checkingSession ? <p role="status" className="text-sm text-slate-600">Checking your session…</p> : user ? (
                <button type="button" disabled={ordering} onClick={buyNow} className="flex-1 inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 px-6 rounded-lg disabled:opacity-60">
                  {ordering ? "Placing order…" : "Buy Now"}
                </button>
              ) : (
              <Link
                to="/login"
                state={{ from: `/products/${product.id}` }}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 px-6 rounded-lg transition"
              >
                Buy Now
              </Link>
              )}
            </div>
            {orderError && <p role="alert" className="mt-4 text-sm text-red-600">{orderError}</p>}

            {!user && product.status === "AVAILABLE" && <p className="text-xs text-slate-400 mt-5">
              Sign in to continue with your purchase.
            </p>}
          </div>
        </div>
      </div>
    </section>
  );
}

export default ProductDetails;
