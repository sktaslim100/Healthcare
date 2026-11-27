-- Run this SQL in your Supabase Project SQL Editor (https://supabase.com/dashboard)
-- Creates/updates hospital_appointments, hospital_enquiries, and hospital_admin_users with RLS and service_role grants.

create extension if not exists pgcrypto;

create table if not exists public.hospital_appointments (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  patient_name text not null,
  mobile text not null,
  email text not null,
  age integer not null check (age >= 0 and age <= 120),
  gender text not null,
  speciality text not null,
  doctor text not null,
  preferred_date date not null,
  preferred_time text not null,
  consultation_type text not null check (consultation_type in ('in-person', 'online')),
  reason text not null,
  consent_given boolean not null default true,
  status text not null default 'pending_confirmation',
  dedup_hash text not null,
  submitted_at timestamptz not null default now()
);

create index if not exists idx_hospital_appointments_submitted_at
  on public.hospital_appointments (submitted_at desc);
create index if not exists idx_hospital_appointments_dedup_hash
  on public.hospital_appointments (dedup_hash);

grant usage on schema public to anon, authenticated, service_role;
grant insert on public.hospital_appointments to anon, authenticated;
grant all on public.hospital_appointments to service_role;

alter table public.hospital_appointments enable row level security;

drop policy if exists "Allow public hospital appointment submissions" on public.hospital_appointments;
create policy "Allow public hospital appointment submissions"
  on public.hospital_appointments
  for insert
  to anon, authenticated
  with check (consent_given = true);

create table if not exists public.hospital_enquiries (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  name text not null,
  email text not null,
  phone text not null,
  subject text not null,
  message text not null,
  dedup_hash text not null,
  submitted_at timestamptz not null default now()
);

create index if not exists idx_hospital_enquiries_submitted_at
  on public.hospital_enquiries (submitted_at desc);
create index if not exists idx_hospital_enquiries_dedup_hash
  on public.hospital_enquiries (dedup_hash);

grant insert on public.hospital_enquiries to anon, authenticated;
grant all on public.hospital_enquiries to service_role;

alter table public.hospital_enquiries enable row level security;

drop policy if exists "Allow public hospital enquiry submissions" on public.hospital_enquiries;
create policy "Allow public hospital enquiry submissions"
  on public.hospital_enquiries
  for insert
  to anon, authenticated
  with check (char_length(name) >= 2 and char_length(message) >= 10);

create table if not exists public.hospital_admin_users (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now()
);

grant all on public.hospital_admin_users to service_role;
alter table public.hospital_admin_users enable row level security;
