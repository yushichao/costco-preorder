"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { RequestedProductsSummary } from "@/components/checkout/RequestedProductsSummary";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useCart } from "@/context/CartContext";
import type { Order } from "@/lib/types";
import { formatPrice } from "@/lib/utils/format";
import paypayAvatar from "./paypay-avatar.jpg";


function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") ?? "";
  const { clearCart } = useCart();
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const stored = sessionStorage.getItem("last-order");
        const parsed = stored ? (JSON.parse(stored) as Order) : null;
        setOrder(parsed?.id === orderId ? parsed : null);
        if (parsed && parsed.id === orderId) clearCart();
      } catch {
        setOrder(null);
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [clearCart, orderId]);

  const displayOrderId = order?.id ?? orderId;

  return (
    <div className="mx-auto max-w-lg px-4 py-8 sm:px-6 sm:py-14">
      <Card className="space-y-6 text-center">
        <div className="mx-auto flex h-18 w-18 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-200/70 ring-8 ring-emerald-50">
          <svg
            viewBox="0 0 24 24"
            className="h-9 w-9"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m6.5 12.5 3.5 3.5 7.5-8" />
          </svg>
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-stone-900">订单已提交</h1>
          <p className="text-sm leading-relaxed text-stone-500">
            订单待采购确认。采购完成后，我们会联系您确认金额、付款和取货。
          </p>
        </div>

        {displayOrderId ? (
          <div className="rounded-2xl bg-stone-50 px-4 py-3">
            <p className="text-xs text-stone-400">订单编号</p>
            <p className="font-mono text-sm font-medium text-stone-900">
              {displayOrderId}
            </p>
          </div>
        ) : null}

        {order ? (
          <dl className="space-y-2 text-left text-sm text-stone-600">
            <div className="flex justify-between">
              <dt>订购人</dt>
              <dd>{order.formData.customerName}</dd>
            </div>
            <div className="flex justify-between border-t border-stone-100 pt-2 font-semibold text-stone-900">
              <dt>{order.requestedProducts?.length ? "已上架商品预估金额" : "预估金额"}</dt>
              <dd>{formatPrice(order.total)}</dd>
            </div>
          </dl>
        ) : null}

        {order && order.items.length > 0 && (
          <section aria-labelledby="ordered-products-heading" className="rounded-2xl border border-stone-100 p-4 text-left">
            <h2 id="ordered-products-heading" className="font-semibold text-stone-900">已上架商品明细</h2>
            <ul className="mt-2 divide-y divide-stone-100">
              {order.items.map((item, index) => (
                <li key={index} className="flex justify-between gap-4 py-2 text-sm">
                  <div className="min-w-0">
                    <p className="break-words font-medium text-stone-900">{item.productName}</p>
                    <p className="text-stone-600">{formatPrice(item.unitPrice)} × {item.quantity}</p>
                  </div>
                  <p className="shrink-0 font-medium text-stone-900">{formatPrice(item.subtotal)}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        <RequestedProductsSummary items={order?.requestedProducts ?? []} />

        {displayOrderId && (
          <section aria-labelledby="paypay-heading" className="rounded-2xl border border-red-100 bg-red-50/60 p-4 text-left sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <h2 id="paypay-heading" className="font-semibold text-stone-900">PayPay 收款账号</h2>
              <span className="text-right text-sm font-medium text-red-800">采购确认后再付款</span>
            </div>
            <div className="mt-4 flex items-center gap-4 rounded-xl bg-white p-3">
              <Image
                src={paypayAvatar}
                alt="Yu 的 PayPay 头像"
                width={56}
                height={56}
                className="size-14 shrink-0 rounded-full object-cover"
              />
              <dl className="min-w-0 space-y-1 text-sm">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <dt className="text-stone-600">收款名称</dt>
                  <dd className="font-semibold text-stone-900">Yu</dd>
                </div>
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <dt className="text-stone-600">PayPay ID</dt>
                  <dd className="select-all font-mono text-base font-semibold text-stone-900">yu_4444</dd>
                </div>
              </dl>
            </div>
            <p className="mt-3 text-sm text-stone-600">收到采购确认后，请核对收款名称和最终金额。</p>
          </section>
        )}

        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-center">
          <Button href="/" variant="primary">
            返回首页
          </Button>
        </div>
      </Card>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-24 text-center text-stone-500">
          加载中...
        </div>
      }
    >
      <OrderSuccessContent />
    </Suspense>
  );
}
