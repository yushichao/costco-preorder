import Link from "next/link";
import { CartLink } from "@/components/layout/CartLink";

export function Header() {
  return (
    <header className="border-b border-slate-900/10">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="inline-flex min-w-0 flex-wrap items-baseline gap-x-2 text-[#17382c]">
          <span className="text-2xl font-extrabold tracking-tight sm:text-3xl">Costco</span>
          <span className="whitespace-nowrap text-sm font-bold tracking-wide sm:text-base">好物代买</span>
        </Link>
        <CartLink />
      </div>
    </header>
  );
}
