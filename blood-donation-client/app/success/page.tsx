import Link from "next/link"
import { redirect } from "next/navigation"

import { buttonVariants } from "@/components/ui/button"
import { stripe } from "../../lib/stripe"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

type SuccessPageProps = {
  searchParams: Promise<{ session_id?: string }>
}

async function Success({ searchParams }: SuccessPageProps) {
  const { session_id } = await searchParams

  if (!session_id)
    throw new Error('Please provide a valid session_id (`cs_test_...`)')

  const { status, payment_status, customer_details } =
    await stripe.checkout.sessions.retrieve(session_id)

  if (status === "open") {
    redirect("/")
  }

  if (status !== "complete" || payment_status !== "paid") {
    redirect("/funding?canceled=true")
  }

  try {
    const res = await fetch(`${API_URL}/payments/checkout-verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ session_id }),
    })

    if (!res.ok) {
      console.error("checkout-verify failed:", await res.text())
    }
  } catch (error) {
    console.error("checkout-verify error:", error)
  }

  return (
    <section
      id="success"
      className="flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center px-4 py-14 text-center"
    >
      <span className="inline-block rounded-full bg-[#fdeaea] px-3 py-1 text-xs font-semibold text-[#dc2626]">
        Payment successful
      </span>

      <h1 className="mt-6 text-3xl font-bold sm:text-4xl">
        Thank you for your support
      </h1>

      <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">
        We appreciate your support! A confirmation email will be sent to{" "}
        {customer_details?.email}. Your contribution helps keep emergency blood
        requests visible for people in need.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className={buttonVariants({ className: "h-10 px-6 bg-[#dc2626] text-white hover:bg-[#b91c1c]" })}>
          Back to home
        </Link>
        <Link
          href="/funding"
          className={buttonVariants({ variant: "outline", className: "h-10 px-6" })}
        >
          Support again
        </Link>
      </div>
    </section>
  )
}

export default Success
