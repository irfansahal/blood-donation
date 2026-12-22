import type { Metadata } from "next"
import Link from "next/link"
import { SearchXIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The page you are looking for does not exist.",
}

export default function NotFound() {
  return (
    <section className="flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center px-4 py-14 text-center">
      <span className="inline-block rounded-full bg-[#fdeaea] px-3 py-1 text-xs font-semibold text-[#dc2626]">
        404
      </span>

      <div className="mt-6 flex size-12 items-center justify-center rounded-full bg-[#fdeaea]">
        <SearchXIcon className="size-6 text-[#dc2626]" aria-hidden="true" />
      </div>

      <h1 className="mt-4 text-3xl font-bold sm:text-4xl">Page not found</h1>

      <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">
        The page you are looking for does not exist or has been moved. Check the
        URL or head back to a page that works.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className={buttonVariants({
            className: "h-10 bg-[#dc2626] px-6 text-white hover:bg-[#b91c1c]",
          })}
        >
          Back to home
        </Link>
        <Link
          href="/searchDoners"
          className={buttonVariants({
            variant: "outline",
            className: "h-10 px-6",
          })}
        >
          Find donors
        </Link>
      </div>
    </section>
  )
}
