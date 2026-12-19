import Link from "next/link"
import { notFound } from "next/navigation"

import EditDonationRequestForm from "@/components/dashboard/EditDonationRequestForm"
import { Button } from "@/components/ui/button"
import type { DonationRequest } from "@/lib/donation-request"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

async function EditDonationRequestPage({
  params,
}: PageProps<"/dashboard/editPage/[requestId]">) {
  const { requestId } = await params

  const response = await fetch(
    `${API_URL}/donationRequestDetails/${encodeURIComponent(requestId)}`,
    { cache: "no-store" }
  ).catch(() => null)

  if (!response) {
    return (
      <p className="mx-auto w-full max-w-5xl text-sm text-destructive">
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
      <p className="mx-auto w-full max-w-5xl text-sm text-destructive">
        Failed to load the donation request. Please try again later.
      </p>
    )
  }

  const request: DonationRequest = await response.json()

  return (
    <div className="mx-auto w-full max-w-5xl overflow-hidden rounded-lg border border-border bg-background shadow-sm">
      <div className="grid lg:grid-cols-2">
        <div className="p-6 sm:p-8">
          <h1 className="text-sm font-bold tracking-wider text-[#dc2626] uppercase">
            Edit Blood Donation Request
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#dc2626]/80">
            Update the recipient and hospital details below so a donor can
            respond to your request as quickly as possible.
          </p>

          <EditDonationRequestForm request={request} />
        </div>

        <div className="flex flex-col gap-6 bg-[#ff1313] p-6 text-white sm:p-8">
          <h2 className="text-sm font-bold tracking-wider uppercase">
            View Your Requests
          </h2>
          <p className="text-sm leading-relaxed text-white/90">
            Track the status of your previous blood donation requests, see which
            donors responded and manage everything from one place.
          </p>
          <div>
            <Button
              render={<Link href="/dashboard/donor/my-donation-requests" />}
              nativeButton={false}
              className="h-12 rounded-sm border border-white bg-transparent px-8 text-sm font-bold tracking-widest text-white uppercase hover:bg-white hover:text-[#dc2626] focus-visible:ring-white/40"
            >
              My Requests
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EditDonationRequestPage
