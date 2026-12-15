"use client";

import Image from "next/image";
import { OrderPurchaseEditor } from "@/components/admin/OrderPurchaseEditor";
import { RequestedProductsSummary } from "@/components/checkout/RequestedProductsSummary";
import { PreorderSettingsForm, type PreorderSettingsFields } from "@/components/admin/PreorderSettingsForm";
import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useFormStatus } from "react-dom";
import { logout } from "@/app/admin/login/actions";
import { useProducts } from "@/context/ProductContext";
import { categories } from "@/lib/data/categories";
import type {
  CategorySlug,
  Order,
  OrderStatus,
  Product,
} from "@/lib/types";
import { compressProductImage } from "@/lib/utils/compress-product-image";
import { formatPrice } from "@/lib/utils/format";
import { getProductImageUrl } from "@/lib/utils/product-image-url";
import { ProductPrice } from "@/components/product/ProductPrice";

type AdminTab = "orders" | "products" | "popular" | "preorder";
type OrderFilter = "all" | OrderStatus;
type ProductFilter = "all" | CategorySlug;

const orderStatuses: { value: OrderStatus; label: string }[] = [
  { value: "pending", label: "待采购" },
  { value: "confirmed", label: "已采购" },
  { value: "preparing", label: "待取货" },
  { value: "completed", label: "已完成" },
  { value: "cancelled", label: "已取消" },
];

const productFilterCategories: { value: CategorySlug; label: string }[] = [
  { value: "vegetables", label: "蔬菜水果" },
  { value: "snacks", label: "零食" },
  { value: "frozen-food", label: "冷冻食品" },
  { value: "drinks", label: "饮料" },
  { value: "instant-noodles", label: "方便面" },
  { value: "seasonings", label: "调味料" },
  { value: "seafood", label: "海鲜与熟食" },
  { value: "bakery", label: "面包糕点" },
  { value: "lifestyle", label: "生活好物" },
];

const emptyProduct: Omit<Product, "id"> = {
  name: "",
  nameJa: "",
  description: "",
  price: 0,
  originalPrice: null,
  stock: 0,
  categorySlug: "vegetables",
  drinkType: null,
  seafoodType: null,
  unit: "",
  popular: false,
  active: true,
  imagePath: null,
};

export function AdminDashboard({
  initialOrders,
  initialProducts,
  preorderSettings,
}: {
  initialOrders: Order[];
  initialProducts: Product[];
  preorderSettings: PreorderSettingsFields;
}) {
  const [tab, setTab] = useState<AdminTab>("orders");
  const [orders, setOrders] = useState(initialOrders);
  const [products, setProducts] = useState(initialProducts);
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 print:max-w-none print:px-0 print:py-0 sm:px-6 sm:py-12">
      <header className="mb-8 flex flex-col gap-4 print:hidden sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <h1 className="text-2xl font-semibold text-stone-900 sm:text-3xl">
              管理后台
            </h1>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
              Supabase
            </span>
          </div>
          <p className="text-sm text-stone-500">
            管理订单状态、商品信息、价格与可接单量。
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap rounded-full bg-stone-100 p-1">
            <TabButton active={tab === "orders"} onClick={() => setTab("orders")}>
              订单（{orders.length}）
            </TabButton>
            <TabButton
              active={tab === "products"}
              onClick={() => setTab("products")}
            >
              商品（{products.length}）
            </TabButton>
            <TabButton active={tab === "popular"} onClick={() => setTab("popular")}>
              人气商品（{products.filter((product) => product.active && product.popular).length}）
            </TabButton>
            <TabButton active={tab === "preorder"} onClick={() => setTab("preorder")}>
              接单设置
            </TabButton>
          </div>
          <form action={logout}>
            <LogoutButton />
          </form>
        </div>
      </header>

      <div hidden={tab !== "preorder"} className="print:hidden">
        <PreorderSettingsForm initial={preorderSettings} />
      </div>
      {tab === "orders" ? (
        <OrderManager orders={orders} setOrders={setOrders} products={products} setProducts={setProducts} />
      ) : tab === "products" ? (
        <ProductManager products={products} setProducts={setProducts} />
      ) : tab === "popular" ? (
        <PopularProductManager products={products} setProducts={setProducts} />
      ) : null}
    </div>
  );
}

