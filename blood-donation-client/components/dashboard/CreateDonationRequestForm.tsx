"use client"

import { useState, type FormEvent } from "react"
import { cn } from "cn"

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
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { districts, upazilas } from "@/lib/bd-locations"
import { authClient } from "@/lib/auth-client"

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

const fieldClasses =
  "h-12 rounded-sm border border-[#ef4444]/60 bg-white px-4 text-sm text-[#b91c1c] placeholder:italic placeholder:text-[#ef4444]/70 focus-visible:border-[#dc2626] focus-visible:ring-[#dc2626]/25"

const textareaClasses =
  "min-h-28 w-full rounded-sm border border-[#ef4444]/60 bg-white px-4 py-3 text-sm text-[#b91c1c] placeholder:italic placeholder:text-[#ef4444]/70 focus-visible:border-[#dc2626] focus-visible:ring-[#dc2626]/25"

const CreateDonationRequestForm = () => {
  const [district, setDistrict] = useState<string | null>(null)
  const [upazila, setUpazila] = useState<string | null>(null)
  const [bloodGroup, setBloodGroup] = useState<string | null>(null)

  const districtId =
    districts.find(([, districtName]) => districtName === district)?.[0] ?? null
  const districtUpazilas = upazilas.filter(([id]) => id === districtId)

  const { data } = authClient.useSession()
  
  const user = data?.user

  const token = data?.session.token

  const submitHandler = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)

    const requestData = {
      requesterName : user?.name,
      requesterEmail : user?.email,
      recipientName: String(formData.get("recipient-name") ?? ""),
      district,
      upazila,
      hospitalName: String(formData.get("hospital-name") ?? ""),
      fullAddress: String(formData.get("full-address") ?? ""),
      bloodGroup,
      donationDate: String(formData.get("donation-date") ?? ""),
      donationTime: String(formData.get("donation-time") ?? ""),
      requestMessage: String(formData.get("request-message") ?? ""),
      status : "pending",
      donorName: "",
      donorEmail: ""
    }

    console.log(requestData)

    try {
      if (!token) {
        throw new Error("You must be signed in to create a request.")
      }

      const response = await fetch(`${API_URL}/donationRequest`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authorization : `bearer ${token}`,
        },
        body: JSON.stringify(requestData),
      })

      if (!response.ok) {
        const detail = (await response.json().catch(() => null)) as {
          message?: string
        } | null

        throw new Error(
          detail?.message ??
            `Could not create the donation request (server responded with ${response.status}).`
        )
      }

      const result = await response.json()
      console.log(result)

      toast.add({
        type: "success",
        title: "Request created",
        description: "Your blood donation request has been submitted.",
      })
    } catch (error) {
      console.error(error)

      toast.add({
        type: "error",
        title: "Failed to create request",
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      })
    }
  }

  return (
    <form className="mt-6 flex flex-col gap-6" onSubmit={submitHandler}>
      <div className="flex flex-col gap-2">
        <Label htmlFor="recipient-name" className="sr-only">
          Recipient Name
        </Label>
        <Input
          id="recipient-name"
          name="recipient-name"
          type="text"
          required
          placeholder="Recipient Name"
          className={fieldClasses}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="recipient-district" className="sr-only">
          Recipient District
        </Label>
        <Select value={district} onValueChange={setDistrict} required>
          <SelectTrigger
            id="recipient-district"
            className={cn(fieldClasses, "w-full")}
          >
            <SelectValue placeholder="Recipient District" />
          </SelectTrigger>
          <SelectContent>
            {districts.map(([id, districtName]) => (
              <SelectItem key={id} value={districtName}>
                {districtName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="recipient-upazila" className="sr-only">
          Recipient Upazila
        </Label>
        <Select
          value={upazila}
          onValueChange={setUpazila}
          disabled={district === null}
          required
        >
          <SelectTrigger
            id="recipient-upazila"
            className={cn(fieldClasses, "w-full")}
          >
            <SelectValue
              placeholder={
                district === null
                  ? "Select a district first"
                  : "Recipient Upazila"
              }
            />
          </SelectTrigger>
          <SelectContent>
            {districtUpazilas.map(([, upazilaName]) => (
              <SelectItem key={upazilaName} value={upazilaName}>
                {upazilaName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="hospital-name" className="sr-only">
          Hospital Name
        </Label>
        <Input
          id="hospital-name"
          name="hospital-name"
          type="text"
          required
          placeholder="Hospital Name"
          className={fieldClasses}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="full-address" className="sr-only">
          Full Address
        </Label>
        <Textarea
          id="full-address"
          name="full-address"
          required
          placeholder="Full Address"
          className={textareaClasses}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="blood-group" className="sr-only">
          Blood Group
        </Label>
        <Select value={bloodGroup} onValueChange={setBloodGroup} required>
          <SelectTrigger
            id="blood-group"
            className={cn(fieldClasses, "w-full")}
          >
            <SelectValue placeholder="Blood Group" />
          </SelectTrigger>
          <SelectContent>
            {BLOOD_GROUPS.map((group) => (
              <SelectItem key={group} value={group}>
                {group}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="donation-date" className="sr-only">
          Donation Date
        </Label>
        <Input
          id="donation-date"
          name="donation-date"
          type="date"
          required
          className={fieldClasses}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="donation-time" className="sr-only">
          Donation Time
        </Label>
        <Input
          id="donation-time"
          name="donation-time"
          type="time"
          required
          className={fieldClasses}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="request-message" className="sr-only">
          Request Message
        </Label>
        <Textarea
          id="request-message"
          name="request-message"
          required
          placeholder="Request Message"
          className={textareaClasses}
        />
      </div>

      <div className="flex flex-col items-start gap-3">
        <Button
          type="submit"
          className="h-12 w-full rounded-sm bg-[#f80b0b] px-12 text-sm font-bold tracking-widest text-white uppercase hover:bg-[#b91c1c] focus-visible:ring-[#dc2626]/30 sm:w-auto"
        >
          Submit Request
        </Button>
        <p className="text-xs font-medium text-[#dc2626]">* Required Fields</p>
      </div>
    </form>
  )
}

export default CreateDonationRequestForm
