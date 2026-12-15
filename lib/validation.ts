import { isCostcoProductImage, isLocalProductImage } from "@/lib/utils/product-image-url";
import type { CategorySlug, CheckoutFormData, DrinkType, Product, SeafoodType } from "@/lib/types";

const categorySlugs = new Set<CategorySlug>([
  "vegetables",
  "frozen-food",
  "snacks",
  "drinks",
  "instant-noodles",
  "seasonings",
  "pantry",
  "seafood",
  "fruits",
  "bakery",
  "lifestyle",
]);

export function parseProductInput(value: unknown): Omit<Product, "id"> | null {
  if (!value || typeof value !== "object") return null;
  const input = value as Record<string, unknown>;
  const categorySlug = input.categorySlug as CategorySlug;
  const imagePath = input.imagePath;
  const drinkTypes = new Set<DrinkType>(["water", "dairy", "juice", "sparkling", "tea-coffee"]);
  const seafoodTypes = new Set<SeafoodType>(["seafood", "prepared-food"]);
  const drinkType = input.drinkType;
  const seafoodType = input.seafoodType;
  const originalPrice = input.originalPrice;
  if (
    typeof input.name !== "string" ||
    !input.name.trim() ||
    typeof input.nameJa !== "string" ||
    typeof input.description !== "string" ||
    typeof input.price !== "number" ||
    !Number.isInteger(input.price) ||
    input.price < 0 ||
    !(originalPrice === undefined || originalPrice === null || (typeof originalPrice === "number" && Number.isInteger(originalPrice) && originalPrice > input.price)) ||
    typeof input.stock !== "number" ||
    !Number.isInteger(input.stock) ||
    input.stock < 0 ||
    !categorySlugs.has(categorySlug) ||
    !(drinkType === undefined || drinkType === null || (typeof drinkType === "string" && drinkTypes.has(drinkType as DrinkType))) ||
    !(seafoodType === undefined || seafoodType === null || (typeof seafoodType === "string" && seafoodTypes.has(seafoodType as SeafoodType))) ||
    typeof input.unit !== "string" ||
    !input.unit.trim() ||
    typeof input.active !== "boolean" ||
    !(
      imagePath === null ||
      isCostcoProductImage(imagePath) ||
      isLocalProductImage(imagePath) ||
      (typeof imagePath === "string" &&
        /^products\/[0-9a-f-]{36}\.webp$/.test(imagePath))
    )
  ) {
    return null;
  }
  return {
    name: input.name.trim(),
    nameJa: input.nameJa.trim(),
    description: input.description.trim(),
    price: input.price,
    originalPrice: (originalPrice as number | null | undefined) ?? null,
    stock: input.stock,
    categorySlug: categorySlug === "fruits" ? "vegetables" : categorySlug,
    drinkType: categorySlug === "drinks" ? (drinkType as DrinkType | null | undefined) ?? null : null,
    seafoodType: categorySlug === "seafood" ? (seafoodType as SeafoodType | null | undefined) ?? null : null,
    unit: input.unit.trim(),
    popular: Boolean(input.popular),
    active: input.active,
    imagePath,
  };
}

export function parseCheckoutFormData(value: unknown): CheckoutFormData | null {
  if (!value || typeof value !== "object") return null;
  const input = value as Record<string, unknown>;
  if (
    typeof input.customerName !== "string" ||
    !input.customerName.trim() ||
    typeof input.phone !== "string" ||
    !/^[0-9+()\-\s]{8,20}$/.test(input.phone.trim()) ||
    typeof input.address !== "string" ||
    !/^[abc]\s*栋?\s*\d{1,5}$/i.test(input.address.trim()) ||
    typeof input.notes !== "string" ||
    input.notes.length > 300
  ) {
    return null;
  }
  return {
    customerName: input.customerName.trim(),
    phone: input.phone.trim(),
    address: input.address.trim().replace(/\s*栋?\s*/i, "").toUpperCase(),
    notes: input.notes.trim(),
  };
}
