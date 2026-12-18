"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { authClient } from "@/lib/auth-client"

const inputClasses =
  "h-12 rounded-sm border border-[#ef4444]/60 bg-white px-4 text-sm italic text-[#b91c1c] placeholder:text-[#ef4444]/70 focus-visible:border-[#dc2626] focus-visible:ring-[#dc2626]/25"

const SignInForm = () => {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submitHandler = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    const formData = new FormData(event.currentTarget)
    const email = String(formData.get("email") ?? "")
    const password = String(formData.get("password") ?? "")

    setIsSubmitting(true)

    const { error: signInError } = await authClient.signIn.email(
      {
        email,
        password,
        callbackURL: "/",
      },
      {
        onSuccess: () => {
          router.push("/")
          router.refresh()
        },
        onError: (ctx) => {
          setError(ctx.error.message)
        },
      }
    )

    if (signInError) {
      setError(signInError.message ?? "Could not sign in.")
    }

    setIsSubmitting(false)
  }

  return (
    <form className="mt-8 flex flex-col gap-6" onSubmit={submitHandler}>
      <div className="flex flex-col gap-2">
        <Label htmlFor="email" className="sr-only">
          Email
        </Label>
        <Input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Email"
          className={inputClasses}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="password" className="sr-only">
          Password
        </Label>
        <Input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="Password"
          className={inputClasses}
        />
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-md border border-[#dc2626]/30 bg-[#fdeaea] px-4 py-3 text-sm font-medium text-[#b91c1c]"
        >
          {error}
        </p>
      )}

      <div className="flex flex-col items-start gap-4">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-12 w-full rounded-sm bg-[#dc2626] px-12 text-sm font-bold tracking-widest uppercase hover:bg-[#b91c1c] focus-visible:ring-[#dc2626]/30 sm:w-auto"
        >
          {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
          {isSubmitting ? "Logging in..." : "Login"}
        </Button>
        <p className="text-xs font-medium text-[#b91c1c]">* Required Fields</p>
      </div>
    </form>
  )
}

export default SignInForm
