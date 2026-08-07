import type { Metadata } from "next";
import Link from "next/link";

import CurrencyConverter from "@/components/currency-converter/CurrencyConverter";

export const metadata: Metadata = {
  alternates: {
    canonical: "/converter/currency-converter",
  },
  title: "Currency Converter - Fiat and Crypto Exchange Rates",
  description:
    "Convert fiat currencies and cryptocurrencies using the latest available exchange rates. Compare USD, BDT, EUR, GBP, Bitcoin, Ethereum, and other supported assets.",
  keywords: [
    "currency converter",
    "exchange rate converter",
    "fiat currency converter",
    "crypto converter",
    "USD to BDT",
    "Bitcoin converter",
    "cryptocurrency exchange rate",
    "online currency calculator",
  ],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    title: "Currency Converter - Fiat and Crypto Exchange Rates",
    description:
      "Convert supported fiat currencies and cryptocurrencies with current provider-supplied market rates.",
    siteName: "AM Converter Tools",
  },
  twitter: {
    card: "summary",
    title: "Currency Converter - Fiat and Crypto Exchange Rates",
    description:
      "Convert supported fiat currencies and cryptocurrencies using current provider-supplied rates.",
  },
};

const FEATURES = [
  {
    title: "Fiat currency conversion",
    description:
      "Convert supported government-issued currencies including USD, BDT, EUR, GBP, INR, JPY, AED, and many others.",
    icon: "💵",
  },
  {
    title: "Cryptocurrency conversion",
    description:
      "Convert Bitcoin, Ethereum, stablecoins, and other supported crypto assets using current market-provider prices.",
    icon: "₿",
  },
  {
    title: "24-hour market movement",
    description:
      "View available percentage movement and direction for cryptocurrency pairs over the latest 24-hour comparison period.",
    icon: "📈",
  },
  {
    title: "Rate timestamps",
    description:
      "See when the displayed provider rate was last updated and whether the response came from server cache.",
    icon: "🕒",
  },
  {
    title: "Stale-data protection",
    description:
      "AM Converter Tools can display the most recent successful cached result when a market provider is temporarily unavailable.",
    icon: "🛡️",
  },
  {
    title: "Flexible currency pairs",
    description:
      "Convert fiat to fiat, crypto to fiat, fiat to crypto, and supported crypto-to-crypto pairs.",
    icon: "🔄",
  },
] as const;

const FAQ_ITEMS = [
  {
    question: "How current are the displayed exchange rates?",
    answer:
      "AM Converter Tools displays the latest rate returned by its configured market-data provider. The exact provider update time is shown beside each successful conversion.",
  },
  {
    question: "Can I convert cryptocurrencies?",
    answer:
      "Yes. Supported cryptocurrencies can be converted to fiat currencies or other supported cryptocurrencies. Crypto availability depends on the connected market-data provider.",
  },
  {
    question: "Why can a bank or exchange show a different amount?",
    answer:
      "Banks, card issuers, wallets, exchanges, and payment services may include spreads, commissions, service charges, or transaction fees. AM Converter Tools displays indicative provider-supplied market rates.",
  },
  {
    question: "What does stale market data mean?",
    answer:
      "Stale data means the latest provider request was unsuccessful and AM Converter Tools returned a previously successful cached rate. A warning appears whenever stale data is used.",
  },
  {
    question: "Are precious-metal conversions available?",
    answer:
      "Precious-metal metadata may appear in the selector, but metal conversions remain unavailable until a verified metals-rate provider is connected.",
  },
] as const;

const webApplicationStructuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "AM Converter Tools Currency Converter",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Any",
  description:
    "An online converter for supported fiat currencies and cryptocurrencies using provider-supplied exchange rates.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  featureList: [
    "Fiat currency conversion",
    "Cryptocurrency conversion",
    "Crypto-to-crypto conversion",
    "Exchange-rate timestamps",
    "Available 24-hour crypto movement",
    "Cached-rate fallback",
  ],
};

const faqStructuredData = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

