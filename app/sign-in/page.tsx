import Link from "next/link";

import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = { ...createPageMetadata({ title: "Sign in to AM Converter Tools", description: "Sign in securely with Google to sync your AM Converter Tools identity.", path: "/sign-in" }), robots: { index: false, follow: false } };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="bg-slate-50 px-6 py-20">
      <section className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-900/5">
        <Link href="/" className="text-2xl font-black text-slate-950">AM Converter <span className="text-blue-600">Tools</span></Link>
        <h1 className="mt-8 text-3xl font-black text-slate-950">Sign in securely</h1>
        <p className="mt-3 leading-7 text-slate-600">Use Google OpenID Connect. AM Converter Tools never receives your Google password.</p>
        {error ? <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">Sign-in could not be completed. Please try again.</p> : null}
        <Link href="/api/auth/google/start?returnTo=/" className="mt-8 flex justify-center rounded-xl bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-700">Continue with Google</Link>
        <p className="mt-5 text-xs leading-5 text-slate-500">A signed, HTTP-only session cookie is used on the website. Admin access also requires a time-based one-time code.</p>
      </section>
    </main>
  );
}
