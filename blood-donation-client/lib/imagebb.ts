const IMAGEBB_UPLOAD_URL = "https://api.imgbb.com/1/upload"

type ImagebbResponse = {
  success: boolean
  data?: { url: string }
  error?: { message: string }
}

export const uploadImage = async (file: File): Promise<string> => {
  const apiKey = process.env.NEXT_PUBLIC_IMAGEBB_API_KEY

  if (!apiKey) {
    throw new Error(
      "ImageBB API key is missing. Add NEXT_PUBLIC_IMAGEBB_API_KEY to your .env file."
    )
  }

  const body = new FormData()
  body.append("image", file)

  const response = await fetch(`${IMAGEBB_UPLOAD_URL}?key=${apiKey}`, {
    method: "POST",
    body,
  })

  const result = (await response.json()) as ImagebbResponse

  if (!response.ok || !result.success || !result.data?.url) {
    throw new Error(result.error?.message ?? "Could not upload the picture")
  }

  return result.data.url
}
