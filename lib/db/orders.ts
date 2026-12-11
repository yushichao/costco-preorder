import "server-only";
import { getSql } from "@/lib/db/client";
import type {
  CheckoutFormData,
  Order,
  OrderItem,
  OrderStatus,
  RequestedProduct,
  OrderPurchase,
} from "@/lib/types";

interface OrderRow {
  id: string;
  customer_name: string;
  phone: string;
  address: string;
  notes: string;
  total: number;
  status: OrderStatus;
  created_at: Date;
  requested_products: RequestedProduct[];
  purchase?: OrderPurchase | null;
  paid_at?: Date | null;
}

interface OrderItemRow {
  order_id: string;
  product_id: string | null;
  product_name: string;
  product_name_ja: string;
  unit: string;
  unit_price: number;
  quantity: number;
  subtotal: number;
}

interface ProductOrderRow {
  id: string;
  name: string;
  name_ja: string;
  unit: string;
  price: number;
  stock: number;
}

export interface CreateOrderInput {
  items: { productId: string; quantity: number }[];
  requestedProducts: RequestedProduct[];
  formData: CheckoutFormData;
}

function mapOrderItem(row: OrderItemRow): OrderItem {
  return {
    productId: row.product_id,
    productName: row.product_name,
    productNameJa: row.product_name_ja,
    unit: row.unit,
    unitPrice: row.unit_price,
    quantity: row.quantity,
    subtotal: row.subtotal,
  };
}

function mapOrder(row: OrderRow, items: OrderItemRow[]): Order {
  return {
    id: row.id,
    items: items.map(mapOrderItem),
    requestedProducts: row.requested_products,
    purchase: row.purchase ?? null,
    paidAt: row.paid_at?.toISOString() ?? null,
    total: row.total,
    formData: {
      customerName: row.customer_name,
      phone: row.phone,
      address: row.address,
      notes: row.notes,
    },
    createdAt: row.created_at.toISOString(),
    status: row.status,
  };
}

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const sql = getSql();
  return sql.begin(async (transaction) => {
    const requestedItems = new Map<string, number>();
    for (const item of input.items) {
      requestedItems.set(
        item.productId,
        (requestedItems.get(item.productId) ?? 0) + item.quantity,
      );
    }
    const productIds = [...requestedItems.keys()];
    const products = productIds.length === 0 ? [] : await transaction<ProductOrderRow[]>`
      select id, name, name_ja, unit, price, stock
      from public.products
      where id = any(${productIds}) and active = true
      for update
    `;

    if (products.length !== productIds.length) {
      throw new Error("部分商品不存在或已下架");
    }

    const lines: OrderItem[] = products.map((product) => {
      const quantity = requestedItems.get(product.id) ?? 0;
      if (quantity <= 0 || quantity > product.stock) {
        throw new Error(`${product.name} 剩余可接单数量不足`);
      }
      return {
        productId: product.id,
        productName: product.name,
        productNameJa: product.name_ja,
        unit: product.unit,
        unitPrice: product.price,
        quantity,
        subtotal: product.price * quantity,
      };
    });

    const total = lines.reduce((sum, item) => sum + item.subtotal, 0);
    const orderId = `ORD-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomUUID()
      .slice(0, 6)
      .toUpperCase()}`;
    const [orderRow] = await transaction<OrderRow[]>`
      insert into public.orders (
        id, customer_name, phone, address, notes, total, status, requested_products
      ) values (
        ${orderId}, ${input.formData.customerName}, ${input.formData.phone},
        ${input.formData.address}, ${input.formData.notes}, ${total}, 'pending', ${transaction.json(input.requestedProducts.map(({name, quantity, details}) => ({name, quantity, details})))}
      )
      returning id, customer_name, phone, address, notes, total, status,
        created_at, requested_products
    `;

    for (const line of lines) {
      await transaction`
        insert into public.order_items (
          order_id, product_id, product_name, product_name_ja, unit,
          unit_price, quantity, subtotal
        ) values (
          ${orderId}, ${line.productId}, ${line.productName},
          ${line.productNameJa}, ${line.unit}, ${line.unitPrice},
          ${line.quantity}, ${line.subtotal}
        )
      `;
      await transaction`
        update public.products
        set stock = stock - ${line.quantity}
        where id = ${line.productId}
      `;
    }

    return mapOrder(orderRow, lines.map((line) => ({
      order_id: orderId,
      product_id: line.productId,
      product_name: line.productName,
      product_name_ja: line.productNameJa,
      unit: line.unit,
      unit_price: line.unitPrice,
      quantity: line.quantity,
      subtotal: line.subtotal,
    })));
  });
}

export async function listOrders(): Promise<Order[]> {
  const sql = getSql();
  const orders = await sql<OrderRow[]>`
    select id, customer_name, phone, address, notes, total, status, created_at, requested_products, purchase, paid_at
    from public.orders
    order by created_at desc
  `;
  if (orders.length === 0) return [];

  const orderIds = orders.map((order) => order.id);
  const items = await sql<OrderItemRow[]>`
    select order_id, product_id, product_name, product_name_ja, unit,
      unit_price, quantity, subtotal
    from public.order_items
    where order_id = any(${orderIds})
    order by id
  `;

  return orders.map((order) =>
    mapOrder(
      order,
      items.filter((item) => item.order_id === order.id),
    ),
  );
}

export async function findCustomerOrders(phone: string) {
  const sql = getSql();
  const orders = await sql<OrderRow[]>`
    select id, customer_name, phone, address, notes, total, status, created_at,
      requested_products, purchase, paid_at
    from public.orders
    where regexp_replace(phone, '[^0-9]', '', 'g') = ${phone}
    order by created_at desc
    limit 20
  `;
  if (orders.length === 0) return [];

  const orderIds = orders.map((order) => order.id);
  const items = await sql<OrderItemRow[]>`
    select order_id, product_name, quantity, subtotal
    from public.order_items
    where order_id = any(${orderIds})
    order by id
  `;

  return orders.map((order) => ({
    id: order.id,
    createdAt: order.created_at.toISOString(),
    status: order.status,
    total: order.purchase?.total ?? order.total,
    items: items.filter((item) => item.order_id === order.id).map((item) => ({
      name: item.product_name,
      quantity: item.quantity,
      subtotal: item.subtotal,
    })),
    requestedProducts: order.requested_products.map(({name, quantity}) => ({name, quantity})),
  }));
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
): Promise<boolean> {
  const sql = getSql();
  const result = await sql`
    update public.orders set status = ${status} where id = ${id}
      and (status <> 'completed' or status = ${status})
      and (paid_at is null or ${status} <> 'cancelled')
  `;
  return result.count > 0;
}
