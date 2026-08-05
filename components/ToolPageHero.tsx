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
    <section className="rounded-[2rem] bg-slate-950 px-8 py-14 text-white shadow-xl sm:px-12 sm:py-16">
      <span className="inline-flex rounded-full border border-blue-400/30 bg-blue-500/10 px-4 py-2 text-sm font-bold text-blue-200">
        {badge}
      </span>
      <h1 className="mt-6 text-4xl font-black tracking-tight md:text-5xl">
        {title}
      </h1>
      <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-300">
        {description}
      </p>
    </section>
  );
}
