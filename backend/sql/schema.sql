-- Esquema de la API KYB. Se puede ejecutar varias veces: no borra ni modifica tablas existentes.
-- PostgreSQL 13 o posterior. Deducido de las consultas del código, no copiado de una base en uso.

begin;

create table if not exists kyb_cases (
  id uuid primary key default gen_random_uuid(),
  rfc text not null,
  legal_name text not null,
  address text not null,
  legal_representative_name text not null,
  shareholders jsonb not null default '[]'::jsonb,
  beneficial_owner text,
  -- También guarda la decisión (review_required, high_risk) cuando no es safe.
  status text not null default 'draft',
  decision text,
  score integer not null default 0,
  client_reported_changes boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists kyb_documents (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references kyb_cases (id) on delete cascade,
  type text not null,
  status text not null,
  issue_date date,
  expiration_date date,
  extracted_rfc text,
  extracted_legal_name text,
  extracted_address text,
  extracted_representative text,
  file_url text,
  created_at timestamptz not null default now()
);

create table if not exists risk_scores (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references kyb_cases (id) on delete cascade,
  score integer not null,
  decision text not null,
  can_approve boolean not null,
  explanation text not null,
  created_at timestamptz not null default now()
);

create table if not exists risk_factors (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references kyb_cases (id) on delete cascade,
  risk_score_id uuid not null references risk_scores (id) on delete cascade,
  code text not null,
  label text not null,
  description text not null,
  points integer not null,
  severity text not null,
  evidence jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  -- Sin borrado en cascada: la bitácora impide eliminar un expediente con historial.
  case_id uuid references kyb_cases (id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  message text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists sat_list_entries (
  id uuid primary key default gen_random_uuid(),
  rfc text not null,
  legal_name text,
  source text not null,
  list_type text not null,
  situation text,
  reference_url text not null,
  published_at date,
  raw_data jsonb not null default '{}'::jsonb,
  imported_at timestamptz not null default now(),
  -- La importación hace "on conflict" sobre estas tres columnas.
  unique (rfc, source, list_type)
);

create table if not exists sat_list_checks (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references kyb_cases (id) on delete cascade,
  rfc_searched text not null,
  source text not null,
  result text not null,
  reference_url text not null,
  raw_match jsonb not null default '{}'::jsonb,
  checked_at timestamptz not null default now()
);

create table if not exists sat_import_logs (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  source_name text not null,
  source_url text not null,
  status text not null,
  imported_count integer not null default 0,
  error_message text,
  metadata jsonb not null default '{}'::jsonb,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);

create index if not exists kyb_documents_case_idx on kyb_documents (case_id, created_at desc);
create index if not exists risk_scores_case_idx on risk_scores (case_id, created_at desc);
create index if not exists risk_factors_case_idx on risk_factors (case_id);
create index if not exists audit_logs_case_idx on audit_logs (case_id, created_at desc);
create index if not exists sat_list_checks_case_idx on sat_list_checks (case_id, checked_at desc);

-- En Supabase, el esquema public queda expuesto por su API. Sin políticas, solo entra
-- el dueño de las tablas, que es con quien se conecta el backend.
alter table kyb_cases enable row level security;
alter table kyb_documents enable row level security;
alter table risk_scores enable row level security;
alter table risk_factors enable row level security;
alter table audit_logs enable row level security;
alter table sat_list_entries enable row level security;
alter table sat_list_checks enable row level security;
alter table sat_import_logs enable row level security;

commit;
