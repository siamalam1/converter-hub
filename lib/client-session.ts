let sessionPromise: Promise<void> | null = null;

export function ensureWebSession(): Promise<void> {
  sessionPromise ??= fetch("/api/auth/session", { credentials: "same-origin", cache: "no-store" })
    .then((response) => {
      if (!response.ok) throw new Error("A secure converter session could not be initialized.");
    })
    .catch((error) => {
      sessionPromise = null;
      throw error;
    });
  return sessionPromise;
}
