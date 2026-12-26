"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Label } from "@/components/ui/label"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

const PAGE_SIZE = 5

export type AdminUser = {
  _id: string
  name: string
  email: string
  image?: string | null
  role?: string
  status?: string
}

const ROLES = ["admin", "donor", "volunteer"]
const STATUSES = ["active", "blocked"]

const filterItems: Record<string, string> = {
  all: "All",
  active: "active",
  blocked: "blocked",
}

const selectClasses = "h-8 w-28 justify-start text-xs capitalize"

const getInitials = (name: string) =>
  name
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

type UsersTableProps = {
  page: number
}

const getPageItems = (current: number, total: number) => {
  const items: (number | "ellipsis")[] = []

  for (let pageNumber = 1; pageNumber <= total; pageNumber++) {
    const isFirst = pageNumber === 1
    const isLast = pageNumber === total
    const isCurrent = Math.abs(pageNumber - current) <= 1

    if (isFirst || isLast || isCurrent) {
      items.push(pageNumber)
    } else if (items[items.length - 1] !== "ellipsis") {
      items.push("ellipsis")
    }
  }

  return items
}

const UsersTable = ({ page }: UsersTableProps) => {
  const router = useRouter()
  const [users, setUsers] = useState<AdminUser[]>([])
  const [totalUsers, setTotalUsers] = useState(0)
  const [loadedSkip, setLoadedSkip] = useState<number | null>(null)
  const [error, setError] = useState("")
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState("all")

  const skip = (page - 1) * PAGE_SIZE
  const loading = loadedSkip !== skip
  const totalPages = Math.max(Math.ceil(totalUsers / PAGE_SIZE), 1)
  const pageItems = getPageItems(page, totalPages)

  useEffect(() => {
    let cancelled = false

    fetch(
      `${API_URL}/users?limit=${PAGE_SIZE}&skip=${skip}&status=${encodeURIComponent(
        statusFilter
      )}`
    )
      .then((response) => {
        if (!response.ok) throw new Error("Request failed")
        return response.json()
      })
      .then((data) => {
        if (cancelled) return
        setUsers(data.message)
        setTotalUsers(data.totalUsers)
        setError("")
      })
      .catch(() => {
        if (cancelled) return
        setUsers([])
        setTotalUsers(0)
        setError(
          "Could not load users. Please make sure the server is running on port 5000."
        )
      })
      .finally(() => {
        if (!cancelled) setLoadedSkip(skip)
      })

    return () => {
      cancelled = true
    }
  }, [skip, statusFilter])

  const goToPage = (targetPage: number) => {
    if (targetPage < 1 || targetPage > totalPages || targetPage === page) return

    router.push(`/dashboard/admin/all-users?page=${targetPage}`)
  }

  const handleFilterChange = (value: string | null) => {
    if (!value) return
    console.log("value",statusFilter);
     
    setStatusFilter(value)
    setLoadedSkip(null)

    if (page !== 1) {
      router.push("/dashboard/admin/all-users?page=1")
    }

  }

  const updateHandler = async (
    userId: string,
    update: Partial<Pick<AdminUser, "role" | "status">>,
    description: string
  ) => {
    setUpdatingId(userId)

    try {
      const response = await fetch(`${API_URL}/update-user/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(update),
      })

      if (!response.ok) {
        const detail = (await response.json().catch(() => null)) as {
          message?: string
        } | null

        throw new Error(
          `Could not update the user. Server responded with ${response.status}${
            detail?.message ? `: ${detail.message}` : ""
          }`
        )
      }

      setUsers((current) =>
        current.map((user) =>
          user._id === userId ? { ...user, ...update } : user
        )
      )

      toast.add({
        type: "success",
        title: "User updated",
        description,
      })
    } catch (error) {
      console.error(error)

      toast.add({
        type: "error",
        title: "Failed to update user",
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      })
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-background shadow-sm">
      <div className="bg-[#dc2626] px-4 py-4 sm:px-6">
        <h2 className="text-base font-bold text-white sm:text-lg">All Users</h2>
      </div>

      <div className="p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Label
            htmlFor="user-status-filter"
            className="text-sm font-semibold text-foreground"
          >
            Filter Users
          </Label>
          <Select
            value={statusFilter}
            items={filterItems}
            onValueChange={handleFilterChange}
          >
            <SelectTrigger id="user-status-filter" size="sm" className="h-8 w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(filterItems).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Loading users...
          </p>
        ) : error ? (
          <p className="py-10 text-center text-sm text-destructive">{error}</p>
        ) : users.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No users found.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-3 font-bold">#</TableHead>
                <TableHead className="px-3 font-bold">User</TableHead>
                <TableHead className="px-3 font-bold">Email</TableHead>
                <TableHead className="px-3 font-bold">Role</TableHead>
                <TableHead className="px-3 font-bold">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user, index) => {
                const role = user.role || "donor"
                const status = user.status || "active"

                return (
                  <TableRow key={user._id} className="even:bg-muted/50">
                    <TableCell className="px-3 py-3 text-muted-foreground">
                      {skip + index + 1}
                    </TableCell>
                    <TableCell className="px-3 py-3">
                      <span className="flex items-center gap-3">
                        <Avatar size="sm">
                          {user.image ? (
                            <AvatarImage
                              src={user.image}
                              alt={user.name || "User"}
                            />
                          ) : null}
                          <AvatarFallback className="bg-[#fdeaea] font-bold text-[#dc2626]">
                            {getInitials(user.name || "?")}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{user.name}</span>
                      </span>
                    </TableCell>
                    <TableCell className="px-3 py-3 text-muted-foreground">
                      {user.email}
                    </TableCell>
                    <TableCell className="px-3 py-3">
                      <Select
                        value={role}
                        onValueChange={(value) => {
                          if (value) {
                            updateHandler(
                              user._id,
                              { role: value },
                              `Role updated to ${value}.`
                            )
                          }
                        }}
                        disabled={updatingId === user._id}
                      >
                        <SelectTrigger size="sm" className={selectClasses}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ROLES.map((item) => (
                            <SelectItem key={item} value={item}>
                              {item}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="px-3 py-3">
                      <Select
                        value={status}
                        onValueChange={(value) => {
                          if (value) {
                            updateHandler(
                              user._id,
                              { status: value },
                              `Status updated to ${value}.`
                            )
                          }
                        }}
                        disabled={updatingId === user._id}
                      >
                        <SelectTrigger size="sm" className={selectClasses}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUSES.map((item) => (
                            <SelectItem key={item} value={item}>
                              {item}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}

        {!loading && !error && totalPages > 1 ? (
          <nav
            aria-label="Users pagination"
            className="mt-6 flex justify-center border-t border-border pt-4"
          >
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href={`?page=${page - 1}`}
                    aria-disabled={page === 1}
                    className={page === 1 ? "pointer-events-none opacity-50" : ""}
                    onClick={(event) => {
                      event.preventDefault()
                      goToPage(page - 1)
                    }}
                  />
                </PaginationItem>

                {pageItems.map((item, index) =>
                  item === "ellipsis" ? (
                    <PaginationItem key={`ellipsis-${index}`}>
                      <PaginationEllipsis />
                    </PaginationItem>
                  ) : (
                    <PaginationItem key={item}>
                      <PaginationLink
                        href={`?page=${item}`}
                        isActive={item === page}
                        onClick={(event) => {
                          event.preventDefault()
                          goToPage(item)
                        }}
                      >
                        {item}
                      </PaginationLink>
                    </PaginationItem>
                  )
                )}

                <PaginationItem>
                  <PaginationNext
                    href={`?page=${page + 1}`}
                    aria-disabled={page === totalPages}
                    className={
                      page === totalPages ? "pointer-events-none opacity-50" : ""
                    }
                    onClick={(event) => {
                      event.preventDefault()
                      goToPage(page + 1)
                    }}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </nav>
        ) : null}
      </div>
    </div>
  )
}

export default UsersTable