function PopularProductManager({
  products,
  setProducts,
}: {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
}) {
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const activeProducts = products.filter((product) => product.active);
  const popularCount = activeProducts.filter((product) => product.popular).length;
  const visibleProducts = activeProducts.filter((product) =>
    product.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  async function togglePopular(product: Product) {
    setSavingId(product.id);
    setError("");
    const updated = {...product, popular: !product.popular};
    try {
      const response = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}`, {
        method: "PATCH",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(updated),
      });
      if (!response.ok) throw new Error("更新失败，请重试");
      const saved = await response.json() as Product;
      setProducts((current) => current.map((item) => item.id === saved.id ? saved : item));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "更新失败，请重试");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <section className="space-y-4 rounded-3xl bg-white p-5 shadow-[0_2px_24px_rgba(0,0,0,0.06)] sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-stone-900">人气商品</h2>
          <p className="mt-1 text-sm text-stone-500">已加入首页人气展示 {popularCount} 件</p>
        </div>
        <label className="text-sm text-stone-600">
          <span className="sr-only">搜索商品</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索商品" className="w-full rounded-xl border border-stone-200 px-3 py-2 outline-none focus:border-stone-400 sm:w-64" />
        </label>
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {visibleProducts.length ? (
        <ul className="divide-y divide-stone-100">
          {visibleProducts.map((product) => {
            const imageUrl = getProductImageUrl(product.imagePath);
            return <li key={product.id} className="flex items-center gap-3 py-3 sm:gap-4">
              {imageUrl ? <Image src={imageUrl} alt="" width={56} height={56} className="size-14 shrink-0 rounded-xl bg-stone-50 object-contain" /> :
                <div aria-hidden="true" className="size-14 shrink-0 rounded-xl bg-stone-100" />}
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-stone-900">{product.name}</p>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-stone-500"><ProductPrice price={product.price} originalPrice={product.originalPrice} /> <span>/ {product.unit}</span></div>
              </div>
              <button type="button" disabled={savingId === product.id}
                onClick={() => void togglePopular(product)}
                className={`shrink-0 rounded-full px-3 py-2 text-sm font-medium transition-colors disabled:opacity-50 ${product.popular ? "bg-stone-100 text-stone-700 hover:bg-stone-200" : "bg-emerald-800 text-white hover:bg-emerald-900"}`}>
                {savingId === product.id ? "保存中…" : product.popular ? "移出人气" : "加入人气"}
              </button>
            </li>;
          })}
        </ul>
      ) : <p className="py-8 text-center text-sm text-stone-500">{query ? "没有找到匹配的商品" : "当前没有已上架商品"}</p>}
    </section>
  );
}

function LogoutButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="rounded-full bg-stone-100 px-4 py-2 text-sm font-medium text-stone-500 transition-colors hover:bg-stone-200 hover:text-stone-900 disabled:cursor-wait disabled:text-stone-300"
    >
      {pending ? "退出中..." : "退出"}
    </button>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
        active ? "bg-white text-stone-900 shadow-sm" : "text-stone-500"
      }`}
    >
      {children}
    </button>
  );
}

