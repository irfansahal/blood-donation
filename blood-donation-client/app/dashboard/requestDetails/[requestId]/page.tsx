import { notFound } from "next/navigation"
import DonateApplicationButton from "@/components/dashboard/DonateApplicationButton"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

export type DonationRequest = {
  _id: string
  requesterName?: string
  requesterEmail?: string
  recipientName?: string
  district?: string
  upazila?: string
  hospitalName?: string
  fullAddress?: string
  bloodGroup?: string
  donationDate?: string
  donationTime?: string
  requestMessage?: string
  status?: string
}

const details = (request: DonationRequest) => [
  { label: "Recipient Name", value: request.recipientName },
  { label: "Blood Group", value: request.bloodGroup },
  { label: "Hospital Name", value: request.hospitalName },
  { label: "Full Address", value: request.fullAddress },
  { label: "District", value: request.district },
  { label: "Upazila", value: request.upazila },
  { label: "Donation Date", value: request.donationDate },
  { label: "Donation Time", value: request.donationTime },
  { label: "Requester Name", value: request.requesterName },
  { label: "Requester Email", value: request.requesterEmail },
  { label: "Message", value: request.requestMessage },
  { label: "Status", value: request.status },
]

const RequestDetailsPage = async ({
  params,
}: PageProps<"/dashboard/requestDetails/[requestId]">) => {
  const { requestId } = await params

  const response = await fetch(
    `${API_URL}/donationRequestDetails/${encodeURIComponent(requestId)}`,
    { cache: "no-store" }
  ).catch(() => null)

  if (!response) {
    return (
      <p className="mx-auto w-full max-w-3xl text-sm text-destructive">
        Could not load the donation request. Please make sure the server is
        running on port 5000.
      </p>
    )
  }

  if (response.status === 404) {
    notFound()
  }

  if (!response.ok) {
    return (
      <p className="mx-auto w-full max-w-3xl text-sm text-destructive">
        Failed to load the donation request. Please try again later.
      </p>
    )
  }

  const request: DonationRequest = await response.json()

  return (
    <>
      <div className="mx-auto w-full max-w-3xl overflow-hidden rounded-lg border border-border bg-background shadow-sm">
        <div className="bg-[#dc2626] px-4 py-4 sm:px-6">
          <h1 className="text-base font-bold text-white sm:text-lg">
            Donation Request Details
          </h1>
        </div>

        <dl className="divide-y divide-border px-4 sm:px-6">
          {details(request).map(({ label, value }) => (
            <div
              key={label}
              className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
            >
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="text-sm font-medium sm:text-right">
                {value?.trim() ? value : "—"}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mx-auto mt-3 w-full max-w-3xl">
        <DonateApplicationButton
          requestId={requestId}
          requesterEmail={request.requesterEmail}
        />
      </div>
    </>
  )
}

export default RequestDetailsPage
