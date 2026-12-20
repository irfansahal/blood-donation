"use client"

import { useState, type FormEvent } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { SearchIcon } from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { districts, upazilas } from "@/lib/bd-locations"
import DonationRequestsTable from "../all-donation-request/DonationRequestsTable"

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]

const ALL_OPTION = "all"

const fieldClasses =
  "h-11 rounded-md border border-[#ef4444]/60 bg-white px-4 text-sm text-[#b91c1c] focus-visible:border-[#dc2626] focus-visible:ring-[#dc2626]/25"

const labelClasses = "text-xs font-bold uppercase tracking-wider text-[#dc2626]"

const SearchRequestsClient = () => {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [bloodGroup, setBloodGroup] = useState(
    searchParams.get("bloodGroup") ?? ALL_OPTION
  )
  const [district, setDistrict] = useState(
    searchParams.get("district") ?? ALL_OPTION
  )
  const [upazila, setUpazila] = useState(
    searchParams.get("upazila") ?? ALL_OPTION
  )

  const [hasSearched, setHasSearched] = useState(
    searchParams.toString() !== ""
  )

  const districtId =
    districts.find(([, districtName]) => districtName === district)?.[0] ?? null
  const districtUpazilas = upazilas.filter(([id]) => id === districtId)

  const searchHandler = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const params = new URLSearchParams()

    if (bloodGroup !== ALL_OPTION) params.set("bloodGroup", bloodGroup)
    if (district !== ALL_OPTION) params.set("district", district)
    if (upazila !== ALL_OPTION) params.set("upazila", upazila)

    const queryString = params.toString()

    setHasSearched(true)
    router.push(queryString ? `/searchRequests?${queryString}` : "/searchRequests")
  }

  return (
    <div className="mt-6 flex flex-col gap-6">
      <form
        onSubmit={searchHandler}
        className="rounded-lg border border-border bg-background p-4 shadow-sm sm:p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
          <div className="flex flex-col gap-2">
            <Label htmlFor="search-blood-group" className={labelClasses}>
              Blood Group
            </Label>
            <Select
              value={bloodGroup}
              onValueChange={(value) => setBloodGroup(value ?? ALL_OPTION)}
            >
              <SelectTrigger
                id="search-blood-group"
                className={cn(fieldClasses, "w-full")}
              >
                <SelectValue placeholder="Select blood group" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_OPTION}>All blood groups</SelectItem>
                {BLOOD_GROUPS.map((group) => (
                  <SelectItem key={group} value={group}>
                    {group}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="search-district" className={labelClasses}>
              District
            </Label>
            <Select
              value={district}
              onValueChange={(value) => {
                setDistrict(value ?? ALL_OPTION)
                setUpazila(ALL_OPTION)
              }}
            >
              <SelectTrigger
                id="search-district"
                className={cn(fieldClasses, "w-full")}
              >
                <SelectValue placeholder="Select district" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_OPTION}>All districts</SelectItem>
                {districts.map(([id, districtName]) => (
                  <SelectItem key={id} value={districtName}>
                    {districtName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="search-upazila" className={labelClasses}>
              Upazila
            </Label>
            <Select
              value={upazila}
              onValueChange={(value) => setUpazila(value ?? ALL_OPTION)}
              disabled={districtId === null}
            >
              <SelectTrigger
                id="search-upazila"
                className={cn(fieldClasses, "w-full")}
              >
                <SelectValue
                  placeholder={
                    districtId === null
                      ? "Select a district first"
                      : "Select upazila"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_OPTION}>All upazilas</SelectItem>
                {districtUpazilas.map(([, upazilaName]) => (
                  <SelectItem key={upazilaName} value={upazilaName}>
                    {upazilaName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            type="submit"
            className="h-11 gap-2 bg-[#dc2626] px-6 font-semibold text-white hover:bg-[#b91c1c] focus-visible:ring-[#dc2626]/30"
          >
            <SearchIcon />
            Search
          </Button>
        </div>
      </form>

      {hasSearched ? (
        <DonationRequestsTable query={searchParams.toString()} />
      ) : (
        <div className="rounded-lg border border-dashed border-border bg-background px-4 py-12 text-center shadow-sm">
          <SearchIcon className="mx-auto size-8 text-[#dc2626]" aria-hidden />
          <p className="mt-3 text-sm font-medium">No search yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Fill the search form above and click Search to see matching donors.
          </p>
        </div>
      )}
    </div>
  )
}

export default SearchRequestsClient
