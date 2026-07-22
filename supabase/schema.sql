-- PixelBoost AI account-backed daily credits.
-- Run this file in the Supabase SQL Editor for the configured project.

create table if not exists public.credit_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  daily_credits integer not null default 10 check (daily_credits >= 0),
  daily_limit integer not null default 10 check (daily_limit > 0),
  credit_date date not null default current_date,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  updated_at timestamptz not null default now()
);

create table if not exists public.credit_operations (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  cost integer not null check (cost > 0),
  status text not null default 'reserved' check (status in ('reserved', 'completed', 'refunded')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists credit_operations_user_created_idx
  on public.credit_operations (user_id, created_at desc);

alter table public.credit_accounts enable row level security;
alter table public.credit_operations enable row level security;

drop policy if exists "Users can read their own credit account" on public.credit_accounts;
create policy "Users can read their own credit account"
  on public.credit_accounts for select
  to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.credit_accounts from anon, authenticated;
revoke all on public.credit_operations from anon, authenticated;
grant select on public.credit_accounts to authenticated;

create or replace function public.get_credit_balance()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user_id uuid := auth.uid();
  current_balance integer;
begin
  if current_user_id is null then
    raise exception 'Authentication required';
  end if;

  insert into public.credit_accounts (user_id)
  values (current_user_id)
  on conflict (user_id) do nothing;

  update public.credit_accounts
  set daily_credits = daily_limit,
      credit_date = current_date,
      updated_at = now()
  where user_id = current_user_id and credit_date <> current_date;

  select daily_credits into current_balance
  from public.credit_accounts
  where user_id = current_user_id;

  return current_balance;
end;
$$;

create or replace function public.reserve_credits(p_cost integer, p_operation_id uuid)
returns table(success boolean, remaining integer, operation_id uuid)
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user_id uuid := auth.uid();
  current_balance integer;
begin
  if current_user_id is null then
    raise exception 'Authentication required';
  end if;
  if p_cost is null or p_cost <= 0 or p_operation_id is null then
    raise exception 'Invalid credit reservation';
  end if;

  perform pg_advisory_xact_lock(hashtext(current_user_id::text));

  insert into public.credit_accounts (user_id)
  values (current_user_id)
  on conflict (user_id) do nothing;

  update public.credit_accounts
  set daily_credits = daily_limit,
      credit_date = current_date,
      updated_at = now()
  where user_id = current_user_id and credit_date <> current_date;

  select daily_credits into current_balance
  from public.credit_accounts
  where user_id = current_user_id
  for update;

  if current_balance < p_cost then
    return query select false, current_balance, null::uuid;
    return;
  end if;

  update public.credit_accounts
  set daily_credits = daily_credits - p_cost,
      updated_at = now()
  where user_id = current_user_id;

  insert into public.credit_operations (id, user_id, cost)
  values (p_operation_id, current_user_id, p_cost);

  return query select true, current_balance - p_cost, p_operation_id;
end;
$$;

create or replace function public.refund_credit_operation(p_operation_id uuid)
returns table(refunded boolean, remaining integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user_id uuid := auth.uid();
  operation_cost integer;
  current_balance integer;
begin
  if current_user_id is null then
    raise exception 'Authentication required';
  end if;

  perform pg_advisory_xact_lock(hashtext(current_user_id::text));

  select cost into operation_cost
  from public.credit_operations
  where id = p_operation_id
    and user_id = current_user_id
    and status = 'reserved'
  for update;

  if operation_cost is null then
    select public.get_credit_balance() into current_balance;
    return query select false, current_balance;
    return;
  end if;

  update public.credit_operations
  set status = 'refunded', updated_at = now()
  where id = p_operation_id;

  update public.credit_accounts
  set daily_credits = least(daily_limit, daily_credits + operation_cost),
      updated_at = now()
  where user_id = current_user_id
  returning daily_credits into current_balance;

  return query select true, current_balance;
end;
$$;

create or replace function public.complete_credit_operation(p_operation_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  current_user_id uuid := auth.uid();
  changed_rows integer;
begin
  if current_user_id is null then
    raise exception 'Authentication required';
  end if;

  update public.credit_operations
  set status = 'completed', updated_at = now()
  where id = p_operation_id
    and user_id = current_user_id
    and status = 'reserved';

  get diagnostics changed_rows = row_count;
  return changed_rows = 1;
end;
$$;

revoke all on function public.get_credit_balance() from public, anon;
revoke all on function public.reserve_credits(integer, uuid) from public, anon;
revoke all on function public.refund_credit_operation(uuid) from public, anon;
revoke all on function public.complete_credit_operation(uuid) from public, anon;

grant execute on function public.get_credit_balance() to authenticated;
grant execute on function public.reserve_credits(integer, uuid) to authenticated;
grant execute on function public.refund_credit_operation(uuid) to authenticated;
grant execute on function public.complete_credit_operation(uuid) to authenticated;
