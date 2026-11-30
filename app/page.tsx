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
      {!query && <div className="mt-8 sm:mt-10"><CategoryGrid /></div>}
      <section aria-labelledby="catalog-heading" className="mt-8 sm:mt-10">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 id="catalog-heading" className="text-2xl font-semibold tracking-tight">
            {query ? "搜索结果" : "全部商品"}
          </h2>
          <div className="sm:w-72">
            <SearchBar defaultValue={query} />
          </div>
        </div>
        <HomeCatalog query={query} />
      </section>
    </div>
  );
}
