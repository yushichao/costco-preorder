import Link from "next/link";
import type { Product } from "@/lib/types";
import { ProductGrid } from "@/components/product/ProductGrid";

interface PopularProductsProps {
  products: Product[];
}

export function PopularProducts({ products }: PopularProductsProps) {
  return (
    <section className="mt-9 space-y-4 rounded-2xl border border-[#eed8ad] bg-[#fff0d4] px-5 py-6 sm:px-7">
      <div className="flex items-end justify-between">
        <h2 className="text-2xl font-semibold tracking-tight text-[#513519]">人气商品</h2>
        <Link
          href="/popular"
          className="text-sm font-medium text-[#68451f] underline underline-offset-4"
        >
          查看更多
        </Link>
      </div>
      {products.length > 0 ? <ProductGrid products={products} /> : <p className="text-sm text-[#684f34]">暂无人气商品</p>}
    </section>
  );
}
