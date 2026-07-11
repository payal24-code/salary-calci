-- Run this once in your Supabase project's SQL Editor (Supabase Dashboard -> SQL Editor -> New query)

create table if not exists companies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  location text,
  type text,
  created_at timestamptz default now()
);

create table if not exists employees (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  name text not null,
  daily_wage numeric not null default 0,
  ot_rate numeric not null default 0,
  created_at timestamptz default now()
);

create table if not exists monthly_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  employee_id uuid not null references employees(id) on delete cascade,
  month text not null, -- format: 'YYYY-MM'
  present_days numeric not null default 0,
  ot_hours numeric not null default 0,
  created_at timestamptz default now(),
  unique (employee_id, month)
);

create table if not exists advances (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  employee_id uuid not null references employees(id) on delete cascade,
  date date not null,
  amount numeric not null,
  note text,
  created_at timestamptz default now()
);

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  employee_id uuid not null references employees(id) on delete cascade,
  date date not null,
  amount numeric not null,
  note text,
  created_at timestamptz default now()
);

-- Row Level Security: every user can only ever see/edit their own rows.
alter table companies enable row level security;
alter table employees enable row level security;
alter table monthly_records enable row level security;
alter table advances enable row level security;
alter table payments enable row level security;

create policy "own rows only" on companies for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows only" on employees for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows only" on monthly_records for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows only" on advances for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows only" on payments for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
