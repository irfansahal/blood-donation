import Link from "next/link"

import CreateDonationRequestForm from "@/components/dashboard/CreateDonationRequestForm"
import { Button } from "@/components/ui/button"

function CreateDonationRequestPage() {
  return (
    <div className="mx-auto w-full max-w-5xl overflow-hidden rounded-lg border border-border bg-background shadow-sm">
      <div className="grid lg:grid-cols-2">
        <div className="p-6 sm:p-8">
          <h1 className="text-sm font-bold tracking-wider text-[#dc2626] uppercase">
            Create Blood Donation Request
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#dc2626]/80">
            Fill in the recipient and hospital details below so a donor can
            respond to your request as quickly as possible.
          </p>

          <CreateDonationRequestForm />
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

export default CreateDonationRequestPage
