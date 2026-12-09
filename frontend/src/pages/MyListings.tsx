import { useState } from "react";
import { Link } from "react-router-dom";
import api, { apiError } from "../services/api";
import {
  formatPrice,
  formatStatus,
  imageSrc,
  useApiResource,
} from "../services/marketplace";
import type { Product } from "../services/marketplace";

export default function MyListings() {
  const { data, loading, error, reload } = useApiResource<Product[]>(
    "/products/mine",
    "Unable to load your listings.",
  );
  const [confirmation, setConfirmation] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  async function deleteListing() {
    if (!confirmation) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await api.delete(`/products/${confirmation.id}`);
      setConfirmation(null);
      reload();
    } catch (error) {
      setDeleteError(apiError(error, "Unable to delete this listing."));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="min-h-screen bg-slate-50 px-6 py-12">
      <div className="mx-auto max-w-5xl">
        <Link to="/dashboard" className="text-sm font-medium text-blue-600">
          Back to Dashboard
        </Link>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-bold text-slate-900">My Listings</h1>
          <Link
            to="/sell"
            className="rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            List a product
          </Link>
        </div>
        {confirmation && (
          <div
            className="mt-6 rounded-xl border border-slate-200 bg-white p-5"
            role="group"
            aria-label="Confirm listing deletion"
          >
            <p className="font-medium">Delete {confirmation.title}?</p>
            {deleteError && (
              <p className="mt-2 text-sm text-red-600" role="alert">
                {deleteError}
              </p>
            )}
            <div className="mt-3 flex gap-5">
              <button
                type="button"
                disabled={deleting}
                onClick={deleteListing}
                className="text-sm font-semibold text-red-600 disabled:opacity-60"
              >
                {deleting ? "Deleting…" : "Delete listing"}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmation(null)}
                className="text-sm font-semibold text-slate-600"
              >
                Keep listing
              </button>
            </div>
          </div>
        )}
        {loading && (
          <p role="status" className="mt-8 text-slate-600">
            Loading listings…
          </p>
        )}
        {error && (
          <p role="alert" className="mt-8 text-red-600">
            {error}{" "}
            <button type="button" className="underline" onClick={reload}>
              Try again
            </button>
          </p>
        )}
        {data?.length === 0 && (
          <p className="mt-8 text-slate-600">
            You haven’t listed any products yet.
          </p>
        )}
        <ul className="mt-6 space-y-4">
          {data?.map((listing) => (
            <li
              key={listing.id}
              className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
            >
              {listing.images[0] && (
                <img
                  src={imageSrc(listing.images[0].imageUrl)}
                  alt=""
                  className="size-16 rounded-lg object-cover"
                />
              )}
              <div className="min-w-32 flex-1">
                <Link
                  to={`/products/${listing.id}`}
                  className="font-semibold text-slate-900 hover:text-blue-600"
                >
                  {listing.title}
                </Link>
                <p className="mt-1 text-sm text-slate-600">
                  {formatPrice(listing.price)} · {formatStatus(listing.status)}
                </p>
              </div>
              {listing.status === "AVAILABLE" && (
                <div className="flex gap-4 text-sm font-semibold">
                  <Link
                    to={`/dashboard/listings/${listing.id}/edit`}
                    className="text-blue-600"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => {
                      setConfirmation(listing);
                      setDeleteError("");
                    }}
                    className="text-red-600"
                  >
                    Delete
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
