import { useState } from "react";
import { ArrowRight, Package, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { formatPrice, formatStatus, imageSrc } from "../services/marketplace";
import type { Order, useOrders } from "../services/marketplace";

const statusStyles = {
  PENDING: "bg-amber-50 text-amber-800",
  CONFIRMED: "bg-blue-50 text-blue-800",
  SHIPPED: "bg-indigo-50 text-indigo-800",
  DELIVERED: "bg-emerald-50 text-emerald-800",
  CANCELLED: "bg-slate-100 text-slate-700",
} satisfies Record<Order["status"], string>;

const orderDate = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

function Thumbnail({ url }: { url?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-lg bg-slate-100 text-slate-400 sm:size-14">
      {url && !failed ? (
        <img src={imageSrc(url)} alt="" loading="lazy" className="size-full object-cover" onError={() => setFailed(true)} />
      ) : <Package size={20} aria-hidden="true" />}
    </div>
  );
}

type Props = ReturnType<typeof useOrders> & { limit?: number; emptyMessage: string };

export default function OrderList({ data, loading, error, reload, limit, emptyMessage }: Props) {
  if (loading) return <p role="status" className="px-6 py-10 text-center text-sm text-slate-600">Loading orders…</p>;
  if (error) {
    return <div className="px-6 py-8 text-center text-sm">
      <p role="alert" className="text-red-700">{error}</p>
      <button type="button" onClick={reload} className="mt-3 font-semibold text-blue-700 hover:underline">Try again</button>
    </div>;
  }
  if (!data?.length) {
    return <div className="grid justify-items-center gap-2 px-6 py-10 text-center">
      <span className="mb-1 grid size-11 place-items-center rounded-xl bg-blue-50 text-blue-700"><ShoppingBag size={21} aria-hidden="true" /></span>
      <p className="font-semibold text-slate-900">No orders yet</p>
      <p className="text-sm text-slate-600">{emptyMessage}</p>
    </div>;
  }

  return <ul className="divide-y divide-slate-100">
    {data.slice(0, limit ?? data.length).map((order) => {
      const image = order.items.find(({ product }) => product.images.length)?.product.images[0];
      return <li key={order.id}>
        <Link to={`/dashboard/orders/${order.id}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-4 transition hover:bg-blue-50/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:px-6">
          <div className="col-span-2 flex min-w-0 items-center gap-3 sm:col-span-1">
            <Thumbnail key={image?.imageUrl} url={image?.imageUrl} />
            <div className="min-w-0">
              <p className="line-clamp-2 break-words text-sm font-semibold text-slate-900">{order.items.map(({ product }) => product.title).join(", ") || "Order"}</p>
              <time className="text-xs text-slate-600" dateTime={order.createdAt}>{orderDate.format(new Date(order.createdAt))}</time>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pl-15 sm:justify-end sm:pl-0">
            <span className="text-sm font-semibold whitespace-nowrap text-slate-900">{formatPrice(order.totalAmount)}</span>
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[order.status]}`}>{formatStatus(order.status)}</span>
          </div>
          <ArrowRight size={17} aria-hidden="true" className="text-slate-400" />
        </Link>
      </li>;
    })}
  </ul>;
}
