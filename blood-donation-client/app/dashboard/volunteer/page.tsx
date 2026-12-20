import { headers } from "next/headers"
import { redirect } from "next/navigation"

import OverviewStats from "@/components/dashboard/OverviewStats"
import { auth } from "@/lib/auth"

async function VolunteerPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user) {
    redirect("/sign-in")
  }

  const user = session.user

  return (
    <div className="mx-auto w-full max-w-6xl">
      <h1 className="text-sm font-bold tracking-wider text-[#dc2626] uppercase">
        Volunteer Dashboard
      </h1>

      <p className="mt-4 text-xl font-bold text-foreground sm:text-2xl">
        Welcome back, {user.name}! <span aria-hidden="true">👋</span>
      </p>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
        Thank you for volunteering. Every drop you help with saves a life.
      </p>

      <OverviewStats />
    </div>
  )
}

export default VolunteerPage
