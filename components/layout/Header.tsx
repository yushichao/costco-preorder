import Link from "next/link";
import { CartLink } from "@/components/layout/CartLink";

export function Header() {
  return (
    <header className="border-b border-slate-900/10">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="inline-flex items-baseline gap-2 text-slate-950">
          <span className="text-xl font-bold tracking-tight">Costco</span>
          <span className="text-sm font-medium text-slate-600">代买</span>
        </Link>
        <CartLink />
      </div>
    </header>
  );
}
