"use client"

import { useEffect } from "react"
import Link from "next/link"
import { TriangleAlertIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"

type ErrorPageProps = {
  error: unknown
  retry: () => void
}

export default function ErrorPage({ error, retry }: ErrorPageProps) {
  useEffect(() => {
    console.error(error)
  }, [error])

  const message =
    error instanceof Error && error.message
      ? error.message
      : "An unexpected error occurred while loading this page. Please try again."

  return (
    <section className="flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center px-4 py-14 text-center">
      <span className="inline-block rounded-full bg-[#fdeaea] px-3 py-1 text-xs font-semibold text-[#dc2626]">
        Error
      </span>

      <div className="mt-6 flex size-12 items-center justify-center rounded-full bg-[#fdeaea]">
        <TriangleAlertIcon
          className="size-6 text-[#dc2626]"
          aria-hidden="true"
        />
      </div>

      <h1 className="mt-4 text-3xl font-bold sm:text-4xl">
        Something went wrong
      </h1>

      <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">
        {message}
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button
          onClick={() => retry()}
          className="h-10 bg-[#dc2626] px-6 text-white hover:bg-[#b91c1c]"
        >
          Try again
        </Button>
        <Link
          href="/"
          className={buttonVariants({
            variant: "outline",
            className: "h-10 px-6",
          })}
        >
          Back to home
        </Link>
      </div>
    </section>
  )
}
