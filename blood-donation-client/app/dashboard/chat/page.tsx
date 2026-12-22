import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import ChatWindow from "./ChatWindow"

const ChatPage = async () => {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect("/sign-in")
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <h1 className="text-sm font-bold tracking-wider text-[#dc2626] uppercase">
        Chat Assistant
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
        Ask anything about blood donation and get an instant answer.
      </p>

      <div className="mt-6">
        <ChatWindow />
      </div>
    </div>
  )
}

export default ChatPage
