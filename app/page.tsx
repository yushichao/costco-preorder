import { CategoryGrid } from "@/components/home/CategoryGrid";
import { HeroBanner } from "@/components/home/HeroBanner";
import { HomeCatalog } from "@/components/home/HomeCatalog";
import { SearchBar } from "@/components/home/SearchBar";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const { q } = await searchParams;
  const query = q?.trim() ?? "";

  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 pt-7 sm:px-8 sm:pb-24 md:pt-10">
      <HeroBanner />
      <div className="mt-8 sm:mt-10">
        <SearchBar defaultValue={query} />
      </div>
      {!query && <div className="mt-8 sm:mt-10"><CategoryGrid /></div>}
      <HomeCatalog query={query} />
      <div className="mt-10 space-y-2 border-t border-[#d7e3d3] pt-5 text-sm">
        <a
          href="https://www.costco.co.jp/Food-Beverage/All-Food-Beverage/c/cos_13_ALL"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-[#24523c] underline underline-offset-4"
        >
          查看 Costco 日本官网
        </a>
        <p className="text-stone-600">
          官网价格仅供参考，实际库存和金额以采购确认结果为准。
        </p>
      </div>
    </div>
  );
}