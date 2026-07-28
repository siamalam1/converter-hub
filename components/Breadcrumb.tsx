import Link from "next/link";

type BreadcrumbProps = {
  currentPage: string;
};

export default function Breadcrumb({
  currentPage,
}: BreadcrumbProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-8 flex items-center gap-2 text-sm text-gray-600"
    >
      <Link
        href="/"
        className="font-medium transition hover:text-blue-600"
      >
        Home
      </Link>

      <span>/</span>

      <span className="font-semibold text-gray-900">
        {currentPage}
      </span>
    </nav>
  );
}