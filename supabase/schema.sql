-- ============================================================
-- Carnet d'Entretiens — Schema Supabase
-- À exécuter dans : Supabase Dashboard > SQL Editor > New query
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
    power integer,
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

-- Sécurité : carnet familial partagé.
-- Tous les utilisateurs connectés (authenticated) peuvent lire et modifier
-- les mêmes données. Seule la clé "anon" publique est utilisée côté app.
alter table public.vehicles enable row level security;
alter table public.entretiens enable row level security;
alter table public.factures enable row level security;

create policy "partage_vehicles" on public.vehicles
    for all to authenticated using (true) with check (true);

create policy "partage_entretiens" on public.entretiens
    for all to authenticated using (true) with check (true);

create policy "partage_factures" on public.factures
    for all to authenticated using (true) with check (true);
