const storageBaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");

export function isCostcoProductImage(value: unknown): value is `https://www.costco.co.jp/${string}` {
  return typeof value === "string" &&
    /^https:\/\/www\.costco\.co\.jp\/medias\/sys_master\/images\/[a-z0-9]+\/[a-z0-9]+\/\d+\.jpg$/i.test(value);
}

export function isLocalProductImage(value: unknown): value is `/products/${string}.webp` {
  return typeof value === "string" && /^\/products\/[a-z0-9][a-z0-9-]*\.webp$/i.test(value);
}

export function getProductImageUrl(path: string | null): string | null {
  if (isCostcoProductImage(path)) return path;
  if (isLocalProductImage(path)) return path;
  if (!storageBaseUrl || !path) return null;
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  return `${storageBaseUrl}/storage/v1/object/public/product-images/${encodedPath}`;
}
