alter table public.orders
  add column purchase jsonb,
  add column paid_at timestamptz;
