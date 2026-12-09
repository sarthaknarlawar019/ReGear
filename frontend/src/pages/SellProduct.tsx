import { useState } from "react";
import type { FormEvent, ChangeEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Upload, ImagePlus, X } from "lucide-react";

function SellProduct() {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    alert("Product listing will be connected to the backend later.");
  };

  return (
    <section className="bg-slate-50 min-h-screen py-12 lg:py-16">
      <div className="max-w-3xl mx-auto px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 mb-8 transition"
        >
          <ArrowLeft size={17} />
          Back to Home
        </Link>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm">
          <div className="mb-8">
            <p className="text-blue-600 text-sm font-semibold mb-2">
              SELL ON REGEAR
            </p>

            <h1 className="text-3xl font-bold text-slate-900">
              List Your Product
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
                  id="category"
                  required
                  defaultValue=""
                  className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm bg-white outline-none focus:border-blue-500"
                >
                  <option value="" disabled>
                    Select category
                  </option>
                  <option>Electronics</option>
                  <option>Fashion</option>
                  <option>Footwear</option>
                  <option>Accessories</option>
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
                  required
                  defaultValue=""
                  className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm bg-white outline-none focus:border-blue-500"
                >
                  <option value="" disabled>
                    Select condition
                  </option>
                  <option>Brand New</option>
                  <option>Like New</option>
                  <option>Good</option>
                  <option>Fair</option>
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
                type="number"
                min="1"
                placeholder="Enter your price"
                required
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
                rows={5}
                placeholder="Describe your product, its features and current condition..."
                required
                className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm outline-none resize-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Product Image
              </label>

              <label
                htmlFor="productImage"
                className="relative flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-8 cursor-pointer hover:border-blue-500 hover:bg-blue-50/30 transition"
              >
                {preview ? (
                  <div className="relative">
                    <img
                      src={preview}
                      alt="Product preview"
                      className="w-48 h-40 object-contain rounded-lg"
                    />

                    <button
                      type="button"
                      onClick={(event) => {
                        event.preventDefault();
                        setImage(null);
                        setPreview("");
                      }}
                      aria-label="Remove image"
                      className="absolute -top-2 -right-2 bg-white border border-slate-200 rounded-full p-1 text-slate-600 hover:text-red-500"
                    >
                      <X size={17} />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 mb-3">
                      <ImagePlus size={24} />
                    </div>

                    <p className="text-sm font-semibold text-slate-700">
                      Click to upload an image
                    </p>

                    <p className="text-xs text-slate-400 mt-2">
                      PNG, JPG or WEBP
                    </p>
                  </>
                )}

                <input
                  id="productImage"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 rounded-lg transition"
            >
              <Upload size={18} />
              Publish Product
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default SellProduct;
