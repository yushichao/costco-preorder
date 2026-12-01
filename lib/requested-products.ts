import type { RequestedProduct } from "@/lib/types";

export const MAX_REQUESTED_PRODUCTS = 10;

export function parseRequestedProducts(value: unknown): RequestedProduct[] | null {
  if (!Array.isArray(value) || value.length > MAX_REQUESTED_PRODUCTS) return null;

  const products: RequestedProduct[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object") return null;
    const { name, quantity, details = "" } = entry as Record<string, unknown>;
    if (
      typeof name !== "string" || !name.trim() || name.trim().length > 100 ||
      typeof quantity !== "number" || !Number.isInteger(quantity) ||
      quantity < 1 || quantity > 99 ||
      typeof details !== "string" || details.trim().length > 1000
    ) return null;
    products.push({ name: name.trim(), quantity, details: details.trim() });
  }
  return products;
}
