import Link from "next/link";

export default function CTA() {
  return (
    <section className="bg-blue-600 py-24">
      <div className="mx-auto max-w-5xl px-6 text-center text-white">
        <h2 className="text-4xl font-bold md:text-5xl">
          Ready to Convert Your Files?
        </h2>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-blue-100">
          Start converting your files today with a fast, secure, and easy-to-use
          online converter. No installation required.
        </p>

        <div className="mt-10">
          <Link
            href="#tool-categories"
            className="inline-flex rounded-xl bg-white px-8 py-4 text-lg font-semibold text-blue-600 transition hover:bg-blue-50"
          >
            Get Started Free
          </Link>
        </div>
      </div>
    </section>
  );
}
