import { Droplets, Users, Wallet, type LucideIcon } from "lucide-react"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

interface AdminOverview {
  totalUsers: number
  totalDonationRequests: number
  totalPayments: number
  totalFunding: number
}

interface OverviewStat {
  label: string
  value: string
  icon: LucideIcon
}

const fundingFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

async function OverviewStats() {
  const response = await fetch(`${API_URL}/admin-overview`, {
    cache: "no-store",
  }).catch(() => null)

  if (!response) {
    return (
      <p className="mt-6 text-sm text-destructive">
        Could not load the overview. Please make sure the server is running on
        port 5000.
      </p>
    )
  }

  if (!response.ok) {
    return <p className="mt-6 text-sm text-destructive">Failed to load the overview.</p>
  }

  const overview = (await response.json()) as AdminOverview

  const stats: OverviewStat[] = [
    {
      label: "Total Users",
      value: String(overview.totalUsers),
      icon: Users,
    },
    {
      label: "Total Donation Requests",
      value: String(overview.totalDonationRequests),
      icon: Droplets,
    },
    {
      label: "Total Funding",
      value: fundingFormatter.format(overview.totalFunding),
      icon: Wallet,
    },
  ]

  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2">
      {stats.map(({ label, value, icon: Icon }, index) => (
        <div
          key={label}
          className={`rounded-2xl border border-[#e5e7eb] bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${
            index === 2 ? "sm:col-span-2" : ""
          }`}
        >
          <span className="inline-flex size-11 items-center justify-center rounded-xl bg-[#fdeaea] text-[#dc2626]">
            <Icon className="size-5" aria-hidden="true" />
          </span>

          <p className="mt-5 text-3xl font-bold text-[#dc2626]">{value}</p>
          <p className="mt-1 text-sm font-medium text-muted-foreground">
            {label}
          </p>
        </div>
      ))}
    </div>
  )
}

export default OverviewStats
