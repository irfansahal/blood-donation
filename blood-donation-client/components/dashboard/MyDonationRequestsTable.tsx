"use client"

import { useEffect, useState } from "react"
import { EyeIcon, PencilIcon, Trash2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import Link from "next/link"

import { toast } from "@/components/ui/toast"
import { statusLabel } from "@/lib/donation-request"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

type DonationRequest = {
  _id: string
  recipientName?: string
  district?: string
  upazila?: string
  donationDate?: string
  donationTime?: string
  bloodGroup?: string
  status?: string
  requesterName?: string
  requesterEmail?: string
}

const Status = [
  { id : "All", name : "All"},
  { id : "Pending" , name : "Pending" },
  { id : "In Progress" , name : "In Progress"},
  { id : "Done", name : "Done"},
  { id : "Canceled", name : "Canceled" }
]

type MyDonationRequestsTableProps = {
  userEmail: string
}

const MyDonationRequestsTable = ({
  userEmail,
}: MyDonationRequestsTableProps) => {
  const [requests, setRequests] = useState<DonationRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    fetch(`${API_URL}/my-donation-requiest/${encodeURIComponent(userEmail)}`)
      .then((response) => {
        if (!response.ok) throw new Error("Request failed")
        return response.json()
      })
      .then((data) => setRequests(data.myRequiest))
      .catch(() =>
        setError(
          "Could not load your donation requests. Please make sure the server is running on port 5000."
        )
      )
      .finally(() => setLoading(false))
  }, [userEmail])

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

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-background shadow-sm">
      <div className="bg-[#dc2626] px-4 py-4 sm:px-6">
        <h2 className="text-base font-bold text-white sm:text-lg">
          My Donation Request
        </h2>
      </div>

      <div className="p-4 sm:p-6">
        {loading ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Loading your donation requests...
          </p>
        ) : error ? (
          <p className="py-10 text-center text-sm text-destructive">{error}</p>
        ) : requests.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No donation requests found.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-3 font-bold">#</TableHead>
                <TableHead className="px-3 font-bold">Recipient Name</TableHead>
                <TableHead className="px-3 font-bold">
                  Recipient Location
                </TableHead>
                <TableHead className="px-3 font-bold">Donation Date</TableHead>
                <TableHead className="px-3 font-bold">Donation Time</TableHead>
                <TableHead className="px-3 font-bold">Blood Group</TableHead>
                <TableHead className="px-3 font-bold">Status</TableHead>
                <TableHead className="px-3 font-bold">
                  Donor Information
                </TableHead>
                <TableHead className="px-3 font-bold">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((request, index) => {
                const status = statusLabel(request.status)
                const location = [request.upazila, request.district]
                  .filter(Boolean)
                  .join(", ")

                return (
                  <TableRow key={request._id} className="even:bg-muted/50">
                    <TableCell className="px-3 py-3 text-muted-foreground">
                      {index + 1}
                    </TableCell>
                    <TableCell className="px-3 py-3 font-medium">
                      {request.recipientName || "—"}
                    </TableCell>
                    <TableCell className="px-3 py-3">
                      {location || "—"}
                    </TableCell>
                    <TableCell className="px-3 py-3">
                      {request.donationDate || "—"}
                    </TableCell>
                    <TableCell className="px-3 py-3">
                      {request.donationTime || "—"}
                    </TableCell>
                    <TableCell className="px-3 py-3 font-semibold text-[#dc2626]">
                      {request.bloodGroup || "—"}
                    </TableCell>
                    <TableCell className="px-3 py-3 font-medium">
                      <select>
                        <option value={request.status}>{status}</option>
                        {Status.map((item , index)=>{
                           return (
                              <option key={index} value={item.name}>
                                 {item.name}
                              </option>
                           )
                        })}
                      </select>
                    </TableCell>
                    <TableCell className="px-3 py-3">
                      <span className="flex flex-col">
                        <span className="font-medium">
                          {request.requesterName || "Not accepted yet"}
                        </span>
                        {request.requesterEmail ? (
                          <span className="text-xs text-muted-foreground">
                            {request.requesterEmail}
                          </span>
                        ) : null}
                      </span>
                    </TableCell>
                    <TableCell className="px-3 py-3">
                      <div className="flex items-center gap-1">
                        <Link href={`/dashboard/editPage/${request._id}`}>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label="Edit donation request"
                          title="Edit"
                          className="text-amber-500 hover:bg-amber-50 hover:text-amber-600"
                        >
                          <PencilIcon />
                        </Button>
                        </Link>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label="Delete donation request"
                          title="Delete"
                          disabled={deletingId === request._id}
                          onClick={() => deleteHandler(request._id)}
                          className="text-red-600 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2Icon />
                        </Button>
                        <Link href={`/dashboard/requestDetails/${request._id}`}>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label="View donation request"
                          title="View"
                          className="text-sky-600 hover:bg-sky-50 hover:text-sky-700"
                        >
                          <EyeIcon />
                        </Button>
                       </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  )
}

export default MyDonationRequestsTable
