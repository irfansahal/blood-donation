"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Droplet,
  Droplets,
  LayoutDashboard,
  MessageCircle,
  PlusCircle,
  Users,
  type LucideIcon,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Skeleton } from "@/components/ui/skeleton"
import { authClient } from "@/lib/auth-client"

type MenuItem = {
  id: string
  name: string
  url: string
}

const menuItemsByRole = {
  admin: [
    { id: "dashboard", name: "Overview", url: "/dashboard/admin" },
    { id: "all-user", name: "All User", url: "/dashboard/admin/all-users" },
    {
      id: "all-Blood-Donation-Request",
      name: "All Blood Donation Request",
      url: "/dashboard/admin/all-blood-donation-request",
    },
    { id: "chat", name: "Chat Assistant", url: "/dashboard/chat" },
  ],
  donor: [
    { id: "dashboard", name: "Overview", url: "/dashboard/donor" },
    {
      id: "display-my-donation-requests",
      name: "My-donation requests",
      url: "/dashboard/donor/my-donation-requests",
    },
    {
      id: "create-donation-request",
      name: "Create Donation Request",
      url: "/dashboard/donor/create-donation-request",
    },
    { id: "chat", name: "Chat Assistant", url: "/dashboard/chat" },
  ],
  volunteer: [
    { id: "dashboard", name: "Overview", url: "/dashboard/volunteer" },
    {
      id: "all-Blood-Donation-Request",
      name: "All Blood Donation Request",
      url: "/dashboard/volunteer/all-blood-donation-request",
    },
    { id: "chat", name: "Chat Assistant", url: "/dashboard/chat" },
  ],
} satisfies Record<string, MenuItem[]>

const menuIcons: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard,
  "all-user": Users,
  "all-Blood-Donation-Request": Droplets,
  "display-my-donation-requests": Droplet,
  "create-donation-request": PlusCircle,
  chat: MessageCircle,
}

const getInitials = (name: string) =>
  name
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

const DashboardSidebar = () => {
  const { data: session, isPending } = authClient.useSession()
  const pathname = usePathname()

  if (isPending) {
    return (
      <Sidebar>
        <div className="flex h-full flex-col gap-4 px-4 pt-20">
          <Skeleton className="h-16 w-full rounded-lg" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
          </div>
        </div>
      </Sidebar>
    )
  }

  const user = session?.user

  if (!user) {
    return null
  }

  const role = user.role ?? "donor"
  const menuItems =
    menuItemsByRole[role as keyof typeof menuItemsByRole] ??
    menuItemsByRole.donor

  return (
    <Sidebar>
      <div className="flex h-full flex-col pt-16">
        <SidebarHeader className="px-3">
          <Link
            href="/dashboard/profile"
            className="flex items-center gap-3 rounded-lg bg-[#dc2626] p-3 text-white transition-colors hover:bg-[#b91c1c] focus-visible:ring-3 focus-visible:ring-[#dc2626]/40 focus-visible:outline-none"
          >
            <Avatar size="lg">
              {user.image ? (
                <AvatarImage src={user.image} alt={user.name} />
              ) : null}
              <AvatarFallback className="bg-[#b91c1c] text-white">
                {getInitials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-semibold">{user.name}</h1>
              <h3 className="truncate text-xs text-white/80">{user.email}</h3>
            </div>
          </Link>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {menuItems.map((item) => {
                  const Icon = menuIcons[item.id]
                  const isActive = pathname === item.url

                  return (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        render={<Link href={item.url} />}
                        isActive={isActive}
                        tooltip={item.name}
                        className="data-active:bg-[#fdeaea] data-active:font-semibold data-active:text-[#dc2626]"
                      >
                        {Icon ? <Icon /> : null}
                        <span>{item.name}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="px-3 pb-4">
          <Link
            href="/"
            className="inline-flex h-9 items-center justify-center rounded-md border border-[#dc2626]/40 px-4 text-xs font-bold tracking-wider text-[#dc2626] uppercase transition-colors hover:bg-[#fdeaea] focus-visible:ring-3 focus-visible:ring-[#dc2626]/30 focus-visible:outline-none"
          >
            Back to Home
          </Link>
        </SidebarFooter>
      </div>
    </Sidebar>
  )
}

export default DashboardSidebar
