import Link from "next/link"
import { SearchIcon } from "lucide-react"
import { cn } from "cn"

import { buttonVariants } from "@/components/ui/button"
import DonationRequestsTable from "./DonationRequestsTable"

function AllDonationRequestPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-sm font-bold tracking-wider text-[#dc2626] uppercase">
            Blood Donation
          </h1>
          <p className="mt-3 text-3xl font-bold sm:text-4xl">
            All Donation Requests
          </p>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Every blood donation request from our community, updated in real
            time.
          </p>
        </div>

        <Link
          href="/searchRequests"
          className={cn(
            buttonVariants(),
            "h-9 shrink-0 gap-2 bg-[#dc2626] px-4 font-semibold text-white hover:bg-[#b91c1c] focus-visible:ring-[#dc2626]/30"
          )}
        >
          <SearchIcon />
          Search
        </Link>
      </div>

      <div className="mt-6">
        <DonationRequestsTable onlyPending />
      </div>
    </div>
  )
}

export default AllDonationRequestPage
