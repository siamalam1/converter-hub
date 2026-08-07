import type { Metadata } from "next";
import Link from "next/link";

import PasswordGenerator from "@/components/password-generator/PasswordGenerator";

export const metadata: Metadata = {
  alternates: {
    canonical: "/text-tools/password-generator",
  },
  title: "Secure Password Generator",
  description:
    "Generate strong random passwords in your browser using the Web Crypto API. Customize length, uppercase letters, lowercase letters, numbers, symbols, and password count.",
  keywords: [
    "password generator",
    "secure password generator",
    "random password generator",
    "strong password generator",
    "online password generator",
    "multiple password generator",
    "Web Crypto password generator",
  ],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    title: "Secure Password Generator",
    description:
      "Create strong customizable passwords locally in your browser using secure random generation.",
    siteName: "AM Converter Tools",
  },
  twitter: {
    card: "summary",
    title: "Secure Password Generator",
    description:
      "Generate strong customizable passwords locally in your browser.",
  },
};

const FEATURES = [
  {
    title: "Secure random generation",
    description:
      "Passwords are generated with the browser Web Crypto API rather than Math.random().",
    icon: "🔐",
  },
  {
    title: "Custom password length",
    description:
      "Choose a password length from 4 through 128 characters.",
    icon: "📏",
  },
  {
    title: "Character controls",
    description:
      "Enable uppercase letters, lowercase letters, numbers, and symbols.",
    icon: "🔤",
  },
  {
    title: "Multiple passwords",
    description:
      "Generate up to 20 passwords in one operation and copy them individually or together.",
    icon: "📚",
  },
  {
    title: "Strength analysis",
    description:
      "Review estimated entropy, character variety, repetition, and sequence penalties.",
    icon: "📊",
  },
  {
    title: "Local browser processing",
    description:
      "Generated passwords are not intentionally sent to an AM Converter Tools server.",
    icon: "🛡️",
  },
] as const;

const FAQ_ITEMS = [
  {
    question: "How are passwords generated?",
    answer:
      "AM Converter Tools uses the browser Web Crypto API to select random characters from the enabled character sets. Math.random() is not used by the password-generation engine.",
  },
  {
    question: "Are generated passwords sent to a server?",
    answer:
      "No generated password is intentionally transmitted to an AM Converter Tools server by this tool. Generation and strength analysis occur inside the browser.",
  },
  {
    question: "What password length should I use?",
    answer:
      "Longer passwords generally provide more possible combinations. Sixteen or more randomly generated characters are suitable for many accounts, but the final choice should follow the rules of the service where the password will be used.",
  },
  {
    question: "What are ambiguous characters?",
    answer:
      "Ambiguous characters are characters that may look similar, such as uppercase I, lowercase l, the number 1, uppercase O, and the number 0. They can be excluded when readability matters.",
  },
  {
    question: "Does a high strength score guarantee security?",
    answer:
      "No. The score and entropy values are estimates. Actual security also depends on unique use, secure storage, multi-factor authentication, account recovery settings, and whether the password has been exposed.",
  },
  {
    question: "Where should I store generated passwords?",
    answer:
      "Store passwords in a trusted password manager. Avoid reusing them and avoid sending them through insecure messages.",
  },
] as const;

const webApplicationStructuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "AM Converter Tools Password Generator",
  applicationCategory: "SecurityApplication",
  operatingSystem: "Any",
  description:
    "A browser-based secure random password generator with customizable length, character types, multiple-password generation, and strength analysis.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  featureList: [
    "Web Crypto API password generation",
    "Password lengths from 4 to 128 characters",
    "Uppercase, lowercase, number, and symbol controls",
    "Ambiguous-character exclusion",
    "Duplicate-character controls",
    "Multiple-password generation",
    "Password strength analysis",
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

export default function PasswordGeneratorPage() {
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
          __html: JSON.stringify(
            faqStructuredData,
          ),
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

            <span aria-hidden="true">
              /
            </span>

            <Link
              href="/text-tools"
              className="transition hover:text-blue-700"
            >
              Text Tools
            </Link>

            <span aria-hidden="true">
              /
            </span>

            <span
              aria-current="page"
              className="font-semibold text-gray-900"
            >
              Password Generator
            </span>
          </nav>

          <div className="mt-8 max-w-4xl">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex min-h-8 items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-blue-700">
                Browser-based
              </span>

              <span className="inline-flex min-h-8 items-center rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-green-700">
                Web Crypto API
              </span>
            </div>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl lg:text-5xl">
              Secure Password Generator
            </h1>

            <p className="mt-5 max-w-3xl text-base leading-8 text-gray-600 sm:text-lg">
              Create strong random passwords directly in your
              browser. Customize the length, character types,
              readability rules, and number of generated passwords,
              then review the estimated strength.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-medium text-gray-700">
                <span aria-hidden="true">
                  🔐
                </span>
                Secure randomness
              </span>

              <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-medium text-gray-700">
                <span aria-hidden="true">
                  📏
                </span>
                4–128 characters
              </span>

              <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-medium text-gray-700">
                <span aria-hidden="true">
                  📊
                </span>
                Strength analysis
              </span>

              <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-medium text-gray-700">
                <span aria-hidden="true">
                  🛡️
                </span>
                Local processing
              </span>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="password-generator-tool-heading"
        className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
      >
        <h2
          id="password-generator-tool-heading"
          className="sr-only"
        >
          Online secure password generation tool
        </h2>

        <PasswordGenerator />
      </section>

      <section className="border-y border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
              Main features
            </p>

            <h2 className="mt-3 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl">
              Flexible password generation with local processing
            </h2>

            <p className="mt-4 text-base leading-7 text-gray-600">
              Configure passwords for different website rules while
              keeping the generation workflow inside the browser.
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
              How password entropy is estimated
            </h2>

            <p className="mt-3 text-sm leading-7 text-gray-600">
              The tool estimates entropy from the password length and
              detected character pool.
            </p>

            <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-4">
              <p className="break-words font-mono text-sm font-semibold text-blue-950">
                Entropy = Length × log₂(Character pool size)
              </p>
            </div>

            <p className="mt-4 text-sm leading-7 text-gray-600">
              This is a mathematical estimate. Predictable patterns,
              repeated characters, and weak storage practices can
              reduce real-world security.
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
              Important password guidance
            </h2>

            <p className="mt-3 text-sm leading-7 text-amber-900">
              Use a unique password for every account. Reusing a
              strong password across multiple services can still
              expose several accounts after one breach.
            </p>

            <p className="mt-3 text-sm leading-7 text-amber-900">
              Save generated passwords in a trusted password manager
              and enable multi-factor authentication where available.
            </p>

            <p className="mt-3 text-sm font-semibold leading-7 text-amber-950">
              Never share a generated password with anyone who should
              not have access to the account.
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
              Password Generator FAQ
            </h2>
          </div>

          <div className="mt-9 space-y-4">
            {FAQ_ITEMS.map((item) => (
              <details
                key={item.question}
                className="group rounded-2xl border border-gray-200 bg-gray-50"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 text-left text-base font-semibold text-gray-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500">
                  <span>
                    {item.question}
                  </span>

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