function OrderManager({
  orders,
  setOrders,
  products,
  setProducts,
}: {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
}) {
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<OrderFilter>("all");
  const statusCounts = useMemo(
    () =>
      Object.fromEntries(
        orderStatuses.map(({ value }) => [
          value,
          orders.filter((order) => order.status === value).length,
        ]),
      ) as Record<OrderStatus, number>,
    [orders],
  );
  const filteredOrders = useMemo(
    () =>
      filter === "all"
        ? orders
        : orders.filter((order) => order.status === filter),
    [filter, orders],
  );

  const procurement = new Map<string, { name: string; unit: string; quantity: number }>();
  for (const order of orders) {
    if (order.status !== "pending") continue;
    const items = order.purchase?.lines.map((line) => ({productId: line.productId, productName: line.name, unit: "", quantity: line.quantity})) ?? order.items;
    for (const item of items) {
      if (!item.quantity) continue;
      const key = JSON.stringify([item.productId, item.productName, item.unit]);
      const line = procurement.get(key);
      if (line) {
        line.quantity += item.quantity;
      } else {
        procurement.set(key, { name: item.productName, unit: item.unit, quantity: item.quantity });
      }
    }
  }

  async function changeStatus(orderId: string, status: OrderStatus) {
    const previous = orders;
    setOrders((current) =>
      current.map((order) =>
        order.id === orderId ? { ...order, status } : order,
      ),
    );
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error("订单状态更新失败");
      setError("");
    } catch {
      setOrders(previous);
      setError("订单状态更新失败，请重试");
    }
  }

  return (
    <div className="space-y-4 print:space-y-3">
      <div className="print:hidden">
        <FilterChips
          ariaLabel="按订单状态筛选"
          options={[
            { value: "all", label: "全部", count: orders.length },
            ...orderStatuses.map(({ value, label }) => ({
              value,
              label,
              count: statusCounts[value],
            })),
          ]}
          selected={filter}
          onSelect={(value) => setFilter(value as OrderFilter)}
        />
      </div>
      {error ? (
        <p className="text-sm text-red-600 print:hidden">{error}</p>
      ) : null}
      <section className="rounded-2xl border border-stone-200 bg-white p-5">
        <h2 className="text-lg font-semibold">待采购清单</h2>
        {procurement.size === 0 ? <p className="mt-2 text-sm">暂无待采购商品</p> : (
          <ul className="mt-3 divide-y divide-stone-100">
            {[...procurement].map(([key, item]) => (
              <li key={key} className="flex justify-between gap-4 py-2">
                <span>{item.name}</span>
                <span>{item.quantity} × {item.unit}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      {filteredOrders.length === 0 ? (
        <EmptyState
          message={orders.length === 0 ? "还没有顾客订单" : "该状态下暂无订单"}
        />
      ) : null}
      {filteredOrders.map((order) => (
        <article
          key={order.id}
          className="rounded-3xl bg-white p-5 shadow-[0_2px_24px_rgba(0,0,0,0.06)] print:break-inside-avoid print:rounded-none print:border print:border-stone-500 print:p-4 print:text-black print:shadow-none sm:p-6"
        >
          <div className="flex flex-col gap-4 border-b border-stone-100 pb-4 print:flex-row print:items-start print:justify-between print:border-stone-500 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="font-mono text-sm font-semibold text-stone-900 print:text-black">
                {order.id}
              </p>
              <p className="mt-1 text-xs text-stone-400 print:text-stone-700">
                {new Date(order.createdAt).toLocaleString("zh-CN")}
              </p>
            </div>
            <label className="flex items-center gap-2 text-sm text-stone-500 print:hidden">
              订单状态
              <select
                disabled={order.status === "completed"}
                value={order.status ?? "pending"}
                onChange={(event) =>
                  void changeStatus(
                    order.id,
                    event.target.value as OrderStatus,
                  )
                }
                className="rounded-xl border border-stone-200 bg-white px-3 py-2 font-medium text-stone-900 outline-none focus:border-stone-400"
              >
                {orderStatuses.map((status) => (
                  <option key={status.value} value={status.value} disabled={Boolean(order.paidAt) && status.value === "cancelled"}>
                    {status.label}
                  </option>
                ))}
              </select>
            </label>
            <p className="hidden text-sm font-semibold text-black print:block">
              订单状态：
              {orderStatuses.find(
                (status) => status.value === (order.status ?? "pending"),
              )?.label ?? "待采购"}
            </p>
          </div>

          <div className="grid gap-6 pt-4 print:grid-cols-2 md:grid-cols-2">
            <dl className="space-y-2 text-sm">
              <InfoRow label="顾客" value={order.formData.customerName} />
              <InfoRow label="电话" value={order.formData.phone} />
              {order.formData.address ? <InfoRow label="楼栋门牌" value={order.formData.address} /> : null}
              {order.formData.notes ? (
                <InfoRow label="备注" value={order.formData.notes} />
              ) : null}
            </dl>
            <div className="space-y-2 text-sm">
              {order.items.map((item) => (
                <div
                  key={`${order.id}-${item.productId}`}
                  className="flex justify-between gap-4 text-stone-600 print:text-black"
                >
                  <span>
                    {item.productName} × {item.quantity}
                  </span>
                  <span>{formatPrice(item.subtotal)}</span>
                </div>
              ))}
              <div className="flex justify-between border-t border-stone-100 pt-2 font-semibold text-stone-900 print:border-stone-500 print:text-black">
                <span>下单时预估金额</span>
                <span>{formatPrice(order.total)}</span>
              </div>
              <RequestedProductsSummary items={order.requestedProducts} />
            </div>
          </div>
          <OrderPurchaseEditor order={order} products={products} onSave={({stocks, ...update}) => {
            setOrders((current) => current.map((item) => item.id === order.id ? {...item, ...update} : item));
            setProducts((current) => current.map((item) => ({...item, stock: stocks[item.id] ?? item.stock})));
          }} />
        </article>
      ))}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[4rem_1fr] gap-2">
      <dt className="text-stone-400 print:font-medium print:text-stone-800">
        {label}
      </dt>
      <dd className="break-words text-stone-700 print:text-black">{value}</dd>
    </div>
  );
}

function ProductManager({
  products,
  setProducts,
}: {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
}) {
  const { refreshProducts } = useProducts();
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<ProductFilter>("all");
  const categoryCounts = useMemo(
    () =>
      Object.fromEntries(
        productFilterCategories.map(({ value }) => [
          value,
          products.filter((product) => product.categorySlug === value).length,
        ]),
      ) as Record<CategorySlug, number>,
    [products],
  );
  const filteredProducts = useMemo(
    () =>
      filter === "all"
        ? products
        : products.filter((product) => product.categorySlug === filter),
    [filter, products],
  );

  function startCreate() {
    setEditingProduct(null);
    setShowForm(true);
  }

  function startEdit(product: Product) {
    setEditingProduct(product);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <FilterChips
          ariaLabel="按商品分类筛选"
          options={[
            { value: "all", label: "全部", count: products.length },
            ...productFilterCategories.map(({ value, label }) => ({
              value,
              label,
              count: categoryCounts[value],
            })),
          ]}
          selected={filter}
          onSelect={(value) => setFilter(value as ProductFilter)}
        />
        <button
          type="button"
          onClick={startCreate}
          className="shrink-0 self-end rounded-full bg-stone-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-stone-800 sm:self-start"
        >
          + 新增商品
        </button>
      </div>

      {showForm ? (
        <ProductForm
          key={editingProduct?.id ?? "new-product"}
          product={editingProduct}
          onCancel={() => setShowForm(false)}
          onSave={async (data, imageFile) => {
            let uploadedPath: string | null = null;
            try {
              if (imageFile) {
                const uploadBody = new FormData();
                uploadBody.append("image", imageFile);
                const uploadResponse = await fetch(
                  "/api/admin/product-images",
                  { method: "POST", body: uploadBody },
                );
                const uploadResult = (await uploadResponse.json()) as {
                  path?: string;
                  error?: string;
                };
                if (!uploadResponse.ok || !uploadResult.path) {
                  throw new Error(uploadResult.error ?? "图片上传失败");
                }
                uploadedPath = uploadResult.path;
              }

              const response = await fetch(
                editingProduct
                  ? `/api/admin/products/${editingProduct.id}`
                  : "/api/admin/products",
                {
                  method: editingProduct ? "PATCH" : "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    ...data,
                    imagePath: uploadedPath ?? data.imagePath,
                  }),
                },
              );
              if (!response.ok) {
                const result = (await response.json()) as { error?: string };
                throw new Error(result.error ?? "商品保存失败");
              }
              const saved = (await response.json()) as Product;
              if (editingProduct) {
                setProducts((current) =>
                  current.map((product) =>
                    product.id === saved.id ? saved : product,
                  ),
                );
              } else {
                setProducts((current) => [...current, saved]);
              }
              await refreshProducts();
              setShowForm(false);
            } catch (saveError) {
              if (uploadedPath) {
                await fetch("/api/admin/product-images", {
                  method: "DELETE",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ path: uploadedPath }),
                }).catch(() => undefined);
              }
              throw saveError;
            }
          }}
        />
      ) : null}

      <div className="overflow-x-auto rounded-3xl bg-white shadow-[0_2px_24px_rgba(0,0,0,0.06)]">
        <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-stone-100 text-xs text-stone-400">
              <tr>
                <th className="px-5 py-4 font-medium">商品</th>
                <th className="px-5 py-4 font-medium">分类</th>
                <th className="px-5 py-4 font-medium">价格</th>
                <th className="px-5 py-4 font-medium">可接单量</th>
                <th className="px-5 py-4 font-medium">规格</th>
                <th className="px-5 py-4 text-right font-medium">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td className="px-5 py-4">
                    <p className="font-medium text-stone-900">{product.name}</p>
                  </td>
                  <td className="px-5 py-4 text-stone-600">
                    {categories.find((item) => item.slug === product.categorySlug)
                      ?.name ?? product.categorySlug}
                  </td>
                  <td className="px-5 py-4 font-medium text-stone-900">
                    <ProductPrice price={product.price} originalPrice={product.originalPrice} />
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={
                        product.stock === 0 ? "text-red-600" : "text-stone-600"
                      }
                    >
                      {product.stock}
                    </span>
                    {!product.active ? (
                      <span className="ml-2 text-xs text-stone-400">已下架</span>
                    ) : null}
                  </td>
                  <td className="px-5 py-4 text-stone-600">{product.unit}</td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => startEdit(product)}
                      className="font-medium text-stone-600 hover:text-stone-900"
                    >
                      编辑
                    </button>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-14 text-center text-sm text-stone-400"
                  >
                    {products.length === 0
                      ? "还没有商品"
                      : "该分类下暂无商品"}
                  </td>
                </tr>
              ) : null}
            </tbody>
        </table>
      </div>
    </div>
  );
}

