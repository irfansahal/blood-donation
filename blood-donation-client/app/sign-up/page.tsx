import Link from "next/link"

import SignUpForm from "@/components/sign-up/signUpForm"

export default function SignUpPage() {
  return (
    <div className="flex min-h-[calc(100svh-4rem)] items-center justify-center px-4 py-10 sm:px-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-lg border border-[#f3c2c2] shadow-sm md:grid-cols-2">
        <section className="bg-background p-6 sm:p-10">
          <h1 className="text-base font-bold tracking-wide text-[#dc2626] uppercase sm:text-lg">
            New Customers
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#b91c1c]">
            By creating an account with us, you can post blood donation
            requests, respond to donors near you, and keep your donor profile up
            to date.
          </p>

          <SignUpForm />
        </section>

        <aside className="flex flex-col justify-center gap-6 bg-[#ff1313] p-6 text-white sm:p-10">
          <h2 className="text-base font-bold tracking-wide uppercase sm:text-lg">
            Registered Customers
          </h2>
          <p className="max-w-sm text-sm leading-relaxed text-white">
            If you have an account with us, log in using your email address.
          </p>
          <Link
            href="/sign-in"
            className="inline-flex h-11 w-fit items-center justify-center border-2 border-white px-10 text-sm font-bold tracking-wider uppercase transition-colors hover:bg-white hover:text-[#dc2626] focus-visible:ring-3 focus-visible:ring-white/70 focus-visible:outline-none"
          >
            Login
          </Link>
        </aside>
      </div>
    </div>
  )
}