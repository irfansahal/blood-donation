export type DonationRequest = {
  _id: string
  requesterName?: string
  requesterEmail?: string
  donorName?: string
  donorEmail?: string
  recipientName?: string
  district?: string
  upazila?: string
  hospitalName?: string
  fullAddress?: string
  bloodGroup?: string
  donationDate?: string
  donationTime?: string
  requestMessage?: string
  status?: string
}

export const statusLabel = (value?: string) => {
  const status = (value ?? "").trim().toLowerCase()

  if (status === "panding" || status === "pending") return "Pending"
  if (status === "in progress" || status === "inprogress") return "In Progress"
  if (status === "done") return "Done"
  if (status === "canceled" || status === "cancelled") return "Canceled"

  return value?.trim() || "—"
}
