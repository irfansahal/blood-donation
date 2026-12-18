import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import UpdateProfileDialog from "@/components/dashboard/UpdateProfileDialog"
import { auth } from "@/lib/auth"

const getInitials = (name: string) =>
  name
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

type FieldProps = {
  label: string
  value?: string | null
}

const Field = ({ label, value }: FieldProps) => (
  <div className="border-b border-border p-5 sm:p-6">
    <p className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
      {label}
    </p>
    <p className="mt-2 text-sm font-semibold break-words text-foreground sm:text-base">
      {value || "—"}
    </p>
  </div>
)

const ProfilePage = async () => {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect("/sign-in")
  }

  const user = session.user

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="overflow-hidden rounded-lg border border-border bg-background shadow-sm">
        <div className="grid sm:grid-cols-2">
          <div className="flex items-center gap-4 border-b border-border p-5 sm:border-r sm:p-6">
            <Avatar size="lg" className="size-16">
              {user.image ? (
                <AvatarImage src={user.image} alt={user.name} />
              ) : null}
              <AvatarFallback className="bg-[#fdeaea] text-sm font-bold text-[#dc2626]">
                {getInitials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                Profile
              </p>
              <p className="mt-2 truncate text-sm font-semibold text-foreground sm:text-base">
                {user.name}
              </p>
            </div>
          </div>

          <Field label="Name" value={user.name} />

          <div className="border-b border-border p-5 sm:border-r sm:p-6">
            <p className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
              Email
            </p>
            <p className="mt-2 text-sm font-semibold break-all text-foreground sm:text-base">
              {user.email}
            </p>
          </div>

          <Field label="Blood Group" value={user.bloodGroup} />

          <Field label="District" value={user.district} />
          <Field label="Upazila" value={user.upazila} />
        </div>

        <div className="flex justify-end p-5 sm:p-6">
          <UpdateProfileDialog
            userId={user.id}
            name={user.name}
            email={user.email}
            bloodGroup={user.bloodGroup}
            district={user.district}
            upazila={user.upazila}
          />
        </div>
      </div>
    </div>
  )
}

export default ProfilePage
