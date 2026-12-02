"use client";

import { useState, type FormEvent } from "react";
import type { Order, OrderPurchase, Product, PurchaseInput } from "@/lib/types";
import { formatPrice } from "@/lib/utils/format";

export function OrderPurchaseEditor({order, products, onSave}: {
  order: Order;
  products: Product[];
  onSave: (update: {purchase: OrderPurchase; paidAt: string | null; stocks: Record<string, number>}) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [lines, setLines] = useState<PurchaseInput[]>([]);
  const [productId, setProductId] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const locked = Boolean(order.paidAt) || order.status === "completed" || order.status === "cancelled";

  function start() {
    const original = order.items.map((item, index): PurchaseInput => ({
      source: "original", ref: String(index), quantity: item.quantity, unitPrice: item.unitPrice,
    }));
    const saved = order.purchase?.lines ?? original;
    const pending = order.requestedProducts.flatMap((_, index): PurchaseInput[] =>
      saved.some((line) => line.source === "requested" && line.ref === String(index)) ? [] :
        [{source: "requested", ref: String(index), quantity: 0, unitPrice: 0}]);
    setLines([...saved, ...pending]);
    setError("");
    setEditing(true);
  }

  function updateLine(index: number, changes: Partial<PurchaseInput>) {
    setLines((current) => current.map((line, i) => i === index ? {...line, ...changes} : line));
  }

  function addCatalog() {
    const product = products.find((item) => item.id === productId);
    if (!product) return;
    const index = lines.findIndex((item) => item.source === "catalog" && item.ref === productId);
    if (index >= 0) updateLine(index, {quantity: lines[index].quantity + 1});
    else setLines([...lines, {source: "catalog", ref: product.id, quantity: 1, unitPrice: product.price}]);
    setProductId("");
  }

  const total = lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const markPaid = submitter?.getAttribute("value") === "paid";
    if (markPaid && !window.confirm("确认已收到 " + formatPrice(total) + "？记录收款后订单商品将锁定。")) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/admin/orders/" + encodeURIComponent(order.id) + "/purchase", {
        method: "PATCH",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({revision: order.purchase?.revision ?? 0, lines, markPaid}),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "保存失败，请重试");
      onSave(result);
      setEditing(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "保存失败，请重试");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-label="采购明细" className="mt-4 space-y-3 rounded-xl border border-stone-200 p-4 text-sm">
      {order.purchase && <>
        <h3 className="font-semibold">采购确认明细</h3>
        <ul className="space-y-1">
          {order.purchase.lines.map((line, index) => (
            <li key={index} className="flex justify-between gap-3">
              <span>{line.name} {line.quantity ? "× " + line.quantity : line.source === "requested" && !line.missing ? "（未计入）" : "（缺货）"}</span>
              {line.quantity > 0 && <span>{formatPrice(line.quantity * line.unitPrice)}</span>}
            </li>
          ))}
        </ul>
        <p className="font-semibold">最终应付金额 {formatPrice(order.purchase.total)}</p>
      </>}
      {order.paidAt && <p className="text-emerald-800">已付款 · 商品已锁定</p>}
      {!locked && !editing && <button type="button" className="font-semibold text-emerald-800 print:hidden" onClick={start}>编辑订单商品</button>}
      {!locked && editing && (
        <form onSubmit={save} className="space-y-4 print:hidden">
          <fieldset disabled={saving} className="space-y-3">
            {lines.map((line, index) => {
              const name = line.source === "original" ? order.items[Number(line.ref)]?.productName :
                line.source === "requested" ? order.requestedProducts[Number(line.ref)]?.name :
                products.find((product) => product.id === line.ref)?.name ??
                  order.purchase?.lines.find((item) => item.source === line.source && item.ref === line.ref)?.name;
              return (
                <div key={index} className="grid gap-2 rounded-lg bg-stone-50 p-3 sm:grid-cols-2">
                  {line.source === "manual" ? <label className="sm:col-span-2">商品名
                    <input className="ml-2 rounded border p-1" required maxLength={200} value={line.ref}
                      onChange={(event) => updateLine(index, {ref: event.target.value})} onBlur={() => updateLine(index, {ref: line.ref.trim()})} />
                  </label> : <p className="font-medium sm:col-span-2">{name}{line.source === "requested" && "（顾客追加）"}</p>}
                  <label>实际数量
                    <input className="ml-2 w-24 rounded border p-1" type="number" required min={0} max={9999} value={line.quantity}
                      onChange={(event) => updateLine(index, {quantity: Number(event.target.value), missing: false})} />
                  </label>
                  <label>单价（日元）
                    <input className="ml-2 w-28 rounded border p-1" type="number" required min={0} max={10000000} value={line.unitPrice}
                      onChange={(event) => updateLine(index, {unitPrice: Number(event.target.value)})} />
                  </label>
                  {line.source === "original" || line.source === "requested" ?
                    <button type="button" className="text-left text-stone-600" onClick={() => updateLine(index, {quantity: 0, missing: true})}>{line.missing ? "已标记缺货" : "标记缺货（数量 0）"}</button> :
                    <button type="button" className="text-left text-stone-600" onClick={() => setLines(lines.filter((_, i) => i !== index))}>移除加购</button>}
                </div>
              );
            })}
            <div className="flex flex-wrap gap-3">
              <select aria-label="选择加购商品" className="max-w-full rounded border p-1" value={productId} onChange={(event) => setProductId(event.target.value)}>
                <option value="">选择已上架商品</option>
                {products.filter((product) => product.active).map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
              </select>
              <button type="button" disabled={!productId} className="text-emerald-800 disabled:opacity-40" onClick={addCatalog}>加购商品</button>
              <button type="button" className="text-emerald-800" onClick={() => setLines([...lines, {source: "manual", ref: "", quantity: 1, unitPrice: 0}])}>添加未上架商品</button>
            </div>
            <p className="font-semibold">最终应付金额 {formatPrice(total)}</p>
            {error && <p role="alert" className="text-red-700">{error}</p>}
            <div className="flex flex-wrap gap-3">
              <button type="submit" className="rounded bg-emerald-800 px-3 py-2 text-white">保存采购明细</button>
              <button type="submit" value="paid" className="rounded border px-3 py-2">保存并标记已付款</button>
              <button type="button" onClick={() => setEditing(false)}>取消编辑</button>
            </div>
          </fieldset>
        </form>
      )}
    </section>
  );
}
