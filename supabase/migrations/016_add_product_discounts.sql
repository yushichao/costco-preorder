alter table public.products
  add column original_price integer check (
    original_price is null or original_price > price
  );

update public.products
set
  name = '蓝莓毛绒挂件公仔',
  price = 108,
  original_price = 680
where id = 'prod-tiktok-1738925699551692079';
