import { findCustomerOrders } from "@/lib/db/orders";

function normalizedPhone(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const digits = value.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return Response.json({error: "请输入有效的查询信息"}, {status: 400});
  }
  const input = body as Record<string, unknown>;
  const phone = normalizedPhone(input.phone);
  if (!phone) {
    return Response.json({error: "请检查电话号码"}, {status: 400});
  }

  const orders = await findCustomerOrders(phone);
  return Response.json({orders}, {
    headers: {"Cache-Control": "no-store, max-age=0", "X-Robots-Tag": "noindex, nofollow"},
  });
}
