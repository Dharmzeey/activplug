import Link from "next/link";

export function Pagination({
  count,
  page,
  pageSize = 20,
  basePath,
  searchParams,
}: {
  count: number;
  page: number;
  pageSize?: number;
  basePath: string;
  searchParams: Record<string, string | undefined>;
}) {
  const totalPages = Math.ceil(count / pageSize);
  if (totalPages <= 1) return null;

  const pageHref = (target: number) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) {
      if (value && key !== "page") params.set(key, value);
    }
    if (target > 1) params.set("page", String(target));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  return (
    <nav className="flex items-center justify-center gap-4 text-sm" aria-label="Pagination">
      {page > 1 ? (
        <Link href={pageHref(page - 1)} className="text-accent hover:text-accent-hover">
          Previous
        </Link>
      ) : (
        <span className="text-muted/50">Previous</span>
      )}
      <span className="text-muted">
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? (
        <Link href={pageHref(page + 1)} className="text-accent hover:text-accent-hover">
          Next
        </Link>
      ) : (
        <span className="text-muted/50">Next</span>
      )}
    </nav>
  );
}
