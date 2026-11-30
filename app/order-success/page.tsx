"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useCart } from "@/context/CartContext";
import type { Order } from "@/lib/types";
import { formatPrice } from "@/lib/utils/format";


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
    <div className="mx-auto max-w-lg px-4 py-16 sm:px-6 sm:py-24">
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
              <dt>预估金额</dt>
              <dd>{formatPrice(order.total)}</dd>
            </div>
          </dl>
        ) : null}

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
