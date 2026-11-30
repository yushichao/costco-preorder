"use client";

import Link from "next/link";
import { PopularProducts } from "@/components/home/PopularProducts";
import { ProductGrid } from "@/components/product/ProductGrid";
import { useProducts } from "@/context/ProductContext";

export function HomeCatalog({ query }: { query: string }) {
  const { products, isHydrated } = useProducts();

  if (!isHydrated) return <p role="status" className="py-10 text-slate-600">正在加载商品…</p>;
  if (!query) return <PopularProducts products={products.filter((product) => product.popular)} />;

  const normalizedQuery = query.toLowerCase();
  const results = products.filter((product) =>
    [product.name, product.description].some((value) =>
      value.toLowerCase().includes(normalizedQuery),
    ),
  );

  return (
    <section aria-labelledby="search-results" className="mt-8 sm:mt-10">
      <h2 id="search-results" className="mb-3 text-2xl font-semibold tracking-tight">搜索结果</h2>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-slate-600">「{query}」共 {results.length} 件商品</p>
        <Link href="/" className="font-medium text-[#24523c] underline underline-offset-4">清除搜索</Link>
      </div>
      <ProductGrid products={results} emptyMessage="没有找到匹配的商品" />
    </section>
  );
}