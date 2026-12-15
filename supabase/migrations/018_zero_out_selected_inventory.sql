update public.products
set stock = 0
where category_slug in ('vegetables', 'fruits', 'bakery')
   or id = 'prod-costco-96692';
