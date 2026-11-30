import { getPreorderSettings, isPreorderOpen } from "@/lib/preorder";

export async function HeroBanner() {
  const settings = await getPreorderSettings();
  const { cutoff, pickup } = settings;
  const isOpen = isPreorderOpen(settings);
  const deadline = cutoff?.toLocaleString("zh-CN", {
    month: "long", day: "numeric", weekday: "short",
    hour: "2-digit", minute: "2-digit", timeZone: "Asia/Tokyo",
  });

  return (
    <section className="grid gap-8 rounded-2xl bg-[#194b38] px-6 py-8 text-[#fffaf0] sm:px-9 sm:py-11 md:grid-cols-[1.55fr_1fr] md:items-center md:gap-12">
      <div>
        <h1 className="text-5xl font-semibold leading-[1.05] tracking-tight text-[#fffaf0] sm:text-6xl lg:text-7xl">
          Costco<span className="ml-3 font-medium sm:ml-5">代买</span>
        </h1>
        <p className="mt-5 max-w-md text-base leading-relaxed text-[#e0eadc] sm:text-lg">
          先收单，统一采购。买到后再通知付款与取货。
        </p>
      </div>
      <dl className="divide-y divide-[#194b38]/15 rounded-xl bg-[#e5eddd] px-4 text-sm text-[#17382c] sm:px-5">
        <div className="grid grid-cols-[5.5rem_1fr] gap-3 py-3">
          <dt className="text-[#405f50]">接单时间</dt>
          <dd className="font-semibold text-[#24523c]">{isOpen ? `截至 ${deadline}（日本时间）` : "当前暂停接单"}</dd>
        </div>
        <div className="grid grid-cols-[5.5rem_1fr] gap-3 py-3">
          <dt className="text-[#405f50]">取货安排</dt>
          <dd className="whitespace-pre-line text-[#17382c]">{pickup || "下一批开放时公布"}</dd>
        </div>
      </dl>
    </section>
  );
}
