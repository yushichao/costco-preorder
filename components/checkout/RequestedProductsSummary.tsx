import type { RequestedProduct } from "@/lib/types";

export function RequestedProductsSummary({ items }: { items: RequestedProduct[] }) {
  if (items.length === 0) return null;

  return (
    <section className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-left text-sm print:border-stone-500 print:bg-white">
      <div className="flex flex-wrap justify-between gap-1">
        <h3 className="font-semibold text-stone-900">追加未上架商品</h3>
        <p className="text-amber-900">待确认价格与库存</p>
      </div>
      <ul className="mt-2 space-y-2">
        {items.map((item, index) => (
          <li key={index}>
            <p className="break-words font-medium">{item.name} × {item.quantity}</p>
            {item.details && <p className="break-words text-stone-600">{item.details}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
