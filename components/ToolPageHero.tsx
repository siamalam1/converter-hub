type ToolPageHeroProps = {
  badge: string;
  title: string;
  description: string;
};

export default function ToolPageHero({
  badge,
  title,
  description,
}: ToolPageHeroProps) {
  return (
    <section className="rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 px-8 py-16 text-white shadow-xl">
      <span className="inline-flex rounded-full bg-white/20 px-4 py-2 text-sm font-semibold backdrop-blur">
        {badge}
      </span>

      <h1 className="mt-6 text-4xl font-extrabold tracking-tight md:text-5xl">
        {title}
      </h1>

      <p className="mt-6 max-w-3xl text-lg leading-8 text-blue-100">
        {description}
      </p>
    </section>
  );
}