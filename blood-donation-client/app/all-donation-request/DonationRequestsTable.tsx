"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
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
import { toast } from "@/components/ui/toast"
import { authClient } from "@/lib/auth-client"
import { statusLabel, type DonationRequest } from "@/lib/donation-request"


import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

type DonationRequestsTableProps = {
  query?: string
  onlyPending?: boolean
}

const isPendingRequest = (status?: string) => {
  const value = (status ?? "").trim().toLowerCase()

  return value === "pending" || value === "panding"
}

const DonationRequestsTable = ({
  query = "",
  onlyPending = false,
}: DonationRequestsTableProps) => {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()

  const [requests, setRequests] = useState<DonationRequest[]>([])
  const [error, setError] = useState("")
  const [loadedQuery, setLoadedQuery] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [ totalRequests , setTotalRequests ] = useState<number|null>(null)


  const loading = loadedQuery !== query

  const visibleRequests = onlyPending
    ? requests.filter((request) => isPendingRequest(request.status))
    : requests

  const emptyMessage = onlyPending
    ? "No pending donation requests found."
    : query
      ? "No donation requests match your search."
      : "No donation requests found."

  useEffect(() => {
    let cancelled = false

    fetch(`${API_URL}/allDonationRequests${query ? `?${query}` : ""}`)
      .then((response) => {
        if (!response.ok) throw new Error("Request failed")
        return response.json()
      })
      .then((data) => {
        if (cancelled) return
        console.log(data.result, data.totalRequest);
        setTotalRequests(data.totalRequest)
        setRequests(data.result)
        setError("")
        setLoadedQuery(query)
      })
      .catch(() => {
        if (cancelled) return
        setRequests([])
        setError(
          "Could not load donation requests. Please make sure the server is running on port 5000."
        )
        setLoadedQuery(query)
      })

    return () => {
      cancelled = true
    }
  }, [query])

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

  const viewDetailsHandler = (requestId: string) => {
    if (isPending) return

    if (!session) {
      toast.add({
        type: "error",
        title: "Sign in required",
        description: "Please sign in to view donation request details.",
      })
      router.push("/sign-in")
      return
    }

    router.push(`/dashboard/requestDetails/${requestId}`)
  }

//  pagination
 
 const pages = Array.from({length : Math.ceil((totalRequests ?? 0) / 2) || 0 }, (_, index)=> index + 1)

 console.log("array",pages,  );
 
 const getCurrentPage = (page:number) => {
     if(page < 1 ){
       return 
     }
     router.push(`/all-donation-request?page=${page}`)
 }



  return (
    <div>
      <div className="overflow-hidden rounded-lg border border-border bg-background shadow-sm">
      <div className="bg-[#dc2626] px-4 py-4 sm:px-6">
        <h2 className="text-base font-bold text-white sm:text-lg">
          All Donation Requests
        </h2>
      </div>

      <div className="p-4 sm:p-6">
        {loading ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Loading donation requests...
          </p>
        ) : error ? (
          <p className="py-10 text-center text-sm text-destructive">{error}</p>
        ) : visibleRequests.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            {emptyMessage}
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
                {/* <TableHead className="px-3 font-bold">Actions</TableHead> */}
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleRequests.map((request, index) => {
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
                        {/* <Link href={`/dashboard/editPage/${request._id}`}>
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
                        </Button> */}
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label="View donation request"
                          title="View"
                          disabled={isPending}
                          onClick={() => viewDetailsHandler(request._id)}
                          className="text-sky-600 hover:bg-sky-50 hover:text-sky-700"
                        >
                          <EyeIcon />
                        </Button>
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
    {/* <div className="pt-4">
      <Pagination>
  <PaginationContent>
    <PaginationItem>
      <PaginationPrevious href="#" />
    </PaginationItem>
     {pages.map((page , index)=>{
       return(
        <PaginationItem key={index}>
      <PaginationLink  onClick={()=>getCurrentPage(page)}>{page}</PaginationLink>
    </PaginationItem>
       )
     })}
    <PaginationItem>
      <PaginationLink href="#" isActive>
        2
      </PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href="#">3</PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationEllipsis />
    </PaginationItem>
    <PaginationItem>
      <PaginationNext href="#" />
    </PaginationItem>
  </PaginationContent>
</Pagination>
    </div> */}
    </div>

  )
}

export default DonationRequestsTable
