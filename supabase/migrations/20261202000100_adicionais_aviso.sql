-- Cardápio: adicionais (lista de preços que a cliente pode marcar ao agendar)
-- e aviso exibido abaixo dos serviços (ex.: cuticulagem).
alter table public.settings
  add column if not exists addons          text check (char_length(addons) <= 2000),
  add column if not exists services_notice text check (char_length(services_notice) <= 1000);

comment on column public.settings.addons is 'Um adicional por linha: "Nome - valor". Ex.: "Decoração simples - 20"';
