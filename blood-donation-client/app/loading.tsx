import { Loader2Icon } from "lucide-react"

export default function Loading() {
  return (
    <section
      role="status"
      aria-live="polite"
      className="flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center gap-4 px-4 py-14 text-center"
    >
      <Loader2Icon
        className="size-10 animate-spin text-[#dc2626]"
        aria-hidden="true"
      />
      <div>
        <p className="text-lg font-semibold">Loading...</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Please wait while we fetch the latest content.
        </p>
      </div>
      <span className="sr-only">Loading page content</span>
    </section>
  )
}
