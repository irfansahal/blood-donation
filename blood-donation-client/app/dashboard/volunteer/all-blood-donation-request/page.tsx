import AllDonationRequestsTable from "@/components/dashboard/AllDonationRequestsTable"
import type { DonationRequest } from "@/lib/donation-request"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

async function AllBloodDonationRequest() {
  const response = await fetch(`${API_URL}/allDonationRequests`, {
    cache: "no-store",
  }).catch(() => null)

  let requests: DonationRequest[] = []
  let loadError = ""

  if (!response) {
    loadError =
      "Could not load donation requests. Please make sure the server is running on port 5000."
  } else if (!response.ok) {
    loadError = "Failed to load donation requests."
  } else {
    const data: { result: DonationRequest[] } = await response.json()
    requests = data.result
  }

  return (
    <div className="mx-auto w-full max-w-7xl">
      {loadError ? (
        <p className="text-sm text-destructive">{loadError}</p>
      ) : (
        <AllDonationRequestsTable requests={requests} />
      )}
    </div>
  )
}

export default AllBloodDonationRequest
