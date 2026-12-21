import { Suspense } from "react"

import SearchDonersClient from "./SearchDonersClient"

const SearchDoners = () => {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-sm font-bold tracking-wider text-[#dc2626] uppercase">
        Blood Donation
      </h1>
      <p className="mt-3 text-3xl font-bold sm:text-4xl">Search Donors</p>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        Filter donors by blood group, district and upazila.
      </p>

      <Suspense
        fallback={
          <p className="mt-6 text-sm text-muted-foreground">
            Loading search...
          </p>
        }
      >
        <SearchDonersClient />
      </Suspense>
    </div>
  )
}

export default SearchDoners
