"use client";

import Link from "next/link";
import { ProductGrid } from "@/components/product/ProductGrid";
import { useProducts } from "@/context/ProductContext";
import { PopularProducts } from "@/components/home/PopularProducts";

export function HomeCatalog({ query }: { query: string }) {
  const { products, isHydrated } = useProducts();
  const normalizedQuery = query.toLowerCase();
  const visibleProducts = query
    ? products.filter((product) =>
        [product.name, product.nameJa, product.description].some((value) =>
          value.toLowerCase().includes(normalizedQuery),
        ),
      )
    : products;
  if (!isHydrated) return <p role="status" className="py-10 text-slate-600">正在加载商品…</p>;

  return (
    <>
      {query ? (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 text-sm">
          <p className="text-slate-600">「{query}」共 {visibleProducts.length} 件商品</p>
          <Link href="/" className="font-medium text-[#24523c] underline underline-offset-4">清除搜索</Link>
        </div>
      ) : null}
      {visibleProducts.length > 0 ? (
        <ProductGrid products={visibleProducts} />
      ) : (
        <p className="rounded-xl border border-dashed border-[#55765d]/35 bg-[#eff3e7] px-5 py-12 text-center text-slate-600">
          {query ? "没有找到匹配的商品" : "暂无上架商品"}
        </p>
      )}
      {!query && <PopularProducts products={products.filter((product) => product.popular)} />}
    </>
  );
}
