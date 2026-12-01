-- Painel: "Clientes" conta só quem teve atendimento concluído (não conta pedidos, aguardando ou cancelados).
create or replace function public.admin_dashboard(p_from date, p_to date)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  tz constant text := 'America/Sao_Paulo';
  v_from timestamptz := p_from::timestamp at time zone tz;
  v_to   timestamptz := (p_to + 1)::timestamp at time zone tz;
  v_today date := (now() at time zone tz)::date;
  v_owner boolean := private.is_owner();
  r jsonb;
begin
  perform private.require_admin();
  select jsonb_build_object(
    'today_count', (select count(*) from public.appointments
                     where status in ('pending', 'confirmed', 'completed')
                       and starts_at >= v_today::timestamp at time zone tz
                       and starts_at < (v_today + 1)::timestamp at time zone tz),
    'pending_approval', (select count(*) from public.appointments where status = 'pending' and starts_at > now()),
    'clients_total', (select count(distinct a.client_id) from public.appointments a
                       join public.clients c on c.id = a.client_id
                      where a.status = 'completed' and c.anonymized_at is null),
    'clients_in_period', (select count(distinct client_id) from public.appointments
                           where status = 'completed' and starts_at >= v_from and starts_at < v_to),
    'completed_count', (select count(*) from public.appointments
                         where status = 'completed' and starts_at >= v_from and starts_at < v_to),
    'appointments_count', (select count(*) from public.appointments
                            where status in ('pending', 'confirmed', 'completed') and starts_at >= v_from and starts_at < v_to),
    'expected_revenue', case when v_owner then (select coalesce(sum(total_price), 0) from public.appointments
                            where status in ('pending', 'confirmed', 'completed') and starts_at >= v_from and starts_at < v_to) end,
    'received', case when v_owner then (select coalesce(sum(p.amount), 0) from public.payments p
                            where p.voided_at is null and p.paid_on between p_from and p_to) end,
    'outstanding', case when v_owner then (select coalesce(sum(greatest(total_price - amount_paid, 0)), 0) from public.appointments
                            where status in ('pending', 'confirmed', 'completed') and starts_at >= v_from and starts_at < v_to) end,
    'outstanding_all', case when v_owner then (select coalesce(sum(greatest(total_price - amount_paid, 0)), 0) from public.appointments
                            where status in ('confirmed', 'completed')) end
  ) into r;
  return r;
end $$;
