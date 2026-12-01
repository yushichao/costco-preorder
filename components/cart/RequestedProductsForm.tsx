"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useCart } from "@/context/CartContext";
import { MAX_REQUESTED_PRODUCTS, parseRequestedProducts } from "@/lib/requested-products";

export function RequestedProductsForm() {
  const { requestedProducts, addRequestedProduct, removeRequestedProduct } = useCart();
  const [editing, setEditing] = useState(false);
  const canAddMore = requestedProducts.length < MAX_REQUESTED_PRODUCTS;

  function addProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const [product] = parseRequestedProducts([{
      name: data.get("name"),
      quantity: Number(data.get("quantity")),
      details: data.get("details"),
    }]) ?? [];
    if (!product || !canAddMore) return;
    addRequestedProduct(product);
    form.reset();
    setEditing(false);
  }

  return (
    <Card className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">追加未上架商品</h2>
        <p className="mt-1 text-sm text-stone-600">待确认价格与库存，暂不计入合计。</p>
      </div>
      {requestedProducts.length > 0 && (
        <ul className="divide-y divide-stone-200">
          {requestedProducts.map((item, index) => (
            <li key={index} className="flex items-start justify-between gap-4 py-3 text-sm">
              <div className="min-w-0">
                <p className="break-words font-medium">{item.name} × {item.quantity}</p>
                {item.details && <p className="mt-1 break-words text-stone-600">{item.details}</p>}
              </div>
              <button type="button" onClick={() => removeRequestedProduct(index)}
                className="shrink-0 rounded px-2 py-1 font-medium text-stone-600 hover:bg-stone-100"
                aria-label={`移除 ${item.name}`}>
                移除
              </button>
            </li>
          ))}
        </ul>
      )}
      {editing ? (
        <form onSubmit={addProduct} className="space-y-3 border-t border-stone-200 pt-4">
          <div className="grid gap-3 sm:grid-cols-[1fr_7rem]">
            <Input id="requested-product-name" label="商品名" name="name" required maxLength={100}
              pattern={String.raw`.*\S.*`} title="请输入商品名" placeholder="例如蓝莓玛芬" />
            <Input id="requested-product-quantity" label="数量" name="quantity" type="number"
              required min={1} max={99} step={1} defaultValue={1} />
          </div>
          <Input id="requested-product-details" label="规格或商品链接（选填）" name="details"
            maxLength={1000} placeholder="例如 8 个装，或粘贴 Costco 商品链接" />
          <div className="flex flex-wrap gap-2">
            <Button type="submit">添加到购物车</Button>
            <Button type="button" variant="ghost" onClick={() => setEditing(false)}>取消</Button>
          </div>
        </form>
      ) : canAddMore ? (
        <Button type="button" variant="outline" onClick={() => setEditing(true)}>
          {requestedProducts.length > 0 ? "继续追加" : "追加未上架商品"}
        </Button>
      ) : (
        <p className="text-sm text-stone-600">每单最多追加 {MAX_REQUESTED_PRODUCTS} 种商品。</p>
      )}
    </Card>
  );
}
