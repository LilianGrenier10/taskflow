-- ============================================================
-- TaskFlow — Schema SQL + RLS
-- À exécuter dans l'éditeur SQL de votre projet Supabase
-- ============================================================

-- Activer l'extension uuid
create extension if not exists "uuid-ossp";

-- ------------------------------------------------------------
-- Table : projets
-- ------------------------------------------------------------
create table if not exists projets (
  id            uuid primary key default uuid_generate_v4(),
  nom           text not null check (char_length(nom) between 1 and 120),
  description   text,
  statut        text not null default 'actif' check (statut in ('actif', 'archive')),
  deadline      date,
  user_id       uuid not null references auth.users(id) on delete cascade,
  cree_le       timestamptz not null default now(),
  mis_a_jour_le timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Table : taches
-- ------------------------------------------------------------
create table if not exists taches (
  id            uuid primary key default uuid_generate_v4(),
  projet_id     uuid not null references projets(id) on delete cascade,
  titre         text not null check (char_length(titre) between 1 and 200),
  description   text,
  statut        text not null default 'a_faire' check (statut in ('a_faire', 'en_cours', 'termine', 'en_retard')),
  assignee      text,
  deadline      date,
  user_id       uuid not null references auth.users(id) on delete cascade,
  cree_le       timestamptz not null default now(),
  mis_a_jour_le timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Trigger : mise à jour auto de mis_a_jour_le
-- ------------------------------------------------------------
create or replace function set_updated_at()
returns trigger as $$
begin
  new.mis_a_jour_le = now();
  return new;
end;
$$ language plpgsql;

create trigger projets_updated_at
  before update on projets
  for each row execute function set_updated_at();

create trigger taches_updated_at
  before update on taches
  for each row execute function set_updated_at();

-- ------------------------------------------------------------
-- RLS — Row Level Security
-- ------------------------------------------------------------
alter table projets enable row level security;
alter table taches  enable row level security;

-- Projets : un utilisateur ne voit et ne touche que les siens
create policy "projets_user_only" on projets
  for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Tâches : même règle, et vérifie que le projet parent appartient à l'utilisateur
create policy "taches_user_only" on taches
  for all
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from projets
      where projets.id = taches.projet_id
        and projets.user_id = auth.uid()
    )
  );

-- ------------------------------------------------------------
-- Index utiles
-- ------------------------------------------------------------
create index if not exists idx_taches_projet_id on taches(projet_id);
create index if not exists idx_taches_user_id   on taches(user_id);
create index if not exists idx_projets_user_id  on projets(user_id);
create index if not exists idx_taches_deadline  on taches(deadline) where statut != 'termine';
