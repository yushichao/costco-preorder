alter table public.products
  add column drink_type text check (
    drink_type is null or drink_type in (
      'water',
      'dairy',
      'juice',
      'sparkling',
      'tea-coffee'
    )
  );
