import Link from "next/link";

const linkClass = "font-medium text-[#24523c] underline-offset-4 hover:underline focus-visible:underline";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[#d7e3d3]">
      <div className="mx-auto max-w-6xl space-y-3 px-5 py-6 text-sm sm:px-8">
        <nav aria-label="店铺帮助" className="flex flex-wrap gap-x-6 gap-y-3">
          <Link href="/guide#preorder" className={linkClass}>代买说明</Link>
          <Link href="/guide#payment-pickup" className={linkClass}>付款与取货</Link>
          <a
            href="https://www.costco.co.jp/Food-Beverage/All-Food-Beverage/c/cos_13_ALL"
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            Costco 日本官网
          </a>
        </nav>
        <p className="leading-relaxed text-stone-600">
          Costco 好物代买是独立代买服务，与 Costco 官方无隶属关系。
        </p>
      </div>
    </footer>
  );
}
