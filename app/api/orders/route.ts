import { getPreorderSettings, isPreorderOpen } from "@/lib/preorder";
import { createOrder } from "@/lib/db/orders";
import { parseRequestedProducts } from "@/lib/requested-products";
import { parseCheckoutFormData } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    if (!isPreorderOpen(await getPreorderSettings())) {
      return Response.json({ error: "本批代买暂停接单" }, { status: 409 });
    }
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") {
      return Response.json({ error: "订单内容无效" }, { status: 400 });
    }
    const input = body as Record<string, unknown>;
    const formData = parseCheckoutFormData(input.formData);
    const rawItems = input.items;
    const requestedProducts = parseRequestedProducts(input.requestedProducts ?? []);
    if (!requestedProducts) {
      return Response.json({ error: "请检查追加商品的名称、数量或规格" }, { status: 400 });
    }
    if (!formData || !Array.isArray(rawItems) || rawItems.length + requestedProducts.length === 0) {
      return Response.json({ error: "订单内容无效" }, { status: 400 });
    }
    const items = rawItems.flatMap((value) => {
      if (!value || typeof value !== "object") return [];
      const item = value as Record<string, unknown>;
      if (
        typeof item.productId !== "string" ||
        typeof item.quantity !== "number" ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0 ||
        item.quantity > 99
      ) {
        return [];
      }
      return [{ productId: item.productId, quantity: item.quantity }];
    });
    if (items.length !== rawItems.length) {
      return Response.json({ error: "商品数量无效" }, { status: 400 });
    }

    const order = await createOrder({ items, requestedProducts, formData });
    return Response.json(order, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "订单提交失败";
    const isExpected =
      message.includes("剩余可接单数量不足") || message.includes("不存在或已下架");
    return Response.json(
      { error: isExpected ? message : "订单提交失败，请稍后重试" },
      { status: isExpected ? 409 : 500 },
    );
  }
}
