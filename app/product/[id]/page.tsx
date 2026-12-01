import { ProductDetailContent } from "@/components/product/ProductDetailContent";
import { getProductById } from "@/lib/db/products";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: ProductPageProps) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product?.active) {
    return { title: "商品未找到" };
  }

  return {
    title: `${product.name} | Costco 好物代买`,
    description: product.description,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  return <ProductDetailContent id={id} />;
}
