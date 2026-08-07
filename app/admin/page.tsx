import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { getLocalJobMetrics } from "@/lib/file-converter/local-job-store";
import { isRecentMfa, readSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth/session";

export const metadata = { title: "Admin | AM Converter Tools", robots: { index: false, follow: false } };

export default async function AdminPage() {
  const session = readSessionToken((await cookies()).get(SESSION_COOKIE_NAME)?.value);
  if (!session || !isRecentMfa(session)) redirect("/admin/mfa");
  const metrics = getLocalJobMetrics();
  const checks = [
    ["Google OIDC", Boolean(process.env.GOOGLE_OIDC_CLIENT_ID && process.env.GOOGLE_OIDC_CLIENT_SECRET)],
    ["Admin allowlist", Boolean(process.env.ADMIN_EMAILS)],
    ["Admin MFA", Boolean(process.env.ADMIN_TOTP_SECRETS_JSON)],
    ["Canonical URL", Boolean(process.env.NEXT_PUBLIC_APP_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL)],
    ["Session secret", Boolean(process.env.AUTH_SESSION_SECRET && process.env.AUTH_SESSION_SECRET.length >= 32)],
  ] as const;
  return <main className="bg-slate-50 px-6 py-12"><div className="mx-auto max-w-5xl"><p className="text-sm font-black uppercase tracking-widest text-blue-700">Server-authorized</p><h1 className="mt-2 text-4xl font-black text-slate-950">AM Converter Tools admin</h1><p className="mt-3 text-slate-600">Operational status only. Secrets and user tokens are never rendered.</p><section className="mt-8 grid gap-4 sm:grid-cols-3">{Object.entries(metrics).map(([label, value]) => <article key={label} className="rounded-2xl border bg-white p-5"><p className="text-sm capitalize text-slate-500">{label}</p><p className="mt-2 text-3xl font-black text-slate-950">{value}</p></article>)}</section><section className="mt-8 rounded-2xl border bg-white p-6"><h2 className="text-xl font-black text-slate-950">Production configuration</h2><ul className="mt-4 grid gap-3 sm:grid-cols-2">{checks.map(([label, ready]) => <li key={label} className="flex items-center justify-between rounded-xl bg-slate-50 p-4"><span className="font-semibold">{label}</span><span className={ready ? "font-bold text-emerald-700" : "font-bold text-amber-700"}>{ready ? "Ready" : "Required"}</span></li>)}</ul></section></div></main>;
}
