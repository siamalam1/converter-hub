import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { readSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const store = await cookies();
  const session = readSessionToken(store.get(SESSION_COOKIE_NAME)?.value);
  if (!session?.user) redirect("/api/auth/google/start?returnTo=/admin");
  if (!session.isAdmin) redirect("/?error=not-admin");
  return children;
}
