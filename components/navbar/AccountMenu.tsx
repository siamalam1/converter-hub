import Link from "next/link";
import { cookies } from "next/headers";

import { readSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth/session";

export default async function AccountMenu() {
  const cookieStore = await cookies();
  const session = readSessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  if (!session?.user) {
    return <Link href="/sign-in" className="hidden rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 sm:inline-flex">Sign in</Link>;
  }
  return (
    <div className="hidden items-center gap-2 sm:flex">
      {session.isAdmin ? <Link href="/admin" className="rounded-xl px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100">Admin</Link> : null}
      <form action="/api/auth/logout" method="post">
        <button className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50" type="submit">Sign out</button>
      </form>
    </div>
  );
}
