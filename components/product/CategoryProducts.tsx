"use client";

import { useState } from "react";
import { ProductGrid } from "@/components/product/ProductGrid";
import { useProducts } from "@/context/ProductContext";
import type { CategorySlug, DrinkType } from "@/lib/types";

const drinkFilters: { value: DrinkType | "all" | "functional"; label: string }[] = [
  {value: "all", label: "全部"},
  {value: "water", label: "饮用水"},
  {value: "dairy", label: "奶类饮品"},
  {value: "juice", label: "果汁饮品"},
  {value: "sparkling", label: "气泡与碳酸饮料"},
  {value: "tea-coffee", label: "茶与咖啡"},
  {value: "functional", label: "功能性饮料"},
];

export function CategoryProducts({ slug }: { slug: CategorySlug }) {
  const { products } = useProducts();
  const [drinkFilter, setDrinkFilter] = useState<(typeof drinkFilters)[number]["value"]>("all");
  const categoryProducts = products.filter((product) => product.categorySlug === slug);
  const visibleProducts = slug !== "drinks" || drinkFilter === "all"
    ? categoryProducts
    : categoryProducts.filter((product) => drinkFilter === "functional"
      ? !product.drinkType
      : product.drinkType === drinkFilter);

  return (
    <div className="space-y-5">
      {slug === "drinks" && (
        <div className="flex flex-wrap gap-2" aria-label="饮料类型筛选">
          {drinkFilters.map((filter) => (
            <button key={filter.value} type="button" onClick={() => setDrinkFilter(filter.value)}
              aria-pressed={drinkFilter === filter.value}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${drinkFilter === filter.value ? "bg-emerald-900 text-white" : "bg-white text-stone-700 hover:bg-stone-100"}`}>
              {filter.label}
            </button>
          ))}
        </div>
      )}
      <ProductGrid products={visibleProducts} emptyMessage={drinkFilter === "all" ? "暂无商品" : "这个分类暂时没有商品"} />
    </div>
  );
}
