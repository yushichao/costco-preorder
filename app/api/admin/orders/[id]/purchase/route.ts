import { getAdminUserId } from "@/lib/auth/admin";
import { PurchaseError, saveOrderPurchase } from "@/lib/db/order-purchases";
import type { PurchaseInput } from "@/lib/types";

function isLine(value: unknown): value is PurchaseInput {
  if (!value || typeof value !== "object") return false;
  const line = value as Partial<PurchaseInput>;
  return (line.source === "original" || line.source === "requested" ||
    line.source === "manual" || line.source === "catalog") &&
    typeof line.ref === "string" && line.ref.length <= 200 && line.ref.trim() === line.ref && line.ref.length > 0 &&
    typeof line.quantity === "number" && Number.isSafeInteger(line.quantity) && line.quantity >= 0 && line.quantity <= 9999 &&
    typeof line.unitPrice === "number" && Number.isSafeInteger(line.unitPrice) && line.unitPrice >= 0 && line.unitPrice <= 10000000;
}

export async function PATCH(request: Request, {params}: {params: Promise<{id: string}>}) {
  if (!(await getAdminUserId())) return Response.json({error: "未授权"}, {status: 401});
  const body = await request.json().catch(() => null);
  if (!body || !Number.isSafeInteger(body.revision) || body.revision < 0 ||
      typeof body.markPaid !== "boolean" || !Array.isArray(body.lines) ||
      body.lines.length > 500 || !body.lines.every(isLine)) {
    return Response.json({error: "请检查商品名称、数量和单价"}, {status: 400});
  }
  const {id} = await params;
  try {
    const lines: PurchaseInput[] = body.lines.map(({source, ref, quantity, unitPrice, missing}: PurchaseInput) =>
      ({source, ref, quantity, unitPrice, missing: quantity === 0 && missing === true}));
    const result = await saveOrderPurchase(id, body.revision, lines, body.markPaid);
    return result ? Response.json(result) : Response.json({error: "订单不存在"}, {status: 404});
  } catch (error) {
    if (error instanceof PurchaseError) return Response.json({error: error.message}, {status: 409});
    throw error;
  }
}
