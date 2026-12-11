"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { formatPrice } from "@/lib/utils/format";
import type { OrderStatus, RequestedProduct } from "@/lib/types";

interface CustomerOrder {
  id: string;
  createdAt: string;
  status: OrderStatus;
  total: number;
  items: {name: string; quantity: number; subtotal: number}[];
  requestedProducts: Pick<RequestedProduct, "name" | "quantity">[];
}

const statusLabels: Record<OrderStatus, string> = {
  pending: "待采购",
  confirmed: "已采购",
  preparing: "待取货",
  completed: "已完成",
  cancelled: "已取消",
};

export default function MyOrdersPage() {
  const [phone, setPhone] = useState("");
  const [orders, setOrders] = useState<CustomerOrder[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setOrders(null);
    try {
      const response = await fetch("/api/customer-orders", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        cache: "no-store",
        body: JSON.stringify({phone}),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "查询失败，请稍后重试");
      setOrders(result.orders as CustomerOrder[]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "查询失败，请稍后重试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900">查询我的订单</h1>
          <p className="mt-2 text-sm text-stone-600">输入下单时使用的电话号码，查看匹配订单。</p>
        </div>
        <Card>
          <form onSubmit={search} className="space-y-4">
            <Input label="电话号码" name="phone" type="tel" autoComplete="tel" required
              value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="下单时填写的电话号码" />
            <p className="text-xs text-stone-500">此页面只能查看订单，不能修改。</p>
            <Button type="submit" disabled={loading}>{loading ? "查询中..." : "查询订单"}</Button>
          </form>
        </Card>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        {orders?.length === 0 && <p className="text-sm text-stone-600">没有找到匹配的订单，请确认电话号码与下单时一致。</p>}
        {orders?.map((order) => (
          <Card key={order.id} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-medium text-stone-900">{new Date(order.createdAt).toLocaleString("zh-CN")}</p>
                <p className="text-xs text-stone-500">订单号 {order.id}</p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-800">{statusLabels[order.status]}</span>
            </div>
            <ul className="divide-y divide-stone-100">
              {order.items.map((item, index) => <li key={index} className="flex justify-between gap-3 py-2 text-sm">
                <span>{item.name} × {item.quantity}</span><span>{formatPrice(item.subtotal)}</span>
              </li>)}
              {order.requestedProducts.map((item, index) => <li key={`requested-${index}`} className="flex justify-between gap-3 py-2 text-sm text-stone-600">
                <span>{item.name} × {item.quantity}</span><span>待确认价格与库存</span>
              </li>)}
            </ul>
            <p className="border-t border-stone-100 pt-3 text-right font-semibold">{order.requestedProducts.length ? "已上架商品预估金额" : "预估金额"} {formatPrice(order.total)}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
