insert into public.products (
  id,
  name,
  name_ja,
  description,
  price,
  stock,
  category_slug,
  drink_type,
  seafood_type,
  unit,
  popular,
  active,
  image_path
)
values (
  'prod-tiktok-1738925699551692079',
  '蓝莓毛绒钥匙扣',
  'ブルーベリー ぬいぐるみキーホルダー',
  '蓝莓造型毛绒挂件，深蓝色，附带珠链。尺寸约 7.5 × 14 × 3 cm，适合作为包包装饰或随身小物。',
  960,
  3,
  'lifestyle',
  null,
  null,
  '约 7.5 × 14 × 3 cm / 1 个',
  false,
  true,
  '/products/blueberry-plush-keychain.webp'
)
on conflict (id) do update set
  name = excluded.name,
  name_ja = excluded.name_ja,
  description = excluded.description,
  price = excluded.price,
  stock = excluded.stock,
  category_slug = excluded.category_slug,
  drink_type = excluded.drink_type,
  seafood_type = excluded.seafood_type,
  unit = excluded.unit,
  popular = excluded.popular,
  active = excluded.active,
  image_path = excluded.image_path;
