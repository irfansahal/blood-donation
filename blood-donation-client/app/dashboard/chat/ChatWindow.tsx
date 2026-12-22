"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { SendIcon, SparklesIcon } from "lucide-react"
import ReactMarkdown, { type Components } from "react-markdown"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

type ChatMessage = {
  id: number
  role: "user" | "assistant"
  content: string
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

const markdownComponents: Components = {
  p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  em: ({ children }) => <em className="italic">{children}</em>,
  a: ({ children, href }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="font-semibold text-[#dc2626] underline"
    >
      {children}
    </a>
  ),
  ul: ({ children }) => (
    <ul className="mb-2 list-disc space-y-1 pl-5 last:mb-0">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-2 list-decimal space-y-1 pl-5 last:mb-0">{children}</ol>
  ),
  li: ({ children }) => <li className="marker:text-[#dc2626]">{children}</li>,
  h1: ({ children }) => (
    <h3 className="mb-2 mt-1 text-base font-bold last:mb-0">{children}</h3>
  ),
  h2: ({ children }) => (
    <h3 className="mb-2 mt-1 text-base font-bold last:mb-0">{children}</h3>
  ),
  h3: ({ children }) => (
    <h4 className="mb-2 mt-1 text-sm font-bold last:mb-0">{children}</h4>
  ),
  h4: ({ children }) => (
    <h4 className="mb-2 mt-1 text-sm font-semibold last:mb-0">{children}</h4>
  ),
  blockquote: ({ children }) => (
    <blockquote className="mb-2 border-l-2 border-[#dc2626] pl-3 text-muted-foreground last:mb-0">
      {children}
    </blockquote>
  ),
  code: ({ children }) => (
    <code className="rounded bg-background px-1 py-0.5 text-xs">
      {children}
    </code>
  ),
  pre: ({ children }) => (
    <pre className="mb-2 overflow-x-auto rounded-lg bg-background p-3 text-xs last:mb-0">
      {children}
    </pre>
  ),
  hr: () => <hr className="my-3 border-border" />,
}

const initialMessages: ChatMessage[] = [
  {
    id: 0,
    role: "assistant",
    content:
      "Hi! I'm your blood donation assistant. Ask me anything about donation requests, finding donors or donation eligibility.",
  },
]

const ChatWindow = () => {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages)
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, sending])

  const addMessage = (role: ChatMessage["role"], content: string) => {
    setMessages((current) => [...current, { id: current.length, role, content }])
  }

  const submitHandler = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const content = input.trim()

    if (!content || sending) return

    addMessage("user", content)
    setInput("")
    setSending(true)

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: content }),
        signal: AbortSignal.timeout(60_000),
      })

      if (!response.ok) {
        const detail = (await response.json().catch(() => null)) as {
          message?: string
        } | null

        throw new Error(
          detail?.message ?? `The server responded with ${response.status}.`
        )
      }

      const data = (await response.json()) as { message?: string }
      const reply = data.message?.trim()

      if (!reply) throw new Error("The server sent an empty response.")

      addMessage("assistant", reply)
    } catch (error) {
      const reason =
        error instanceof Error && error.name === "TimeoutError"
          ? "The request timed out after 60 seconds."
          : error instanceof Error && error.message
            ? error.message
            : "The server is not responding."

      addMessage("assistant", `Sorry, I could not get a response. ${reason}`)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="flex h-[70vh] flex-col overflow-hidden rounded-lg border border-border bg-background shadow-sm">
      <div className="bg-[#dc2626] px-4 py-4 sm:px-6">
        <h2 className="text-base font-bold text-white sm:text-lg">
          Blood Donation Assistant
        </h2>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
        {messages.map((message) => (
          <div
            key={message.id}
            className={cn(
              "flex",
              message.role === "user" ? "justify-end" : "justify-start"
            )}
          >
            <div
              className={cn(
                "flex max-w-[85%] items-start gap-2 rounded-lg px-3.5 py-2.5 text-sm leading-relaxed sm:max-w-[75%]",
                message.role === "user"
                  ? "bg-[#dc2626] text-white"
                  : "bg-muted text-foreground"
              )}
            >
              {message.role === "assistant" ? (
                <SparklesIcon
                  className="mt-0.5 size-4 shrink-0 text-[#dc2626]"
                  aria-hidden="true"
                />
              ) : null}
              <div className="min-w-0 flex-1 break-words">
                {message.role === "assistant" ? (
                  <ReactMarkdown components={markdownComponents}>
                    {message.content}
                  </ReactMarkdown>
                ) : (
                  <p className="whitespace-pre-wrap">{message.content}</p>
                )}
              </div>
            </div>
          </div>
        ))}
        {sending ? (
          <div className="flex justify-start">
            <span className="rounded-lg bg-muted px-3.5 py-2.5 text-sm text-muted-foreground">
              Typing...
            </span>
          </div>
        ) : null}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={submitHandler}
        className="flex items-end gap-2 border-t border-border p-3 sm:p-4"
      >
        <label htmlFor="chat-message" className="sr-only">
          Message
        </label>
        <Textarea
          id="chat-message"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault()
              event.currentTarget.form?.requestSubmit()
            }
          }}
          placeholder="Type your message..."
          className="max-h-32 min-h-11 resize-none"
        />
        <Button
          type="submit"
          size="lg"
          disabled={!input.trim() || sending}
          className="h-11 bg-[#dc2626] px-4 font-semibold text-white hover:bg-[#b91c1c] focus-visible:ring-[#dc2626]/30"
        >
          <SendIcon />
          Send
        </Button>
      </form>
    </div>
  )
}

export default ChatWindow
