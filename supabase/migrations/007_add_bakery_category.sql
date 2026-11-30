alter table public.products
drop constraint products_category_slug_check;

alter table public.products
add constraint products_category_slug_check check (
  category_slug in (
    'vegetables',
    'frozen-food',
    'snacks',
    'drinks',
    'instant-noodles',
    'seasonings',
    'seafood',
    'fruits',
    'prepared-food',
    'bakery'
  )
);

update public.products
set category_slug = 'bakery'
where id in ('prod-costco-93009', 'prod-costco-93307')
  and category_slug = 'prepared-food';
