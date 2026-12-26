"use client"

import { useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { statusLabel, type DonationRequest } from "@/lib/donation-request"
import Link from "next/link"
import { Button } from "../ui/button"
import { EyeIcon, PencilIcon, Trash2Icon } from "lucide-react"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

const PAGE_SIZE = 5

const filterItems: Record<string, string> = {
  all: "All",
  pending: "pending",
  inprogress: "inprogress",
  done: "done",
  canceled: "canceled",
}

const statusKey = (value?: string) => {
  const status = (value ?? "").trim().toLowerCase()

  if (status === "panding" || status === "pending") return "pending"
  if (status === "in progress" || status === "inprogress") return "in progress"
  if (status === "canceled" || status === "cancelled") return "canceled"
  if (status === "done") return "done"

  return status || "pending"
}

const availableStatuses = (current: string) => {
  if (current === "pending") return ["pending", "in progress"]
  if (current === "in progress") return ["in progress", "done", "canceled"]

  return [current]
}

const selectClasses = "h-8 w-36 justify-start text-xs"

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

type AllDonationRequestsTableProps = {
  page: number
  showActions?: boolean
}

const AllDonationRequestsTable = ({
  page,
  showActions = true,
}: AllDonationRequestsTableProps) => {
  const router = useRouter()
  const pathname = usePathname()
  const [requests, setRequests] = useState<DonationRequest[]>([])
  const [totalRequest, setTotalRequest] = useState(0)
  const [loadedSkip, setLoadedSkip] = useState<number | null>(null)
  const [error, setError] = useState("")
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState("pending")

  const skip = (page - 1) * PAGE_SIZE
  const loading = loadedSkip !== skip
  const totalPages = Math.max(Math.ceil(totalRequest / PAGE_SIZE), 1)
  const pageItems = getPageItems(page, totalPages)

  useEffect(() => {
    let cancelled = false

    fetch(
      `${API_URL}/allDonationRequests?limit=${PAGE_SIZE}&skip=${skip}&status=${encodeURIComponent(
        statusFilter
      )}`
    )
      .then((response) => {
        if (!response.ok) throw new Error("Request failed")
        return response.json()
      })
      .then((data) => {
        if (cancelled) return
        setRequests(data.result)
        setTotalRequest(data.totalRequest)
        setError("")
      })
      .catch(() => {
        if (cancelled) return
        setRequests([])
        setTotalRequest(0)
        setError(
          "Could not load donation requests. Please make sure the server is running on port 5000."
        )
      })
      .finally(() => {
        if (!cancelled) setLoadedSkip(skip)
      })

    return () => {
      cancelled = true
    }
  }, [skip, statusFilter])

  const goToPage = (targetPage: number) => {
    if (targetPage < 1 || targetPage > totalPages || targetPage === page) return

    router.push(`${pathname}?page=${targetPage}`)
  }

  const handleFilterChange = (value: string | null) => {
    if (!value) return

    setStatusFilter(value)
    setLoadedSkip(null)

    if (page !== 1) {
      router.push(`${pathname}?page=1`)
    }
  }

  const statusHandler = async (requestId: string, status: string) => {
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
        description: `The donation status is now ${statusLabel(status)}.`,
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

  const deleteHandler = async (requestId: string) => {
    // setDeletingId(requestId)

    try {
      const response = await fetch(`${API_URL}/deleteRequest/${requestId}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        const detail = (await response.json().catch(() => null)) as {
          message?: string
        } | null

        throw new Error(
          `Could not delete the donation request. Server responded with ${response.status}${
            detail?.message ? `: ${detail.message}` : ""
          }`
        )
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
      // setDeletingId(null)
    }
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-background shadow-sm">
      <div className="bg-[#dc2626] px-4 py-4 sm:px-6">
        <h2 className="text-base font-bold text-white sm:text-lg">
          All Blood Donation Requests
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
            Loading donation requests...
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
                <TableHead className="px-3 font-bold">Requester Name</TableHead>
                <TableHead className="px-3 font-bold">
                  Requester Email
                </TableHead>
                <TableHead className="px-3 font-bold">Recipient Name</TableHead>
                <TableHead className="px-3 font-bold">
                  Recipient Location
                </TableHead>
                <TableHead className="px-3 font-bold">District</TableHead>
                <TableHead className="px-3 font-bold">Upazila</TableHead>
                <TableHead className="px-3 font-bold">Donation Date</TableHead>
                <TableHead className="px-3 font-bold">Donation Time</TableHead>
                <TableHead className="px-3 font-bold">Blood Group</TableHead>
                <TableHead className="px-3 font-bold">Status</TableHead>
                <TableHead className="px-3 font-bold">
                  Donor Information
                </TableHead>
                {showActions ? (
                  <TableHead className="px-3 font-bold">Actions</TableHead>
                ) : null}
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((request, index) => (
                <TableRow key={request._id} className="even:bg-muted/50">
                  <TableCell className="px-3 py-3 text-muted-foreground">
                    {skip + index + 1}
                  </TableCell>
                  <TableCell className="px-3 py-3 font-medium">
                    {request.requesterName || "—"}
                  </TableCell>
                  <TableCell className="px-3 py-3 text-muted-foreground">
                    {request.requesterEmail || "—"}
                  </TableCell>
                  <TableCell className="px-3 py-3 font-medium">
                    {request.recipientName || "—"}
                  </TableCell>
                  <TableCell className="px-3 py-3">
                    {request.fullAddress || "—"}
                  </TableCell>
                  <TableCell className="px-3 py-3">
                    {request.district || "—"}
                  </TableCell>
                  <TableCell className="px-3 py-3">
                    {request.upazila || "—"}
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
                  <TableCell className="px-3 py-3">
                    <Select
                      value={statusKey(request.status)}
                      onValueChange={(value) => {
                        if (value) {
                          statusHandler(request._id, value)
                        }
                      }}
                      disabled={
                        updatingId === request._id ||
                        availableStatuses(statusKey(request.status)).length === 1
                      }
                    >
                      <SelectTrigger size="sm" className={selectClasses}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {availableStatuses(statusKey(request.status)).map(
                          (item) => (
                            <SelectItem key={item} value={item}>
                              {statusLabel(item)}
                            </SelectItem>
                          )
                        )}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="px-3 py-3">
                    <span className="flex flex-col">
                      <span className="font-medium">
                        {request.donorName || "Not accepted yet"}
                      </span>
                      {request.donorEmail ? (
                        <span className="text-xs text-muted-foreground">
                          {request.donorEmail}
                        </span>
                      ) : null}
                    </span>
                  </TableCell>
                  {showActions ? (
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
                  ) : null}
                </TableRow>
              ))}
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

export default AllDonationRequestsTable
