"use client"

import { useState, type FormEvent, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { cn } from "cn"
import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { authClient } from "@/lib/auth-client"
import { uploadImage } from "@/lib/imagebb"
import { districts, upazilas } from "@/lib/bd-locations"

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]

const fieldClasses =
  "h-11 rounded-md border border-[#efb0b0] bg-white px-4 text-sm placeholder:italic placeholder:text-[#b91c1c]/75 focus-visible:border-[#dc2626] focus-visible:ring-[#dc2626]/25"

const labelClasses = "text-xs font-bold uppercase tracking-wider text-[#dc2626]"

type FieldProps = {
  htmlFor: string
  label: string
  children: ReactNode
}

const Field = ({ htmlFor, label, children }: FieldProps) => (
  <div className="flex flex-col gap-2">
    <Label htmlFor={htmlFor} className={labelClasses}>
      {label}
    </Label>
    {children}
  </div>
)

const SignUpForm = () => {
  const router = useRouter()
  const [bloodGroup, setBloodGroup] = useState<string | null>(null)
  const [district, setDistrict] = useState<string | null>(null)
  const [upazila, setUpazila] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const districtId =
    districts.find(([, name]) => name === district)?.[0] ?? null
  const districtUpazilas = upazilas.filter(([id]) => id === districtId)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    const formData = new FormData(event.currentTarget)
    const email = String(formData.get("email") ?? "")
    const name = String(formData.get("name") ?? "")
    const password = String(formData.get("password") ?? "")
    const confirmPassword = String(formData.get("confirm-password") ?? "")
    const avatar = formData.get("avatar")

    if (password !== confirmPassword) {
      setError("Password and confirm password do not match.")
      return
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.")
      return
    }
    if (!bloodGroup || !district || !upazila) {
      setError("Please select your blood group, district and upazila.")
      return
    }
    if (!(avatar instanceof File) || avatar.size === 0) {
      setError("Please choose a profile picture.")
      return
    }

    setIsSubmitting(true)

    try {
      const image = await uploadImage(avatar)

      const { error: signUpError } = await authClient.signUp.email(
        {
          email,
          password,
          name,
          image,
          bloodGroup,
          district,
          upazila,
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

      if (signUpError) {
        setError(signUpError.message ?? "Could not create the account.")
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="mt-8 flex flex-col gap-5" onSubmit={handleSubmit}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field htmlFor="email" label="Email">
          <Input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="Your email address"
            className={fieldClasses}
          />
        </Field>

        <Field htmlFor="name" label="Name">
          <Input
            id="name"
            name="name"
            type="text"
            required
            autoComplete="name"
            placeholder="Your full name"
            className={fieldClasses}
          />
        </Field>
      </div>

      <Field htmlFor="avatar" label="Avatar">
        <Input
          id="avatar"
          name="avatar"
          type="file"
          accept="image/*"
          required
          className={cn(
            fieldClasses,
            "file:mr-3 file:rounded file:border-0 file:bg-[#fdeaea] file:px-3 file:text-xs file:font-semibold file:text-[#dc2626] file:uppercase"
          )}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field htmlFor="blood-group" label="Blood Group">
          <Select value={bloodGroup} onValueChange={setBloodGroup} required>
            <SelectTrigger
              id="blood-group"
              className={cn(fieldClasses, "w-full")}
            >
              <SelectValue placeholder="Select blood group" />
            </SelectTrigger>
            <SelectContent>
              {BLOOD_GROUPS.map((group) => (
                <SelectItem key={group} value={group}>
                  {group}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field htmlFor="district" label="District">
          <Select
            value={district}
            onValueChange={(value) => {
              setDistrict(value)
              setUpazila(null)
            }}
            required
          >
            <SelectTrigger id="district" className={cn(fieldClasses, "w-full")}>
              <SelectValue placeholder="Select district" />
            </SelectTrigger>
            <SelectContent>
              {districts.map(([id, name]) => (
                <SelectItem key={id} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </div>

      <Field htmlFor="upazila" label="Upazila">
        <Select
          value={upazila}
          onValueChange={setUpazila}
          disabled={district === null}
          required
        >
          <SelectTrigger id="upazila" className={cn(fieldClasses, "w-full")}>
            <SelectValue
              placeholder={
                district === null ? "Select a district first" : "Select upazila"
              }
            />
          </SelectTrigger>
          <SelectContent>
            {districtUpazilas.map(([, name]) => (
              <SelectItem key={name} value={name}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field htmlFor="password" label="Password">
          <Input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="new-password"
            placeholder="Create a password"
            className={fieldClasses}
          />
        </Field>

        <Field htmlFor="confirm-password" label="Confirm Password">
          <Input
            id="confirm-password"
            name="confirm-password"
            type="password"
            required
            autoComplete="new-password"
            placeholder="Re-enter your password"
            className={fieldClasses}
          />
        </Field>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-md border border-[#dc2626]/30 bg-[#fdeaea] px-4 py-3 text-sm font-medium text-[#b91c1c]"
        >
          {error}
        </p>
      )}

      <div className="flex flex-col items-start gap-3">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-11 w-full bg-[#dc2626] px-12 tracking-wider text-white uppercase hover:bg-[#b91c1c] focus-visible:border-[#dc2626]/40 focus-visible:ring-[#dc2626]/30 sm:w-auto"
        >
          {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
          {isSubmitting ? "Creating account..." : "Register"}
        </Button>
        <p className="text-xs font-medium text-[#b91c1c]">* Required Fields</p>
      </div>
    </form>
  )
}

export default SignUpForm
