import { EyeIcon, PencilIcon, Trash2Icon } from "lucide-react"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { auth } from "@/lib/auth"
import { statusLabel, type DonationRequest } from "@/lib/donation-request"
import Link from "next/link"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

const statusStyles: Record<string, string> = {
  Pending: "bg-amber-50 text-amber-700",
  "In Progress": "bg-sky-50 text-sky-700",
  Done: "bg-emerald-50 text-emerald-700",
  Canceled: "bg-red-50 text-red-700",
}

const getDetailRows = (request: DonationRequest) => [
  {
    label: "Recipient Location",
    value: [request.upazila, request.district].filter(Boolean).join(", "),
  },
  { label: "Donation Date", value: request.donationDate },
  { label: "Donation Time", value: request.donationTime },
]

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
      ) : requests.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">
          No donation requests found.
        </p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {requests.map((request) => {
            const status = statusLabel(request.status)

            return (
              <div
                key={request._id}
                className="flex flex-col rounded-lg border border-border bg-background p-5 shadow-sm sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                      Recipient Name
                    </p>
                    <p className="mt-1 truncate text-sm font-semibold text-foreground">
                      {request.recipientName || "—"}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold",
                      statusStyles[status]
                    )}
                  >
                    {status}
                  </span>
                </div>

                <dl className="mt-4 flex-1 space-y-3">
                  {getDetailRows(request).map(({ label, value }) => (
                    <div key={label}>
                      <dt className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                        {label}
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-foreground">
                        {value?.trim() ? value : "—"}
                      </dd>
                    </div>
                  ))}

                  <div>
                    <dt className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                      Donor Information
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-foreground">
                      {request.requesterName || "Not accepted yet"}
                    </dd>
                    {request.requesterEmail ? (
                      <dd className="text-xs break-all text-muted-foreground">
                        {request.requesterEmail}
                      </dd>
                    ) : null}
                  </div>
                </dl>

                <div className="mt-5 flex items-center gap-1 border-t border-border pt-4">
                   <Link href={`/dashboard/editPage/${request._id}`}>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-amber-600 hover:bg-amber-50 hover:text-amber-700"
                  >
                    <PencilIcon />
                    Edit
                  </Button>
                  </Link>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2Icon />
                    Delete
                  </Button>
                 
                    <Link href={`/dashboard/requestDetails/${request._id}`}>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-sky-600 hover:bg-sky-50 hover:text-sky-700"
                  >
                    <EyeIcon />
                    View
                  </Button>
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default DonorPage
