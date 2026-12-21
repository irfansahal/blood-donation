import { InfoIcon, MailIcon, PhoneIcon } from "lucide-react"

const contactItems = [
  {
    icon: MailIcon,
    title: "Email Us",
    description: "Send us an email for blood-related assistance.",
    value: "support@example.com",
    href: "mailto:support@example.com",
  },
  {
    icon: PhoneIcon,
    title: "Call Us",
    description: "Call us if you need assistance.",
    value: "+880 180000000",
    href: "tel:+880180000000",
  },
]

const iconBoxClasses =
  "flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#fdeaea] text-[#dc2626]"

const HowToContectSection = () => {
  return (
    <section
      className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6"
      aria-labelledby="contact-heading"
    >
      <div className="rounded-xl border border-border bg-background p-6 shadow-sm sm:p-10">
        <div className="text-center">
          <span className="inline-flex items-center rounded-full bg-[#fdeaea] px-3 py-1 text-xs font-semibold text-[#dc2626]">
            We&apos;re Here to Help
          </span>
          <h2
            id="contact-heading"
            className="mt-4 text-3xl font-bold sm:text-4xl"
          >
            Need Blood? Contact Us!
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            If you or someone you know needs blood, don&apos;t hesitate to
            contact us. Our team is here to help connect you with potential
            blood donors.
          </p>
        </div>

        <div className="mt-10 grid gap-8 sm:grid-cols-2">
          {contactItems.map(({ icon: Icon, title, description, value, href }) => (
            <div key={title} className="flex flex-col gap-3">
              <span className={iconBoxClasses} aria-hidden="true">
                <Icon />
              </span>
              <div>
                <h3 className="text-base font-bold sm:text-lg">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {description}
                </p>
                <a
                  href={href}
                  className="mt-2 inline-block text-sm font-bold text-[#dc2626] hover:underline"
                >
                  {value}
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-start">
          <span className={iconBoxClasses} aria-hidden="true">
            <InfoIcon />
          </span>
          <div>
            <h3 className="text-base font-bold sm:text-lg">Available Support</h3>
            <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Contact our team during support hours. For medical emergencies,
              contact your nearest hospital or emergency service immediately.
            </p>
          </div>
        </div>

        {/* <p className="mt-8 border-t border-border pt-5 text-center text-xs text-muted-foreground">
          Replace the example contact details with your real contact
          information.
        </p> */}
      </div>
    </section>
  )
}

export default HowToContectSection
