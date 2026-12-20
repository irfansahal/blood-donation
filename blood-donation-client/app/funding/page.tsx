import { Button } from "@/components/ui/button"

const fundingFeatures = [
  "Sponsor emergency blood shortage alerts.",
  "Keep donor profiles and donation requests free for everyone.",
  "Support verified donor matching near you.",
]

export default async function FundingPage({ searchParams } : { searchParams: Promise<{ canceled?: string }> }) {
  
    const { canceled } = await searchParams

  if (canceled) {
    console.log(
      'Order canceled -- continue to shop around and check out when you\'re ready.'
    )
  }
  
  return (
    <div className="flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center px-4 py-14 sm:px-6">
      <div className="w-full max-w-xl text-center">
        <h1 className="text-sm font-bold tracking-wider text-[#dc2626] uppercase sm:text-base">
          Funding
        </h1>
        <p className="mt-3 text-3xl font-bold sm:text-4xl">Support LifeDrop</p>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          LifeDrop stays free for donors and patients. Your monthly support
          keeps emergency blood requests visible and connects donors with people
          in need faster.
        </p>
      </div>

      <div className="mt-10 w-full max-w-lg rounded-3xl border border-[#e5e7eb] bg-card p-7 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-8">
        <span className="inline-block rounded-full bg-[#fdeaea] px-3 py-1 text-xs font-semibold text-[#dc2626]">
          Supporter plan
        </span>

        <p className="mt-6 flex items-baseline gap-2">
          <span className="text-5xl font-bold tracking-tight sm:text-6xl">
            $10
          </span>
          <span className="text-base text-muted-foreground">/ month</span>
        </p>

        <h2 className="mt-4 text-xl font-bold">LifeDrop Supporter</h2>

        <ul className="mt-5 list-disc space-y-3 pl-5 text-[15px] text-muted-foreground marker:text-[#dc2626]">
          {fundingFeatures.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>

      <form action="/api/checkout_sessions" method="POST">
      <section>
        <Button className="mt-8 h-14 w-full rounded-full bg-[#dc2626] text-base font-semibold text-white hover:bg-[#b91c1c] focus-visible:ring-[#dc2626]/40" type="submit" role="link">
          Become a Supporter
        </Button>
      </section>
    </form>
      </div>
    </div>
  )
}
