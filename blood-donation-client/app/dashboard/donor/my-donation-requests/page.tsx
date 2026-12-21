import { headers } from "next/headers"
import { redirect } from "next/navigation"

import MyDonationRequestsTable from "@/components/dashboard/MyDonationRequestsTable"
import { auth } from "@/lib/auth"

async function myDonationRequestPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user) {
    redirect("/sign-in")
  }

  const user = session.user

  const { page } = await searchParams
  const currentPage = Math.max(Number.parseInt(page ?? "1", 10) || 1, 1)

  return (
    <div className="mx-auto w-full max-w-6xl">
      <MyDonationRequestsTable userEmail={user.email} page={currentPage} />
    </div>
  )
}

export default myDonationRequestPage
