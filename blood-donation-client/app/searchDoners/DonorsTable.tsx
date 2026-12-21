"use client"

import { useEffect, useState } from "react"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

type Donor = {
  _id: string
  name?: string
  email?: string
  bloodGroup?: string
  district?: string
  upazila?: string
  status?: string
}

const statusLabel = (value?: string) => {
  const status = (value ?? "").trim().toLowerCase()

  if (status === "active") return "Active"
  if (status === "blocked") return "Blocked"

  return value?.trim() || "—"
}

const statusClasses = (value?: string) => {
  const status = (value ?? "").trim().toLowerCase()

  if (status === "active") return "text-green-600"
  if (status === "blocked") return "text-destructive"

  return ""
}

type DonorsTableProps = {
  query?: string
}

const DonorsTable = ({ query = "" }: DonorsTableProps) => {
  const [donors, setDonors] = useState<Donor[]>([])
  const [error, setError] = useState("")
  const [loadedQuery, setLoadedQuery] = useState<string | null>(null)

  const loading = loadedQuery !== query

  useEffect(() => {
    let cancelled = false

    fetch(`${API_URL}/all-doners${query ? `?${query}` : ""}`)
      .then((response) => {
        if (!response.ok) throw new Error("Request failed")
        return response.json()
      })
      .then((data) => {
        if (cancelled) return
        setDonors(data.result ?? [])
        setError("")
        setLoadedQuery(query)
      })
      .catch(() => {
        if (cancelled) return
        setDonors([])
        setError(
          "Could not load donors. Please make sure the server is running on port 5000."
        )
        setLoadedQuery(query)
      })

    return () => {
      cancelled = true
    }
  }, [query])

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-background shadow-sm">
      <div className="bg-[#dc2626] px-4 py-4 sm:px-6">
        <h2 className="text-base font-bold text-white sm:text-lg">
          All Donors
        </h2>
      </div>

      <div className="p-4 sm:p-6">
        {loading ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Loading donors...
          </p>
        ) : error ? (
          <p className="py-10 text-center text-sm text-destructive">{error}</p>
        ) : donors.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            {query
              ? "No donors match your search."
              : "No donors found."}
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-3 font-bold">#</TableHead>
                <TableHead className="px-3 font-bold">Name</TableHead>
                <TableHead className="px-3 font-bold">Email</TableHead>
                <TableHead className="px-3 font-bold">Blood Group</TableHead>
                <TableHead className="px-3 font-bold">District</TableHead>
                <TableHead className="px-3 font-bold">Upazila</TableHead>
                <TableHead className="px-3 font-bold">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {donors.map((donor, index) => (
                <TableRow key={donor._id} className="even:bg-muted/50">
                  <TableCell className="px-3 py-3 text-muted-foreground">
                    {index + 1}
                  </TableCell>
                  <TableCell className="px-3 py-3 font-medium">
                    {donor.name || "—"}
                  </TableCell>
                  <TableCell className="px-3 py-3 text-muted-foreground">
                    {donor.email || "—"}
                  </TableCell>
                  <TableCell className="px-3 py-3 font-semibold text-[#dc2626]">
                    {donor.bloodGroup || "—"}
                  </TableCell>
                  <TableCell className="px-3 py-3">
                    {donor.district || "—"}
                  </TableCell>
                  <TableCell className="px-3 py-3">
                    {donor.upazila || "—"}
                  </TableCell>
                  <TableCell
                    className={`px-3 py-3 font-medium ${statusClasses(
                      donor.status
                    )}`}
                  >
                    {statusLabel(donor.status)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  )
}

export default DonorsTable
