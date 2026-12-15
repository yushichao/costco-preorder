import "server-only";
import { getSql } from "@/lib/db/client";
import type { CategorySlug, Product } from "@/lib/types";

interface ProductRow {
  id: string;
  name: string;
  name_ja: string;
  description: string;
  price: number;
  original_price: number | null;
  stock: number;
  category_slug: CategorySlug;
  drink_type: Product["drinkType"];
  seafood_type: Product["seafoodType"];
  unit: string;
  popular: boolean;
  active: boolean;
  image_path: string | null;
}

function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    nameJa: row.name_ja,
    description: row.description,
    price: row.price,
    originalPrice: row.original_price,
    stock: row.stock,
    categorySlug: row.category_slug === "fruits" ? "vegetables" : row.category_slug,
    drinkType: row.drink_type ?? null,
    seafoodType: row.seafood_type ?? null,
    unit: row.unit,
    popular: row.popular,
    active: row.active,
    imagePath: row.image_path,
  };
}

export async function getProductById(id: string): Promise<Product | null> {
  const sql = getSql();
  const [row] = await sql<ProductRow[]>`
    select id, name, name_ja, description, price, original_price, stock, category_slug, drink_type, seafood_type,
      unit, popular, active, image_path
    from public.products
    where id = ${id}
  `;
  return row ? mapProduct(row) : null;
}

export async function listPublicProducts(): Promise<Product[]> {
  const sql = getSql();
  const rows = await sql<ProductRow[]>`
    select id, name, name_ja, description, price, original_price, stock, category_slug, drink_type, seafood_type,
      unit, popular, active, image_path
    from public.products
    where active = true
    order by created_at, id
  `;
  return rows.map(mapProduct);
}

export async function listAllProducts(): Promise<Product[]> {
  const sql = getSql();
  const rows = await sql<ProductRow[]>`
    select id, name, name_ja, description, price, original_price, stock, category_slug, drink_type, seafood_type,
      unit, popular, active, image_path
    from public.products
    order by created_at, id
  `;
  return rows.map(mapProduct);
}

export async function createProduct(
  product: Omit<Product, "id">,
): Promise<Product> {
  const sql = getSql();
  const id = `prod-${crypto.randomUUID()}`;
  const [row] = await sql<ProductRow[]>`
    insert into public.products (
      id, name, name_ja, description, price, original_price, stock, category_slug, drink_type, seafood_type,
      unit, popular, active, image_path
    ) values (
      ${id}, ${product.name}, ${product.nameJa}, ${product.description},
      ${product.price}, ${product.originalPrice}, ${product.stock}, ${product.categorySlug}, ${product.drinkType}, ${product.seafoodType},
      ${product.unit}, ${Boolean(product.popular)}, ${product.active},
      ${product.imagePath}
    )
    returning id, name, name_ja, description, price, stock, category_slug,
      original_price, drink_type, seafood_type, unit, popular, active, image_path
  `;
  return mapProduct(row);
}

export async function updateProduct(
  id: string,
  product: Omit<Product, "id">,
): Promise<Product | null> {
  const sql = getSql();
  const [row] = await sql<ProductRow[]>`
    update public.products set
      name = ${product.name},
      name_ja = ${product.nameJa},
      description = ${product.description},
      price = ${product.price},
      original_price = ${product.originalPrice},
      stock = ${product.stock},
      category_slug = ${product.categorySlug},
      drink_type = ${product.drinkType},
      seafood_type = ${product.seafoodType},
      unit = ${product.unit},
      popular = ${Boolean(product.popular)},
      active = ${product.active},
      image_path = ${product.imagePath}
    where id = ${id}
    returning id, name, name_ja, description, price, stock, category_slug,
      original_price, drink_type, seafood_type, unit, popular, active, image_path
  `;
  return row ? mapProduct(row) : null;
}
