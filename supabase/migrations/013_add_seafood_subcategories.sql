alter table public.products
  add column seafood_type text check (
    seafood_type is null or seafood_type in ('seafood', 'prepared-food')
  );

update public.products
set seafood_type = case
  when id = 'prod-costco-96692' then 'prepared-food'
  else 'seafood'
end
where category_slug = 'seafood';
