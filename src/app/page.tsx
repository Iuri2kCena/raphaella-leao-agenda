import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CalendarHeart, Clock, MapPin, Sparkles } from 'lucide-react';
import { isConfigured } from '@/lib/env';
import { getActiveServices, getBusinessHours, getGallery, getSettings } from '@/lib/public-data';
import { formatBRL, formatDuration, WEEKDAYS, whatsappLink } from '@/lib/format';
import { instagramHandle, parseRules, safeHttpsUrl, text } from '@/lib/site';
import { InstagramIcon, WhatsAppIcon } from '@/components/site/brand-icons';
import { Reveal } from '@/components/site/reveal';
import { SetupNotice } from '@/components/site/setup-notice';
import { SiteFooter, SiteHeader, type NavItem } from '@/components/site/chrome';
import type { BusinessHour } from '@/lib/types';

export default async function HomePage() {
  if (!isConfigured()) return <SetupNotice />;
  const [settings, services, gallery, hours] = await Promise.all([
    getSettings(),
    getActiveServices(),
    getGallery(),
    getBusinessHours(),
  ]);

  const firstName = settings.business_name.split(' ')[0];
  const [first, ...rest] = settings.business_name.split(' ');
  const wa = whatsappLink(settings.whatsapp_number, `Olá, ${firstName}! Vim pelo site.`);
  const ig = safeHttpsUrl(settings.instagram_url);
  const igHandle = instagramHandle(ig);
  const maps = safeHttpsUrl(settings.maps_url);
  const hero = safeHttpsUrl(settings.hero_image_url);
  const aboutImg = safeHttpsUrl(settings.about_image_url);
  const tagline = text(settings.tagline);
  const about = text(settings.about_text);
  const address = text(settings.address_line);
  const addressDetails = text(settings.address_details);
  const serviceInfo = text(settings.service_info);
  const deposit = settings.deposit_amount && Number(settings.deposit_amount) > 0 ? settings.deposit_amount : null;
  const { rules, notes: ruleNotes } = parseRules(settings.salon_rules);
  const hasRules = rules.length > 0 || ruleNotes.length > 0;
  const canBook = settings.booking_enabled && services.length > 0;
  const minPrice = services.length ? Math.min(...services.map((s) => Number(s.price))) : null;

  const hasGallery = gallery.length > 0 || !!ig;
  const hasContact = !!(address || serviceInfo || hours.length > 0 || wa || ig);

  const nav: NavItem[] = [
    ...(about ? [{ href: '/#sobre', label: 'Sobre' }] : []),
    { href: '/#servicos', label: 'Serviços' },
    ...(hasGallery ? [{ href: '/#trabalhos', label: 'Trabalhos' }] : []),
    ...(hasRules ? [{ href: '/#regras', label: 'Regras' }] : []),
    ...(hasContact ? [{ href: '/#contato', label: 'Contato' }] : []),
  ];

  return (
    <>
      <SiteHeader settings={settings} nav={nav} />

      <main id="conteudo">
        {/* ---------------- ABERTURA ---------------- */}
        <section className="relative overflow-hidden">
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[70%] bg-gradient-to-b from-porcelain/80 to-transparent" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 pt-10 pb-16 md:grid-cols-[1.05fr_1fr] md:gap-16 md:pt-20 md:pb-24">
            <div className="animate-fade-up text-center md:text-left">
              <p className="eyebrow">Nail designer</p>
              <h1 className="display mt-5 text-[2.7rem] leading-[1.04] font-medium tracking-[0.16em] text-ink sm:text-6xl md:text-[4.4rem]">
                {first}
                {rest.length > 0 && (
                  <>
                    <br />
                    {rest.join(' ')}
                  </>
                )}
              </h1>
              <div className="mx-auto mt-6 h-px w-24 bg-taupe/70 md:mx-0" />
              <p className="mx-auto mt-6 max-w-md font-display text-xl leading-snug text-cocoa italic md:mx-0 md:text-[1.65rem]">
                {tagline ?? 'Seu horário, escolhido com calma, em poucos toques.'}
              </p>

              <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center md:justify-start">
                {settings.booking_enabled ? (
                  <Link href="/agendar" className="btn-primary w-full px-8 py-4 sm:w-auto">
                    <CalendarHeart className="size-4" strokeWidth={1.6} /> Agendar horário
                  </Link>
                ) : wa ? (
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-primary w-full px-8 py-4 sm:w-auto">
                    <WhatsAppIcon className="size-4" /> Agendar pelo WhatsApp
                  </a>
                ) : null}
                {wa && settings.booking_enabled && (
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-outline w-full sm:w-auto">
                    <WhatsAppIcon className="size-4" /> Tirar dúvidas
                  </a>
                )}
              </div>

              {(minPrice !== null || deposit) && (
                <dl className="mx-auto mt-10 grid max-w-md grid-cols-2 divide-x divide-line border-y border-line text-left md:mx-0">
                  {minPrice !== null && (
                    <div className="py-4 pr-4">
                      <dt className="text-[0.65rem] tracking-[0.2em] text-muted uppercase">Procedimentos</dt>
                      <dd className="mt-1 text-sm text-ink">a partir de <span className="font-medium">{formatBRL(minPrice)}</span></dd>
                    </div>
                  )}
                  {deposit && (
                    <div className={`py-4 ${minPrice !== null ? 'pl-4' : 'pr-4'}`}>
                      <dt className="text-[0.65rem] tracking-[0.2em] text-muted uppercase">Sinal</dt>
                      <dd className="mt-1 text-sm text-ink"><span className="font-medium">{formatBRL(deposit)}</span>, descontado do total</dd>
                    </div>
                  )}
                </dl>
              )}
            </div>

            <div className="animate-fade-in relative mx-auto w-full max-w-[22rem] md:max-w-md">
              <div aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 rounded-t-full rounded-b-[2rem] border border-taupe/35 md:translate-x-5 md:translate-y-5" />
              <div className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-[2rem] bg-gradient-to-b from-nude via-sand to-blush shadow-soft">
                {hero ? (
                  <Image src={hero} alt={`Unhas feitas por ${settings.business_name}`} fill priority
                    sizes="(max-width: 768px) 88vw, 448px" className="object-cover" />
                ) : (
                  <div aria-hidden className="flex h-full flex-col items-center justify-center gap-5 text-ivory">
                    <div className="grid size-36 place-items-center rounded-full border border-ivory/70">
                      <span className="font-display text-5xl tracking-[0.12em]">{initials(settings.business_name)}</span>
                    </div>
                    <span className="display text-[0.7rem] tracking-[0.5em]">Nail designer</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- SOBRE ---------------- */}
        {about && (
          <section id="sobre" className="bg-white">
            <div className={`mx-auto grid max-w-5xl items-center gap-12 px-6 section-y ${aboutImg ? 'md:grid-cols-[0.85fr_1.15fr]' : ''}`}>
              {aboutImg && (
                <Reveal className="mx-auto w-60 md:w-full md:max-w-sm">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] rounded-tl-[8rem] shadow-soft">
                    <Image src={aboutImg} alt={`Foto de ${settings.business_name}`} fill sizes="(max-width:768px) 240px, 384px" className="object-cover" />
                  </div>
                </Reveal>
              )}
              <Reveal className={aboutImg ? '' : 'mx-auto max-w-2xl text-center'}>
                <p className="eyebrow">Seja muito bem-vinda</p>
                <h2 className="display mt-4 text-3xl md:text-4xl">Sobre mim</h2>
                <div className={`hairline mt-5 ${aboutImg ? '' : 'mx-auto'}`} />
                <div className="mt-7 space-y-4 text-[1.02rem] leading-relaxed whitespace-pre-line text-cocoa">{about}</div>
              </Reveal>
            </div>
          </section>
        )}

        {/* ---------------- SERVIÇOS ---------------- */}
        <section id="servicos" className="mx-auto max-w-4xl px-6 section-y">
          <Reveal className="text-center">
            <p className="eyebrow">Procedimentos</p>
            <h2 className="display mt-4 text-3xl md:text-4xl">Serviços</h2>
            <div className="hairline mx-auto mt-5" />
          </Reveal>

          {services.length === 0 ? (
            <Reveal className="mx-auto mt-12 max-w-lg rounded-[1.75rem] border border-line bg-white px-6 py-10 text-center">
              <Sparkles className="mx-auto size-6 text-taupe" strokeWidth={1.3} aria-hidden />
              <p className="mt-4 font-display text-2xl">Lista de procedimentos em atualização</p>
              <p className="mt-2 text-sm leading-relaxed text-cocoa">
                Os valores e as durações estão sendo revisados para a agenda online.
                {wa ? ' Enquanto isso, fale comigo para saber mais.' : ''}
              </p>
              {wa && (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm mt-6">
                  <WhatsAppIcon className="size-4" /> Falar no WhatsApp
                </a>
              )}
            </Reveal>
          ) : (
            <>
              <ul className="mt-12 divide-y divide-line border-y border-line">
                {services.map((s, i) => (
                  <li key={s.id}>
                    <Reveal delay={Math.min(i, 5) * 60}>
                      <article className="group grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 py-6 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-x-6">
                        <div className="relative size-16 shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-nude to-blush sm:size-20">
                          {s.image_url ? (
                            <Image src={s.image_url} alt="" fill sizes="80px" className="object-cover transition duration-700 group-hover:scale-105" />
                          ) : (
                            <Sparkles aria-hidden className="absolute inset-0 m-auto size-6 text-white/90" strokeWidth={1.3} />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-display text-[1.5rem] leading-tight font-medium">{s.name}</h3>
                          {s.description && <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-cocoa">{s.description}</p>}
                          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                            <span className="font-medium text-ink">{formatBRL(s.price)}</span>
                            <span className="flex items-center gap-1 text-muted"><Clock aria-hidden className="size-3.5" /> {formatDuration(s.duration_minutes)}</span>
                          </p>
                        </div>
                        {settings.booking_enabled && (
                          <Link href={`/agendar?servico=${s.id}`} aria-label={`Agendar ${s.name}`}
                            className="btn-outline btn-sm col-span-2 sm:col-span-1">
                            Agendar <ArrowRight aria-hidden className="size-3.5 transition group-hover:translate-x-0.5" />
                          </Link>
                        )}
                      </article>
                    </Reveal>
                  </li>
                ))}
              </ul>
              {deposit && (
                <p className="mx-auto mt-6 max-w-xl text-center text-sm leading-relaxed text-cocoa">
                  Para confirmar o horário é solicitado um sinal de <strong className="font-medium text-ink">{formatBRL(deposit)}</strong>, descontado do valor do procedimento.
                  O pagamento é combinado diretamente com a profissional. O site não faz cobranças.
                </p>
              )}
            </>
          )}
        </section>

        {/* ---------------- COMO FUNCIONA ---------------- */}
        {canBook && (
          <section aria-labelledby="como-funciona" className="bg-sand/60">
            <div className="mx-auto max-w-5xl px-6 py-16 md:py-20">
              <Reveal className="text-center">
                <p className="eyebrow">Agendamento online</p>
                <h2 id="como-funciona" className="display mt-4 text-2xl md:text-3xl">Como funciona</h2>
              </Reveal>
              <ol className="mt-10 grid gap-4 md:grid-cols-3 md:gap-6">
                {[
                  { t: 'Escolha o procedimento', d: 'Veja o valor e a duração de cada um antes de seguir.' },
                  { t: 'Selecione dia e horário', d: 'Aparecem apenas os horários realmente livres na agenda.' },
                  {
                    t: settings.auto_confirm ? 'Pronto, horário confirmado' : 'Aguarde a confirmação',
                    d: settings.auto_confirm
                      ? 'Você recebe um link exclusivo para acompanhar o seu agendamento.'
                      : 'O horário fica reservado e a confirmação chega pelo WhatsApp informado.',
                  },
                ].map((s, i) => (
                  <li key={s.t}>
                    <Reveal delay={i * 90} className="h-full rounded-[1.5rem] bg-ivory p-6">
                      <span className="font-display text-3xl text-rose-deep" aria-hidden>{String(i + 1).padStart(2, '0')}</span>
                      <p className="mt-3 font-medium text-ink">{s.t}</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-cocoa">{s.d}</p>
                    </Reveal>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {/* ---------------- TRABALHOS ---------------- */}
        {hasGallery && (
          <section id="trabalhos" className="bg-porcelain/60">
            <div className="mx-auto max-w-6xl px-4 section-y md:px-6">
              <Reveal className="text-center">
                <p className="eyebrow">Portfólio</p>
                <h2 className="display mt-4 text-3xl md:text-4xl">Trabalhos</h2>
                <div className="hairline mx-auto mt-5" />
              </Reveal>
              {gallery.length > 0 ? (
                <ul className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
                  {gallery.map((g, i) => (
                    <li key={g.id} className={i === 0 && gallery.length >= 5 ? 'col-span-2 row-span-2 md:col-span-1 md:row-span-1 lg:col-span-2 lg:row-span-2' : ''}>
                      <Reveal delay={(i % 4) * 60} className="h-full">
                        <figure className="group relative h-full min-h-full overflow-hidden rounded-2xl bg-nude">
                          <div className={`relative ${i === 0 && gallery.length >= 5 ? 'aspect-square lg:aspect-auto lg:h-full' : 'aspect-[4/5]'}`}>
                            <Image src={g.image_url} alt={text(g.alt_text) ?? `Trabalho de unhas de ${settings.business_name}`} fill
                              sizes={i === 0 ? '(max-width: 768px) 100vw, 50vw' : '(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw'}
                              className="object-cover transition duration-700 group-hover:scale-[1.04]" />
                          </div>
                        </figure>
                      </Reveal>
                    </li>
                  ))}
                </ul>
              ) : (
                <Reveal className="mx-auto mt-10 max-w-md text-center">
                  <p className="text-cocoa">Os trabalhos mais recentes estão publicados no Instagram.</p>
                </Reveal>
              )}
              {ig && (
                <div className="mt-10 text-center">
                  <a href={ig} target="_blank" rel="noopener noreferrer" className="btn-outline">
                    <InstagramIcon className="size-4" /> {igHandle ? `Ver ${igHandle}` : 'Ver no Instagram'}
                  </a>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ---------------- REGRAS ---------------- */}
        {hasRules && (
          <section id="regras" className="mx-auto max-w-3xl px-6 section-y">
            <Reveal className="text-center">
              <p className="eyebrow">Antes de agendar</p>
              <h2 className="display mt-4 text-3xl md:text-4xl">Regras do salão</h2>
              <div className="hairline mx-auto mt-5" />
              <p className="mx-auto mt-6 max-w-lg text-sm leading-relaxed text-cocoa">
                Para que cada atendimento aconteça com tranquilidade, pontualidade e cuidado, leia com atenção.
              </p>
            </Reveal>
            {rules.length > 0 && (
              <ol className="mt-10 space-y-3">
                {rules.map((r, i) => (
                  <li key={`${r.number}-${i}`}>
                    <Reveal delay={Math.min(i, 5) * 50} className="flex gap-5 rounded-[1.5rem] border border-line bg-white p-5 md:p-6">
                      <span aria-hidden className="font-display text-2xl leading-none text-rose-deep tabular-nums">{r.number?.padStart(2, '0')}</span>
                      <div className="min-w-0 text-[0.95rem] leading-relaxed text-cocoa">
                        {r.title && <p className="font-medium text-ink">{r.title}</p>}
                        <p className={`whitespace-pre-line ${r.title ? 'mt-1' : ''}`}>{r.body}</p>
                      </div>
                    </Reveal>
                  </li>
                ))}
              </ol>
            )}
            {ruleNotes.length > 0 && (
              <Reveal className={`space-y-3 text-[0.95rem] leading-relaxed whitespace-pre-line text-cocoa ${rules.length ? 'mt-8 text-center font-display text-lg italic' : 'mt-10 rounded-[1.5rem] border border-line bg-white p-6'}`}>
                {ruleNotes.map((n, i) => <p key={i}>{n}</p>)}
              </Reveal>
            )}
          </section>
        )}

        {/* ---------------- CONTATO ---------------- */}
        {hasContact && (
          <section id="contato" className="bg-white">
            <div className={`mx-auto grid max-w-5xl gap-12 px-6 section-y ${hours.length > 0 ? 'md:grid-cols-2' : ''}`}>
              <Reveal>
                <p className="eyebrow">Onde e quando</p>
                <h2 className="display mt-4 text-3xl md:text-4xl">Contato</h2>
                <div className="hairline mt-5" />
                {address && (
                  <div className="mt-8 flex gap-3">
                    <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-rose-deep" strokeWidth={1.5} />
                    <div>
                      <p className="font-medium">{address}</p>
                      {addressDetails && <p className="mt-1 text-sm whitespace-pre-line text-cocoa">{addressDetails}</p>}
                      {maps && (
                        <a href={maps} target="_blank" rel="noopener noreferrer" className="link-quiet mt-3">
                          Abrir no mapa <ArrowRight aria-hidden className="size-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                )}
                {serviceInfo && <p className="mt-6 leading-relaxed whitespace-pre-line text-cocoa">{serviceInfo}</p>}
                {(wa || ig) && (
                  <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    {wa && (
                      <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-outline">
                        <WhatsAppIcon className="size-4" /> WhatsApp
                      </a>
                    )}
                    {ig && (
                      <a href={ig} target="_blank" rel="noopener noreferrer" className="btn-outline">
                        <InstagramIcon className="size-4" /> {igHandle ?? 'Instagram'}
                      </a>
                    )}
                  </div>
                )}
              </Reveal>
              {hours.length > 0 && (
                <Reveal delay={120}>
                  <div className="rounded-[1.5rem] border border-line bg-ivory p-6 md:p-8">
                    <p className="flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-cocoa uppercase"><Clock aria-hidden className="size-4" /> Horários de atendimento</p>
                    <HoursTable hours={hours} />
                  </div>
                </Reveal>
              )}
            </div>
          </section>
        )}

        {/* ---------------- CHAMADA FINAL ---------------- */}
        {(settings.booking_enabled || wa) && (
          <section className="relative overflow-hidden bg-ink text-ivory">
            <div aria-hidden className="absolute -bottom-28 -left-24 size-80 rounded-full border border-ivory/10" />
            <div aria-hidden className="absolute -top-16 right-8 size-40 rounded-full border border-ivory/10" />
            <div className="relative mx-auto max-w-3xl px-6 py-20 text-center md:py-24">
              <p className="text-[0.7rem] tracking-[0.32em] text-blush uppercase">Seu momento</p>
              <h2 className="display mt-4 text-3xl text-ivory md:text-4xl">Reserve seu horário</h2>
              <p className="mx-auto mt-4 max-w-md text-ivory/80">
                {settings.booking_enabled ? 'Escolha o procedimento, o dia e o horário em poucos toques.' : 'Fale comigo pelo WhatsApp para combinar seu horário.'}
              </p>
              {settings.booking_enabled ? (
                <Link href="/agendar" className="btn-light mt-8 px-8 py-4">
                  <CalendarHeart className="size-4" strokeWidth={1.6} /> Agendar horário
                </Link>
              ) : wa ? (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-light mt-8 px-8 py-4">
                  <WhatsAppIcon className="size-4" /> Falar no WhatsApp
                </a>
              ) : null}
            </div>
          </section>
        )}
      </main>

      <SiteFooter settings={settings} nav={nav} />
      {/* espaço para a barra fixa no celular */}
      <div className="h-20 md:hidden" />
      <MobileBar whatsapp={wa} bookingEnabled={settings.booking_enabled} />
    </>
  );
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

function HoursTable({ hours }: { hours: BusinessHour[] }) {
  const byDay = new Map<number, string[]>();
  hours.forEach((h) => byDay.set(h.weekday, [...(byDay.get(h.weekday) ?? []), `${h.start_time.slice(0, 5)} – ${h.end_time.slice(0, 5)}`]));
  const order = [1, 2, 3, 4, 5, 6, 0];
  return (
    <dl className="mt-5 divide-y divide-line text-sm">
      {order.map((d) => (
        <div key={d} className="flex justify-between gap-4 py-2.5">
          <dt className="text-cocoa">{WEEKDAYS[d]}</dt>
          <dd className={byDay.has(d) ? 'text-right font-medium tabular-nums' : 'text-muted'}>{byDay.get(d)?.join(' · ') ?? 'Sem atendimento'}</dd>
        </div>
      ))}
    </dl>
  );
}

function MobileBar({ whatsapp, bookingEnabled }: { whatsapp: string | null; bookingEnabled: boolean }) {
  if (!bookingEnabled && !whatsapp) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ivory/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
      <div className="flex gap-2">
        {bookingEnabled ? (
          <Link href="/agendar" className="btn-primary flex-1 py-3.5">Agendar horário</Link>
        ) : (
          whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-primary flex-1 py-3.5"><WhatsAppIcon className="size-4" /> Agendar pelo WhatsApp</a>
        )}
        {bookingEnabled && whatsapp && (
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Conversar no WhatsApp"
            className="grid size-[3.1rem] place-items-center rounded-full border border-ink/15 bg-white text-ink">
            <WhatsAppIcon />
          </a>
        )}
      </div>
    </div>
  );
}
