alter table public.products
  drop constraint if exists products_category_slug_check;

alter table public.products
  add constraint products_category_slug_check check (
    category_slug in (
      'vegetables',
      'frozen-food',
      'snacks',
      'drinks',
      'instant-noodles',
      'seasonings',
      'pantry',
      'seafood',
      'fruits',
      'bakery',
      'lifestyle'
    )
  );

insert into public.products (
  id,
  name,
  name_ja,
  description,
  price,
  original_price,
  stock,
  category_slug,
  drink_type,
  seafood_type,
  unit,
  popular,
  active,
  image_path
)
values
  (
    'prod-costco-70105',
    '国産水煮竹笋 900g',
    '国産たけのこ水煮 450g x 2パック',
    '国産竹笋水煮，450g × 2 袋。Costco 仓库店邮件活动价有效至 2026 年 12 月 20 日；采购价和库存以采购当日门店为准。',
    1798,
    1998,
    3,
    'pantry',
    null,
    null,
    '900 g（450 g × 2 袋）',
    false,
    true,
    'https://www.costco.co.jp/medias/sys_master/images/hbb/h19/521760112574494.jpg'
  ),
  (
    'prod-costco-567749',
    '韩国调味海苔碎 240g',
    '韓国味付けのりフレーク 80g x 3袋',
    '香脆海苔碎，带芝麻香，80g × 3 袋。Costco 仓库店邮件活动价有效至 2026 年 12 月 20 日；采购价和库存以采购当日门店为准。',
    1358,
    1698,
    3,
    'pantry',
    null,
    null,
    '240 g（80 g × 3 袋）',
    false,
    true,
    'https://www.costco.co.jp/medias/sys_master/images/h13/h0d/509715543457822.jpg'
  ),
  (
    'prod-costco-574036',
    '新宿中村屋牛肉咖喱 10 袋装',
    '新宿中村屋ビーフカリー 200g x 10袋',
    '香浓牛肉咖喱，200g × 10 袋。Costco 仓库店邮件活动价有效至 2026 年 12 月 20 日；采购价和库存以采购当日门店为准。',
    1518,
    1898,
    3,
    'instant-noodles',
    null,
    null,
    '200 g × 10 袋',
    false,
    true,
    'https://www.costco.co.jp/medias/sys_master/images/hec/hb9/449772268126238.jpg'
  ),
  (
    'prod-costco-83116',
    '北海道产七星米 无洗米 5kg',
    '北海道産ななつぼし 無洗米 5kg',
    '北海道产七星米，已加工为无洗米。Costco 仓库店邮件活动价有效至 2026 年 12 月 20 日；采购价和库存以采购当日门店为准。',
    2248,
    2548,
    3,
    'pantry',
    null,
    null,
    '5 kg',
    false,
    true,
    'https://www.costco.co.jp/medias/sys_master/images/he7/hc2/432975451947038.jpg'
  ),
  (
    'prod-costco-76839',
    'New Kure 保鲜膜 30cm × 50m 4 卷',
    'ニュークレラップ 30cm x 50m 4本',
    '30cm × 50m 保鲜膜，4 卷装。Costco 仓库店邮件活动价有效至 2026 年 12 月 20 日；采购价和库存以采购当日门店为准。',
    1368,
    1718,
    3,
    'lifestyle',
    null,
    null,
    '30 cm × 50 m × 4 卷',
    false,
    true,
    'https://www.costco.co.jp/medias/sys_master/images/h6b/hf7/379428176756766.jpg'
  ),
  (
    'prod-costco-95120',
    '冷冻刺身用扇贝柱 1kg',
    '冷凍 刺身用ホタテ貝柱 1kg',
    '冷冻去壳扇贝柱，1kg。Costco 仓库店邮件活动价有效至 2026 年 12 月 20 日；采购价和库存以采购当日门店为准。商品实拍图待补。',
    5580,
    6980,
    3,
    'frozen-food',
    null,
    null,
    '1 kg',
    false,
    true,
    null
  )
on conflict (id) do update set
  name = excluded.name,
  name_ja = excluded.name_ja,
  description = excluded.description,
  price = excluded.price,
  original_price = excluded.original_price,
  stock = excluded.stock,
  category_slug = excluded.category_slug,
  drink_type = excluded.drink_type,
  seafood_type = excluded.seafood_type,
  unit = excluded.unit,
  popular = excluded.popular,
  active = excluded.active,
  image_path = excluded.image_path;
