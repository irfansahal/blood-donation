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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "@/components/ui/toast"
import { districts, upazilas } from "@/lib/bd-locations"

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

const fieldClasses =
  "h-11 rounded-md border border-[#efb0b0] bg-white px-4 text-sm placeholder:italic placeholder:text-[#b91c1c]/75 focus-visible:border-[#dc2626] focus-visible:ring-[#dc2626]/25"

const labelClasses = "text-xs font-bold uppercase tracking-wider text-[#dc2626]"

type UpdateProfileDialogProps = {
  userId: string
  name: string
  email: string
  bloodGroup?: string | null
  district?: string | null
  upazila?: string | null
}

const UpdateProfileDialog = ({
  userId,
  name,
  email,
  bloodGroup,
  district,
  upazila,
}: UpdateProfileDialogProps) => {
  const router = useRouter()
  const [fullName, setFullName] = useState(name)
  const [selectedBloodGroup, setSelectedBloodGroup] = useState<string | null>(
    bloodGroup ?? null
  )
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(
    district ?? null
  )
  const [selectedUpazila, setSelectedUpazila] = useState<string | null>(
    upazila ?? null
  )
  const [open, setOpen] = useState(false)

  const handleOpenChange = (isOpen: boolean) => {
    if (isOpen) {
      setFullName(name)
      setSelectedBloodGroup(bloodGroup ?? null)
      setSelectedDistrict(district ?? null)
      setSelectedUpazila(upazila ?? null)
    }
    setOpen(isOpen)
  }

  const districtId =
    districts.find(
      ([, districtName]) => districtName === selectedDistrict
    )?.[0] ?? null
  const districtUpazilas = upazilas.filter(([id]) => id === districtId)

  const updateHandler = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const data = {
      name: fullName,
      email,
      bloodGroup: selectedBloodGroup,
      district: selectedDistrict,
      upazila: selectedUpazila,
    }

    console.log(data)

    try {
      const response = await fetch(`${API_URL}/update-user/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        throw new Error("Could not update the profile.")
      }

      const result = await response.json()
      console.log(result)

      toast.add({
        type: "success",
        title: "Profile updated",
        description: "Your profile has been updated successfully.",
      })

      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error(error)

      toast.add({
        type: "error",
        title: "Update failed",
        description: "Could not update your profile. Please try again.",
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button className="h-9 bg-[#dc2626] px-4 text-sm font-semibold text-white hover:bg-[#b91c1c]" />
        }
      >
        Update My Profile
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Update My Profile</DialogTitle>
          <DialogDescription>
            Edit your personal information below.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={updateHandler} className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="profile-name" className={labelClasses}>
                Name
              </Label>
              <Input
                id="profile-name"
                type="text"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Your full name"
                className={fieldClasses}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="profile-email" className={labelClasses}>
                Email{" "}
                <span className="font-medium text-muted-foreground normal-case">
                  (can&apos;t be changed)
                </span>
              </Label>
              <Input
                id="profile-email"
                type="email"
                defaultValue={email}
                readOnly
                aria-readonly
                className={cn(
                  fieldClasses,
                  "cursor-not-allowed bg-muted text-muted-foreground"
                )}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="profile-blood-group" className={labelClasses}>
                Blood Group
              </Label>
              <Select
                value={selectedBloodGroup}
                onValueChange={setSelectedBloodGroup}
              >
                <SelectTrigger
                  id="profile-blood-group"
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
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="profile-district" className={labelClasses}>
                District
              </Label>
              <Select
                value={selectedDistrict}
                onValueChange={(value) => {
                  setSelectedDistrict(value)
                  setSelectedUpazila(null)
                }}
              >
                <SelectTrigger
                  id="profile-district"
                  className={cn(fieldClasses, "w-full")}
                >
                  <SelectValue placeholder="Select district" />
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

            <div className="flex flex-col gap-2 sm:col-span-2">
              <Label htmlFor="profile-upazila" className={labelClasses}>
                Upazila
              </Label>
              <Select
                value={selectedUpazila}
                onValueChange={setSelectedUpazila}
                disabled={selectedDistrict === null}
              >
                <SelectTrigger
                  id="profile-upazila"
                  className={cn(fieldClasses, "w-full")}
                >
                  <SelectValue
                    placeholder={
                      selectedDistrict === null
                        ? "Select a district first"
                        : "Select upazila"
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
          </div>

          <DialogFooter>
            <DialogClose
              render={
                <Button
                  variant="outline"
                  className="h-9 border-border bg-white px-4 text-sm font-semibold text-foreground hover:bg-muted"
                />
              }
            >
              Cancel
            </DialogClose>
            <Button
              type="submit"
              className="h-9 bg-[#dc2626] px-4 text-sm font-semibold text-white hover:bg-[#b91c1c]"
            >
              Save Changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default UpdateProfileDialog
