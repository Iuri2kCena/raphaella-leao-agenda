-- Prazo do Pix do sinal: pedido do site com sinal que não teve o Pix avisado no prazo
-- é cancelado sozinho e o horário volta a ficar livre.
--   • sem "Já fiz o Pix" até X horas após o pedido → cancela;
--   • avisou "Já fiz o Pix" → espera a profissional conferir (nunca cancela sozinho);
--   • profissional marcou "não caiu" → a cliente tem mais X horas para avisar de novo.

alter table public.settings
  add column if not exists pix_expire_hours integer not null default 2 check (pix_expire_hours between 0 and 72);
comment on column public.settings.pix_expire_hours is 'Horas para a cliente avisar o Pix do sinal; 0 = nunca cancelar sozinho';

alter table public.appointments drop constraint if exists appointments_cancelled_by_check;
alter table public.appointments add constraint appointments_cancelled_by_check
  check (cancelled_by in ('client', 'admin', 'system'));

-- Prazo de um agendamento (null = sem prazo correndo).
create or replace function private.pix_deadline(a public.appointments, p_hours integer)
returns timestamptz language sql immutable set search_path = '' as $$
  select case
    when p_hours <= 0 or a.deposit_due <= 0 or a.status not in ('pending', 'confirmed')
         or a.pix_check = 'received' or a.amount_paid >= a.deposit_due then null
    when a.pix_check = 'not_found' then a.pix_checked_at + make_interval(hours => p_hours)
    when a.pix_reported_at is not null then null
    else a.created_at + make_interval(hours => p_hours)
  end
$$;

create or replace function public.expire_unpaid_bookings()
returns integer language plpgsql volatile security definer set search_path = '' as $$
declare
  v_hours integer;
  v_count integer;
begin
  select pix_expire_hours into v_hours from public.settings where id;
  if coalesce(v_hours, 0) <= 0 then return 0; end if;
  with exp as (
    update public.appointments a
       set status = 'cancelled', cancelled_by = 'system',
           cancel_reason = format('Pix do sinal não confirmado em %s h', v_hours)
     where a.source = 'online'
       and private.pix_deadline(a, v_hours) <= now()
    returning a.id
  )
  select count(*) into v_count from exp;
  return v_count;
end $$;

-- Consulta pública: inclui o prazo do Pix e quem cancelou.
create or replace function public.get_booking(p_token uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  a public.appointments%rowtype;
  s public.settings%rowtype;
  v_active boolean;
begin
  select * into a from public.appointments where public_token = p_token;
  if not found then return null; end if;
  select * into s from public.settings where id;
  v_active := a.status in ('pending', 'confirmed') and a.starts_at > now();
  return jsonb_build_object(
    'code', a.code,
    'name', split_part(a.booked_name, ' ', 1),
    'service_name', a.service_name,
    'service_id', a.service_id,
    'starts_at', a.starts_at,
    'ends_at', a.ends_at,
    'duration_minutes', a.duration_minutes,
    'total_price', a.total_price,
    'status', a.status,
    'can_cancel', v_active and s.allow_client_cancel
                  and a.starts_at - now() >= make_interval(hours => s.cancel_min_hours),
    'can_reschedule', v_active and s.allow_client_reschedule
                  and a.starts_at - now() >= make_interval(hours => s.reschedule_min_hours),
    'cancel_min_hours', s.cancel_min_hours,
    'reschedule_min_hours', s.reschedule_min_hours,
    'deposit_due', a.deposit_due,
    'deposit_paid', a.pix_check = 'received' or (a.deposit_due > 0 and a.amount_paid >= a.deposit_due),
    'pix_reported_at', a.pix_reported_at,
    'pix_check', a.pix_check,
    'pix_deadline', case when a.source = 'online' then private.pix_deadline(a, s.pix_expire_hours) end,
    'cancelled_by', a.cancelled_by
  );
end $$;

revoke execute on function public.expire_unpaid_bookings() from public, anon;
revoke execute on function private.pix_deadline(public.appointments, integer) from public, anon, authenticated;
grant execute on function public.expire_unpaid_bookings() to service_role, authenticated;
grant execute on function public.get_booking(uuid) to service_role;

-- Roda sozinho a cada 5 minutos (pg_cron). Se a extensão não estiver disponível,
-- o site também chama a função ao abrir a agenda, então nada quebra.
do $$
begin
  create extension if not exists pg_cron;
  perform cron.unschedule(jobid) from cron.job where jobname = 'expirar-pix-sinal';
  perform cron.schedule('expirar-pix-sinal', '*/5 * * * *', 'select public.expire_unpaid_bookings()');
exception when others then
  raise notice 'pg_cron indisponível (%); o cancelamento roda quando o site é usado.', sqlerrm;
end $$;
