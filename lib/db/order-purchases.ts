import "server-only";
import { getSql } from "@/lib/db/client";
import type { OrderPurchase, OrderStatus, PurchaseInput, PurchaseLine, RequestedProduct } from "@/lib/types";

export class PurchaseError extends Error {}

export async function saveOrderPurchase(
  id: string,
  revision: number,
  lines: PurchaseInput[],
  markPaid: boolean,
) {
  return getSql().begin(async (tx) => {
    const [order] = await tx<{
      status: OrderStatus;
      paid_at: Date | null;
      purchase: OrderPurchase | null;
      requested_products: RequestedProduct[];
    }[]>`
      select status, paid_at, purchase, requested_products
      from public.orders where id = ${id} for update
    `;
    if (!order) return null;
    if (order.paid_at || order.status === "completed" || order.status === "cancelled") {
      throw new PurchaseError("该订单已锁定");
    }
    if ((order.purchase?.revision ?? 0) !== revision) {
      throw new PurchaseError("订单已被更新，请刷新页面后重试");
    }

    const originals = await tx<{product_id: string | null; product_name: string; quantity: number}[]>`
      select product_id, product_name, quantity
      from public.order_items where order_id = ${id} order by id
    `;
    const ids = [...new Set([
      ...originals.flatMap((item) => item.product_id ? [item.product_id] : []),
      ...(order.purchase?.lines.flatMap((item) => item.productId ? [item.productId] : []) ?? []),
      ...lines.filter((item) => item.source === "catalog").map((item) => item.ref),
    ])];
    const products = ids.length ? await tx<{id: string; name: string; stock: number; active: boolean}[]>`
      select id, name, stock, active from public.products
      where id = any(${ids}) order by id for update
    ` : [];
    const productById = new Map(products.map((product) => [product.id, product]));
    const seen = new Set<string>();
    const resolved: PurchaseLine[] = lines.map((line) => {
      const key = line.source + ":" + line.ref;
      if (line.source !== "manual" && seen.has(key)) throw new PurchaseError("商品重复");
      seen.add(key);
      if (line.source === "original") {
        const original = originals[Number(line.ref)];
        if (original && String(Number(line.ref)) === line.ref) {
          return {...line, productId: original.product_id, name: original.product_name};
        }
      } else if (line.source === "requested") {
        const requested = order.requested_products[Number(line.ref)];
        if (requested && String(Number(line.ref)) === line.ref) {
          return {...line, productId: null, name: requested.name};
        }
      } else if (line.source === "catalog") {
        const product = productById.get(line.ref);
        const previous = order.purchase?.lines.find((item) => item.source === "catalog" && item.ref === line.ref);
        if (product?.active || (previous && line.quantity <= previous.quantity)) {
          return {...line, productId: product?.id ?? null, name: product?.name ?? previous!.name};
        }
      } else {
        return {...line, productId: null, name: line.ref};
      }
      throw new PurchaseError("商品无效或已下架");
    });
    if (originals.some((_, index) => !seen.has("original:" + index))) {
      throw new PurchaseError("请保留原订单商品，缺货时将数量设为 0");
    }

    const delta = new Map<string, number>();
    const add = (productId: string | null, quantity: number) => {
      if (productId) delta.set(productId, (delta.get(productId) ?? 0) + quantity);
    };
    if (order.purchase) {
      for (const line of order.purchase.lines) add(line.productId, line.quantity);
    } else {
      for (const line of originals) add(line.product_id, line.quantity);
    }
    for (const line of resolved) add(line.productId, -line.quantity);
    for (const product of products) {
      const change = delta.get(product.id) ?? 0;
      if (product.stock + change < 0) throw new PurchaseError(product.name + " 的可接单量不足");
      if (change) await tx`update public.products set stock = stock + ${change} where id = ${product.id}`;
    }

    const purchase = {
      revision: revision + 1,
      lines: resolved,
      total: resolved.reduce((total, line) => total + line.quantity * line.unitPrice, 0),
    };
    const [saved] = await tx<{paid_at: Date | null}[]>`
      update public.orders
      set purchase = ${tx.json({...purchase, lines: purchase.lines.map((line) => ({...line}))})}, paid_at = case when ${markPaid} then now() else null end
      where id = ${id} returning paid_at
    `;
    return {purchase, stocks: Object.fromEntries(products.map((product) => [product.id, product.stock + (delta.get(product.id) ?? 0)])), paidAt: saved.paid_at?.toISOString() ?? null};
  });
}
