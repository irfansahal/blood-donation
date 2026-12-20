import Link from "next/link"
import { cn } from "cn"

import { buttonVariants } from "@/components/ui/button"
import PaymentsTable, {
  type Payment,
} from "@/components/funding/PaymentsTable"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

async function FundingListsPage() {
  const response = await fetch(`${API_URL}/payments`, {
    cache: "no-store",
  }).catch(() => null)

  let payments: Payment[] = []
  let loadError = ""

  if (!response) {
    loadError =
      "Could not load payments. Please make sure the server is running on port 5000."
  } else if (!response.ok) {
    loadError = "Failed to load payments."
  } else {
    const data: { result: Payment[] } = await response.json()
    payments = data.result
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-sm font-bold tracking-wider text-[#dc2626] uppercase">
            Funding
          </h1>
          <p className="mt-3 text-3xl font-bold sm:text-4xl">Funding Lists</p>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Every supporter contribution received through Stripe checkout.
          </p>
        </div>

        <Link
          href="/funding"
          className={cn(
            buttonVariants(),
            "h-10 shrink-0 bg-[#dc2626] px-6 text-white hover:bg-[#b91c1c]"
          )}
        >
          Give Funding
        </Link>
      </div>

      <div className="mt-6">
        {loadError ? (
          <p className="text-sm text-destructive">{loadError}</p>
        ) : (
          <PaymentsTable payments={payments} />
        )}
      </div>
    </div>
  )
}

export default FundingListsPage
