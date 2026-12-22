"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { TenantSite } from "@/config/types";
import type { Dictionary } from "@/lib/dictionary";
import type { Locale } from "@/lib/i18n";
import { navItemHref } from "@/lib/nav";
import { Button } from "./Button";
import { LocaleSwitch } from "./LocaleSwitch";

// Brand logo. A custom logo (per-tenant `site.logo` — a local /images path or a
// Supabase admin-uploaded URL, arbitrary aspect ratio) renders as a height-constrained
// <img> — no next.config remote-domain allowlist needed and any ratio scales.
// When no logo image is configured, fall back to the tenant's own name as a styled
// wordmark (font-display = Cormorant serif, matching site headings) so each tenant is
// on-brand without needing a per-tenant image asset.
function Logo({ name, src }: { name: string; src?: string }) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- admin-supplied remote URL, height-constrained
      <img src={src} alt={name} className="h-10 w-auto sm:h-12" />
    );
  }
  return (
    <span
      className="whitespace-nowrap text-2xl leading-none text-espresso sm:text-3xl"
      style={{ fontFamily: "var(--font-display)" }}
    >
      {name}
    </span>
  );
}

// Light, translucent sticky header with anchor-scroll nav (single-page design).
export function Header({
  dict,
  locale,
  site,
}: {
  dict: Dictionary;
  locale: Locale;
  site: TenantSite;
}) {
  const [open, setOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  // Anchor + booking hrefs prefixed with the active locale so they scroll from
  // any route. Nav-item hrefs go through navItemHref (@/lib/nav) — the shared
  // locale-slug rule — so the /tarifs ⇔ /pricing resolution lives in one place.
  const href = (h: string) => (h === "/" ? `/${locale}` : `/${locale}${h}`);

  return (
    <header className="sticky top-0 z-50 border-b border-espresso/10 bg-cream/95 text-espresso backdrop-blur">
      <div className="relative mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 sm:px-6 lg:px-8 lg:py-4">
        <Link
          href={`/${locale}`}
          onClick={() => setOpen(false)}
          aria-label={site.name}
          data-seasonal-logo
          className="absolute left-1/2 -translate-x-1/2 lg:relative lg:left-auto lg:translate-x-0"
        >
          <Logo name={site.name} src={site.logo} />
          <span aria-hidden="true" className="seasonal-logo-accent">
            <span className="seasonal-logo-berries" />
          </span>
          <span aria-hidden="true" className="seasonal-logo-detail" />
        </Link>

        <nav className="hidden items-center gap-6 lg:flex xl:gap-8">
          {site.nav.map((item) => (
            <Link
              key={item.key}
              href={navItemHref(locale, item)}
              className="text-[13px] uppercase tracking-[0.12em] text-espresso/80 transition-colors hover:text-espresso"
            >
              {dict.nav[item.key as keyof typeof dict.nav]}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-5 lg:flex">
          <LocaleSwitch locale={locale} tone="light" />
          <Button href={href(site.booking)} variant="solid" seasonalAction="book">
            {dict.nav.bookOnline}
          </Button>
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          className="ml-auto flex h-10 w-10 flex-col items-center justify-center gap-1.5 lg:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          <span
            className={`h-0.5 w-6 bg-espresso transition-transform ${open ? "translate-y-2 rotate-45" : ""}`}
          />
          <span
            className={`h-0.5 w-6 bg-espresso transition-opacity ${open ? "opacity-0" : ""}`}
          />
          <span
            className={`h-0.5 w-6 bg-espresso transition-transform ${open ? "-translate-y-2 -rotate-45" : ""}`}
          />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
            }
            className="overflow-hidden border-t border-espresso/10 lg:hidden"
          >
            <div className="flex flex-col gap-1 px-5 py-4 sm:px-6">
              {site.nav.map((item) => (
                <Link
                  key={item.key}
                  href={navItemHref(locale, item)}
                  onClick={() => setOpen(false)}
                  className="py-2 text-sm uppercase tracking-[0.12em] text-espresso/80 transition-colors hover:text-espresso"
                >
                  {dict.nav[item.key as keyof typeof dict.nav]}
                </Link>
              ))}
              <Button
                href={href(site.booking)}
                seasonalAction="book"
                variant="solid"
                className="mt-3 w-full"
              >
                {dict.nav.bookOnline}
              </Button>
              <div className="mt-3 flex justify-end">
                <LocaleSwitch locale={locale} tone="light" />
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