export default function CurrencyConverterPage() {
  return (
    <main className="bg-gray-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            webApplicationStructuredData,
          ),
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqStructuredData),
        }}
      />

      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-sm text-gray-600"
          >
            <Link
              href="/"
              className="transition hover:text-blue-700"
            >
              Home
            </Link>

            <span aria-hidden="true">/</span>

            <Link
              href="/converter"
              className="transition hover:text-blue-700"
            >
              Converter
            </Link>

            <span aria-hidden="true">/</span>

            <span
              aria-current="page"
              className="font-semibold text-gray-900"
            >
              Currency Converter
            </span>
          </nav>

          <div className="mt-8 max-w-4xl">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex min-h-8 items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-blue-700">
                Fiat and cryptocurrency
              </span>

              <span className="inline-flex min-h-8 items-center rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-green-700">
                Provider-supplied rates
              </span>
            </div>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl lg:text-5xl">
              Currency Converter
            </h1>

            <p className="mt-5 max-w-3xl text-base leading-8 text-gray-600 sm:text-lg">
              Convert supported fiat currencies and
              cryptocurrencies using the latest available
              provider-supplied market rates. Compare current values,
              available 24-hour movement, update timestamps, and
              cached-data status.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-medium text-gray-700">
                <span aria-hidden="true">💵</span>
                Fiat currencies
              </span>

              <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-medium text-gray-700">
                <span aria-hidden="true">₿</span>
                Cryptocurrencies
              </span>

              <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-medium text-gray-700">
                <span aria-hidden="true">🕒</span>
                Update timestamps
              </span>

              <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-medium text-gray-700">
                <span aria-hidden="true">🔄</span>
                Manual refresh
              </span>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="currency-converter-tool-heading"
        className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
      >
        <h2
          id="currency-converter-tool-heading"
          className="sr-only"
        >
          Online currency conversion tool
        </h2>

        <CurrencyConverter />
      </section>

      <section className="border-y border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
              Main features
            </p>

            <h2 className="mt-3 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
              Currency conversion with transparent rate information
            </h2>

            <p className="mt-4 text-base leading-7 text-gray-600">
              AM Converter Tools shows the market-rate source, update time,
              cache status, and available comparison data alongside
              each successful conversion.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <article
                key={feature.title}
                className="rounded-2xl border border-gray-200 bg-gray-50 p-5"
              >
                <span
                  aria-hidden="true"
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-2xl shadow-sm"
                >
                  {feature.icon}
                </span>

                <h3 className="mt-5 text-base font-semibold text-gray-950">
                  {feature.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-600">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <article className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <span
              aria-hidden="true"
              className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl"
            >
              🧮
            </span>

            <h2 className="mt-5 text-xl font-semibold text-gray-950">
              How currency conversion is calculated
            </h2>

            <p className="mt-3 text-sm leading-7 text-gray-600">
              The converted amount is calculated by multiplying the
              entered amount by the latest available rate for the
              selected pair.
            </p>

            <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-4">
              <p className="break-words font-mono text-sm font-semibold text-blue-950">
                Converted amount = Input amount × Exchange rate
              </p>
            </div>

            <p className="mt-4 text-sm leading-7 text-gray-600">
              Crypto-to-crypto conversions may use a cross rate based
              on both assets&apos; prices in a shared quote currency.
            </p>
          </article>

          <article className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
            <span
              aria-hidden="true"
              className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl"
            >
              ⚠️
            </span>

            <h2 className="mt-5 text-xl font-semibold text-amber-950">
              Important rate information
            </h2>

            <p className="mt-3 text-sm leading-7 text-amber-900">
              Displayed values are informational market estimates.
              They are not guaranteed transaction quotes or financial
              advice.
            </p>

            <p className="mt-3 text-sm leading-7 text-amber-900">
              Banks, exchanges, wallets, card issuers, and payment
              services may apply their own rates, spreads, fees, or
              commissions.
            </p>

            <p className="mt-3 text-sm font-semibold leading-7 text-amber-950">
              Verify the final rate with the service that will process
              the transaction.
            </p>
          </article>
        </div>
      </section>

      <section className="border-t border-gray-200 bg-white">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
              Frequently asked questions
            </p>

            <h2 className="mt-3 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
              Currency Converter FAQ
            </h2>
          </div>

          <div className="mt-9 space-y-4">
            {FAQ_ITEMS.map((item) => (
              <details
                key={item.question}
                className="group rounded-2xl border border-gray-200 bg-gray-50"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 text-left text-base font-semibold text-gray-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500">
                  <span>{item.question}</span>

                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-lg text-gray-600 transition group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>

                <div className="border-t border-gray-200 px-5 py-5">
                  <p className="text-sm leading-7 text-gray-600">
                    {item.answer}
                  </p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
