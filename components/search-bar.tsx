export function SearchBar({
  defaultValue = "",
  size = "default",
}: {
  defaultValue?: string;
  size?: "default" | "large";
}) {
  return (
    <form action="/listings" method="get" className="flex w-full gap-2">
      <input
        type="search"
        name="search"
        defaultValue={defaultValue}
        placeholder="Search textbooks, furniture, electronics…"
        className={`w-full rounded-full border border-line bg-surface px-5 text-foreground placeholder:text-muted focus:border-accent focus:outline-none ${
          size === "large" ? "h-13 text-base" : "h-11 text-sm"
        }`}
      />
      <button
        type="submit"
        className={`shrink-0 rounded-full bg-foreground px-6 font-medium text-background transition-opacity hover:opacity-85 ${
          size === "large" ? "h-13" : "h-11 text-sm"
        }`}
      >
        Search
      </button>
    </form>
  );
}
