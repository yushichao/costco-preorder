import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { requireAdmin } from "@/lib/auth/admin";
import { listOrders } from "@/lib/db/orders";
import { listAllProducts } from "@/lib/db/products";

import { formatTokyoCutoff, getPreorderSettings } from "@/lib/preorder";

export const metadata: Metadata = {
  title: "管理后台 | Costco 好物代买",
  description: "管理商品与顾客订单。",
};

export default async function AdminPage() {
  await requireAdmin();
  const [initialOrders, initialProducts, settings] = await Promise.all([
    listOrders(),
    listAllProducts(),
    getPreorderSettings(),
  ]);

  return (
    <AdminDashboard
      initialOrders={initialOrders}
      initialProducts={initialProducts}
      preorderSettings={{ ...settings, cutoff: formatTokyoCutoff(settings.cutoff) }}
    />
  );
}
