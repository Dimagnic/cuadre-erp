create table public.cuadres (
  id uuid primary key default gen_random_uuid(),
  usuario uuid not null default auth.uid() references auth.users(id) on delete cascade,
  creado timestamptz not null default now(),
  archivo_origen text not null,
  archivo_destino text not null,
  total_origen bigint not null,      -- centavos
  total_llego bigint not null,
  total_apartado bigint not null,
  filas_apartadas integer not null
);

alter table public.cuadres enable row level security;

create policy "ver mis cuadres" on public.cuadres
  for select to authenticated using (usuario = auth.uid());
create policy "crear mis cuadres" on public.cuadres
  for insert to authenticated with check (usuario = auth.uid());

revoke all on public.cuadres from anon;
grant select, insert on public.cuadres to authenticated;
