create table public.preorder_settings (
  singleton boolean primary key default true check (singleton),
  enabled boolean not null,
  cutoff timestamptz,
  pickup text not null check (char_length(pickup) <= 500),
  check (not enabled or (cutoff is not null and btrim(pickup) <> ''))
);

alter table public.preorder_settings enable row level security;
revoke all on public.preorder_settings from anon, authenticated;
