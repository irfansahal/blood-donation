"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { cn } from "cn"
import {
  LayoutDashboardIcon,
  LogInIcon,
  LogOutIcon,
  UserPlusIcon,
  WalletIcon,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { authClient } from "@/lib/auth-client"
import Logo from "./logo"

const linkClasses =
  "rounded-md px-2 py-2 text-[13px] font-medium text-foreground transition-colors hover:text-[#dc2626] focus-visible:ring-3 focus-visible:ring-[#dc2626]/40 focus-visible:outline-none sm:px-3 sm:text-sm"

const getInitials = (name: string) =>
  name
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

const getDashboardUrl = (role?: string | null) => {
  const allowedRoles = ["admin", "donor", "volunteer"]
  const resolvedRole =
    role && allowedRoles.includes(role) ? role : "donor"

  return `/dashboard/${resolvedRole}`
}

const Navbar = () => {
  const { data: session, isPending } = authClient.useSession()
  const router = useRouter()

  const user = session?.user

  const logoutHandler = async () => {
    try {
      await authClient.signOut()
    } catch (error) {
      console.error(error)
    } finally {
      router.push("/")
      router.refresh()
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-2 sm:px-6 sm:py-0">
        <div className="flex flex-1 items-center">
          <Link
            href="/"
            className="shrink-0 rounded-md focus-visible:ring-3 focus-visible:ring-[#dc2626]/40 focus-visible:outline-none"
          >
            <Logo className="h-8 w-auto sm:h-10" />
          </Link>
        </div>

        {user ? (
          <nav
            aria-label="Primary"
            className="order-3 flex w-full items-center justify-center gap-1 sm:order-none sm:w-auto sm:flex-1 sm:justify-center sm:gap-2"
          >
            <Link
              href={getDashboardUrl(user.role)}
              className={cn(
                buttonVariants({ size: "lg" }),
                 "h-9 bg-[#dc2626] px-3 text-white hover:bg-[#b91c1c] focus-visible:border-[#dc2626]/40 focus-visible:ring-[#dc2626]/30 sm:px-4"
              )}
            >
              <LayoutDashboardIcon />
              Dashboard
            </Link>
            <Link
              href="/fundingLists"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                 "h-9 border-[#dc2626]/40 px-3 text-[#dc2626] hover:bg-[#fdeaea] hover:text-[#b91c1c] focus-visible:border-[#dc2626]/40 focus-visible:ring-[#dc2626]/30 sm:px-4"
              )}
            >
              <WalletIcon />
              Funding
            </Link>
          </nav>
        ) : null}

        <nav
          aria-label="Actions"
          className="flex flex-1 items-center justify-end gap-1 sm:gap-3"
        >
          <Link href="/all-donation-request" className={linkClasses}>
            Donation Requests
          </Link>

          {isPending ? (
            <Skeleton className="h-9 w-24 rounded-md" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label="Open account menu"
                className="rounded-full focus-visible:ring-3 focus-visible:ring-[#dc2626]/40 focus-visible:outline-none"
              >
                <Avatar size="sm">
                  {user.image ? (
                    <AvatarImage src={user.image} alt={user.name || "User"} />
                  ) : null}
                  <AvatarFallback className="bg-[#fdeaea] font-bold text-[#dc2626]">
                    {getInitials(user.name || "?")}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="min-w-44">
                <DropdownMenuItem
                  render={<Link href={getDashboardUrl(user.role)} />}
                >
                  <LayoutDashboardIcon />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  onClick={logoutHandler}
                >
                  <LogOutIcon />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-9 bg-[#dc2626] px-4 text-white hover:bg-[#b91c1c] focus-visible:border-[#dc2626]/40 focus-visible:ring-[#dc2626]/30 sm:px-5"
                )}
              >
                Login
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="min-w-40">
                <DropdownMenuItem render={<Link href="/sign-up" />}>
                  <UserPlusIcon />
                  Sign Up
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link href="/sign-in" />}>
                  <LogInIcon />
                  Sign In
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </nav>
      </div>
    </header>
  )
}

export default Navbar
