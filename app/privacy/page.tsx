import { createPageMetadata } from "@/lib/page-metadata";

export const metadata = createPageMetadata({
  title: "Privacy Policy | AM Converter Tools",
  description:
    "How AM Converter Tools handles account details, uploaded files, conversion jobs, and temporary downloads.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <main className="bg-slate-50 px-6 py-14">
      <article className="mx-auto max-w-3xl rounded-3xl border bg-white p-8 text-slate-700 shadow-sm">
        <h1 className="text-4xl font-black text-slate-950">Privacy policy</h1>
        <p className="mt-3 text-sm text-slate-500">Effective August 6, 2026</p>
        <div className="mt-8 space-y-7 leading-7">
          <section>
            <h2 className="text-xl font-black text-slate-950">Account information</h2>
            <p className="mt-2">
              If you sign in, Google provides your account identifier, email address, display name, and optional profile image. AM Converter Tools uses these details to establish a secure session and authorize your jobs. It does not receive your Google password.
            </p>
          </section>
          <section>
            <h2 className="text-xl font-black text-slate-950">Files and conversions</h2>
            <p className="mt-2">
              Uploaded files and converted results are stored in private temporary job storage, restricted to the session that created them, and automatically deleted after the configured retention period. They are processed by AM Converter Tools&apos; self-hosted worker and are not sold or used for advertising or model training.
            </p>
          </section>
          <section>
            <h2 className="text-xl font-black text-slate-950">Security and retention</h2>
            <p className="mt-2">
              The service applies encrypted transport, signed sessions, upload limits, content validation, rate limits, owner checks, and temporary cleanup. Hosting logs may retain IP address, request path, device, timing, and error information according to the operator&apos;s configured retention.
            </p>
          </section>
          <section>
            <h2 className="text-xl font-black text-slate-950">Your choices</h2>
            <p className="mt-2">
              You can use browser tools without Google sign-in, sign out to delete the local session, remove mobile credentials by signing out or uninstalling, and revoke AM Converter Tools in your Google Account connections. AM Converter Tools does not currently maintain a persistent user-profile database.
            </p>
          </section>
          <section>
            <h2 className="text-xl font-black text-slate-950">Operator details</h2>
            <p className="mt-2">
              Before public release, the production operator must add its legal entity, jurisdiction, support contact, and privacy-request channel to this policy and the app-store listings.
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}
