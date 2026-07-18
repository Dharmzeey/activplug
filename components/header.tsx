import Link from "next/link";

import { logout } from "@/lib/actions/auth";
import { isLoggedIn } from "@/lib/auth";

export async function Header() {
  const loggedIn = await isLoggedIn();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          ActivPlug
        </Link>
        <nav className="flex flex-1 items-center gap-5 text-sm">
          <Link href="/listings" className="text-muted transition-colors hover:text-foreground">
            Browse
          </Link>
          {loggedIn && (
            <Link href="/favorites" className="hidden text-muted transition-colors hover:text-foreground sm:block">
              Saved
            </Link>
          )}
        </nav>
        <div className="flex items-center gap-3 text-sm">
          {loggedIn ? (
            <>
              <Link href="/account" className="text-muted transition-colors hover:text-foreground">
                Account
              </Link>
              <form action={logout}>
                <button className="text-muted transition-colors hover:text-foreground">
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <Link href="/login" className="text-muted transition-colors hover:text-foreground">
              Sign in
            </Link>
          )}
          <Link
            href="/sell"
            className="rounded-full bg-accent px-4 py-2 font-medium text-background transition-colors hover:bg-accent-hover"
          >
            Sell
          </Link>
        </div>
      </div>
    </header>
  );
}
