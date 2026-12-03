import { getPreorderSettings, isPreorderOpen } from "@/lib/preorder";

export async function HeroBanner() {
  const settings = await getPreorderSettings();
  const { cutoff, pickup } = settings;
  const pickupDisplay = pickup.replace(/[（(]日本时间[）)]|日本时间/g, "").trim();
  const isOpen = isPreorderOpen(settings);
  const deadline = cutoff?.toLocaleString("zh-CN", {
    month: "long", day: "numeric", weekday: "short",
    hour: "2-digit", minute: "2-digit", timeZone: "Asia/Tokyo",
  });

  return (
    <section className="grid gap-8 rounded-2xl relative isolate overflow-hidden bg-white px-6 py-8 text-[#17382c] ring-1 ring-[#194b38]/10 md:min-h-72 sm:px-9 sm:py-11 md:grid-cols-[1.55fr_1fr] md:items-center md:gap-12">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[url(/home-grocery-banner.webp)] bg-cover bg-center md:bg-contain md:bg-right-bottom md:bg-no-repeat" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-b from-white/95 via-white/70 to-white/25 md:bg-linear-to-r md:from-white md:via-white/75 md:to-white/5" />
      <div>
        <div className="space-y-2">
          <p lang="en" className="text-xs font-semibold tracking-widest text-[#405f50]">FRESH FINDS EVERY WEEK</p>
          <h1 className="text-2xl font-bold leading-tight sm:text-3xl">把生活好物，带到你身边。</h1>
          <p className="text-base leading-relaxed text-[#405f50]">无需会员卡，轻松选购 Costco 精选好物。</p>
        </div>
      </div>
      <dl className="divide-y divide-[#194b38]/15 rounded-xl bg-white/90 px-4 ring-1 ring-[#194b38]/10 text-sm text-[#17382c] sm:px-5">
        <div className="grid grid-cols-[5.5rem_1fr] gap-3 py-3">
          <dt className="text-[#405f50]">接单时间</dt>
          <dd className="font-semibold text-[#24523c]">{isOpen ? `截至 ${deadline}` : "当前暂停接单"}</dd>
        </div>
        <div className="grid grid-cols-[5.5rem_1fr] gap-3 py-3">
          <dt className="text-[#405f50]">取货安排</dt>
          <dd className="whitespace-pre-line text-[#17382c]">{pickupDisplay || "下一批开放时公布"}</dd>
        </div>
      </dl>
    </section>
  );
}
