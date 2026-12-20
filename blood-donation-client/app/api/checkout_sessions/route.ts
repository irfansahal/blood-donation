import { NextResponse } from "next/server"
import { headers } from "next/headers"

import { stripe } from "../../../lib/stripe"
import { auth } from "@/lib/auth"

export async function POST() {
  const UserSession = await auth.api.getSession({
    headers : await headers()
  })

  const user = UserSession?.user

  if (!user) {
    return NextResponse.json(
      { error: "You must be signed in to become a supporter" },
      { status: 401 }
    )
  }

  try {
    const headersList = await headers()
    const origin = headersList.get("origin")

    // Create Checkout Sessions from body params.
    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          // Provide the exact Price ID (for example, price_1234) of the product you want to sell
          price: "price_1UobnMPsUB0cWEehdhotKTPt",
          quantity: 1,
        },
      ],
      customer_email : user.email,
      mode: "payment",
      metadata : {
        userId : user.id,
        userName : user.name,
        userRole : user.role ?? ""
      },
      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/funding?canceled=true`,
      // Provide a name (for example, hosted_web_0001) to label this Checkout integration and measure its conversion independently
      integration_identifier: "blood-donation-platform",
    })
    return NextResponse.redirect(session.url as string, 303)
  } catch (err) {
    const error = err instanceof Error ? err : new Error(String(err))
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