function FilterChips({
  ariaLabel,
  options,
  selected,
  onSelect,
}: {
  ariaLabel: string;
  options: { value: string; label: string; count: number }[];
  selected: string;
  onSelect: (value: string) => void;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="-mx-1 flex min-w-0 gap-2 overflow-x-auto px-1 pb-1"
    >
      {options.map((option) => {
        const active = selected === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(option.value)}
            className={`shrink-0 rounded-full border px-3.5 py-2 text-sm font-medium tabular-nums transition-all ${
              active
                ? "border-stone-900 bg-stone-900 text-white shadow-sm"
                : "border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:bg-stone-50 hover:text-stone-900"
            }`}
          >
            {option.label} ({option.count})
          </button>
        );
      })}
    </div>
  );
}

function ProductForm({
  product,
  onSave,
  onCancel,
}: {
  product: Product | null;
  onSave: (
    data: Omit<Product, "id">,
    imageFile: File | null,
  ) => Promise<void>;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState<Omit<Product, "id">>(
    product ? omitProductId(product) : emptyProduct,
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [error, setError] = useState("");
  const [imageError, setImageError] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  async function selectImage(event: ChangeEvent<HTMLInputElement>) {
    const source = event.target.files?.[0];
    event.target.value = "";
    if (!source) return;

    setIsProcessingImage(true);
    setImageError("");
    try {
      const compressed = await compressProductImage(source);
      setImageFile(compressed);
      setPreviewUrl(URL.createObjectURL(compressed));
    } catch (imageProcessingError) {
      setImageError(
        imageProcessingError instanceof Error
          ? imageProcessingError.message
          : "图片处理失败",
      );
    } finally {
      setIsProcessingImage(false);
    }
  }

  function removeImage() {
    setImageFile(null);
    setPreviewUrl(null);
    setImageError("");
    update("imagePath", null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setError("");
    try {
      await onSave(
        {
          ...formData,
          name: formData.name.trim(),
          nameJa: formData.nameJa.trim(),
          description: formData.description.trim(),
          unit: formData.unit.trim(),
          price: Math.max(0, Number(formData.price)),
          originalPrice: formData.originalPrice ? Math.max(0, Number(formData.originalPrice)) : null,
          stock: Math.max(0, Math.floor(Number(formData.stock))),
        },
        imageFile,
      );
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "商品保存失败");
    } finally {
      setIsSaving(false);
    }
  }

  function update<K extends keyof Omit<Product, "id">>(
    field: K,
    value: Omit<Product, "id">[K],
  ) {
    setFormData((current) => ({ ...current, [field]: value }));
  }

  const displayImageUrl =
    previewUrl ?? getProductImageUrl(formData.imagePath);

  return (
    <form
      onSubmit={submit}
      className="rounded-3xl bg-white p-6 shadow-[0_2px_24px_rgba(0,0,0,0.06)] sm:p-8"
    >
      <h2 className="mb-6 text-lg font-semibold text-stone-900">
        {product ? "编辑商品" : "新增商品"}
      </h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-3 sm:col-span-2">
          <span className="text-sm font-medium text-stone-700">商品图片</span>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative h-40 w-full overflow-hidden rounded-2xl bg-stone-100 sm:w-56">
              {displayImageUrl ? (
                <Image
                  src={displayImageUrl}
                  alt="商品图片预览"
                  fill
                  unoptimized={Boolean(previewUrl)}
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-stone-400">
                  暂无图片
                </div>
              )}
            </div>
            <div className="space-y-2">
              <label className="inline-flex cursor-pointer rounded-full border border-stone-200 px-4 py-2 text-sm font-medium text-stone-700 hover:border-stone-400">
                {isProcessingImage ? "正在压缩..." : "选择图片"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) => void selectImage(event)}
                  disabled={isProcessingImage || isSaving}
                  className="sr-only"
                />
              </label>
              {previewUrl || formData.imagePath ? (
                <button
                  type="button"
                  onClick={removeImage}
                  disabled={isSaving}
                  className="ml-2 text-sm text-red-600 hover:text-red-700"
                >
                  删除图片
                </button>
              ) : null}
              <p className="text-xs leading-relaxed text-stone-400">
                支持 iPhone HEIC、JPG、PNG 和 WebP；HEIC
                首次处理可能需要数秒，服务端统一保存为最长边 1400px、不超过
                300KB 的 WebP。
              </p>
              {imageFile ? (
                <p className="text-xs text-emerald-600">
                  处理完成：{Math.ceil(imageFile.size / 1024)}KB
                </p>
              ) : null}
              {imageError ? (
                <p className="text-sm text-red-600">{imageError}</p>
              ) : null}
            </div>
          </div>
        </div>
        <AdminInput
          label="商品名称"
          value={formData.name}
          onChange={(value) => update("name", value)}
          required
        />
        <AdminInput
          label="价格（¥）"
          type="number"
          min="0"
          value={formData.price}
          onChange={(value) => update("price", Number(value))}
          required
        />
        <AdminInput
          label="原价（¥，选填）"
          type="number"
          min="0"
          value={formData.originalPrice ?? ""}
          onChange={(value) => update("originalPrice", value ? Number(value) : null)}
          placeholder="填写后显示折扣"
        />
        <AdminInput
          label="可接单量"
          type="number"
          min="0"
          step="1"
          value={formData.stock}
          onChange={(value) => update("stock", Number(value))}
          required
        />
        <AdminInput
          label="规格"
          value={formData.unit}
          onChange={(value) => update("unit", value)}
          placeholder="例如：500g、1袋"
          required
        />
        <label className="space-y-2 text-sm font-medium text-stone-700">
          <span>分类</span>
          <select
            value={formData.categorySlug}
            onChange={(event) => {
              const categorySlug = event.target.value as CategorySlug;
              update("categorySlug", categorySlug);
              if (categorySlug !== "drinks") update("drinkType", null);
              if (categorySlug !== "seafood") update("seafoodType", null);
              else update("seafoodType", formData.seafoodType ?? "seafood");
            }}
            className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 outline-none focus:border-stone-400"
          >
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        {formData.categorySlug === "drinks" && (
          <label className="space-y-2 text-sm font-medium text-stone-700">
            <span>饮料类型</span>
            <select
              value={formData.drinkType ?? ""}
              onChange={(event) => update("drinkType", event.target.value ? event.target.value as Product["drinkType"] : null)}
              className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 outline-none focus:border-stone-400"
            >
              <option value="">未分类</option>
              <option value="water">饮用水</option>
              <option value="dairy">奶类饮品</option>
              <option value="juice">果汁饮品</option>
              <option value="sparkling">气泡与碳酸饮料</option>
              <option value="tea-coffee">茶与咖啡</option>
            </select>
          </label>
        )}
        {formData.categorySlug === "seafood" && (
          <label className="space-y-2 text-sm font-medium text-stone-700">
            <span>商品子分类</span>
            <select
              value={formData.seafoodType ?? ""}
              onChange={(event) => update("seafoodType", event.target.value ? event.target.value as Product["seafoodType"] : null)}
              className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 outline-none focus:border-stone-400"
            >
              <option value="">未分类</option>
              <option value="seafood">海鲜</option>
              <option value="prepared-food">熟食</option>
            </select>
          </label>
        )}
        <label className="space-y-2 text-sm font-medium text-stone-700 sm:col-span-2">
          <span>商品描述</span>
          <textarea
            value={formData.description}
            onChange={(event) => update("description", event.target.value)}
            className="min-h-28 w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 outline-none focus:border-stone-400"
            required
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-stone-700">
          <input
            type="checkbox"
            checked={Boolean(formData.popular)}
            onChange={(event) => update("popular", event.target.checked)}
            className="h-4 w-4 rounded border-stone-300"
          />
          设为人气商品
        </label>
        <label className="flex items-center gap-2 text-sm text-stone-700">
          <input
            type="checkbox"
            checked={formData.active}
            onChange={(event) => update("active", event.target.checked)}
            className="h-4 w-4 rounded border-stone-300"
          />
          上架销售
        </label>
      </div>
      {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving || isProcessingImage}
          className="rounded-full border border-stone-200 px-5 py-2.5 text-sm font-medium text-stone-700"
        >
          取消
        </button>
        <button
          type="submit"
          disabled={isSaving || isProcessingImage}
          className="rounded-full bg-stone-900 px-5 py-2.5 text-sm font-medium text-white"
        >
          {isSaving ? "保存中..." : "保存"}
        </button>
      </div>
    </form>
  );
}

function AdminInput({
  label,
  value,
  onChange,
  ...props
}: Omit<React.ComponentProps<"input">, "onChange" | "value"> & {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
}) {
  return (
    <label className="space-y-2 text-sm font-medium text-stone-700">
      <span>{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 outline-none focus:border-stone-400"
        {...props}
      />
    </label>
  );
}

function omitProductId(product: Product): Omit<Product, "id"> {
  return {
    name: product.name,
    nameJa: product.nameJa,
    description: product.description,
    price: product.price,
    originalPrice: product.originalPrice ?? null,
    stock: product.stock,
    categorySlug: product.categorySlug,
    drinkType: product.drinkType ?? null,
    seafoodType: product.seafoodType ?? null,
    unit: product.unit,
    popular: product.popular,
    active: product.active,
    imagePath: product.imagePath,
  };
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-3xl bg-white px-6 py-16 text-center text-stone-500 shadow-[0_2px_24px_rgba(0,0,0,0.06)]">
      {message}
    </div>
  );
}
