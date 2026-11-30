import Link from "next/link";
import { categories } from "@/lib/data/categories";

export function CategoryGrid() {
  return (
    <section className="space-y-5">
      <div className="flex items-end justify-between">
        <h2 className="text-2xl font-semibold tracking-tight">商品分类</h2>
      </div>
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:grid-cols-9">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/category/${category.slug}`}
            className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-xl border border-[#d7e3d3] bg-[#edf3e8] px-1.5 py-3 text-center hover:border-[#73947b] hover:bg-[#e1eddd]"
          >
            <span className="text-2xl" aria-hidden>
              {category.emoji}
            </span>
            <div className="text-center">
              <p className="text-sm font-semibold text-[#17382c]">
                {category.name}
              </p>
              <p className="text-xs text-[#496553]">{category.nameJa}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
