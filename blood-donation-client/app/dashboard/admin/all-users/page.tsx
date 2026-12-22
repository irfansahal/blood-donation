import UsersTable from "@/components/dashboard/UsersTable"

async function AllUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const { page } = await searchParams
  const currentPage = Math.max(Number.parseInt(page ?? "1", 10) || 1, 1)

  return (
    <div className="mx-auto w-full max-w-6xl">
      <UsersTable page={currentPage} />
    </div>
  )
}

export default AllUsersPage
