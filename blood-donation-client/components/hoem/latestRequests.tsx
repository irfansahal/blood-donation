"use client"

import { useEffect, useState } from "react"

import RecentDonationRequests from "@/components/dashboard/RecentDonationRequests"
import type { DonationRequest } from "@/lib/donation-request"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

const LatestRequests = () => {
  const [requests, setRequests] = useState<DonationRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let cancelled = false

    fetch(`${API_URL}/three-latest-request`)
      .then((response) => {
        if (!response.ok) throw new Error("Request failed")
        return response.json()
      })
      .then((data: { latestRequests?: DonationRequest[] }) => {
        if (cancelled) return
        setRequests(data.latestRequests ?? [])
        setError("")
      })
      .catch(() => {
        if (cancelled) return
        setRequests([])
        setError(
          "Could not load the latest donation requests. Please make sure the server is running on port 5000."
        )
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <section
      className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6"
      aria-labelledby="latest-requests-heading"
    >
      <h2
        id="latest-requests-heading"
        className="text-sm font-bold tracking-wider text-[#dc2626] uppercase"
      >
        Blood Donation
      </h2>
      <p className="mt-3 text-3xl font-bold sm:text-4xl">
        Latest Donation Requests
      </p>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        The newest blood donation requests from our community, updated in real
        time.
      </p>

      {loading ? (
        <p className="mt-6 text-sm text-muted-foreground">
          Loading latest requests...
        </p>
      ) : error ? (
        <p className="mt-6 text-sm text-destructive">{error}</p>
      ) : requests.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">
          No donation requests found.
        </p>
      ) : (
        <RecentDonationRequests requests={requests} showActions={false} />
      )}
    </section>
  )
}

export default LatestRequests
