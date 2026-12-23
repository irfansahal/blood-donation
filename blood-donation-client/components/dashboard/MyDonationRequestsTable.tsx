"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { CheckIcon, EyeIcon, PencilIcon, Trash2Icon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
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

const PAGE_SIZE = 5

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

const filterItems: Record<string, string> = {
  all: "All",
  pending: "pending",
  inprogress: "inprogress",
  done: "done",
  canceled: "canceled",
}

type MyDonationRequestsTableProps = {
  userEmail: string
  page: number
}

const getPageItems = (current: number, total: number) => {
  const items: (number | "ellipsis")[] = []

  for (let pageNumber = 1; pageNumber <= total; pageNumber++) {
    const isFirst = pageNumber === 1
    const isLast = pageNumber === total
    const isCurrent = Math.abs(pageNumber - current) <= 1

    if (isFirst || isLast || isCurrent) {
      items.push(pageNumber)
    } else if (items[items.length - 1] !== "ellipsis") {
      items.push("ellipsis")
    }
  }

  return items
}

const MyDonationRequestsTable = ({
  userEmail,
  page,
}: MyDonationRequestsTableProps) => {
  const router = useRouter()
  const [requests, setRequests] = useState<DonationRequest[]>([])
  const [totalRequests, setTotalRequests] = useState(0)
  const [loadedSkip, setLoadedSkip] = useState<number | null>(null)
  const [error, setError] = useState("")
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState("all")

  const skip = (page - 1) * PAGE_SIZE
  const loading = loadedSkip !== skip
  const totalPages = Math.max(Math.ceil(totalRequests / PAGE_SIZE), 1)
  const pageItems = getPageItems(page, totalPages)

  useEffect(() => {
    let cancelled = false

    fetch(
      `${API_URL}/my-donation-requiest/${encodeURIComponent(
        userEmail
      )}?limit=${PAGE_SIZE}&skip=${skip}&status=${encodeURIComponent(
        statusFilter
      )}`
    )
      .then((response) => {
        if (!response.ok) throw new Error("Request failed")
        return response.json()
      })
      .then((data) => {
        if (cancelled) return
        setRequests(data.myRequiest)
        setTotalRequests(data.totalRequest)
        setError("")
      })
      .catch(() => {
        if (cancelled) return
        setRequests([])
        setTotalRequests(0)
        setError(
          "Could not load your donation requests. Please make sure the server is running on port 5000."
        )
      })
      .finally(() => {
        if (!cancelled) setLoadedSkip(skip)
      })

    return () => {
      cancelled = true
    }
  }, [userEmail, skip, statusFilter])

  const goToPage = (targetPage: number) => {
    if (targetPage < 1 || targetPage > totalPages || targetPage === page) return

    router.push(`/dashboard/donor/my-donation-requests?page=${targetPage}`)
  }

  const handleFilterChange = (value: string | null) => {
    if (!value) return

    setStatusFilter(value)
    setLoadedSkip(null)

    if (page !== 1) {
      router.push("/dashboard/donor/my-donation-requests?page=1")
    }
  }

  const deleteHandler = async (requestId: string) => {
    setDeletingId(requestId)

    try {
      const response = await fetch(`${API_URL}/deleteRequest/${requestId}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Could not delete the donation request.")
      }

      if (requests.length === 1 && page > 1) {
        router.push(`/dashboard/donor/my-donation-requests?page=${page - 1}`)
      } else {
        setRequests((current) =>
          current.filter((request) => request._id !== requestId)
        )
        setTotalRequests((current) => Math.max(current - 1, 0))
      }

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

  const changeHandler = async (requestId: string, status: string) => {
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

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-background shadow-sm">
      <div className="bg-[#dc2626] px-4 py-4 sm:px-6">
        <h2 className="text-base font-bold text-white sm:text-lg">
          My Donation Request
        </h2>
      </div>

      <div className="p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Label
            htmlFor="status-filter"
            className="text-sm font-semibold text-foreground"
          >
            Filter Donation Requests
          </Label>
          <Select
            value={statusFilter}
            items={filterItems}
            onValueChange={handleFilterChange}
          >
            <SelectTrigger id="status-filter" size="sm" className="h-8 w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(filterItems).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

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
                <TableHead className="px-3 font-bold">Updating </TableHead>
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
                      {skip + index + 1}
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
                      {status}
                      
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
                    <TableCell className="px-3 py-3">
                      {request.status === "inprogress" ? (
                        updatingId === request._id ? (
                          <span className="mt-2 block text-xs font-medium text-muted-foreground">
                            Updating...
                          </span>
                        ) : (
                          <div className="mt-2 flex flex-wrap items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => changeHandler(request._id, "done")}
                              className="text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700"
                            >
                              <CheckIcon />
                              Done
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                changeHandler(request._id, "canceled")
                              }
                              className="text-red-600 hover:bg-red-50 hover:text-red-700"
                            >
                              <XIcon />
                              Cancel
                            </Button>
                          </div>
                        )
                      ) : null}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}

        {!loading && !error && totalPages > 1 ? (
          <nav
            aria-label="Donation request pagination"
            className="mt-6 flex justify-center border-t border-border pt-4"
          >
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href={`?page=${page - 1}`}
                    aria-disabled={page === 1}
                    className={page === 1 ? "pointer-events-none opacity-50" : ""}
                    onClick={(event) => {
                      event.preventDefault()
                      goToPage(page - 1)
                    }}
                  />
                </PaginationItem>

                {pageItems.map((item, index) =>
                  item === "ellipsis" ? (
                    <PaginationItem key={`ellipsis-${index}`}>
                      <PaginationEllipsis />
                    </PaginationItem>
                  ) : (
                    <PaginationItem key={item}>
                      <PaginationLink
                        href={`?page=${item}`}
                        isActive={item === page}
                        onClick={(event) => {
                          event.preventDefault()
                          goToPage(item)
                        }}
                      >
                        {item}
                      </PaginationLink>
                    </PaginationItem>
                  )
                )}

                <PaginationItem>
                  <PaginationNext
                    href={`?page=${page + 1}`}
                    aria-disabled={page === totalPages}
                    className={
                      page === totalPages ? "pointer-events-none opacity-50" : ""
                    }
                    onClick={(event) => {
                      event.preventDefault()
                      goToPage(page + 1)
                    }}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </nav>
        ) : null}
      </div>
    </div>
  )
}

export default MyDonationRequestsTable
