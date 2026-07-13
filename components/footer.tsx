import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>Campscrow — the campus marketplace.</p>
        <nav className="flex gap-5">
          <Link href="/listings" className="transition-colors hover:text-foreground">
            Browse
          </Link>
          <Link href="/sell" className="transition-colors hover:text-foreground">
            Sell something
          </Link>
        </nav>
      </div>
    </footer>
  );
}
