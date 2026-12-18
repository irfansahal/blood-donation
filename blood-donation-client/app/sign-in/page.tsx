import Link from "next/link"

import SignInForm from "@/components/sign-in/signInForm"

export default function SignInPage() {
  return (
    <div className="flex min-h-[calc(100svh-4rem)] items-center justify-center px-4 py-10 sm:px-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-lg border border-[#f3c2c2] shadow-sm md:grid-cols-2">
        <section className="bg-background p-6 sm:p-10">
          <h1 className="text-sm font-bold tracking-wider text-[#dc2626] uppercase sm:text-base">
            Log In Customers
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-[#dc2626]">
            If you have an account with us, log in using your email address.
          </p>

          <SignInForm />
        </section>

        <aside className="flex flex-col justify-center gap-6 bg-[#ff1313] p-6 text-white sm:p-10">
          <h2 className="text-sm font-bold tracking-wider uppercase sm:text-base">
            New Customers
          </h2>
          <p className="max-w-sm text-sm leading-relaxed text-white">
            By creating an account with us, you can post blood donation
            requests, respond to donors near you, and keep your donor profile up
            to date.
          </p>
          <Link
            href="/sign-up"
            className="inline-flex h-12 w-fit items-center justify-center border-2 border-white px-12 text-sm font-bold tracking-widest uppercase transition-colors hover:bg-white hover:text-[#f04848] focus-visible:ring-3 focus-visible:ring-white/70 focus-visible:outline-none"
          >
            Register
          </Link>
        </aside>
      </div>
    </div>
  )
}
