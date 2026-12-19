import UsersTable, { type AdminUser } from "@/components/dashboard/UsersTable"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

async function AllUsersPage() {
  const response = await fetch(`${API_URL}/users`, { cache: "no-store" }).catch(
    () => null
  )

  let users: AdminUser[] = []
  let loadError = ""

  if (!response) {
    loadError =
      "Could not load users. Please make sure the server is running on port 5000."
  } else if (!response.ok) {
    loadError = "Failed to load users."
  } else {
    const data: { message: AdminUser[] } = await response.json()
    users = data.message
  }

  return (
    <div className="mx-auto w-full max-w-6xl">
      {loadError ? (
        <p className="text-sm text-destructive">{loadError}</p>
      ) : (
        <UsersTable users={users} />
      )}
    </div>
  )
}

export default AllUsersPage
