-- Tabla para el formulario de /sorteo (sorteos en eventos: campeonatos, ferias).
-- Correr en el proyecto de Supabase del CRM (FlowPass-CRM), en el SQL Editor.
-- Separada de `leads`: el participante no es un lead; la academia (coach/dueño) sí puede serlo.

create table if not exists public.sorteo_participantes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  evento text not null,
  nombre text not null,
  apellido text not null,
  telefono text not null,          -- E.164 (+51...)
  academia text not null,
  coach_nombre text not null,
  coach_telefono text not null,    -- E.164
  acepta_terminos boolean not null default true,
  utm_source text
);

create index if not exists sorteo_participantes_evento_idx on public.sorteo_participantes (evento, created_at desc);

-- Solo el backend (n8n con service_role) escribe; nadie lee desde el navegador.
alter table public.sorteo_participantes enable row level security;
grant select, insert on public.sorteo_participantes to service_role;

-- ── Verificar ──────────────────────────────────────────────────────────────
-- select count(*) from public.sorteo_participantes;

-- ── Día del sorteo: un ganador al azar, una sola entrada por celular ────────
-- select * from (
--   select distinct on (telefono) * from public.sorteo_participantes
--   where evento = 'Copa Domus 2026' order by telefono, created_at
-- ) t order by random() limit 1;

-- ── Academias para seguimiento comercial ────────────────────────────────────
-- select academia, coach_nombre, coach_telefono, count(*) as jugadores
-- from public.sorteo_participantes group by 1, 2, 3 order by jugadores desc;

-- ── Revertir ────────────────────────────────────────────────────────────────
-- drop table public.sorteo_participantes;
