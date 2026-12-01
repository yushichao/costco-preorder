alter table public.orders
add column requested_products jsonb not null default '[]'::jsonb
check (jsonb_typeof(requested_products) = 'array');
