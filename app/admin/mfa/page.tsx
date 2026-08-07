import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { isRecentMfa, readSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth/session";

export default async function AdminMfaPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const session = readSessionToken((await cookies()).get(SESSION_COOKIE_NAME)?.value);
  if (!session?.user) redirect("/api/auth/google/start?returnTo=/admin");
  if (!session.isAdmin) redirect("/");
  if (isRecentMfa(session)) redirect("/admin");
  const { error } = await searchParams;
  return <main className="bg-slate-50 px-6 py-20"><section className="mx-auto max-w-md rounded-3xl border bg-white p-8 shadow-xl"><p className="text-sm font-black uppercase tracking-widest text-blue-700">Admin verification</p><h1 className="mt-3 text-3xl font-black text-slate-950">Enter your MFA code</h1><p className="mt-3 text-slate-600">Open the authenticator configured for {session.user.email} and enter its current six-digit code.</p>{error ? <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">That code was not accepted.</p> : null}<form action="/api/auth/mfa" method="post" className="mt-6"><label htmlFor="code" className="text-sm font-bold text-slate-800">One-time code</label><input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-xl tracking-[0.4em]"/><button type="submit" className="mt-4 w-full rounded-xl bg-blue-600 px-5 py-3 font-bold text-white">Verify and continue</button></form></section></main>;
}
