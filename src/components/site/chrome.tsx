import Link from 'next/link';
import type { Settings } from '@/lib/types';
import { whatsappLink } from '@/lib/format';
import { safeHttpsUrl, text } from '@/lib/site';
import { InstagramIcon, WhatsAppIcon } from './brand-icons';
import { Wordmark } from './wordmark';
import { MobileMenu } from './mobile-menu';

export type NavItem = { href: string; label: string };

export function SiteHeader({ settings, minimal = false, nav = [] }: {
  settings: Pick<Settings, 'business_name'>;
  minimal?: boolean;
  /** Somente as seções que existem na página (nunca links para âncoras vazias). */
  nav?: NavItem[];
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-ivory/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <Link href="/" className="flex flex-col leading-none" aria-label={`${settings.business_name} · página inicial`}>
          <Wordmark name={settings.business_name} className="text-[0.92rem] sm:text-[1.05rem]" />
          <span className="mt-1 text-[0.58rem] tracking-[0.42em] text-taupe uppercase">Nail designer</span>
        </Link>
        {minimal ? (
          <Link href="/" className="rounded-full px-3 py-2 text-[0.72rem] tracking-[0.14em] text-cocoa uppercase hover:bg-porcelain">Início</Link>
        ) : (
          <nav aria-label="Principal" className="flex items-center gap-1">
            <div className="hidden items-center gap-1 text-[0.76rem] tracking-[0.14em] text-cocoa uppercase md:flex">
              {nav.map((n) => (
                <a key={n.href} href={n.href} className="rounded-full px-3 py-2 transition hover:bg-porcelain hover:text-ink">{n.label}</a>
              ))}
            </div>
            <Link href="/agendar" className="btn-primary btn-sm ml-2 hidden md:inline-flex">Agendar</Link>
            {nav.length > 0 && <MobileMenu items={nav} />}
          </nav>
        )}
      </div>
    </header>
  );
}

export function SiteFooter({ settings, nav = [] }: {
  settings: Pick<Settings, 'business_name' | 'instagram_url' | 'whatsapp_number' | 'address_line'>;
  nav?: NavItem[];
}) {
  const wa = whatsappLink(settings.whatsapp_number);
  const ig = safeHttpsUrl(settings.instagram_url);
  const address = text(settings.address_line);
  return (
    <footer className="border-t border-line bg-ivory">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <Wordmark name={settings.business_name} />
          <p className="mt-2 text-[0.6rem] tracking-[0.42em] text-taupe uppercase">Nail designer</p>
          {address && <p className="mt-5 max-w-xs text-sm text-cocoa">{address}</p>}
        </div>
        {nav.length > 0 && (
          <nav aria-label="Rodapé" className="text-sm">
            <p className="eyebrow mb-3">Navegar</p>
            <ul className="space-y-2 text-cocoa">
              {nav.map((n) => <li key={n.href}><a href={n.href} className="hover:text-ink hover:underline underline-offset-4">{n.label}</a></li>)}
              <li><Link href="/agendar" className="hover:text-ink hover:underline underline-offset-4">Agendar horário</Link></li>
            </ul>
          </nav>
        )}
        {(ig || wa) && (
          <div className="text-sm">
            <p className="eyebrow mb-3">Contato</p>
            <div className="flex gap-3">
              {ig && (
                <a href={ig} target="_blank" rel="noopener noreferrer" aria-label="Instagram (abre em nova aba)"
                  className="grid size-11 place-items-center rounded-full border border-line text-cocoa transition hover:border-rose hover:text-rose-deep">
                  <InstagramIcon />
                </a>
              )}
              {wa && (
                <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp (abre em nova aba)"
                  className="grid size-11 place-items-center rounded-full border border-line text-cocoa transition hover:border-rose hover:text-rose-deep">
                  <WhatsAppIcon />
                </a>
              )}
            </div>
          </div>
        )}
      </div>
      <div className="border-t border-line/70">
        <p className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-6 py-5 text-center text-xs text-muted">
          <span>© {new Date().getFullYear()} {settings.business_name}</span>
          <span aria-hidden>·</span>
          <Link href="/privacidade" className="underline-offset-4 hover:text-ink hover:underline">Privacidade</Link>
        </p>
      </div>
    </footer>
  );
}
