import AllDonationRequestsTable from "@/components/dashboard/AllDonationRequestsTable"

async function AllBloodDonationRequest({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const { page } = await searchParams
  const currentPage = Math.max(Number.parseInt(page ?? "1", 10) || 1, 1)

  return (
    <div className="mx-auto w-full max-w-7xl">
      <AllDonationRequestsTable page={currentPage} showActions={false} />
    </div>
  )
}

export default AllBloodDonationRequest
