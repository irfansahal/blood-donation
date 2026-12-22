"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"
import { authClient } from "@/lib/auth-client"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

const fieldClasses =
  "h-11 rounded-md border border-[#efb0b0] px-4 text-sm"

const readonlyClasses =
  "cursor-not-allowed bg-muted text-muted-foreground"

const labelClasses = "text-xs font-bold uppercase tracking-wider text-[#dc2626]"

type DonateApplicationButtonProps = {
  requestId: string
  requesterEmail?: string
}

const DonateApplicationButton = ({
  requestId,
  requesterEmail,
}: DonateApplicationButtonProps) => {
  const { data } = authClient.useSession()
  const user = data?.user
  const router = useRouter()

  const [open, setOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const donateApplicationHandler = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!user) {
      toast.add({
        type: "error",
        title: "Sign in required",
        description: "You must be signed in to apply as a donor.",
      })
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch(
        `${API_URL}/updateRequestDonation/${encodeURIComponent(requestId)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            donorName: user.name,
            donorEmail: user.email,
            status: "inprogress",
          }),
        }
      )

      if (!response.ok) {
        const detail = (await response.json().catch(() => null)) as {
          message?: string
        } | null

        throw new Error(
          detail?.message ?? "Could not submit your donation application."
        )
      }

      toast.add({
        type: "success",
        title: "Application submitted",
        description: "Your donation application has been sent to the requester.",
      })

      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error(error)

      toast.add({
        type: "error",
        title: "Failed to apply",
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const isRequester =
    !!user &&
    !!requesterEmail &&
    user.email.trim().toLowerCase() === requesterEmail.trim().toLowerCase()

  if (isRequester) {
    return (
      <p className="rounded-lg border border-[#efb0b0] bg-[#fdeaea] px-4 py-3 text-center text-sm font-medium text-[#b91c1c]">
        This is your own donation request, so you can not apply to donate on it.
      </p>
    )
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button className="w-full bg-[#dc2626] text-white hover:bg-[#b91c1c] focus-visible:ring-[#dc2626]/30" />
        }
      >
        Donate
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Confirm Donation Application</DialogTitle>
          <DialogDescription>
            Please confirm your donor information below before applying.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={donateApplicationHandler} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="donor-name" className={labelClasses}>
              Donor Name
            </Label>
            <Input
              id="donor-name"
              type="text"
              value={user?.name ?? ""}
              readOnly
              aria-readonly
              placeholder="Sign in to see your name"
              className={cn(fieldClasses, readonlyClasses)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="donor-email" className={labelClasses}>
              Donor Email
            </Label>
            <Input
              id="donor-email"
              type="email"
              value={user?.email ?? ""}
              readOnly
              aria-readonly
              placeholder="Sign in to see your email"
              className={cn(fieldClasses, readonlyClasses)}
            />
          </div>

          <DialogFooter>
            <DialogClose
              render={
                <Button
                  variant="outline"
                  type="button"
                  className="h-9 border-border bg-white px-4 text-sm font-semibold text-foreground hover:bg-muted"
                />
              }
            >
              Cancel
            </DialogClose>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-9 bg-[#dc2626] px-4 text-sm font-semibold text-white hover:bg-[#b91c1c]"
            >
              {isSubmitting ? "Confirming..." : "Confirm"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default DonateApplicationButton
