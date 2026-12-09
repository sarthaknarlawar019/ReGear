import { useEffect, useState } from "react";
import api, { apiError } from "./api";

export type Category = { id: number; name: string; slug: string };
export type ProductImage = { id: string; imageUrl: string };
export type Product = {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  price: string | number;
  condition: string;
  status: "AVAILABLE" | "SOLD" | "INACTIVE";
  category: Category;
  seller: { id: string; name: string };
  images: ProductImage[];
};

export type Order = {
  id: string;
  buyerId: string;
  buyer: { name: string };
  totalAmount: string;
  status: "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  createdAt: string;
  items: {
    id: string;
    price: string;
    quantity: number;
    product: Omit<Product, "seller"> & { sellerId: string };
  }[];
};

export const conditions = { NEW: "Brand New", LIKE_NEW: "Like New", GOOD: "Good", FAIR: "Fair" };

export function formatStatus(value: string) {
  return value.toLowerCase().replaceAll("_", " ").replace(/^./, (first) => first.toUpperCase());
}

export function formatPrice(value: string | number) {
  return Number(value).toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2, minimumFractionDigits: 0 });
}

export function imageSrc(url: string) {
  if (!url.startsWith("/uploads/")) return url;
  const base = new URL(api.defaults.baseURL || "/api", window.location.origin);
  return new URL(url, base).href;
}

type LoadState<T> = { key: string; data?: T; error?: string };

export function useApiResource<T>(endpoint: string, fallback: string) {
  const result = useApiResponse<{ data: T }>(endpoint, fallback);
  return { ...result, data: result.data?.data };
}

export function useOrders(scope?: "sales" | "all") {
  const result = useApiResource<Order[]>(scope ? `/orders?scope=${scope}` : "/orders", "Unable to load orders.");
  if (result.loading || result.error || Array.isArray(result.data)) return result;
  return { ...result, data: undefined, error: "The server returned an invalid order response." };
}

export function useApiResponse<T>(endpoint: string, fallback: string, debounceMs = 0) {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<LoadState<T>>();
  const key = `${endpoint}:${revision}`;

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      api.get<T>(endpoint, { signal: controller.signal })
        .then(({ data }) => setResult({ key, data }))
        .catch((error: unknown) => {
          if (!controller.signal.aborted) setResult({ key, error: apiError(error, fallback) });
        });
    }, debounceMs);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [debounceMs, endpoint, fallback, key]);

  const current = result?.key === key ? result : undefined;
  return { data: current?.data, error: current?.error, loading: !current, reload: () => setRevision((value) => value + 1) };
}
