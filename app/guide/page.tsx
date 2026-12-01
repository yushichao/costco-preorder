import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "代买说明与取货 | Costco 好物代买",
};

export default function GuidePage() {
  return (
    <article className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-16">
      <h1 className="mb-8 text-3xl font-bold tracking-tight sm:text-4xl">代买指南</h1>
      <div className="space-y-8 rounded-2xl border border-[#d7e3d3] bg-white px-5 py-7 sm:px-8">
        <section id="preorder" aria-labelledby="preorder-heading" className="scroll-mt-6 space-y-3">
          <h2 id="preorder-heading" className="text-xl font-semibold">代买说明</h2>
          <p className="leading-relaxed text-stone-700">
            请在首页显示的截单时间前下单。提交成功后会显示订单编号，截单后我们会统一采购。
          </p>
          <p className="leading-relaxed text-stone-700">
            官网价格仅供参考。采购时如遇缺货或价格变化，我们会在确认订单时联系你。
          </p>
        </section>
        <section id="payment-pickup" aria-labelledby="payment-pickup-heading" className="scroll-mt-6 space-y-3 border-t border-[#d7e3d3] pt-6">
          <h2 id="payment-pickup-heading" className="text-xl font-semibold">付款与取货</h2>
          <p className="leading-relaxed text-stone-700">
            采购确认后再付款。收到通知后，请核对最终金额和收款名称。PayPay 收款信息可在订单提交成功页查看。
          </p>
          <p className="leading-relaxed text-stone-700">
            取货时间和地点可以在首页查看。请按确认后的安排取货。
          </p>
        </section>
      </div>
      <Link href="/" className="mt-6 inline-block font-medium text-[#24523c] underline underline-offset-4">
        返回首页
      </Link>
    </article>
  );
}
