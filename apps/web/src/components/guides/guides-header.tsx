import Link from "next/link";
import { Logo } from "@/components/logo";

export function GuidesHeader() {
  return (
    <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <Logo size={28} />
          <span className="font-heading text-sm font-semibold">Selltns</span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link href="/help/guides" className="rounded-lg px-3 py-1.5 font-medium hover:bg-muted">
            Guides
          </Link>
          <Link href="/help" className="rounded-lg px-3 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">
            Support
          </Link>
          <Link
            href="/admin"
            className="ml-1 hidden rounded-lg bg-primary px-3 py-1.5 font-medium text-primary-foreground sm:inline-block"
          >
            Your shop
          </Link>
        </nav>
      </div>
    </header>
  );
}
