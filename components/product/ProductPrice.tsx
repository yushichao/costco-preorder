import { formatPrice } from "@/lib/utils/format";

interface ProductPriceProps {
  price: number;
  originalPrice: number | null;
  size?: "card" | "detail";
}

export function ProductPrice({ price, originalPrice, size = "card" }: ProductPriceProps) {
  const hasDiscount = originalPrice !== null && originalPrice > price;
  const discountPercent = hasDiscount
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;
  const discountAmount = hasDiscount ? originalPrice - price : 0;

  return (
    <div className={size === "detail" ? "space-y-1.5" : "space-y-0.5"}>
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <p className={`font-semibold text-stone-900 ${size === "detail" ? "text-3xl" : "text-lg"}`}>
          {formatPrice(price)}
        </p>
        {hasDiscount && (
          <>
            <p className="text-sm text-stone-400 line-through">原价 {formatPrice(originalPrice)}</p>
            <span className="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700">
              直减 {formatPrice(discountAmount)} · 省 {discountPercent}%
            </span>
          </>
        )}
      </div>
      {hasDiscount && size === "detail" && (
        <p className="text-sm font-medium text-rose-700">优惠价</p>
      )}
    </div>
  );
}
