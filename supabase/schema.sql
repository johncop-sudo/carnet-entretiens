-- ============================================================
-- Carnet d'Entretiens — Schema Supabase
-- À exécuter dans : Supabase Dashboard > SQL Editor > New query
-- Script idempotent : peut être rejoué sans erreur.
-- ============================================================

-- Table des véhicules
create table if not exists public.vehicles (
    id bigint generated always as identity primary key,
    name text not null,
    plate text,
    brand text,
    model text,
    serial text,
    first_registration date,
    engine text,
    tires text,
    gearbox text,
    timing text,
    fuel text,
    oil text,
    dpf text,
    adblue text,
    mileage integer,
    created_at timestamptz default now()
);

-- Table des entretiens planifiés
create table if not exists public.entretiens (
    id bigint generated always as identity primary key,
    vehicle_id bigint references public.vehicles(id) on delete cascade,
    type text not null,
    frequency_type text,
    interval_km integer,
    interval_months integer,
    last_date date,
    last_km integer,
    notes text,
    created_at timestamptz default now()
);

-- Échéances directes paramétrables dans la fiche véhicule
alter table public.entretiens add column if not exists next_date date;
alter table public.entretiens add column if not exists next_km integer;

-- Type de boîte de vitesses du véhicule (manuelle / automatique)
alter table public.vehicles add column if not exists gearbox text;

-- Dimension/type de pneus du véhicule (ex. 215/55 R17)
alter table public.vehicles add column if not exists tires text;

-- Table des factures
create table if not exists public.factures (
    id bigint generated always as identity primary key,
    vehicle_id bigint references public.vehicles(id) on delete cascade,
    date date not null,
    km integer not null,
    types text[],
    garage text,
    montant numeric,
    notes text,
    created_at timestamptz default now()
);

-- Table des pleins d'essence
create table if not exists public.fillups (
    id bigint generated always as identity primary key,
    vehicle_id bigint references public.vehicles(id) on delete cascade,
    date date not null,
    km integer not null,
    total_cost numeric not null,
    price_per_liter numeric,
    liters numeric,
    notes text,
    created_at timestamptz default now()
);

-- Sécurité : carnet familial partagé.
-- Tous les utilisateurs connectés (authenticated) peuvent lire et modifier
-- les mêmes données. Seule la clé "publishable" publique est utilisée côté app.
alter table public.vehicles enable row level security;
alter table public.entretiens enable row level security;
alter table public.factures enable row level security;
alter table public.fillups enable row level security;

-- Policies idempotentes (créées uniquement si absentes)
do $$
begin
    if not exists (select 1 from pg_policies where polname = 'partage_vehicles' and tablename = 'vehicles') then
        create policy "partage_vehicles" on public.vehicles for all to authenticated using (true) with check (true);
    end if;
    if not exists (select 1 from pg_policies where polname = 'partage_entretiens' and tablename = 'entretiens') then
        create policy "partage_entretiens" on public.entretiens for all to authenticated using (true) with check (true);
    end if;
    if not exists (select 1 from pg_policies where polname = 'partage_factures' and tablename = 'factures') then
        create policy "partage_factures" on public.factures for all to authenticated using (true) with check (true);
    end if;
    if not exists (select 1 from pg_policies where polname = 'partage_fillups' and tablename = 'fillups') then
        create policy "partage_fillups" on public.fillups for all to authenticated using (true) with check (true);
    end if;
end $$;
