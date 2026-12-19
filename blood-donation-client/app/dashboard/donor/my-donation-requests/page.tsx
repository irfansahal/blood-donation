import { headers } from "next/headers"
import { redirect } from "next/navigation"

import MyDonationRequestsTable from "@/components/dashboard/MyDonationRequestsTable"
import { auth } from "@/lib/auth"

async function myDonationRequestPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user) {
    redirect("/sign-in")
  }

  const user = session.user

  return (
    <div className="mx-auto w-full max-w-6xl">
      <MyDonationRequestsTable userEmail={user.email} />
    </div>
  )
}

export default myDonationRequestPage
