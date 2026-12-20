import DonationRequestsTable from "./DonationRequestsTable"

function AllDonationRequestPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-sm font-bold tracking-wider text-[#dc2626] uppercase">
        Blood Donation
      </h1>
      <p className="mt-3 text-3xl font-bold sm:text-4xl">
        All Donation Requests
      </p>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        Every blood donation request from our community, updated in real time.
      </p>

      <div className="mt-6">
        <DonationRequestsTable />
      </div>
    </div>
  )
}

export default AllDonationRequestPage
