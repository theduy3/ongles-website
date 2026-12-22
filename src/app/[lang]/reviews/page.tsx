import type { Metadata } from "next";
import type { LangParams } from "@/lib/i18n";
import { requireLocale, resolveLocale } from "../locale-guard";
import { getDictionary } from "../dictionaries";
import { getSeo } from "../seo-content";
import { getPageSeo } from "../page-seo";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { Stars } from "@/components/Stars";
import { Button } from "@/components/Button";
import { getStoreConfig } from "@/lib/store-config";
import { reviews, trustSignals } from "@/lib/reviews";

export async function generateMetadata({
  params,
}: LangParams): Promise<Metadata> {
  const lang = await resolveLocale(params);
  if (!lang) return {};
  const seo = await getSeo(lang);
  const page = await getPageSeo(lang);
  return page.metadata("/reviews", {
    title: seo.meta.reviewsTitle,
    description: seo.meta.reviewsDescription,
  });
}

export default async function ReviewsPage({ params }: LangParams) {
  const lang = await requireLocale(params);
  const dict = await getDictionary(lang);
  const { site } = await getStoreConfig();
  const page = await getPageSeo(lang);

  // Above-fold trust signal — same presenter the home + service pages use, so
  // the rating renders in the caller's locale (fr-CA "4,9" / en-CA "4.9") and
  // the display gate + aria-label can't drift per-page.
  const trust = trustSignals(lang, site.reviews, dict.reviews);

  // Prefer real Google reviews; fall back to locale-aware dict placeholders.
  const fromGoogle = reviews.map((r) => ({
    author: r.author,
    rating: 5,
    status: dict.reviews.placeholders[0]?.status ?? "Verified Client",
    quote: r.text,
  }));
  const items =
    fromGoogle.length > 0 ? fromGoogle.slice(0, 6) : dict.reviews.placeholders;

  return (
    <>
      <JsonLd
        data={page.breadcrumb([
          { name: dict.nav.home, route: "" },
          { name: dict.nav.reviews, route: "/reviews" },
        ])}
      />
      <PageHeader
        title={dict.reviewsPage.title}
        intro={dict.reviewsPage.intro}
      />

      {/* Aggregate rating — R-02 display gate owned by trustSignals() */}
      {trust.show && (
        <section className="mx-auto max-w-3xl px-6 pt-16 text-center md:pt-24">
          <div
            className="flex flex-col items-center gap-2"
            aria-label={trust.ariaLabel}
          >
            <Stars className="text-espresso" />
            <p className="text-2xl font-semibold text-espresso">
              {trust.ratingDisplay}{" "}
              <span className="text-espresso/40">/ {trust.bestRating}</span>
            </p>
            <p className="text-sm uppercase tracking-wide text-mocha">
              {dict.reviews.basedOn} {trust.countDisplay}{" "}
              {dict.reviews.reviewsWord}
            </p>
          </div>
        </section>
      )}

      {/* Testimonial cards */}
      <section className="mx-auto max-w-5xl px-6 py-16 md:py-24">
        {items.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((t) => (
              <figure
                key={t.author}
                className="flex h-full flex-col gap-4 rounded-2xl bg-fog p-6"
              >
                <div className="flex gap-1">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <span key={i} className="text-mocha" aria-hidden>
                      ★
                    </span>
                  ))}
                  <span className="sr-only">{t.rating} / 5</span>
                </div>
                <blockquote className="flex-1 leading-relaxed text-mocha">
                  {t.quote}
                </blockquote>
                <figcaption className="text-sm uppercase tracking-wide text-tan">
                  {t.author}
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <p className="text-center text-mocha">{dict.reviewsPage.empty}</p>
        )}

        <div className="mt-12 text-center">
          <Button href={`/${lang}${site.booking}`} seasonalAction="book">
            {dict.reviewsPage.cta}
          </Button>
        </div>
      </section>
    </>
  );
}
