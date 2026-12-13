export type CategorySlug =
  | "vegetables"
  | "frozen-food"
  | "snacks"
  | "drinks"
  | "instant-noodles"
  | "seasonings"
  | "seafood"
  | "fruits"
  | "prepared-food"
  | "bakery";

export type DrinkType = "water" | "dairy" | "juice" | "sparkling" | "tea-coffee";

export interface Category {
  id: string;
  slug: CategorySlug;
  name: string;
  nameJa: string;
  description: string;
  emoji: string;
}

export interface Product {
  id: string;
  name: string;
  nameJa: string;
  description: string;
  price: number;
  stock: number;
  active: boolean;
  imagePath: string | null;
  categorySlug: CategorySlug;
  drinkType: DrinkType | null;
  unit: string;
  popular?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface RequestedProduct {
  name: string;
  quantity: number;
  details: string;
}

export interface CheckoutFormData {
  customerName: string;
  phone: string;
  address: string;
  notes: string;
}

export interface PurchaseInput {
  missing?: boolean;
  source: "original" | "requested" | "catalog" | "manual";
  ref: string;
  quantity: number;
  unitPrice: number;
}

export interface PurchaseLine extends PurchaseInput {
  productId: string | null;
  name: string;
}

export interface OrderPurchase {
  revision: number;
  lines: PurchaseLine[];
  total: number;
}

export interface Order {
  id: string;
  items: OrderItem[];
  requestedProducts: RequestedProduct[];
  total: number;
  formData: CheckoutFormData;
  createdAt: string;
  status: OrderStatus;
  purchase?: OrderPurchase | null;
  paidAt?: string | null;
}

export interface OrderItem {
  productId: string | null;
  productName: string;
  productNameJa: string;
  unit: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "completed"
  | "cancelled";
