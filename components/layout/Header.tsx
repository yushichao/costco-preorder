import Image from "next/image";
import Link from "next/link";
import { CartLink } from "@/components/layout/CartLink";

export function Header() {
  return (
    <header className="border-b border-slate-900/10">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="inline-flex min-w-0 items-center gap-2.5 sm:gap-3 text-[#17382c]">
          <Image src="/neighbor-shopping-logo.webp" alt="" width={48} height={48} className="size-10 shrink-0 rounded-full sm:size-12" />
          <span className="flex min-w-0 flex-col gap-1">
            <span className="text-2xl font-extrabold tracking-wide sm:text-3xl leading-none">邻里优选</span>
            <span lang="en" className="text-[9px] font-semibold leading-tight tracking-wider sm:text-xs">NEIGHBOR SHOPPING SERVICE</span>
          </span>
        </Link>
        <div className="flex shrink-0 items-center gap-3 sm:gap-5">
          <Link href="/my-orders" className="text-xs font-medium text-[#24523c] hover:underline sm:text-sm">查询订单</Link>
          <CartLink />
        </div>
      </div>
    </header>
  );
}
