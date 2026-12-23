import Link from "next/link"
import { MailIcon, MapPinIcon, PhoneIcon } from "lucide-react"

import Logo from "./logo"
import { cn } from "@/lib/utils"

type FooterLink = {
  label: string
  href?: string
}

const aboutLinks: FooterLink[] = [
  { label: "About Us" },
  { label: "How It Works" },
  { label: "Contact Us" },
]

const quickLinks: FooterLink[] = [
  { label: "Home", href: "/" },
  { label: "Find Blood Donors", href: "/searchDoners" },
  { label: "Donation Requests", href: "/all-donation-request" },
  { label: "Become a Donor", href: "/sign-up" },
  {
    label: "Create Donation Request",
    href: "/dashboard/donor/create-donation-request",
  },
  { label: "Login / Register", href: "/sign-in" },
  { label: "FAQ" , href: "/dashboard/chat" },
]

const contactItems = [
  {
    icon: MailIcon,
    label: "support@lifedrop.com",
    href: "mailto:support@lifedrop.com",
  },
  { icon: PhoneIcon, label: "+880 18000000" },
  { icon: MapPinIcon, label: "Dhaka, Bangladesh" },
]

const linkClasses =
  "text-sm text-white/80 transition-colors hover:text-white focus-visible:ring-3 focus-visible:ring-white/50 focus-visible:outline-none"

const FooterHeading = ({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) => (
  <h2
    className={cn(
      "text-sm font-semibold tracking-wide text-white uppercase",
      className
    )}
  >
    {children}
  </h2>
)

const Footer = () => (
  <footer className="bg-[#dc2626] text-white">
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.6fr_1fr_1fr]">
      <div className="max-w-md">
        <Link
          href="/"
          className="inline-block rounded-md focus-visible:ring-3 focus-visible:ring-white/50 focus-visible:outline-none"
        >
          <Logo variant="inverse" className="h-9 w-auto" />
        </Link>
        <p className="mt-4 text-xl font-bold">LifeDrop</p>
        <p className="mt-1 text-sm font-medium text-white">
          Every Drop Can Save a Life.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-white/80">
          LifeDrop is a blood donation platform that connects blood donors with
          people in need. Our mission is to make blood donation easier, faster,
          and more accessible for everyone.
        </p>

        <FooterHeading className="mt-6">Quick Links</FooterHeading>
        <ul className="mt-3 space-y-2">
          {aboutLinks.map((item) => (
            <li key={item.label} className="text-sm text-white/80">
              {item.label}
            </li>
          ))}
        </ul>
      </div>

      <nav aria-label="Quick links">
        <FooterHeading>Quick Links</FooterHeading>
        <ul className="mt-3 space-y-2">
          {quickLinks.map((item) => (
            <li key={item.label}>
              {item.href ? (
                <Link href={item.href} className={linkClasses}>
                  {item.label}
                </Link>
              ) : (
                <span className="text-sm text-white/80">{item.label}</span>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <div>
        <FooterHeading>Get in Touch</FooterHeading>
        <ul className="mt-3 space-y-3">
          {contactItems.map((item) => {
            const Icon = item.icon
            const content = (
              <>
                <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span className="text-sm text-white/80">{item.label}</span>
              </>
            )

            return (
              <li key={item.label} className="flex items-start gap-3">
                {item.href ? (
                  <a
                    href={item.href}
                    className="flex items-start gap-3 focus-visible:ring-3 focus-visible:ring-white/50 focus-visible:outline-none"
                  >
                    {content}
                  </a>
                ) : (
                  content
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </div>

    <div className="border-t border-white/20 bg-[#b91c1c]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-sm text-white/80 sm:flex-row sm:px-6">
        <p>© 2026 LifeDrop. All rights reserved.</p>
        <p>Every Drop Can Save a Life.</p>
      </div>
    </div>
  </footer>
)

export default Footer
