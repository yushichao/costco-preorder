insert into public.products (
  id,
  name,
  name_ja,
  description,
  price,
  stock,
  category_slug,
  drink_type,
  unit,
  popular,
  active,
  image_path
)
values (
  'prod-costco-82679',
  '烤红薯条 700 g 大包装',
  '焼き芋スティック700g 50g x 14本入り',
  '精选熟成红薯制成，天然香甜、软糯有嚼劲；无添加砂糖和保存料。50 g 独立包装共 14 条，可直接食用或加热后享用。',
  2138,
  3,
  'snacks',
  null,
  '700 g（50 g × 14 条）',
  false,
  true,
  'https://www.costco.co.jp/medias/sys_master/images/h57/h7c/434161948721182.jpg'
)
on conflict (id) do update set
  name = excluded.name,
  name_ja = excluded.name_ja,
  description = excluded.description,
  price = excluded.price,
  stock = excluded.stock,
  category_slug = excluded.category_slug,
  drink_type = excluded.drink_type,
  unit = excluded.unit,
  popular = excluded.popular,
  active = excluded.active,
  image_path = excluded.image_path;
