-- =============================================================================
-- OPCIONAL — ponto de partida com base no catálogo enviado (vídeo do Instagram).
-- NÃO é aplicado automaticamente. Revise antes de rodar no SQL Editor.
--
-- * Os preços abaixo são os que aparecem no catálogo. Confirme se continuam valendo.
-- * As DURAÇÕES não constam no catálogo: estão como 120 min só para o banco aceitar.
--   Ajuste cada uma no painel (Serviços) antes de ativar.
-- * Todos entram DESATIVADOS (is_active = false): nada aparece no site até você
--   revisar e marcar "Disponível para agendamento".
-- =============================================================================

insert into public.services (name, description, price, duration_minutes, is_active, display_order) values
  ('Alongamento em fibra de vidro',
   'Fios de fibra de vidro moldados sobre as unhas naturais, com resultado delicado, resistente e natural. Formato e decoração à sua escolha.',
   190.00, 120, false, 1),
  ('Alongamento na tips',
   'Formato e decoração à sua escolha, da esmaltação mais delicada às decorações mais elaboradas.',
   190.00, 120, false, 2),
  ('Alongamento no molde F1',
   'Técnica com molde pré-formatado para construir as unhas, com acabamento uniforme e bem definido.',
   180.00, 120, false, 3),
  ('Banho de gel',
   'Formato e decoração à sua escolha.',
   150.00, 120, false, 4),
  ('Esmaltação em gel',
   'Formato e decoração à sua escolha.',
   70.00, 120, false, 5);


-- Regras do salão, conforme o catálogo. Edite pelo painel quando quiser.
update public.settings set salon_rules = $rules$1. Acompanhantes: não é permitida a entrada de acompanhantes (homens, mulheres ou crianças).

2. Horário de chegada: não chegue com 30 minutos ou 1 hora de antecedência. Esse intervalo é reservado para esterilização dos materiais, limpeza e organização do espaço, além de respeitar a privacidade de cada cliente.

3. Atrasos: a tolerância é de 10 minutos. Após esse prazo, o atendimento poderá ser cancelado ou remarcado.

4. Cancelamentos e remarcações: em caso de perda do horário, atraso que impossibilite o atendimento ou necessidade de remarcar, a remarcação pode ser feita dentro de 7 dias, conforme disponibilidade da agenda. A remarcação não garante a disponibilidade de um novo horário.

5. Educação e respeito: estão sempre em primeiro lugar, tanto comigo quanto com as outras clientes.

Agradeço pela compreensão e preferência!$rules$
where id;
