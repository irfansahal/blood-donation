"use client"

import { useState, type ChangeEvent } from "react"
import { EyeIcon, PencilIcon, Trash2Icon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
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

type RecentDonationRequestsProps = {
  requests: DonationRequest[]
  showActions?: boolean
}

const RecentDonationRequests = ({
  requests: initialRequests,
  showActions = true,
}: RecentDonationRequestsProps) => {
  const [requests, setRequests] = useState(initialRequests)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const deleteHandler = async (requestId: string) => {
    setDeletingId(requestId)

    try {
      const response = await fetch(`${API_URL}/deleteRequest/${requestId}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Could not delete the donation request.")
      }

      setRequests((current) =>
        current.filter((request) => request._id !== requestId)
      )

      toast.add({
        type: "success",
        title: "Request deleted",
        description: "The blood donation request has been deleted.",
      })
    } catch (error) {
      console.error(error)

      toast.add({
        type: "error",
        title: "Failed to delete request",
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      })
    } finally {
      setDeletingId(null)
    }
  }
 
  const changeHandler = async (
    event: ChangeEvent<HTMLSelectElement>,
    requestId: string
  ) => {
    const status = event.target.value

    if (!status) return

    setUpdatingId(requestId)

    try {
      const response = await fetch(
        `${API_URL}/updateRequestDonation/${requestId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        }
      )

      if (!response.ok) {
        const detail = (await response.json().catch(() => null)) as {
          message?: string
        } | null

        throw new Error(
          `Could not update the status. Server responded with ${response.status}${
            detail?.message ? `: ${detail.message}` : ""
          }`
        )
      }

      setRequests((current) =>
        current.map((request) =>
          request._id === requestId ? { ...request, status } : request
        )
      )

      toast.add({
        type: "success",
        title: "Status updated",
        description: `The donation request is now ${statusLabel(status)}.`,
      })
    } catch (error) {
      console.error(error)

      toast.add({
        type: "error",
        title: "Failed to update status",
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      })
    } finally {
      setUpdatingId(null)
    }
  }

  if (requests.length === 0) {
    return (
      <p className="mt-6 text-sm text-muted-foreground">
        No donation requests found.
      </p>
    )
  }

  return (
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

              {request.donorName || request.donorEmail ? (
                <div>
                  <dt className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                    Donor Information
                  </dt>
                  {request.donorName ? (
                    <dd className="mt-1 text-sm font-medium text-foreground">
                      {request.donorName}
                    </dd>
                  ) : null}
                  {request.donorEmail ? (
                    <dd
                      className={cn(
                        "text-xs break-all text-muted-foreground",
                        request.donorName ? "" : "mt-1"
                      )}
                    >
                      {request.donorEmail}
                    </dd>
                  ) : null}
                </div>
              ) : null}
            </dl>
             <div className="pt-3">
             {request.status === "inprogress" ? (
              <select
               aria-label="Change donation status"
               className="text-amber-600 hover:bg-amber-50 hover:text-amber-700"
               value=""
               disabled={updatingId === request._id}
               onChange={(event) => changeHandler(event, request._id)}
              >
               <option value="">
                {updatingId === request._id ? "Updating..." : "Change status"}
               </option>
               <option value="done">Done</option>
               <option value="canceled">Cancel</option>
              </select>
             ) : null}
             </div>
             {showActions ? (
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
                  disabled={deletingId === request._id}
                  onClick={() => deleteHandler(request._id)}
                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2Icon />
                  {deletingId === request._id ? "Deleting..." : "Delete"}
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
            ) : null}
          </div>
        )
      })}
    </div>
  )
}

export default RecentDonationRequests
