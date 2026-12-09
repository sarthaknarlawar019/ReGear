import { useState } from "react";
import type { ReactNode } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import api, { apiError } from "../services/api";
import { useAuth } from "../services/auth-context";
import { formatPrice, formatStatus, imageSrc, useApiResource, useOrders } from "../services/marketplace";
import type { Order } from "../services/marketplace";
import OrderList from "../components/OrderList";

const fulfillment = { PENDING: "CONFIRMED", CONFIRMED: "SHIPPED", SHIPPED: "DELIVERED" } as const;

function OrderPage({ title, back, children }: { title: string; back: string; children: ReactNode }) {
  return <section className="min-h-screen bg-slate-50 px-6 py-12">
    <div className="mx-auto max-w-5xl">
      <Link to={back} className="text-sm font-medium text-blue-600">{back === "/dashboard" ? "Back to Dashboard" : "Back to My Orders"}</Link>
      <h1 className="mt-5 text-3xl font-bold text-slate-900">{title}</h1>
      {children}
    </div>
  </section>;
}

export function MyOrders() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const extraScope = user?.role === "SELLER" ? "sales" : user?.role === "ADMIN" ? "all" : null;
  const scope = extraScope && params.get("scope") === extraScope ? extraScope : "";
  const orders = useOrders(scope || undefined);

  return <OrderPage title="My Orders" back="/dashboard">
    {extraScope && <div className="mt-5 flex gap-3 text-sm font-semibold">
      <button type="button" aria-pressed={!scope} onClick={() => setParams({})} className="rounded-lg border px-3 py-2 aria-pressed:bg-blue-600 aria-pressed:text-white">Purchases</button>
      <button type="button" aria-pressed={!!scope} onClick={() => setParams({ scope: extraScope })} className="rounded-lg border px-3 py-2 aria-pressed:bg-blue-600 aria-pressed:text-white">{extraScope === "sales" ? "Sales" : "All Orders"}</button>
    </div>}
    <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
      <OrderList {...orders} emptyMessage={scope === "sales" ? "Orders for your listings will appear here." : scope === "all" ? "Marketplace orders will appear here." : "Your purchases will appear here."} />
    </div>
  </OrderPage>;
}

export function OrderDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data: order, loading, error, reload } = useApiResource<Order>(`/orders/${id}`, "Unable to load this order.");
  const [pending, setPending] = useState(false);
  const [actionError, setActionError] = useState("");
  const canFulfill = user?.role === "ADMIN" || (user?.role === "SELLER" && !!order?.items.length && order.items.every(({ product }) => product.sellerId === user.id));
  const canCancel = order?.status === "PENDING" && (user?.id === order.buyerId || user?.role === "ADMIN");
  const next = canFulfill && order && Object.hasOwn(fulfillment, order.status)
    ? fulfillment[order.status as keyof typeof fulfillment] : undefined;

  async function changeStatus(target?: string) {
    setPending(true);
    setActionError("");
    try {
      await api.put(`/orders/${id}/${target ? "status" : "cancel"}`, target ? { status: target } : undefined);
      reload();
    } catch (error) {
      setActionError(apiError(error, "Could not update the order."));
    } finally {
      setPending(false);
    }
  }

  return <OrderPage title="Order Details" back="/dashboard/orders">
    {loading && <p role="status" className="mt-8 text-slate-600">Loading order…</p>}
    {error && <p role="alert" className="mt-8 text-red-600">{error} <button type="button" onClick={reload} className="underline">Try again</button></p>}
    {order && <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5 sm:p-8">
      <p className="break-all text-sm text-slate-500">Order #{order.id}</p>
      <p className="mt-2 font-semibold text-slate-900">{formatStatus(order.status)} · {new Date(order.createdAt).toLocaleDateString("en-IN")}</p>
      {canFulfill && <p className="mt-1 text-sm text-slate-600">Buyer: {order.buyer.name}</p>}
      <ul className="my-6 divide-y divide-slate-200 border-y border-slate-200">
        {order.items.map((item) => <li key={item.id} className="flex flex-wrap items-center gap-4 py-4">
          {item.product.images[0] && <img src={imageSrc(item.product.images[0].imageUrl)} alt="" className="size-16 rounded-lg object-cover" />}
          <div className="min-w-32 flex-1">
            {item.product.status === "INACTIVE" ? <p className="font-medium">{item.product.title}</p> : <Link to={`/products/${item.product.id}`} className="font-medium text-blue-600">{item.product.title}</Link>}
            <p className="mt-1 text-sm text-slate-500">Quantity {item.quantity}</p>
          </div>
          <p className="font-semibold">{formatPrice(item.price)}</p>
        </li>)}
      </ul>
      <p className="text-xl font-bold text-slate-900">Total {formatPrice(order.totalAmount)}</p>
      {actionError && <p role="alert" className="mt-4 text-sm text-red-600">{actionError}</p>}
      {(canCancel || next) && <div className="mt-5 flex flex-wrap gap-4">
        {canCancel && <button type="button" disabled={pending} onClick={() => changeStatus()} className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 disabled:opacity-60">Cancel order</button>}
        {next && <button type="button" disabled={pending} onClick={() => changeStatus(next)} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{next === "CONFIRMED" ? "Confirm order" : `Mark ${next.toLowerCase()}`}</button>}
      </div>}
      {pending && <p role="status" className="mt-4 text-sm text-slate-500">Updating order…</p>}
    </div>}
  </OrderPage>;
}
