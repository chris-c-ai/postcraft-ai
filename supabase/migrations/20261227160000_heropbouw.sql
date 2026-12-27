-- PostCraft AI, heropbouw. Staat naast de oude tabellen `users` en `posts`; die blijven onaangeroerd.
-- Regel: een gebruiker leest enkel zijn eigen gegevens. Plan, verbruik en teksten schrijft alleen de server.

create table public.plannen (
  code text primary key,
  naam text not null,
  prijs_cent integer not null check (prijs_cent >= 0),
  posts_per_maand integer not null check (posts_per_maand > 0),
  volgorde integer not null
);
insert into public.plannen values
  ('gratis', 'Gratis', 0, 10, 1),
  ('pro', 'Pro', 1900, 200, 2),
  ('agency', 'Agency', 4900, 1000, 3);

create table public.profielen (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  plan text not null default 'gratis' references public.plannen(code),
  stripe_klant_id text unique,
  abonnement_id text unique,
  abonnement_status text,
  periode_tot timestamptz,
  stopt_op timestamptz,
  gemaakt_op timestamptz not null default now()
);

create table public.verbruik (
  gebruiker_id uuid not null references public.profielen(id) on delete cascade,
  maand date not null,
  aantal integer not null default 0 check (aantal >= 0),
  primary key (gebruiker_id, maand)
);

create table public.berichten (
  id uuid primary key default gen_random_uuid(),
  gebruiker_id uuid not null references public.profielen(id) on delete cascade,
  notitie text not null,
  platform text not null check (platform in ('linkedin', 'instagram', 'facebook', 'x')),
  toon text not null,
  taal text not null,
  tekst text not null,
  herschrijvingen integer not null default 0 check (herschrijvingen between 0 and 5),
  gemaakt_op timestamptz not null default now()
);
create index berichten_gebruiker_idx on public.berichten (gebruiker_id, gemaakt_op desc);

-- Vorige teksten van een bericht, zodat een herschrijving nooit iets kwijtmaakt.
create table public.versies (
  id bigint generated always as identity primary key,
  bericht_id uuid not null references public.berichten(id) on delete cascade,
  tekst text not null,
  opmerking text,
  gemaakt_op timestamptz not null default now()
);
create index versies_bericht_idx on public.versies (bericht_id, id desc);

alter table public.plannen enable row level security;
alter table public.profielen enable row level security;
alter table public.verbruik enable row level security;
alter table public.berichten enable row level security;
alter table public.versies enable row level security;

revoke all on public.plannen, public.profielen, public.verbruik, public.berichten, public.versies from anon, authenticated;
grant select on public.plannen to anon, authenticated;
grant select on public.profielen, public.verbruik, public.berichten, public.versies to authenticated;
grant delete on public.berichten to authenticated;
grant all on public.plannen, public.profielen, public.verbruik, public.berichten, public.versies to service_role;

create policy plannen_lezen on public.plannen for select to anon, authenticated using (true);
create policy profiel_lezen on public.profielen for select to authenticated using (id = (select auth.uid()));
create policy verbruik_lezen on public.verbruik for select to authenticated using (gebruiker_id = (select auth.uid()));
create policy bericht_lezen on public.berichten for select to authenticated using (gebruiker_id = (select auth.uid()));
create policy bericht_wissen on public.berichten for delete to authenticated using (gebruiker_id = (select auth.uid()));
create policy versie_lezen on public.versies for select to authenticated
  using (exists (select 1 from public.berichten b where b.id = bericht_id and b.gebruiker_id = (select auth.uid())));

-- Nieuwe login krijgt automatisch een gratis profiel.
create function public.pc_nieuw_profiel() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profielen (id, email) values (new.id, coalesce(new.email, '')) on conflict (id) do nothing;
  return new;
end $$;
create trigger pc_nieuw_profiel after insert on auth.users for each row execute function public.pc_nieuw_profiel();
insert into public.profielen (id, email) select id, coalesce(email, '') from auth.users on conflict (id) do nothing;

create function public.pc_maand() returns date language sql stable set search_path = '' as
$$ select date_trunc('month', now() at time zone 'Europe/Brussels')::date $$;

-- Reserveert posts vóór de AI-oproep, in één stap, zodat gelijktijdige klikken de limiet niet omzeilen.
-- Geeft false terug als er niet genoeg over is.
create function public.pc_reserveer(p_gebruiker uuid, p_aantal integer) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_limiet integer; v_maand date := public.pc_maand();
begin
  if p_aantal < 1 then raise exception 'ongeldig aantal'; end if;
  select pl.posts_per_maand into v_limiet from public.profielen p join public.plannen pl on pl.code = p.plan where p.id = p_gebruiker;
  if v_limiet is null then return false; end if;
  insert into public.verbruik values (p_gebruiker, v_maand, 0) on conflict do nothing;
  update public.verbruik set aantal = aantal + p_aantal
    where gebruiker_id = p_gebruiker and maand = v_maand and aantal + p_aantal <= v_limiet;
  return found;
end $$;

create function public.pc_geef_terug(p_gebruiker uuid, p_aantal integer) returns void
language sql security definer set search_path = '' as $$
  update public.verbruik set aantal = greatest(0, aantal - p_aantal) where gebruiker_id = p_gebruiker and maand = public.pc_maand();
$$;

-- Telt een herschrijving (max. 5 per bericht). Geeft niets terug als het bericht niet van de gebruiker is of het maximum bereikt is.
create function public.pc_start_herschrijving(p_gebruiker uuid, p_bericht uuid) returns setof public.berichten
language sql security definer set search_path = '' as $$
  update public.berichten set herschrijvingen = herschrijvingen + 1
    where id = p_bericht and gebruiker_id = p_gebruiker and herschrijvingen < 5 returning *;
$$;

create function public.pc_stop_herschrijving(p_bericht uuid) returns void
language sql security definer set search_path = '' as $$
  update public.berichten set herschrijvingen = greatest(0, herschrijvingen - 1) where id = p_bericht;
$$;

create function public.pc_bewaar_herschrijving(p_bericht uuid, p_tekst text, p_opmerking text) returns setof public.berichten
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.versies (bericht_id, tekst, opmerking) select id, tekst, p_opmerking from public.berichten where id = p_bericht for update;
  return query update public.berichten set tekst = p_tekst where id = p_bericht returning *;
end $$;

-- Deze functies zijn enkel voor de server.
revoke execute on function public.pc_nieuw_profiel(), public.pc_maand(), public.pc_reserveer(uuid, integer), public.pc_geef_terug(uuid, integer),
  public.pc_start_herschrijving(uuid, uuid), public.pc_stop_herschrijving(uuid), public.pc_bewaar_herschrijving(uuid, text, text)
  from public, anon, authenticated;
grant execute on function public.pc_maand(), public.pc_reserveer(uuid, integer), public.pc_geef_terug(uuid, integer),
  public.pc_start_herschrijving(uuid, uuid), public.pc_stop_herschrijving(uuid), public.pc_bewaar_herschrijving(uuid, text, text) to service_role;
