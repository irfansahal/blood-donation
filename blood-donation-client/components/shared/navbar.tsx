import Link from "next/link"
import { cn } from "cn"

import { buttonVariants } from "@/components/ui/button"
import Logo from "./logo"

const Navbar = () => {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-3 sm:px-6">
        <Link
          href="/"
          className="shrink-0 rounded-md focus-visible:ring-3 focus-visible:ring-[#dc2626]/40 focus-visible:outline-none"
        >
          <Logo className="h-8 w-auto sm:h-10" />
        </Link>

        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-3">
          <Link
            href="/donation-requests"
            className="rounded-md px-2 py-2 text-[13px] font-medium text-foreground transition-colors hover:text-[#dc2626] focus-visible:ring-3 focus-visible:ring-[#dc2626]/40 focus-visible:outline-none sm:px-3 sm:text-sm"
          >
            Donation Requests
          </Link>
          <Link
            href="/login"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-9 bg-[#dc2626] px-4 text-white hover:bg-[#b91c1c] focus-visible:border-[#dc2626]/40 focus-visible:ring-[#dc2626]/30 sm:h-10 sm:px-5"
            )}
          >
            Login
          </Link>
        </nav>
      </div>
    </header>
  )
}

export default Navbar
