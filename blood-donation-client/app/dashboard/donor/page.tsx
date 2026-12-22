import { headers } from "next/headers"
import { redirect } from "next/navigation"
import Link from "next/link"

import RecentDonationRequests from "@/components/dashboard/RecentDonationRequests"
import { Button } from "@/components/ui/button"
import { auth } from "@/lib/auth"
import type { DonationRequest } from "@/lib/donation-request"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

async function DonorPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user) {
    redirect("/sign-in")
  }

  const user = session.user

  const response = await fetch(
    `${API_URL}/three-requiest/${encodeURIComponent(user.email)}`,
    { cache: "no-store" }
  ).catch(() => null)

  let requests: DonationRequest[] = []
  let loadError = ""

  if (!response) {
    loadError =
      "Could not load your donation requests. Please make sure the server is running on port 5000."
  } else if (!response.ok) {
    loadError = "Failed to load your donation requests."
  } else {
    const data: { myRequiest: DonationRequest[] } = await response.json()
    requests = data.myRequiest
  }

  return (
    <div className="mx-auto w-full max-w-6xl">
      <h1 className="text-sm font-bold tracking-wider text-[#dc2626] uppercase">
        Donor Dashboard
      </h1>

      <p className="mt-4 text-xl font-bold text-foreground sm:text-2xl">
        Welcome back, {user.name}! <span aria-hidden="true">👋</span>
      </p>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
        Thank you for being a lifesaver. Your kindness matters.
      </p>

      {loadError ? (
        <p className="mt-6 text-sm text-destructive">{loadError}</p>
      ) : (
        <>
          <RecentDonationRequests requests={requests} />

          <div className="mt-6 flex justify-end">
            <Button
              render={<Link href="/dashboard/donor/my-donation-requests" />}
              nativeButton={false}
              className="h-10 bg-[#dc2626] px-6 text-sm font-semibold text-white hover:bg-[#b91c1c] focus-visible:ring-[#dc2626]/30"
            >
              View All My Requests
            </Button>
          </div>
        </>
      )}
    </div>
  )
}

export default DonorPage
