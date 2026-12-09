import { Link } from "react-router-dom";
import { formatPrice, formatStatus, imageSrc } from "../services/marketplace";
import type { Product } from "../services/marketplace";

export default function ProductCard({ product }: { product: Product }) {
  const image = product.images[0];
  return <Link to={`/products/${product.id}`} className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:shadow-lg">
    <div className="h-56 overflow-hidden bg-slate-100">
      {image ? <img src={imageSrc(image.imageUrl)} alt={product.title} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" /> :
        <div className="flex h-full items-center justify-center text-sm text-slate-500">No image</div>}
    </div>
    <div className="p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-600">{product.category.name}</span>
        <span className="text-xs text-slate-500">{formatStatus(product.condition)}</span>
      </div>
      <h3 className="font-semibold text-slate-900 transition group-hover:text-blue-600">{product.title}</h3>
      <p className="mt-3 text-xl font-bold text-slate-900">{formatPrice(product.price)}</p>
    </div>
  </Link>;
}
