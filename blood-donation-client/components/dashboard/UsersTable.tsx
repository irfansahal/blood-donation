"use client"

import { useState } from "react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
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

const selectClasses = "h-8 w-28 justify-start text-xs capitalize"

const getInitials = (name: string) =>
  name
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

type UsersTableProps = {
  users: AdminUser[]
}

const UsersTable = ({ users: initialUsers }: UsersTableProps) => {
  const [users, setUsers] = useState(initialUsers)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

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
        {users.length === 0 ? (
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
                      {index + 1}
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
      </div>
    </div>
  )
}

export default UsersTable
