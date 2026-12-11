"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useCart } from "@/context/CartContext";
import type { CheckoutFormData, Order } from "@/lib/types";
import { formatPrice } from "@/lib/utils/format";
import { RequestedProductsSummary } from "@/components/checkout/RequestedProductsSummary";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";

const initialFormData: CheckoutFormData = {
  customerName: "",
  phone: "",
  address: "",
  notes: "",
};

export function CheckoutForm() {
  const router = useRouter();
  const { items, requestedProducts, total } = useCart();
  const [formData, setFormData] = useState<CheckoutFormData>(initialFormData);
  const [errors, setErrors] = useState<Partial<CheckoutFormData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  function validate(): boolean {
    const nextErrors: Partial<CheckoutFormData> = {};

    if (!formData.customerName.trim()) {
      nextErrors.customerName = "请输入姓名";
    }
    if (!/^[abc]\s*栋?\s*\d{1,5}$/i.test(formData.address.trim())) {
      nextErrors.address = "请按 A1205 格式填写，例如 A1205、b1205 或 B 栋 1205";
    }
    if (!formData.phone.trim()) {
      nextErrors.phone = "请输入电话号码";
    } else if (!/^[0-9+()\-\s]{8,20}$/.test(formData.phone.trim())) {
      nextErrors.phone = "请输入有效的电话号码";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setSubmitError("");
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
          })),
          requestedProducts,
          formData,
        }),
      });
      const result = (await response.json()) as Order | { error?: string };
      if (!response.ok) {
        throw new Error("error" in result ? result.error : "订单提交失败");
      }
      const order = result as Order;
      sessionStorage.setItem("last-order", JSON.stringify(order));
      router.push(`/order-success?orderId=${encodeURIComponent(order.id)}`);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "订单提交失败，请重试");
      setIsSubmitting(false);
    }
  }

  function updateField<K extends keyof CheckoutFormData>(
    field: K,
    value: CheckoutFormData[K],
  ) {
    setFormData((current) => ({ ...current, [field]: value }));
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-5 rounded-3xl bg-white p-6 shadow-[0_2px_24px_rgba(0,0,0,0.06)] sm:p-8">
        <h2 className="text-lg font-semibold text-stone-900">联系信息</h2>
        <Input
          label="姓名"
          name="customerName"
          value={formData.customerName}
          onChange={(event) => updateField("customerName", event.target.value)}
          placeholder="请输入您的姓名"
          error={errors.customerName}
          required
        />
        <Input
          label="电话"
          name="phone"
          type="tel"
          value={formData.phone}
          onChange={(event) => updateField("phone", event.target.value)}
          placeholder="090XXXXXXXX"
          error={errors.phone}
          required
        />
        <Input
          label="楼栋和门牌号"
          name="address"
          value={formData.address}
          onChange={(event) => updateField("address", event.target.value)}
          placeholder="例如 B1205"
          error={errors.address}
          maxLength={20}
          aria-describedby="building-address-hint"
          required
        />
        <p id="building-address-hint" className="-mt-3 text-xs text-stone-500">格式：A、B 或 C 栋 + 门牌号，例如 B1205。大小写均可，可写作 B 栋 1205。保存时会统一为大写格式。</p>
        <Textarea
          label="订单备注（选填）"
          name="notes"
          value={formData.notes}
          onChange={(event) => updateField("notes", event.target.value)}
          placeholder="如有商品替代偏好或其他需求，可在此备注。"
        />
      </div>

      <RequestedProductsSummary items={requestedProducts} />
      <div className="space-y-4 rounded-3xl bg-white p-6 shadow-[0_2px_24px_rgba(0,0,0,0.06)] sm:p-8">
        <h2 className="text-lg font-semibold text-stone-900">预估金额</h2>
        <dl className="space-y-2 text-sm text-stone-600">
          <div className="flex justify-between">
            <dt>商品小计</dt>
            <dd>{formatPrice(total)}</dd>
          </div>
          <div className="flex justify-between border-t border-stone-100 pt-2 text-base font-semibold text-stone-900">
            <dt>{requestedProducts.length ? "已上架商品合计" : "合计"}</dt>
            <dd>{formatPrice(total)}</dd>
          </div>
        </dl>
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isSubmitting || items.length + requestedProducts.length === 0}
        >
          {isSubmitting ? "提交中..." : "提交订单"}
        </Button>
        {submitError ? (
          <p className="text-center text-sm text-red-600">{submitError}</p>
        ) : null}
        <p className="text-center text-xs text-stone-400">
          采购确认后再付款。
        </p>
      </div>
    </form>
  );
}
