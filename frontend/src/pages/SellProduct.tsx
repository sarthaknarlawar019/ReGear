import { useEffect, useRef, useState } from "react";
import type { FormEvent, ChangeEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Upload, ImagePlus, X } from "lucide-react";
import api, { apiError } from "../services/api";
import { conditions, imageSrc, useApiResource } from "../services/marketplace";
import type { Category, Product } from "../services/marketplace";

const MAX_IMAGES = 5;

function SellProduct() {
  const { id } = useParams();
  return id ? <EditListing key={id} id={id} /> : <ListingForm />;
}

function EditListing({ id }: { id: string }) {
  const { data, error, loading } = useApiResource<Product>(`/products/${id}/manage`, "Unable to load the listing.");
  if (loading || error || !data) {
    return <p role={error ? "alert" : "status"} className="py-16 text-center text-slate-600">{error || "Loading listing…"}</p>;
  }
  if (data.status === "SOLD") return <p className="py-16 text-center text-slate-600">Sold listings cannot be edited.</p>;
  return <ListingForm product={data} />;
}

function ListingForm({ product }: { product?: Product }) {
  const navigate = useNavigate();
  const { data: categories = [], loading, error: categoryError } = useApiResource<Category[]>("/categories", "Unable to load categories. Please refresh the page.");
  const [images, setImages] = useState<{ file: File; preview: string }[]>([]);
  const [retained, setRetained] = useState(product?.images ?? []);
  const previewUrls = useRef(new Set<string>());
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const urls = previewUrls.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";

    if (files.length === 0) return;

    if (retained.length + images.length + files.length > MAX_IMAGES) {
      setMessage(`You can upload a maximum of ${MAX_IMAGES} images.`);
      return;
    }

    const additions = files.map((file) => {
      const preview = URL.createObjectURL(file);
      previewUrls.current.add(preview);
      return { file, preview };
    });
    setImages((current) => [...current, ...additions]);
    setMessage("");
  };

  const removeImage = (preview: string) => {
    URL.revokeObjectURL(preview);
    previewUrls.current.delete(preview);
    setImages((current) => current.filter((image) => image.preview !== preview));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);

    if (product) {
      const removed = product.images.filter(({ id }) => !retained.some((image) => image.id === id));
      formData.append("removeImageIds", JSON.stringify(removed.map(({ id }) => id)));
    }

    images.forEach(({ file }) => {
      formData.append("images", file);
    });

    try {
      setSubmitting(true);

      const { data } = await api.request<{ data: Product }>({
        url: product ? `/products/${product.id}` : "/products",
        method: product ? "PUT" : "POST",
        data: formData,
      });
      navigate(`/products/${data.data.id}`, { replace: true });
    } catch (error: unknown) {
      setMessage(apiError(error, "Failed to save product. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="bg-slate-50 min-h-screen py-12 lg:py-16">
      <div className="max-w-3xl mx-auto px-6 lg:px-8">
        <Link
          to={product ? "/dashboard/listings" : "/"}
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 mb-8 transition"
        >
          <ArrowLeft size={17} />
          {product ? "Back to My Listings" : "Back to Home"}
        </Link>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm">
          <div className="mb-8">
            <p className="text-blue-600 text-sm font-semibold mb-2">
              SELL ON REGEAR
            </p>

            <h1 className="text-3xl font-bold text-slate-900">
              {product ? "Edit Listing" : "List Your Product"}
            </h1>

            <p className="text-slate-500 text-sm mt-3">
              Share the details of your product with potential buyers.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="productName"
                className="block text-sm font-semibold text-slate-700 mb-2"
              >
                Product Name
              </label>

              <input
                id="productName"
                name="title"
                defaultValue={product?.title}
                maxLength={120}
                type="text"
                placeholder="e.g. Wireless Headphones"
                required
                className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="category"
                  className="block text-sm font-semibold text-slate-700 mb-2"
                >
                  Category
                </label>

                <select
                  key={loading ? "loading" : "ready"}
                  id="category"
                  name="categoryId"
                  required
                  defaultValue={product?.category.id ?? ""}
                  disabled={loading}
                  className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm bg-white outline-none focus:border-blue-500"
                >
                  <option value="" disabled>
                    {loading ? "Loading categories..." : "Select category"}
                  </option>

                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="condition"
                  className="block text-sm font-semibold text-slate-700 mb-2"
                >
                  Product Condition
                </label>

                <select
                  id="condition"
                  name="condition"
                  required
                  defaultValue={product?.condition ?? ""}
                  className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm bg-white outline-none focus:border-blue-500"
                >
                  <option value="" disabled>
                    Select condition
                  </option>
                  {Object.entries(conditions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="price"
                className="block text-sm font-semibold text-slate-700 mb-2"
              >
                Selling Price (₹)
              </label>

              <input
                id="price"
                name="price"
                type="number"
                min="0.01"
                max="99999999.99"
                step="0.01"
                defaultValue={product?.price}
                placeholder="Enter your price"
                required
                className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="location"
                className="block text-sm font-semibold text-slate-700 mb-2"
              >
                Seller Location
              </label>

              <input
                id="location"
                name="location"
                defaultValue={product?.location ?? ""}
                maxLength={120}
                type="text"
                placeholder="e.g. Nanded, Maharashtra"
                className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="description"
                className="block text-sm font-semibold text-slate-700 mb-2"
              >
                Product Description
              </label>

              <textarea
                id="description"
                name="description"
                defaultValue={product?.description ?? ""}
                maxLength={4000}
                rows={5}
                placeholder="Describe your product, its features and current condition..."
                required
                className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm outline-none resize-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Product Images (Maximum 5)
              </label>

              <label
                htmlFor="productImages"
                className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-8 cursor-pointer hover:border-blue-500 hover:bg-blue-50/30 transition"
              >
                <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 mb-3">
                  <ImagePlus size={24} />
                </div>

                <p className="text-sm font-semibold text-slate-700">
                  Click to upload images
                </p>

                <p className="text-xs text-slate-400 mt-2">
                  PNG, JPG or WEBP · Up to 5 images
                </p>

                <input
                  id="productImages"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  disabled={submitting}
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>

              {(retained.length > 0 || images.length > 0) && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mt-4">
                  {[
                    ...retained.map(({ id, imageUrl }) => ({ key: id, src: imageSrc(imageUrl), remove: () => setRetained((current) => current.filter((image) => image.id !== id)) })),
                    ...images.map(({ preview }) => ({ key: preview, src: preview, remove: () => removeImage(preview) })),
                  ].map(({ key, src, remove }, index) => (
                    <div key={key} className="relative">
                      <img
                        src={src}
                        alt={`Product preview ${index + 1}`}
                        className="w-full h-28 object-cover rounded-lg border border-slate-200"
                      />

                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => { remove(); setMessage(""); }}
                        aria-label={`Remove image ${index + 1}`}
                        className="absolute -top-2 -right-2 bg-white border border-slate-200 rounded-full p-1 text-slate-600 hover:text-red-500"
                      >
                        <X size={17} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {(message || categoryError) && (
              <p role="alert" className="text-sm text-center text-red-600">{message || categoryError}</p>
            )}

            <button
              type="submit"
              disabled={submitting || loading || categories.length === 0}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-lg transition"
            >
              <Upload size={18} />
              {submitting ? "Saving…" : product ? "Save Changes" : "Publish Product"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default SellProduct;
